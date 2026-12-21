'use client';

import { isGraduateGrade, toDisplayGrade } from '@/lib/grade';
import { applyAssignmentScope } from '@/features/assignments/scope';
import { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  ChevronRight,
  Calendar,
  PenTool,
} from 'lucide-react';
import { SitePageNavigation } from '@/components/SitePageNavigation';
import { useToast } from '@/components/Toast';
import { useTheme } from '@/components/ThemeProvider';
import { requireClientSession } from '@/lib/auth-client';
import { getErrorMessage } from '@/lib/error-utils';
import { createLogger } from '@/lib/logger';
import {
  isUploadAbortError,
  normalizeImageUploadFile,
  uploadPrivateFileWithProgress,
} from '@/lib/storage/private-files';
import { supabase } from '@/lib/supabase/client';
import { compressSupportImageFile } from '@/features/home/queries';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatIstanbulDate } from '@/lib/date-format';
import { Badge } from '@/components/ui/Badge';

const log = createLogger('assignments-page');
import type { AppUser, Assignment, Submission } from '@/types';

const AssignmentSubmissionModal = dynamic(
  () =>
    import('@/features/assignments/components/AssignmentSubmissionModal').then(
      (m) => ({ default: m.AssignmentSubmissionModal }),
    ),
  { ssr: false },
);

const HomeworkLoadCalendarModal = dynamic(
  () =>
    import('@/features/assignments/components/HomeworkLoadCalendarModal').then(
      (m) => ({ default: m.HomeworkLoadCalendarModal }),
    ),
  { ssr: false },
);

const MathText = dynamic(() => import('@/components/MathText'));

type AssignmentsPageProps = {
  initialAssignments?: Assignment[];
  initialSelectedAssignmentId?: string | null;
  initialSubmissions?: Record<string, Submission>;
  initialUser?: AppUser | null;
  isHydrated?: boolean;
};

export default function OdevlerPage({
  initialAssignments = [],
  initialSelectedAssignmentId = null,
  initialSubmissions = {},
  initialUser = null,
  isHydrated = false,
}: AssignmentsPageProps) {
  const { theme } = useTheme();
  const router = useRouter();
  const { showToast } = useToast();
  const isLight = theme === 'light';
  const [user, setUser] = useState<AppUser | null>(initialUser);
  const [loading, setLoading] = useState(!isHydrated);
  const [assignments, setAssignments] =
    useState<Assignment[]>(initialAssignments);
  const [submissions, setSubmissions] =
    useState<Record<string, Submission>>(initialSubmissions);
  const uploadInFlight = useRef(false);
  const uploadAbortControllerRef = useRef<AbortController | null>(null);
  const handledDeepLinkRef = useRef<string | null>(null);
  const [uploading, setUploading] = useState<string | null>(null);
  const [selectedAssignment, setSelectedAssignment] =
    useState<Assignment | null>(null);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [comment, setComment] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const initialUserKey = useMemo(
    () =>
      initialUser ? `${initialUser.id}:${String(initialUser.grade)}` : null,
    [initialUser],
  );

  useEffect(() => {
    const fetchUserAndAssignments = async () => {
      try {
        const session = await requireClientSession({ router });
        if (!session) {
          return;
        }

        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (profile) {
          const resolvedUser = {
            ...profile,
            grade: toDisplayGrade(profile.grade),
            email: session.user.email,
          };
          setUser(resolvedUser);

          if (
            isHydrated &&
            `${resolvedUser.id}:${String(resolvedUser.grade)}` ===
              initialUserKey
          ) {
            return;
          }

          const [assignmentsRes, submissionsRes] = await Promise.all([
            applyAssignmentScope(
              supabase.from('assignments').select('*'),
              profile.id,
              profile.grade,
            ).order('created_at', { ascending: false }),
            supabase
              .from('assignment_submissions')
              .select('*')
              .eq('student_id', profile.id),
          ]);

          if (assignmentsRes.data) setAssignments(assignmentsRes.data);
          if (submissionsRes.data) {
            const subsMap: Record<string, Submission> = {};
            submissionsRes.data.forEach((sub) => {
              subsMap[sub.assignment_id] = sub;
            });
            setSubmissions(subsMap);
          }
        } else {
          const fallbackUser = {
            id: session.user.id,
            name: session.user.user_metadata?.name || 'Öğrenci',
            email: session.user.email ?? '',
            grade: toDisplayGrade(session.user.user_metadata?.grade),
          };

          setUser(fallbackUser);

          if (
            isHydrated &&
            `${fallbackUser.id}:${String(fallbackUser.grade)}` ===
              initialUserKey
          ) {
            return;
          }

          const [assignmentsRes, submissionsRes] = await Promise.all([
            applyAssignmentScope(
              supabase.from('assignments').select('*'),
              fallbackUser.id,
              session.user.user_metadata?.grade,
            ).order('created_at', { ascending: false }),
            supabase
              .from('assignment_submissions')
              .select('*')
              .eq('student_id', fallbackUser.id),
          ]);

          if (assignmentsRes.data) setAssignments(assignmentsRes.data);
          if (submissionsRes.data) {
            const subsMap: Record<string, Submission> = {};
            submissionsRes.data.forEach((sub) => {
              subsMap[sub.assignment_id] = sub;
            });
            setSubmissions(subsMap);
          }
        }
      } finally {
        setLoading(false);
      }
    };

    void fetchUserAndAssignments();
  }, [initialUserKey, isHydrated, router]);

  useEffect(() => {
    if (loading) {
      return;
    }

    const queryAssignmentId =
      initialSelectedAssignmentId ??
      (typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('assignmentId')
        : null);

    if (
      !queryAssignmentId ||
      handledDeepLinkRef.current === queryAssignmentId
    ) {
      return;
    }

    // Yalnızca öğrencinin yetkili ödev listesinde bulunan kayıt otomatik açılır.
    const matchedAssignment = assignments.find(
      (assignment) => assignment.id === queryAssignmentId,
    );
    handledDeepLinkRef.current = queryAssignmentId;

    if (matchedAssignment) {
      setSelectedAssignment(matchedAssignment);
    }
  }, [assignments, initialSelectedAssignmentId, loading]);

  const handleFileUpload = async (assignmentId: string, file: File) => {
    if (!user || uploadInFlight.current) return;

    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/jpg',
      'image/webp',
    ];
    if (!allowedTypes.includes(file.type)) {
      showToast(
        'warning',
        'Sadece PDF ve Görsel (JPG, PNG, WebP) dosyaları yüklenebilir.',
      );
      return;
    }

    if (file.type === 'application/pdf' && file.size > 5 * 1024 * 1024) {
      showToast('warning', "Dosya boyutu 5MB'dan küçük olmalıdır.");
      return;
    }

    uploadInFlight.current = true;
    setUploading(assignmentId);
    const abortController = new AbortController();
    uploadAbortControllerRef.current = abortController;
    let uploadedFilePath: string | null = null;
    let succeeded = false;

    const cleanupUploadedSubmission = async (pathToDelete: string) => {
      try {
        const { error: cleanupError } = await supabase.storage
          .from('submissions')
          .remove([pathToDelete]);
        if (cleanupError) {
          log.error('Teslim dosyası temizlenemedi', cleanupError);
        }
      } catch (cleanupError) {
        log.error('Teslim dosyası temizlenemedi', cleanupError);
      }
    };

    const readExistingSubmission = () =>
      supabase
        .from('assignment_submissions')
        .select('*')
        .eq('assignment_id', assignmentId)
        .eq('student_id', user.id)
        // Legacy databases may contain multiple deliveries for this pair.
        .limit(1)
        .maybeSingle();

    const notifyAlreadySubmitted = (submission: Submission | null) => {
      if (submission) {
        setSubmissions((prev) => ({ ...prev, [assignmentId]: submission }));
      }
      setUploadProgress(null);
      showToast('warning', 'Bu ödevi zaten teslim ettin.');
    };

    try {
      const { data: existingSubmission, error: lookupError } =
        await readExistingSubmission();
      if (lookupError) throw lookupError;
      if (existingSubmission) {
        notifyAlreadySubmitted(existingSubmission);
        return;
      }

      const rawUploadFile = file.type.startsWith('image/')
        ? await compressSupportImageFile(file)
        : file;
      const uploadFile = normalizeImageUploadFile(rawUploadFile);

      if (uploadFile.size > 5 * 1024 * 1024) {
        showToast('warning', "Dosya boyutu 5MB'dan küçük olmalıdır.");
        return;
      }

      const fileExt =
        uploadFile.name
          .split('.')
          .pop()
          ?.toLowerCase()
          .replace(/[^a-z0-9]/g, '') ||
        (uploadFile.type === 'application/pdf' ? 'pdf' : 'webp');
      const filePath = `${user.id}/${assignmentId}_${crypto.randomUUID()}.${fileExt}`;

      setUploadProgress(0);
      await uploadPrivateFileWithProgress('submissions', filePath, uploadFile, {
        onProgress: (percent) => setUploadProgress(percent),
        signal: abortController.signal,
      });
      uploadedFilePath = filePath;

      const { data: submissionData, error: dbError } = await supabase
        .from('assignment_submissions')
        .insert([
          {
            assignment_id: assignmentId,
            student_id: user.id,
            student_name: user.name,
            file_url: filePath,
            comment: comment,
            submitted_at: new Date().toISOString(),
          },
        ])
        .select()
        .single();

      if (dbError?.code === '23505') {
        // Another request won the race; remove only this request's unique file.
        await cleanupUploadedSubmission(uploadedFilePath);
        uploadedFilePath = null;
        const { data: existingSubmission, error: lookupError } =
          await readExistingSubmission();
        if (lookupError) log.error('Mevcut teslim okunamadı', lookupError);
        notifyAlreadySubmitted(existingSubmission);
        return;
      }
      if (dbError) throw dbError;

      uploadedFilePath = null;
      succeeded = true;

      setTimeout(() => {
        setSubmissions((prev) => ({ ...prev, [assignmentId]: submissionData }));
        setSelectedAssignment(null);
        setComment('');
        setUploadProgress(null);
        showToast('success', 'Ödev başarıyla yüklendi.');
      }, 500);
    } catch (error) {
      if (uploadedFilePath) {
        await cleanupUploadedSubmission(uploadedFilePath);
        uploadedFilePath = null;
      }
      if (isUploadAbortError(error)) {
        showToast('info', 'Yükleme iptal edildi.');
      } else {
        log.error('Yükleme hatası', error);
        showToast(
          'error',
          `Ödev yüklenirken bir hata oluştu: ${getErrorMessage(error)}`,
        );
      }
    } finally {
      uploadAbortControllerRef.current = null;
      uploadInFlight.current = false;
      setUploading(null);
      if (!succeeded) {
        setUploadProgress(null);
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent, assignmentId: string) => {
    e.preventDefault();
    setIsDragging(false);

    if (uploading) return;

    const file = e.dataTransfer.files?.[0];
    if (file) handleFileUpload(assignmentId, file);
  };

  if (loading) {
    return (
      <main className="page-surface min-h-screen pb-24">
        <SitePageNavigation />
        <div
          className="max-w-5xl mx-auto px-4 pt-[calc(5.25rem+env(safe-area-inset-top))] sm:pt-24 pb-10 space-y-6"
          aria-busy="true"
          aria-live="polite"
        >
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-4 w-96 max-w-full" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="rounded-3xl p-6 border border-border-default bg-surface-1 space-y-4"
              >
                <div className="flex justify-between">
                  <Skeleton className="h-6 w-24" rounded="full" />
                  <Skeleton className="h-4 w-20" />
                </div>
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-10 w-32" rounded="lg" />
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  const computeDueStatus = (
    dueDate: string | null | undefined,
    submitted: boolean,
    returned: boolean,
  ) => {
    if (returned) {
      return { label: 'Geri bildirim var', tone: 'warning' as const };
    }
    if (!dueDate)
      return { label: null as string | null, tone: 'neutral' as const };
    const due = new Date(dueDate).getTime();
    const now = Date.now();
    const diffDays = Math.round((due - now) / (1000 * 60 * 60 * 24));
    if (submitted) {
      return { label: 'Teslim edildi', tone: 'success' as const };
    }
    if (diffDays < 0) {
      const abs = Math.abs(diffDays);
      return { label: `${abs} gün geçti`, tone: 'danger' as const };
    }
    if (diffDays === 0)
      return { label: 'Bugün son gün', tone: 'danger' as const };
    if (diffDays <= 2)
      return { label: `${diffDays} gün kaldı`, tone: 'warning' as const };
    if (diffDays <= 7)
      return { label: `${diffDays} gün kaldı`, tone: 'info' as const };
    return { label: `${diffDays} gün kaldı`, tone: 'success' as const };
  };

  const activeSubmission = selectedAssignment
    ? submissions[selectedAssignment.id]
    : undefined;

  return (
    <main className="page-surface min-h-screen pb-24">
      <SitePageNavigation />

      <div className="max-w-5xl mx-auto px-4 pt-[calc(5.25rem+env(safe-area-inset-top))] sm:pt-24 pb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold mb-2 text-primary">
              Önemli Ödevlerin
            </h1>
            <p className="text-secondary">
              {isGraduateGrade(user?.grade) ? 'Mezun' : `${user?.grade}. Sınıf`}{' '}
              için atanan ödevlerini buradan takip edip teslim edebilirsin.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCalendarOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-amber-500/10 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-700 dark:border-amber-400 hover:bg-amber-500/20 dark:hover:bg-amber-500/30 font-bold text-xs sm:text-sm transition shadow-sm self-start sm:self-auto"
          >
            <Calendar className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>Ödev Yükü Takvimi & Radar</span>
          </button>
        </div>

        {assignments.length === 0 ? (
          <EmptyState
            tone="soft"
            icon={<ClipboardList className="h-8 w-8" aria-hidden="true" />}
            title="Henüz ödev yok"
            description="Şu an için teslim etmen gereken bir ödev bulunmuyor. Tekrar ve testlerle güçlendirmeye devam et."
            action={
              <Link
                href="/testler"
                className="inline-flex h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary bg-brand-primary hover:bg-brand-primary-soft text-slate-950 dark:text-slate-950 shadow-btn-3d-green active:translate-y-1 active:shadow-none"
              >
                Test çözmeye git
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {assignments.map((assignment) => {
              const submission = submissions[assignment.id];
              const isPastDue =
                assignment.due_date &&
                new Date(assignment.due_date) < new Date();
              const isSubmitted = !!submission;
              const isReviewed = submission?.status === 'reviewed';
              const isReturned = submission?.status === 'returned';
              const dueStatus = computeDueStatus(
                assignment.due_date,
                isSubmitted,
                isReturned,
              );
              const statusTone: 'success' | 'info' | 'danger' | 'warning' =
                isReviewed
                  ? 'success'
                  : isReturned
                    ? 'warning'
                    : isSubmitted
                      ? 'info'
                      : isPastDue
                        ? 'danger'
                        : 'warning';
              const statusLabel = isReviewed
                ? 'İncelendi'
                : isReturned
                  ? 'Öğretmen inceledi · Geri bildirim var'
                  : isSubmitted
                    ? 'Teslim edildi'
                    : isPastDue
                      ? 'Süresi geçti'
                      : 'Bekliyor';

              return (
                <motion.div
                  key={assignment.id}
                  layoutId={assignment.id}
                  whileHover={{ y: -2 }}
                  className="group relative rounded-3xl p-6 border border-border-default bg-surface-1 shadow-sm hover:shadow-lg hover:border-accent transition-all focus-within:ring-2 focus-within:ring-brand-primary"
                >
                  <div className="flex flex-wrap items-center gap-2 justify-between mb-4">
                    <Badge tone={statusTone}>{statusLabel}</Badge>
                    {dueStatus.label && (
                      <Badge
                        tone={dueStatus.tone}
                        leadingIcon={
                          <Clock className="h-3 w-3" aria-hidden="true" />
                        }
                      >
                        {dueStatus.label}
                      </Badge>
                    )}
                  </div>

                  <h3 className="font-display text-xl font-bold mb-2 text-primary">
                    {assignment.title}
                  </h3>
                  <div className="text-sm mb-5 line-clamp-2 text-secondary">
                    {assignment.description ? (
                      assignment.description.includes('$') ? (
                        <MathText>{assignment.description}</MathText>
                      ) : (
                        assignment.description
                      )
                    ) : null}
                  </div>

                  {assignment.due_date && (
                    <p className="mb-4 text-xs font-medium text-tertiary">
                      Son teslim:{' '}
                      {formatIstanbulDate(assignment.due_date, {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </p>
                  )}

                  <div className="flex items-center justify-between flex-wrap gap-3">
                    {isSubmitted ? (
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5 text-accent-success-ink text-sm font-bold">
                          <CheckCircle2
                            className="w-5 h-5"
                            aria-hidden="true"
                          />
                          <span>
                            Puan:{' '}
                            {submission.grade !== null &&
                            submission.grade !== undefined
                              ? submission.grade
                              : 'Bekliyor'}
                          </span>
                        </div>
                        {submission.annotated_feedback_url && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-tone-danger-fg bg-tone-danger-bg border border-tone-danger-border rounded-lg px-2 py-0.5">
                            <PenTool className="w-3 h-3" />
                            <span>Çizimli Not</span>
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="text-xs font-semibold uppercase tracking-wider text-tertiary">
                        Teslim bekliyor
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setSelectedAssignment(assignment)}
                      aria-label={
                        isReturned
                          ? 'Teslimi incele'
                          : isSubmitted
                            ? 'Teslim detaylarını gör'
                            : 'Ödev teslim et'
                      }
                      className={`inline-flex items-center gap-2 px-5 h-11 rounded-xl text-sm font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 ${
                        isSubmitted
                          ? 'border border-border-default bg-surface-2 text-primary hover:bg-surface-3'
                          : 'btn-primary'
                      }`}
                    >
                      {isReturned
                        ? 'Teslimi incele'
                        : isSubmitted
                          ? 'Detayları gör'
                          : 'Ödev teslim et'}
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedAssignment && (
          <AssignmentSubmissionModal
            key={selectedAssignment.id}
            activeSubmission={activeSubmission}
            assignment={selectedAssignment}
            comment={comment}
            isDragging={isDragging}
            isLight={isLight}
            onCancelUpload={() => {
              uploadAbortControllerRef.current?.abort();
            }}
            onClose={() => setSelectedAssignment(null)}
            onCommentChange={setComment}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, selectedAssignment.id)}
            onFileChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                void handleFileUpload(selectedAssignment.id, file);
              }
            }}
            onOverlayClick={() => setSelectedAssignment(null)}
            uploadProgress={uploadProgress}
            uploading={uploading}
          />
        )}
      </AnimatePresence>

      <HomeworkLoadCalendarModal
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        assignments={assignments}
        submissions={submissions}
        onSelectAssignment={(ass) => setSelectedAssignment(ass)}
      />
    </main>
  );
}

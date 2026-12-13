'use client';

import type { Dispatch, FormEvent, SetStateAction } from 'react';
import { useToast } from '@/components/Toast';
import { ADMIN_EMAIL } from '@/lib/admin';
import { getClientSession } from '@/lib/auth-client';
import { getErrorMessage } from '@/lib/error-utils';
import { createLogger } from '@/lib/logger';
import {
  createAdminAnnouncement,
  createAdminAssignment,
  createAdminDocument,
  createAdminQuiz,
  createAdminQuizQuestion,
  createAdminSharedDocument,
  updateAdminAnnouncement,
  updateAdminDocument,
  updateAdminQuiz,
  updateAdminUser,
} from '@/features/admin/queries';
import { broadcastHomeDocumentsUpdated } from '@/features/home/home-documents-events';
import { cleanupSupportAttachments } from '@/features/home/queries';
import { isSafeStorageObjectPath } from '@/lib/storage/private-files';
import type {
  AdminAnnouncement,
  AdminAssignment,
  AdminDocument,
  AdminFormState,
  AdminModalType,
  AdminQuiz,
  AdminQuizQuestion,
  AdminSharedDocument,
  AdminUser,
} from '@/features/admin/types';

const log = createLogger('admin-modal-submit');

type UseAdminModalSubmitHandlersOptions = {
  adminMsgImageUrl: string;
  adminMsgRecipient: AdminUser | null;
  adminMsgText: string;
  adminMsgTitle: string;
  allUsers: AdminUser[];
  announcements: AdminAnnouncement[];
  assignments: AdminAssignment[];
  documents: AdminDocument[];
  editingAnnouncement: AdminAnnouncement | null;
  editingDoc: AdminDocument | null;
  editingUser: AdminUser | null;
  formData: AdminFormState;
  loadData: (adminUserId?: string | null) => Promise<void>;
  modalType: AdminModalType;
  quizQuestions: AdminQuizQuestion[];
  quizzes: AdminQuiz[];
  resetModalState: () => void;
  selectedDoc: AdminDocument | null;
  selectedQuiz: AdminQuiz | null;
  setAdminMsgImagePreview: Dispatch<SetStateAction<string | null>>;
  setAdminMsgImageUrl: Dispatch<SetStateAction<string>>;
  setAnnouncements: Dispatch<SetStateAction<AdminAnnouncement[]>>;
  setAssignments: Dispatch<SetStateAction<AdminAssignment[]>>;
  setDocuments: Dispatch<SetStateAction<AdminDocument[]>>;
  setIsSubmitting: Dispatch<SetStateAction<boolean>>;
  setQuizQuestions: Dispatch<SetStateAction<AdminQuizQuestion[]>>;
  setQuizzes: Dispatch<SetStateAction<AdminQuiz[]>>;
  setSharedDocs: Dispatch<SetStateAction<AdminSharedDocument[]>>;
  setSuccess: Dispatch<SetStateAction<boolean>>;
  sharedDocs: AdminSharedDocument[];
  studentUsers: AdminUser[];
};

export function useAdminModalSubmitHandlers({
  adminMsgImageUrl,
  adminMsgRecipient,
  adminMsgText,
  adminMsgTitle,
  allUsers,
  announcements,
  assignments,
  documents,
  editingAnnouncement,
  editingDoc,
  editingUser,
  formData,
  loadData,
  modalType,
  quizQuestions,
  quizzes,
  resetModalState,
  selectedDoc,
  selectedQuiz,
  setAdminMsgImagePreview,
  setAdminMsgImageUrl,
  setAnnouncements,
  setAssignments,
  setDocuments,
  setIsSubmitting,
  setQuizQuestions,
  setQuizzes,
  setSharedDocs,
  setSuccess,
  sharedDocs,
  studentUsers,
}: UseAdminModalSubmitHandlersOptions) {
  const { showToast } = useToast();

  const scheduleModalSuccessReset = () => {
    setSuccess(true);
    setTimeout(() => {
      resetModalState();
    }, 1500);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      const imageUrls =
        modalType === 'announcement' || modalType === 'editAnnouncement'
          ? String(formData.image_urls || '')
              .split('\n')
              .map((url: string) => url.trim())
              .filter(Boolean)
          : [];

      let completedSuccessfully = false;

      if (modalType === 'assignment') {
        const { data, error } = await createAdminAssignment({
          description: formData.description,
          due_date: formData.due_date,
          grade: formData.grade,
          student_id: null,
          title: formData.title,
        });

        if (!error && data) {
          setAssignments([data, ...assignments]);
          completedSuccessfully = true;
        }
      } else if (modalType === 'announcement') {
        const announcementItem = {
          content: formData.description,
          ...(imageUrls[0] ? { image_url: imageUrls[0] } : {}),
          ...(imageUrls.length ? { image_urls: imageUrls } : {}),
          ...(formData.link_url ? { link_url: formData.link_url } : {}),
          title: formData.title,
        };
        const { data, error } = await createAdminAnnouncement({
          announcement: announcementItem,
          recipientUserIds: allUsers
            .filter((currentUser) => currentUser.email !== ADMIN_EMAIL)
            .map((currentUser) => currentUser.id),
        });

        if (!error && data) {
          setAnnouncements([data, ...announcements]);
          completedSuccessfully = true;
        } else {
          showToast(
            'error',
            error?.message
              ? `Duyuru kaydedilemedi: ${error.message}`
              : 'Duyuru kaydedilemedi. Lütfen tekrar deneyin.',
          );
        }

        await loadData();
      } else if (modalType === 'editAnnouncement') {
        if (!editingAnnouncement) {
          setIsSubmitting(false);
          return;
        }

        const normalizedImageUrl = (
          imageUrls[0] ||
          formData.image_url ||
          ''
        ).trim();
        const normalizedLinkUrl = (formData.link_url || '').trim();
        const announcementUpdate = {
          content: formData.description ?? editingAnnouncement.content,
          title: formData.title ?? editingAnnouncement.title,
          ...(imageUrls.length ? { image_urls: imageUrls } : {}),
          ...(normalizedImageUrl ? { image_url: normalizedImageUrl } : {}),
          ...(normalizedLinkUrl ? { link_url: normalizedLinkUrl } : {}),
        };
        const { error } = await updateAdminAnnouncement(
          editingAnnouncement.id,
          announcementUpdate,
        );

        if (!error) {
          setAnnouncements(
            announcements.map((announcement) =>
              announcement.id === editingAnnouncement.id
                ? { ...announcement, ...announcementUpdate }
                : announcement,
            ),
          );
          completedSuccessfully = true;
        }

        await loadData();
      } else if (modalType === 'document') {
        const documentItem = {
          answer_key_text: formData.answer_key_text || null,
          description: formData.description,
          downloads: 0,
          file_url: formData.file_url,
          grade: formData.grades,
          learning_outcome: formData.learning_outcome || null,
          solution_url: formData.solution_url || null,
          title: formData.title,
          type: formData.type,
          video_url: formData.video_url,
          worksheet_order: formData.worksheet_order || null,
        };
        const { data, error } = await createAdminDocument(documentItem);

        if (!error && data) {
          setDocuments([data, ...documents]);
          broadcastHomeDocumentsUpdated();
          completedSuccessfully = true;
        } else {
          showToast('error', 'Belge kaydedilemedi. Lütfen tekrar deneyin.');
        }
      } else if (modalType === 'quiz') {
        const { data, error } = await createAdminQuiz({
          description: formData.description,
          difficulty: formData.difficulty,
          grade: typeof formData.grade === 'number' ? formData.grade : null,
          is_active: true,
          time_limit: formData.time_limit,
          title: formData.title,
        });

        if (!error && data) {
          setQuizzes([data, ...quizzes]);
          completedSuccessfully = true;
        } else {
          showToast('error', 'Test kaydedilemedi. Lütfen tekrar deneyin.');
        }
      } else if (modalType === 'editQuiz') {
        if (!selectedQuiz) {
          setIsSubmitting(false);
          return;
        }

        const nextQuiz: AdminQuiz = {
          ...selectedQuiz,
          description: formData.description ?? selectedQuiz.description ?? null,
          difficulty: formData.difficulty ?? selectedQuiz.difficulty,
          grade:
            typeof formData.grade === 'number'
              ? formData.grade
              : selectedQuiz.grade,
          is_active: formData.is_active ?? selectedQuiz.is_active ?? true,
          time_limit: formData.time_limit ?? selectedQuiz.time_limit,
          title: formData.title ?? selectedQuiz.title,
        };
        const { error } = await updateAdminQuiz(selectedQuiz.id, {
          description: nextQuiz.description,
          difficulty: nextQuiz.difficulty,
          grade: nextQuiz.grade,
          is_active: nextQuiz.is_active,
          time_limit: nextQuiz.time_limit,
          title: nextQuiz.title,
        });

        if (!error) {
          setQuizzes(
            quizzes.map((quiz) =>
              quiz.id === selectedQuiz.id ? nextQuiz : quiz,
            ),
          );
          completedSuccessfully = true;
        }
      } else if (modalType === 'addQuestion') {
        if (!selectedQuiz) {
          setIsSubmitting(false);
          return;
        }

        const { data, error } = await createAdminQuizQuestion({
          correct_index: formData.correct_index,
          explanation: formData.explanation,
          options: formData.options,
          question: formData.question,
          question_order: quizQuestions.length,
          quiz_id: selectedQuiz.id,
        });

        if (!error && data) {
          setQuizQuestions([...quizQuestions, data]);
          completedSuccessfully = true;
        } else {
          showToast('error', 'Soru eklenemedi. Lütfen tekrar deneyin.');
        }
      } else if (modalType === 'importQuestions') {
        const importResult = formData.importResult;
        if (!importResult) {
          setIsSubmitting(false);
          showToast('warning', 'Önce geçerli bir soru dosyası yükleyin.');
          return;
        }
        if (
          importResult.source === 'bundle' &&
          !formData.importBundleFile &&
          !formData.importBundleUrl
        ) {
          setIsSubmitting(false);
          showToast(
            'warning',
            'ZIP bundle kaynağı eksik. Dosya yükleyin veya geçerli bir link girin.',
          );
          return;
        }
        const session = await getClientSession();
        if (!session?.access_token) {
          showToast('error', 'Oturum açmanız gerekiyor.');
          return;
        }

        const response =
          importResult.source === 'bundle' && formData.importBundleFile
            ? await (() => {
                const bundleFormData = new FormData();
                bundleFormData.set('file', formData.importBundleFile as File);
                return fetch('/api/import-questions-bundle', {
                  method: 'POST',
                  body: bundleFormData,
                  headers: {
                    Authorization: `Bearer ${session.access_token}`,
                  },
                });
              })()
            : importResult.source === 'bundle' && formData.importBundleUrl
              ? await fetch('/api/import-questions-bundle', {
                  method: 'POST',
                  headers: {
                    Authorization: `Bearer ${session.access_token}`,
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    bundle_url: formData.importBundleUrl,
                  }),
                })
              : await fetch('/api/import-questions', {
                  method: 'POST',
                  headers: {
                    Authorization: `Bearer ${session.access_token}`,
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    meta: importResult.meta,
                    questions: importResult.valid,
                  }),
                });
        const payload = await response.json();

        if (response.ok) {
          await loadData();
          showToast('success', 'Test ve sorular başarıyla kaydedildi.');
          completedSuccessfully = true;
        } else {
          showToast(
            'error',
            'Kayıt başarısız: ' +
              (payload.error?.message || 'Bilinmeyen bir hata oluştu.'),
          );
        }
      }

      if (!completedSuccessfully) {
        return;
      }

      scheduleModalSuccessReset();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditUserSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      if (editingUser) {
        const { error } = await updateAdminUser(editingUser.id, {
          grade: formData.grade,
          name: formData.name,
        });

        if (error) {
          throw error;
        }

        await loadData();
        scheduleModalSuccessReset();
      }
    } catch (error) {
      log.error('Kullanıcı güncellenemedi', error);
      showToast('error', `Kullanıcı güncellenemedi: ${getErrorMessage(error)}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendDocSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      const selectedStudentUser = studentUsers.find(
        (currentUser) => currentUser.id === formData.student_id,
      );

      const { data, error } = await createAdminSharedDocument({
        document_id: selectedDoc?.id || formData.document_id,
        document_title: selectedDoc?.title || formData.document_title,
        document_type: selectedDoc?.type || 'document',
        file_url: selectedDoc?.file_url || formData.file_url,
        student_email: selectedStudentUser?.email || '',
        student_id: formData.student_id,
        student_name: selectedStudentUser?.name || 'Öğrenci',
      });

      if (error) {
        throw error;
      }

      if (data) {
        setSharedDocs([data, ...sharedDocs]);
        scheduleModalSuccessReset();
      }
    } catch (error) {
      log.error('Belge gönderilemedi', error);
      showToast('error', `Belge gönderilemedi: ${getErrorMessage(error)}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdminMessageSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!adminMsgRecipient) {
      return;
    }

    setIsSubmitting(true);
    let serverRejected = false;

    try {
      const session = await getClientSession();
      if (!session?.access_token) {
        throw new Error('Oturum açmanız gerekiyor.');
      }
      const response = await fetch('/api/admin-message', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image_url: adminMsgImageUrl || null,
          message: adminMsgText,
          sender_id: 'admin',
          sender_name: 'Uğur Hoca',
          student_id: adminMsgRecipient.id,
          student_name: adminMsgRecipient.name,
          title: adminMsgTitle || "Uğur Hoca'dan Mesaj",
        }),
      });
      const body = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!response.ok) {
        serverRejected =
          typeof response.status !== 'number' ||
          (response.status >= 400 && response.status < 600);
        throw new Error(body?.error || 'Mesaj gönderilemedi.');
      }

      setIsSubmitting(false);
      scheduleModalSuccessReset();
    } catch (error) {
      if (serverRejected) {
        if (isSafeStorageObjectPath(adminMsgImageUrl)) {
          await cleanupSupportAttachments([adminMsgImageUrl]);
        }
        setAdminMsgImageUrl('');
        setAdminMsgImagePreview(null);
      }
      setIsSubmitting(false);
      showToast('error', `Mesaj gönderilemedi: ${getErrorMessage(error)}`);
    }
  };

  const handleEditDocumentSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      if (!editingDoc) {
        return;
      }

      const { error } = await updateAdminDocument(editingDoc.id, {
        answer_key_text: formData.answer_key_text || null,
        description: formData.description,
        file_url: formData.file_url,
        grade: formData.grades,
        learning_outcome: formData.learning_outcome || null,
        solution_url: formData.solution_url || null,
        title: formData.title,
        type: formData.type,
        video_url: formData.video_url,
        worksheet_order: formData.worksheet_order || null,
      });

      if (error) {
        throw error;
      }

      setDocuments(
        documents.map((document) =>
          document.id === editingDoc.id
            ? {
                ...document,
                answer_key_text:
                  formData.answer_key_text ?? document.answer_key_text,
                description:
                  formData.description ?? document.description ?? null,
                file_url: formData.file_url ?? document.file_url ?? null,
                grade: formData.grades ?? document.grade,
                learning_outcome:
                  formData.learning_outcome ??
                  document.learning_outcome ??
                  null,
                solution_url:
                  formData.solution_url ?? document.solution_url ?? null,
                title: formData.title ?? document.title,
                type: formData.type ?? document.type,
                video_url: formData.video_url ?? document.video_url ?? null,
                worksheet_order:
                  formData.worksheet_order ?? document.worksheet_order ?? null,
              }
            : document,
        ),
      );
      scheduleModalSuccessReset();
    } catch (error) {
      log.error('Belge güncellenemedi', error);
      showToast('error', `Belge güncellenemedi: ${getErrorMessage(error)}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    handleAdminMessageSubmit,
    handleEditDocumentSubmit,
    handleEditUserSubmit,
    handleSendDocSubmit,
    handleSubmit,
  };
}

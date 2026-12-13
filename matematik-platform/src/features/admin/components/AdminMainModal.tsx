'use client';

import { motion } from 'framer-motion';
import {
  useEffect,
  useRef,
  type ChangeEvent,
  type Dispatch,
  type SetStateAction,
} from 'react';
import { X } from 'lucide-react';
import { useToast } from '@/components/Toast';
import { getErrorMessage } from '@/lib/error-utils';
import { createLogger } from '@/lib/logger';
import { useAccessibleModal } from '@/hooks/useAccessibleModal';
import { supabase } from '@/lib/supabase/client';
import AdminEditDocumentForm from '@/features/admin/components/modal/AdminEditDocumentForm';
import AdminEditUserForm from '@/features/admin/components/modal/AdminEditUserForm';
import AdminGenericContentForm from '@/features/admin/components/modal/AdminGenericContentForm';
import AdminMessageForm from '@/features/admin/components/modal/AdminMessageForm';
import AdminModalSuccessState from '@/features/admin/components/modal/AdminModalSuccessState';
import AdminSendDocumentForm from '@/features/admin/components/modal/AdminSendDocumentForm';
import {
  cleanupSupportAttachments,
  uploadSupportFiles,
} from '@/features/home/queries';
import { isSafeStorageObjectPath } from '@/lib/storage/private-files';
import {
  getModalTitle,
  type AdminFormUpdate,
  type AdminModalSubmitHandler,
} from '@/features/admin/components/modal/shared';
import type {
  AdminDocument as Document,
  AdminFormState,
  AdminModalType,
  AdminUser,
} from '@/features/admin/types';

const log = createLogger('admin-main-modal');

type AdminMainModalProps = {
  adminMsgImagePreview: string | null;
  adminMsgRecipient: AdminUser | null;
  adminMsgText: string;
  adminMsgTitle: string;
  documents: Document[];
  editingDoc: Document | null;
  editingUser: AdminUser | null;
  formData: AdminFormState;
  isSubmitting: boolean;
  modalType: AdminModalType;
  onAdminMessageSubmit: AdminModalSubmitHandler;
  onClose: () => void;
  onEditDocumentSubmit: AdminModalSubmitHandler;
  onEditUserSubmit: AdminModalSubmitHandler;
  onGenericSubmit: AdminModalSubmitHandler;
  onSendDocSubmit: AdminModalSubmitHandler;
  selectedDoc: Document | null;
  setAdminMsgImagePreview: Dispatch<SetStateAction<string | null>>;
  setAdminMsgImageUrl: Dispatch<SetStateAction<string>>;
  setAdminMsgText: Dispatch<SetStateAction<string>>;
  setAdminMsgTitle: Dispatch<SetStateAction<string>>;
  setFormData: Dispatch<SetStateAction<AdminFormState>>;
  setIsSubmitting: Dispatch<SetStateAction<boolean>>;
  setSelectedDoc: Dispatch<SetStateAction<Document | null>>;
  studentUsers: AdminUser[];
  success: boolean;
};

export default function AdminMainModal({
  adminMsgImagePreview,
  adminMsgRecipient,
  adminMsgText,
  adminMsgTitle,
  documents,
  editingDoc,
  editingUser,
  formData,
  isSubmitting,
  modalType,
  onAdminMessageSubmit,
  onClose,
  onEditDocumentSubmit,
  onEditUserSubmit,
  onGenericSubmit,
  onSendDocSubmit,
  selectedDoc,
  setAdminMsgImagePreview,
  setAdminMsgImageUrl,
  setAdminMsgText,
  setAdminMsgTitle,
  setFormData,
  setIsSubmitting,
  setSelectedDoc,
  studentUsers,
  success,
}: AdminMainModalProps) {
  const { showToast } = useToast();
  const modalRef = useAccessibleModal<HTMLDivElement>(true, onClose);
  const uploadedAdminImagePathRef = useRef('');

  useEffect(() => {
    if (!adminMsgImagePreview) {
      uploadedAdminImagePathRef.current = '';
    }
  }, [adminMsgImagePreview]);

  const updateFormData: AdminFormUpdate = (nextValue) => {
    setFormData((current) => ({ ...current, ...nextValue }));
  };

  const handleDocumentSelect = (documentId: string) => {
    const nextDocument =
      documents.find((document) => document.id === documentId) ?? null;
    updateFormData({ document_id: documentId });
    setSelectedDoc(nextDocument);
  };

  const clearAdminMessageImage = () => {
    const previousPath = uploadedAdminImagePathRef.current;
    uploadedAdminImagePathRef.current = '';
    if (isSafeStorageObjectPath(previousPath)) {
      void cleanupSupportAttachments([previousPath]);
    }
    setAdminMsgImageUrl('');
    setAdminMsgImagePreview(null);
  };

  const handleAdminMessageImageUpload = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!adminMsgRecipient?.id) {
      showToast('error', 'Önce alıcı öğrenciyi seçin.');
      return;
    }

    try {
      const previousPath = uploadedAdminImagePathRef.current;
      const [uploadedImage] = await uploadSupportFiles([file], {
        imagesOnly: true,
        ownerUserId: adminMsgRecipient.id,
      });
      if (
        previousPath &&
        previousPath !== uploadedImage.path &&
        isSafeStorageObjectPath(previousPath)
      ) {
        void cleanupSupportAttachments([previousPath]);
      }
      uploadedAdminImagePathRef.current = uploadedImage.path;
      setAdminMsgImageUrl(uploadedImage.path);
      setAdminMsgImagePreview(URL.createObjectURL(file));
    } catch (error) {
      showToast(
        'error',
        error instanceof Error ? error.message : 'Resim yüklenemedi.',
      );
      return;
    }
  };

  const handleQuestionImportUpload = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Önizleme parse'u tarayıcıda yapılır: devasa dosyayı exceljs/jszip'e
    // vermeden önce kapıda çevir (tarayıcı kilitlenmesin).
    const maxBytes = file.name.toLowerCase().endsWith('.zip')
      ? 20 * 1024 * 1024
      : 5 * 1024 * 1024;
    if (file.size > maxBytes) {
      showToast(
        'error',
        `Dosya çok büyük (en fazla ${maxBytes / 1024 / 1024} MB).`,
      );
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const { parseExcelFile, parseQuizBundleFile } =
        await import('@/lib/question-import');
      const isBundle = file.name.toLowerCase().endsWith('.zip');
      const result = isBundle
        ? await parseQuizBundleFile(buffer, {
            createPreviewUrls: true,
            fileName: file.name,
          })
        : await parseExcelFile(buffer);

      updateFormData({
        importBundleFile: isBundle ? file : null,
        importBundleUrl: '',
        importMode: result.source,
        importResult: result,
      });
    } catch (error) {
      showToast('error', `Import dosyası okunamadı: ${getErrorMessage(error)}`);
    }
  };

  const handleQuestionImportFromUrl = async (bundleUrl: string) => {
    const normalizedUrl = bundleUrl.trim();
    if (!normalizedUrl) {
      showToast('warning', 'Önce geçerli bir ZIP linki girin.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/import-questions-bundle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bundle_url: normalizedUrl, preview: true }),
      });
      const payload = (await response.json().catch(() => null)) as {
        data?: { importResult?: unknown };
        error?: { message?: string };
      } | null;
      if (!response.ok || !payload?.data?.importResult) {
        throw new Error(payload?.error?.message || 'ZIP linki işlenemedi.');
      }

      const importResult = payload.data
        .importResult as AdminFormState['importResult'];
      updateFormData({
        importBundleFile: null,
        importBundleUrl: normalizedUrl,
        importMode: importResult?.source,
        importResult,
      });
      showToast('success', 'ZIP linki başarıyla işlendi.');
    } catch (error) {
      showToast('error', `ZIP linki işlenemedi: ${getErrorMessage(error)}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDocumentUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsSubmitting(true);

    try {
      const fileName = `${Date.now()}_${file.name}`;
      const { error } = await supabase.storage
        .from('documents')
        .upload(fileName, file);

      if (error) {
        showToast('error', `Dosya yüklenemedi: ${error.message}`);
        return;
      }

      const { data: urlData } = supabase.storage
        .from('documents')
        .getPublicUrl(fileName);
      updateFormData({
        file_name: file.name,
        file_url: urlData.publicUrl,
      });
    } catch (error) {
      log.error('Belge yüklenemedi', error);
      showToast('error', `Dosya yüklenemedi: ${getErrorMessage(error)}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleDocumentGrade = (grade: number | 'Mezun', checked: boolean) => {
    const grades = formData.grades || [];

    if (checked) {
      updateFormData({ grades: [...grades, grade] });
      return;
    }

    updateFormData({
      grades: grades.filter((currentGrade) => currentGrade !== grade),
    });
  };

  const renderBody = () => {
    if (success) {
      return <AdminModalSuccessState modalType={modalType} />;
    }

    switch (modalType) {
      case 'editUser':
        return (
          <AdminEditUserForm
            editingUser={editingUser}
            formData={formData}
            isSubmitting={isSubmitting}
            onSubmit={onEditUserSubmit}
            updateFormData={updateFormData}
          />
        );
      case 'sendDoc':
        return (
          <AdminSendDocumentForm
            documents={documents}
            formData={formData}
            isSubmitting={isSubmitting}
            onDocumentSelect={handleDocumentSelect}
            onSubmit={onSendDocSubmit}
            selectedDoc={selectedDoc}
            studentUsers={studentUsers}
            updateFormData={updateFormData}
          />
        );
      case 'adminMessage':
        return (
          <AdminMessageForm
            adminMsgImagePreview={adminMsgImagePreview}
            adminMsgRecipient={adminMsgRecipient}
            adminMsgText={adminMsgText}
            adminMsgTitle={adminMsgTitle}
            isSubmitting={isSubmitting}
            onClearImage={clearAdminMessageImage}
            onImageUpload={handleAdminMessageImageUpload}
            onSubmit={onAdminMessageSubmit}
            setAdminMsgText={setAdminMsgText}
            setAdminMsgTitle={setAdminMsgTitle}
          />
        );
      case 'editDocument':
        return (
          <AdminEditDocumentForm
            editingDoc={editingDoc}
            formData={formData}
            isSubmitting={isSubmitting}
            onSubmit={onEditDocumentSubmit}
            updateFormData={updateFormData}
          />
        );
      default:
        return (
          <AdminGenericContentForm
            formData={formData}
            isSubmitting={isSubmitting}
            modalType={modalType}
            onDocumentUpload={handleDocumentUpload}
            onQuestionImportFromUrl={handleQuestionImportFromUrl}
            onQuestionImportUpload={handleQuestionImportUpload}
            onSubmit={onGenericSubmit}
            onToggleDocumentGrade={toggleDocumentGrade}
            updateFormData={updateFormData}
          />
        );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(event) => event.stopPropagation()}
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-main-modal-title"
        tabIndex={-1}
        className="glass rounded-3xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-6">
          <h2
            id="admin-main-modal-title"
            className="min-w-0 text-2xl font-bold text-primary"
          >
            {getModalTitle(modalType)}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="shrink-0 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {renderBody()}
      </motion.div>
    </motion.div>
  );
}

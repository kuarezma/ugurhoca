'use client';

import { useId, useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import SafeHtml from '@/components/SafeHtml';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/Toast';
import { createLogger } from '@/lib/logger';
import { sanitizeRichTextHtml } from '@/lib/html-sanitize';
import {
  StickyNote,
  Plus,
  Search,
  X,
  Edit2,
  Trash2,
  Pin,
  PinOff,
  Bold,
  Italic,
  Underline,
  Heading1,
  List,
  ListOrdered,
  Link as LinkIcon,
  Folder,
  Clock,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { Note, NoteCategory } from '@/types/index';
import { formatIstanbulDate } from '@/lib/date-format';

interface NotesSectionProps {
  userId: string;
}

const log = createLogger('notes-section');

export default function NotesSection({ userId }: NotesSectionProps) {
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [categories, setCategories] = useState<NoteCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: '',
    tags: [] as string[],
  });
  const [newTag, setNewTag] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [showCategoryInput, setShowCategoryInput] = useState(false);
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [linkDialogValue, setLinkDialogValue] = useState('');
  const savedSelectionRef = useRef<Range | null>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const baseId = useId();
  const titleInputId = `${baseId}-title`;
  const categorySelectId = `${baseId}-category`;
  const newCategoryInputId = `${baseId}-new-category`;
  const contentLabelId = `${baseId}-content-label`;
  const tagInputId = `${baseId}-tag`;

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [notesRes, categoriesRes] = await Promise.all([
        supabase
          .from('notes')
          .select('*')
          .eq('user_id', userId)
          .order('is_pinned', { ascending: false })
          .order('updated_at', { ascending: false }),
        supabase
          .from('note_categories')
          .select('*')
          .eq('user_id', userId)
          .order('name'),
      ]);
      if (notesRes.error || categoriesRes.error) {
        throw notesRes.error || categoriesRes.error;
      }
      if (notesRes.data) {
        setNotes(
          notesRes.data.map((note) => ({
            ...note,
            tags: Array.isArray(note.tags) ? note.tags : [],
          })),
        );
      }
      if (categoriesRes.data) setCategories(categoriesRes.data);
    } catch (error) {
      log.error('Notlar yüklenemedi', error);
      showToast('error', 'Notlar yüklenemedi. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  }, [userId, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const allTags = [...new Set(notes.flatMap((n) => n.tags))].filter(Boolean);

  const filteredNotes = notes.filter((note) => {
    const matchesSearch =
      note.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      !selectedCategory || note.category === selectedCategory;
    const matchesTag = !selectedTag || note.tags.includes(selectedTag);
    return matchesSearch && matchesCategory && matchesTag;
  });

  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
  };

  const handleOpenModal = (note?: Note) => {
    if (note) {
      setEditingNote(note);
      setFormData({
        title: note.title || '',
        content: note.content,
        category: note.category || '',
        tags: note.tags || [],
      });
    } else {
      setEditingNote(null);
      setFormData({ title: '', content: '', category: '', tags: [] });
    }
    setShowModal(true);
    setShowCategoryInput(false);
    setNewCategory('');
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingNote(null);
    setFormData({ title: '', content: '', category: '', tags: [] });
    setNewCategory('');
    setShowCategoryInput(false);
  };

  useEffect(() => {
    if (!showModal) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleCloseModal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [showModal]);

  const handleSave = async () => {
    if (saving) return;
    const content = editorRef.current?.innerHTML || '';

    setSaving(true);
    try {
      if (
        showCategoryInput &&
        newCategory &&
        !categories.find((c) => c.name === newCategory)
      ) {
        const { error } = await supabase.from('note_categories').insert({
          user_id: userId,
          name: newCategory,
        });
        if (error) throw error;
        setCategories((prev) =>
          prev.some((c) => c.name === newCategory)
            ? prev
            : [
                ...prev,
                {
                  id: `temp-${Date.now()}`,
                  user_id: userId,
                  name: newCategory,
                  color: '#8b5cf6',
                  created_at: new Date().toISOString(),
                },
              ],
        );
        setShowCategoryInput(false);
        setNewCategory('');
      }

      const noteResult = editingNote
        ? await supabase
            .from('notes')
            .update({
              title: formData.title || null,
              content,
              category: formData.category || null,
              tags: formData.tags,
              updated_at: new Date().toISOString(),
            })
            .eq('id', editingNote.id)
        : await supabase.from('notes').insert({
            user_id: userId,
            title: formData.title || null,
            content,
            category: formData.category || null,
            tags: formData.tags,
          });
      if (noteResult.error) throw noteResult.error;

      handleCloseModal();
      void loadData();
    } catch (error) {
      log.error('Not kaydedilemedi', error);
      showToast('error', 'Not kaydedilemedi. Lütfen tekrar deneyin.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from('notes').delete().eq('id', id);
      if (error) throw error;
      setPendingDeleteId(null);
      void loadData();
    } catch (error) {
      log.error('Not silinemedi', error);
      showToast('error', 'Not silinemedi. Lütfen tekrar deneyin.');
    }
  };

  const handleTogglePin = async (note: Note) => {
    try {
      const { error } = await supabase
        .from('notes')
        .update({ is_pinned: !note.is_pinned })
        .eq('id', note.id);
      if (error) throw error;
      void loadData();
    } catch (error) {
      log.error('Not sabitleme durumu güncellenemedi', error);
      showToast('error', 'Not güncellenemedi. Lütfen tekrar deneyin.');
    }
  };

  const addTag = () => {
    if (newTag && !formData.tags.includes(newTag)) {
      setFormData({ ...formData, tags: [...formData.tags, newTag] });
      setNewTag('');
    }
  };

  const removeTag = (tag: string) => {
    setFormData({ ...formData, tags: formData.tags.filter((t) => t !== tag) });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <StickyNote className="w-6 h-6 text-purple-600 dark:text-purple-400" />
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Notlarım
          </h2>
          <span className="px-2 py-0.5 bg-purple-500/20 text-purple-700 dark:text-purple-300 text-sm rounded-full">
            {filteredNotes.length}
          </span>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-colors bg-brand-primary hover:bg-brand-primary-soft text-slate-950 dark:text-slate-950 shadow-btn-3d-green active:translate-y-1 active:shadow-none"
        >
          <Plus className="w-4 h-4" />
          Yeni Not
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Notlarda ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-purple-500/50"
          />
        </div>

        {categories.length > 0 && (
          <select
            value={selectedCategory || ''}
            onChange={(e) => setSelectedCategory(e.target.value || null)}
            className="px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:border-purple-500/50"
          >
            <option value="">Tüm Kategoriler</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        )}

        {allTags.length > 0 && (
          <select
            value={selectedTag || ''}
            onChange={(e) => setSelectedTag(e.target.value || null)}
            className="px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:border-purple-500/50"
          >
            <option value="">Tüm Etiketler</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        )}
      </div>

      {filteredNotes.length === 0 ? (
        <div className="text-center py-12">
          <StickyNote className="w-16 h-16 mx-auto mb-4 text-slate-400 dark:text-slate-600" />
          <p className="text-slate-500 dark:text-slate-400">
            {searchQuery || selectedCategory || selectedTag
              ? 'Arama sonucu bulunamadı'
              : 'Henüz not eklemediniz'}
          </p>
          {!searchQuery && !selectedCategory && !selectedTag && (
            <button
              onClick={() => handleOpenModal()}
              className="mt-4 px-4 py-2 rounded-xl font-medium transition-colors bg-brand-primary hover:bg-brand-primary-soft text-slate-950 dark:text-slate-950 shadow-btn-3d-green active:translate-y-1 active:shadow-none"
            >
              İlk notunu ekle
            </button>
          )}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredNotes.map((note) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-4 hover:border-purple-500/40 dark:hover:bg-white/10 shadow-sm dark:shadow-none transition-all group"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="font-display min-w-0 text-slate-900 dark:text-white font-semibold truncate flex-1">
                  {note.title || 'Başlıksız Not'}
                </h3>
                {pendingDeleteId === note.id ? (
                  <div className="flex shrink-0 items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-xs">
                    <span className="font-semibold text-red-600 dark:text-red-400">
                      Sil?
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDelete(note.id)}
                      className="rounded px-1.5 py-0.5 font-bold text-red-700 dark:text-red-300 hover:bg-red-500/20 transition-colors"
                    >
                      Evet
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDeleteId(null)}
                      className="rounded px-1.5 py-0.5 font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
                    >
                      İptal
                    </button>
                  </div>
                ) : (
                  <div className="flex shrink-0 items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleTogglePin(note)}
                      className="p-1.5 hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg transition-colors"
                      title={note.is_pinned ? 'Sabitlemeyi kaldır' : 'Sabitle'}
                    >
                      {note.is_pinned ? (
                        <PinOff className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                      ) : (
                        <Pin className="w-4 h-4 text-slate-400" />
                      )}
                    </button>
                    <button
                      onClick={() => handleOpenModal(note)}
                      className="p-1.5 hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg transition-colors"
                    >
                      <Edit2 className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                    </button>
                    <button
                      onClick={() => setPendingDeleteId(note.id)}
                      className="p-1.5 hover:bg-red-500/20 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-red-500 dark:text-red-400" />
                    </button>
                  </div>
                )}
              </div>

              {note.category && (
                <div className="flex items-center gap-1 mb-2">
                  <Folder className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                  <span className="text-xs text-purple-700 dark:text-purple-300 font-medium">
                    {note.category}
                  </span>
                </div>
              )}

              <SafeHtml
                className="text-slate-700 dark:text-slate-300 text-sm line-clamp-4 prose prose-sm dark:prose-invert max-w-none mb-3 [&>ul]:list-disc [&>ol]:list-decimal [&>li]:ml-4"
                html={note.content}
              />

              {note.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {note.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700/50 text-slate-700 dark:text-slate-300 text-xs rounded-full border border-slate-200 dark:border-transparent"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Clock className="w-3 h-3" />
                {formatIstanbulDate(note.updated_at)}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          >
            <button
              type="button"
              aria-label="Not penceresini kapat"
              onClick={handleCloseModal}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.96, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 12 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="notes-modal-title"
              className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl"
            >
              <div className="sticky top-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between">
                <h3
                  id="notes-modal-title"
                  className="font-display text-xl font-bold text-slate-900 dark:text-white"
                >
                  {editingNote ? 'Notu Düzenle' : 'Yeni Not'}
                </h3>
                <button
                  onClick={handleCloseModal}
                  aria-label="Not düzenleme penceresini kapat"
                  className="p-2 hover:bg-slate-100 dark:hover:bg-white/10 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                </button>
              </div>

              <div className="p-4 space-y-4">
                <div>
                  <label
                    htmlFor={titleInputId}
                    className="block text-sm text-slate-600 dark:text-slate-400 mb-2 font-medium"
                  >
                    Başlık
                  </label>
                  <input
                    id={titleInputId}
                    type="text"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    placeholder="Not başlığı..."
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-purple-500/50"
                  />
                </div>

                <div>
                  <label
                    htmlFor={
                      showCategoryInput ? newCategoryInputId : categorySelectId
                    }
                    className="block text-sm text-slate-600 dark:text-slate-400 mb-2 font-medium"
                  >
                    Kategori
                  </label>
                  {showCategoryInput ? (
                    <div className="flex gap-2">
                      <input
                        id={newCategoryInputId}
                        type="text"
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        placeholder="Yeni kategori..."
                        className="flex-1 px-4 py-2 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-purple-500/50"
                      />
                      <button
                        onClick={() => {
                          if (newCategory) {
                            setFormData({ ...formData, category: newCategory });
                            setShowCategoryInput(false);
                          }
                        }}
                        className="px-4 py-2 rounded-xl transition-colors bg-brand-primary hover:bg-brand-primary-soft text-slate-950 dark:text-slate-950 shadow-btn-3d-green active:translate-y-1 active:shadow-none"
                      >
                        Ekle
                      </button>
                      <button
                        onClick={() => setShowCategoryInput(false)}
                        className="px-4 py-2 bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-200 dark:hover:bg-white/15 transition-colors"
                      >
                        İptal
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <select
                        id={categorySelectId}
                        value={formData.category}
                        onChange={(e) =>
                          setFormData({ ...formData, category: e.target.value })
                        }
                        className="flex-1 px-4 py-2 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-purple-500/50"
                      >
                        <option value="">Kategori seç...</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.name}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => setShowCategoryInput(true)}
                        className="px-4 py-2 bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-white rounded-xl hover:bg-slate-200 dark:hover:bg-white/15 transition-colors flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        Yeni
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <span
                    id={contentLabelId}
                    className="block text-sm text-slate-600 dark:text-slate-400 mb-2 font-medium"
                  >
                    İçerik
                  </span>
                  <div
                    role="group"
                    aria-labelledby={contentLabelId}
                    className="border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden"
                  >
                    <div className="flex flex-wrap gap-1 p-2 bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/10">
                      <ToolbarButton
                        icon={Bold}
                        title="Kalın"
                        onClick={() => execCommand('bold')}
                      />
                      <ToolbarButton
                        icon={Italic}
                        title="İtalik"
                        onClick={() => execCommand('italic')}
                      />
                      <ToolbarButton
                        icon={Underline}
                        title="Altı çizili"
                        onClick={() => execCommand('underline')}
                      />
                      <div className="w-px h-6 bg-slate-200 dark:bg-white/10 mx-1" />
                      <ToolbarButton
                        icon={Heading1}
                        title="Başlık"
                        onClick={() => execCommand('formatBlock', 'h1')}
                      />
                      <div className="w-px h-6 bg-slate-200 dark:bg-white/10 mx-1" />
                      <ToolbarButton
                        icon={List}
                        title="Liste"
                        onClick={() => execCommand('insertUnorderedList')}
                      />
                      <ToolbarButton
                        icon={ListOrdered}
                        title="Numaralı Liste"
                        onClick={() => execCommand('insertOrderedList')}
                      />
                      <div className="w-px h-6 bg-slate-200 dark:bg-white/10 mx-1" />
                      <ToolbarButton
                        icon={LinkIcon}
                        title="Bağlantı"
                        onClick={() => {
                          const selection = window.getSelection();
                          savedSelectionRef.current =
                            selection && selection.rangeCount > 0
                              ? selection.getRangeAt(0).cloneRange()
                              : null;
                          setLinkDialogValue('');
                          setLinkDialogOpen(true);
                        }}
                      />
                    </div>
                    <div
                      ref={editorRef}
                      contentEditable
                      suppressContentEditableWarning
                      onInput={(e) =>
                        setFormData({
                          ...formData,
                          content: e.currentTarget.innerHTML,
                        })
                      }
                      className="min-h-[200px] p-4 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none prose prose-sm dark:prose-invert max-w-none [&>h1]:text-2xl [&>h1]:font-bold [&>ul]:list-disc [&>ol]:list-decimal [&>li]:ml-4 [&>a]:text-purple-600 dark:[&>a]:text-purple-400 [&>a]:underline"
                      style={{ whiteSpace: 'pre-wrap' }}
                      dangerouslySetInnerHTML={{
                        __html: editingNote
                          ? sanitizeRichTextHtml(editingNote.content)
                          : '',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor={tagInputId}
                    className="block text-sm text-slate-600 dark:text-slate-400 mb-2 font-medium"
                  >
                    Etiketler
                  </label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {formData.tags.map((tag) => (
                      <span
                        key={tag}
                        className="flex items-center gap-1 px-2 py-1 bg-purple-500/20 text-purple-700 dark:text-purple-300 text-sm rounded-lg"
                      >
                        #{tag}
                        <button
                          onClick={() => removeTag(tag)}
                          className="hover:text-purple-900 dark:hover:text-white"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      id={tagInputId}
                      type="text"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === 'Enter' && (e.preventDefault(), addTag())
                      }
                      placeholder="Etiket ekle..."
                      className="flex-1 px-4 py-2 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-purple-500/50"
                    />
                    <button
                      onClick={addTag}
                      className="px-4 py-2 bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-white rounded-xl hover:bg-slate-200 dark:hover:bg-white/15 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="sticky bottom-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 p-4 flex justify-end gap-3">
                <button
                  onClick={handleCloseModal}
                  className="px-6 py-2 bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-white rounded-xl hover:bg-slate-200 dark:hover:bg-white/15 transition-colors"
                >
                  İptal
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="px-6 py-2 rounded-xl transition-colors font-medium disabled:opacity-50 bg-brand-primary hover:bg-brand-primary-soft text-slate-950 dark:text-slate-950 shadow-btn-3d-green active:translate-y-1 active:shadow-none"
                >
                  {editingNote ? 'Güncelle' : 'Kaydet'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Modal
        open={linkDialogOpen}
        onClose={() => setLinkDialogOpen(false)}
        title="Bağlantı ekle"
        description="Seçili metne eklenecek bağlantı adresini girin."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setLinkDialogOpen(false)}>
              Vazgeç
            </Button>
            <Button
              onClick={() => {
                const url = linkDialogValue.trim();
                if (!url) return;
                editorRef.current?.focus();
                const range = savedSelectionRef.current;
                const selection = window.getSelection();
                if (range && selection) {
                  selection.removeAllRanges();
                  selection.addRange(range);
                }
                execCommand('createLink', url);
                setLinkDialogOpen(false);
              }}
            >
              Ekle
            </Button>
          </>
        }
      >
        <Input
          type="url"
          label="Bağlantı URL'si"
          placeholder="https://örnek.com"
          // eslint-disable-next-line jsx-a11y/no-autofocus -- modal açıldığında URL girişi için otomatik odak
          autoFocus
          value={linkDialogValue}
          onChange={(event) => setLinkDialogValue(event.target.value)}
        />
      </Modal>
    </div>
  );
}

function ToolbarButton({
  icon: Icon,
  title,
  onClick,
}: {
  icon: LucideIcon;
  title: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

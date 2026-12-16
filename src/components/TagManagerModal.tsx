import { useState } from 'react';
import { Plus, Tag, Trash2, X } from 'lucide-react';
import type { TagCategory, TagDefinition } from '../types/gform';

interface TagManagerModalProps {
  isOpen: boolean;
  tags: TagDefinition[];
  onAddTag: (tag: TagDefinition) => void;
  onDeleteTag: (tagId: string) => void;
  onClose: () => void;
}

const COLOR_OPTIONS = [
  { key: 'rose', label: 'Rose', dot: 'bg-rose-500' },
  { key: 'emerald', label: 'Emerald', dot: 'bg-emerald-500' },
  { key: 'amber', label: 'Amber', dot: 'bg-amber-500' },
  { key: 'sky', label: 'Sky', dot: 'bg-sky-500' },
  { key: 'violet', label: 'Violet', dot: 'bg-violet-500' },
  { key: 'teal', label: 'Teal', dot: 'bg-teal-500' },
];

export function TagManagerModal({
  isOpen,
  tags,
  onAddTag,
  onDeleteTag,
  onClose,
}: TagManagerModalProps) {
  const [label, setLabel] = useState('');
  const [category, setCategory] = useState<TagCategory>('subject');
  const [color, setColor] = useState('emerald');

  if (!isOpen) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = label.trim();
    if (!trimmed) return;
    onAddTag({
      id: `tag-${Date.now()}`,
      label: trimmed,
      category,
      color,
    });
    setLabel('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-sm dark:bg-black/75">
      <div className="animate-modal-pop w-full max-w-md rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-sm font-semibold text-stone-900 dark:text-white">
              Manage Smart Tags
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <form onSubmit={handleCreate} className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. CS-101, Sem 4"
                className="rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-xs text-stone-900 placeholder-stone-400 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white dark:placeholder-zinc-500"
                required
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TagCategory)}
                className="rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-xs text-stone-800 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
              >
                <option value="subject">Subject</option>
                <option value="batch">Class / Batch</option>
                <option value="semester">Semester</option>
                <option value="custom">Custom</option>
              </select>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {COLOR_OPTIONS.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => setColor(c.key)}
                    className={`h-5 w-5 rounded-full ${c.dot} transition ${
                      color === c.key
                        ? 'ring-2 ring-stone-900 ring-offset-2 ring-offset-white dark:ring-white dark:ring-offset-zinc-900'
                        : 'opacity-55 hover:opacity-100'
                    }`}
                    title={c.label}
                  />
                ))}
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                <Plus className="h-3.5 w-3.5" /> Add Tag
              </button>
            </div>
          </form>

          <div className="max-h-56 space-y-1.5 overflow-y-auto border-t border-stone-200 pt-3 dark:border-zinc-800">
            {tags.map((tag) => (
              <div
                key={tag.id}
                className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950/60"
              >
                <div className="flex items-center gap-2">
                  <span className="font-medium text-stone-800 dark:text-zinc-200">
                    {tag.label}
                  </span>
                  <span className="rounded bg-stone-200 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-stone-600 dark:bg-zinc-800 dark:text-zinc-400">
                    {tag.category}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteTag(tag.id)}
                  className="rounded p-1 text-stone-400 hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-rose-400"
                  title="Delete tag"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

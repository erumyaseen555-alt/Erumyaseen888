import React from 'react';
import {
  Check,
  Download,
  FileText,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {
  ArchiveItem,
  findCategory,
  findSubfolder,
  formatFileSize,
} from '../shared/folderSchema';

interface FilePreviewModalProps {
  item: ArchiveItem | null;
  onClose: () => void;
  onUpdated: (item: ArchiveItem) => void;
  onDeleted: (item: ArchiveItem) => Promise<void>;
}

export function FilePreviewModal({
  item,
  onClose,
  onUpdated,
  onDeleted,
}: FilePreviewModalProps) {
  const [title, setTitle] = React.useState('');
  const [personName, setPersonName] = React.useState('');
  const [referenceNumber, setReferenceNumber] = React.useState('');
  const [recordDate, setRecordDate] = React.useState('');
  const [notes, setNotes] = React.useState('');
  const [saving, setSaving] = React.useState(false);
  const [savedFlag, setSavedFlag] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [imgError, setImgError] = React.useState(false);

  React.useEffect(() => {
    if (item) {
      setTitle(item.title);
      setPersonName(item.personName);
      setReferenceNumber(item.referenceNumber);
      setRecordDate(item.recordDate);
      setNotes(item.notes);
      setSavedFlag(false);
      setConfirmDelete(false);
      setImgError(false);
    }
  }, [item]);

  if (!item) return null;

  const category = findCategory(item.category);
  const subfolder = findSubfolder(item.category, item.subfolder);
  const isPdf =
    item.mimeType === 'application/pdf' ||
    item.fileName.toLowerCase().endsWith('.pdf');

  const downloadUrl = item.fileUrl.startsWith('/api/storage-file/')
    ? `${item.fileUrl}?download=1`
    : item.fileUrl;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/files/${encodeURIComponent(item.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          personName,
          referenceNumber,
          recordDate,
          notes,
        }),
      });
      const data = await res.json();
      if (res.ok && data.item) {
        onUpdated(data.item);
        setSavedFlag(true);
        setTimeout(() => setSavedFlag(false), 1800);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-5xl max-h-[92vh] overflow-hidden shadow-2xl flex flex-col">
        {/* Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 shrink-0">
          <div className="min-w-0 pr-4">
            <h2
              id="preview-modal-title"
              className="text-base font-semibold text-slate-900 truncate"
            >
              {item.title}
            </h2>
            <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5 truncate">
              <span>{category?.label}</span>
              <span aria-hidden="true">/</span>
              <span>{subfolder?.label}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{formatFileSize(item.fileSize)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={downloadUrl}
              download={item.fileName}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content Split */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Media Preview Area */}
          <div className="lg:col-span-7 bg-slate-100 flex items-center justify-center p-6 min-h-[320px] border-b lg:border-b-0 lg:border-r border-slate-200">
            {item.mediaKind === 'image' && !imgError ? (
              <img
                src={item.fileUrl}
                alt={item.title}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="max-h-[65vh] w-auto rounded-lg border border-slate-200 bg-white object-contain"
              />
            ) : isPdf ? (
              <iframe
                src={item.fileUrl}
                title={item.title}
                className="w-full h-[62vh] rounded-lg border border-slate-200 bg-white"
              />
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center max-w-sm">
                <div className="mx-auto h-14 w-14 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-[#0F4C81] mb-3">
                  <FileText className="h-7 w-7" />
                </div>
                <div className="text-sm font-semibold text-slate-900 break-all">
                  {item.fileName}
                </div>
                <div className="mt-1 text-xs font-mono text-slate-500">
                  {item.mimeType} · {formatFileSize(item.fileSize)}
                </div>
                <a
                  href={downloadUrl}
                  download={item.fileName}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#0F4C81] hover:bg-[#0B3A63] rounded-lg transition-colors"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Document</span>
                </a>
              </div>
            )}
          </div>

          {/* Metadata Inspector & Edit Form */}
          <form
            onSubmit={handleSave}
            className="lg:col-span-5 p-6 flex flex-col justify-between space-y-5 bg-white"
          >
            <div className="space-y-4">
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs space-y-1">
                <div className="text-slate-500">Storage Location</div>
                <div className="font-mono text-slate-800 break-all">
                  {item.storagePath}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Record Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full h-9 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {subfolder?.primaryFieldLabel ?? 'Person / Subject'}
                </label>
                <input
                  type="text"
                  value={personName}
                  onChange={(e) => setPersonName(e.target.value)}
                  className="w-full h-9 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {subfolder?.referenceFieldLabel ?? 'Reference No.'}
                  </label>
                  <input
                    type="text"
                    value={referenceNumber}
                    onChange={(e) => setReferenceNumber(e.target.value)}
                    className="w-full h-9 px-3 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Record Date
                  </label>
                  <input
                    type="date"
                    value={recordDate}
                    onChange={(e) => setRecordDate(e.target.value)}
                    className="w-full h-9 px-3 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Notes
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
              {confirmDelete ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await onDeleted(item);
                      onClose();
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              )}

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0F4C81] hover:bg-[#0B3A63] disabled:opacity-60 rounded-lg transition-colors"
              >
                {savedFlag ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Save className="h-3.5 w-3.5" />
                    <span>{saving ? 'Saving...' : 'Save Metadata'}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

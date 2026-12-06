import React from 'react';
import { FileText, Upload, X } from 'lucide-react';
import {
  ARCHIVE_CATEGORIES,
  ArchiveItem,
  CategoryId,
  findCategory,
  findSubfolder,
  formatFileSize,
} from '../shared/folderSchema';

interface UploadModalProps {
  open: boolean;
  initialCategoryId?: CategoryId;
  initialSubfolderId?: string;
  onClose: () => void;
  onUploaded: (item: ArchiveItem) => void;
}

export function UploadModal({
  open,
  initialCategoryId = 'students',
  initialSubfolderId = 'photos',
  onClose,
  onUploaded,
}: UploadModalProps) {
  const [categoryId, setCategoryId] = React.useState<CategoryId>(initialCategoryId);
  const [subfolderId, setSubfolderId] = React.useState<string>(initialSubfolderId);
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = React.useState<string | null>(null);
  const [title, setTitle] = React.useState('');
  const [personName, setPersonName] = React.useState('');
  const [referenceNumber, setReferenceNumber] = React.useState('');
  const [recordDate, setRecordDate] = React.useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [notes, setNotes] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [dragOver, setDragOver] = React.useState(false);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (open) {
      setCategoryId(initialCategoryId);
      const cat = findCategory(initialCategoryId) ?? ARCHIVE_CATEGORIES[0];
      const validSub = cat.subfolders.find((s) => s.id === initialSubfolderId);
      setSubfolderId(validSub ? validSub.id : cat.subfolders[0].id);
      setSelectedFile(null);
      setPreviewDataUrl(null);
      setTitle('');
      setPersonName('');
      setReferenceNumber('');
      setNotes('');
      setErrorMsg(null);
      setRecordDate(new Date().toISOString().slice(0, 10));
    }
  }, [open, initialCategoryId, initialSubfolderId]);

  if (!open) return null;

  const currentCategory = findCategory(categoryId) ?? ARCHIVE_CATEGORIES[0];
  const currentSubfolder =
    findSubfolder(categoryId, subfolderId) ?? currentCategory.subfolders[0];

  const handleCategoryChange = (nextCatId: CategoryId) => {
    setCategoryId(nextCatId);
    const cat = findCategory(nextCatId) ?? ARCHIVE_CATEGORIES[0];
    setSubfolderId(cat.subfolders[0].id);
    setSelectedFile(null);
    setPreviewDataUrl(null);
    setErrorMsg(null);
  };

  const handleSubfolderChange = (nextSubId: string) => {
    setSubfolderId(nextSubId);
    setSelectedFile(null);
    setPreviewDataUrl(null);
    setErrorMsg(null);
  };

  const handleFilePick = (file: File | null) => {
    setErrorMsg(null);
    if (!file) {
      setSelectedFile(null);
      setPreviewDataUrl(null);
      return;
    }

    const ext = `.${file.name.split('.').pop()?.toLowerCase() ?? ''}`;
    if (!currentSubfolder.allowedExtensions.includes(ext)) {
      setErrorMsg(
        `Unsupported file format (${ext || 'unknown'}). Allowed for ${currentSubfolder.label}: ${currentSubfolder.acceptedFormatsLabel}`
      );
      return;
    }

    setSelectedFile(file);
    if (!title.trim()) {
      const base = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
      setTitle(base);
    }

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        setPreviewDataUrl(typeof reader.result === 'string' ? reader.result : null);
      };
      reader.readAsDataURL(file);
    } else {
      setPreviewDataUrl(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMsg('Please select a photo or document file to upload.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('title', title.trim() || personName.trim() || selectedFile.name);
      formData.append('personName', personName.trim() || title.trim() || 'School Record');
      formData.append('referenceNumber', referenceNumber.trim() || 'N/A');
      formData.append('recordDate', recordDate);
      formData.append('notes', notes.trim());

      const response = await fetch(currentSubfolder.uploadEndpoint, {
        method: 'POST',
        body: formData,
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || 'Upload failed');
      }

      onUploaded(payload.item);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to upload file.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-xl max-h-[92vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 id="upload-modal-title" className="text-lg font-semibold text-slate-900">
              Upload School File
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select target category and subfolder to route the file cleanly.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close upload dialog"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Category & Subfolder Routing */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="upload-category"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Category Folder
              </label>
              <select
                id="upload-category"
                value={categoryId}
                onChange={(e) => handleCategoryChange(e.target.value as CategoryId)}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81] focus:border-[#0F4C81]"
              >
                {ARCHIVE_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="upload-subfolder"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Subfolder ({currentSubfolder.kind === 'image' ? 'Images' : 'Documents'})
              </label>
              <select
                id="upload-subfolder"
                value={currentSubfolder.id}
                onChange={(e) => handleSubfolderChange(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81] focus:border-[#0F4C81]"
              >
                {currentCategory.subfolders.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Target Upload Path Banner */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Upload Endpoint</span>
              <code className="font-mono text-[#0F4C81] font-medium">
                POST {currentSubfolder.uploadEndpoint}
              </code>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Storage Directory</span>
              <code className="font-mono text-slate-700 truncate">
                {currentSubfolder.diskPath}
              </code>
            </div>
          </div>

          {/* Drag & Drop File Dropzone */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept={currentSubfolder.acceptAttr}
              onChange={(e) => handleFilePick(e.target.files?.[0] ?? null)}
              className="sr-only"
            />

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const dropped = e.dataTransfer.files?.[0] ?? null;
                handleFilePick(dropped);
              }}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`cursor-pointer border-2 border-dashed rounded-xl p-5 text-center transition-colors ${
                dragOver
                  ? 'border-[#0F4C81] bg-[#0F4C81]/5'
                  : 'border-slate-300 hover:border-slate-400 bg-slate-50/50'
              }`}
            >
              {selectedFile ? (
                <div className="flex items-center gap-4 text-left">
                  {previewDataUrl ? (
                    <img
                      src={previewDataUrl}
                      alt="Selected preview"
                      className="h-16 w-16 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="h-16 w-16 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[#0F4C81] shrink-0">
                      <FileText className="h-7 w-7" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-slate-900 truncate">
                      {selectedFile.name}
                    </div>
                    <div className="mt-0.5 text-xs font-mono text-slate-500">
                      {formatFileSize(selectedFile.size)} · Click to change file
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <Upload className="h-6 w-6 text-slate-400 mx-auto" />
                  <div className="text-sm font-medium text-slate-800">
                    Click to choose or drag and drop a file
                  </div>
                  <div className="text-xs text-slate-500">
                    Allowed for {currentSubfolder.label}:{' '}
                    <span className="font-mono">
                      {currentSubfolder.acceptedFormatsLabel}
                    </span>{' '}
                    (max 15 MB)
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Contextual Metadata Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="upload-person"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                {currentSubfolder.primaryFieldLabel}
              </label>
              <input
                id="upload-person"
                type="text"
                required
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
                placeholder={currentSubfolder.primaryFieldPlaceholder}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
              />
            </div>

            <div>
              <label
                htmlFor="upload-ref"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                {currentSubfolder.referenceFieldLabel}
              </label>
              <input
                id="upload-ref"
                type="text"
                value={referenceNumber}
                onChange={(e) => setReferenceNumber(e.target.value)}
                placeholder={currentSubfolder.referenceFieldPlaceholder}
                className="w-full h-10 px-3 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="upload-title"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Record Title
              </label>
              <input
                id="upload-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Descriptive archive title"
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
              />
            </div>

            <div>
              <label
                htmlFor="upload-date"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Document / Photo Date
              </label>
              <input
                id="upload-date"
                type="date"
                value={recordDate}
                onChange={(e) => setRecordDate(e.target.value)}
                className="w-full h-10 px-3 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="upload-notes"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Notes (Optional)
            </label>
            <textarea
              id="upload-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add verification remarks, room details, or bill payment status..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
            />
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs font-medium text-white bg-[#0F4C81] hover:bg-[#0B3A63] disabled:opacity-60 rounded-lg transition-colors"
            >
              {submitting ? 'Uploading...' : 'Save to Folder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

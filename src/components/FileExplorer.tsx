import React from 'react';
import {
  Check,
  Copy,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ArchiveItem,
  CategoryDefinition,
  CategoryId,
  SubfolderDefinition,
  formatFileSize,
} from '../shared/folderSchema';

interface FileExplorerProps {
  category: CategoryDefinition;
  activeSubfolderId: string | 'all';
  items: ArchiveItem[];
  loading: boolean;
  searchQuery: string;
  mediaFilter: 'all' | 'image' | 'document';
  viewMode: 'grid' | 'table';
  onSelectSubfolder: (subfolderId: string | 'all') => void;
  onMediaFilterChange: (filter: 'all' | 'image' | 'document') => void;
  onViewModeChange: (mode: 'grid' | 'table') => void;
  onOpenUpload: (categoryId: CategoryId, subfolderId: string) => void;
  onSelectItem: (item: ArchiveItem) => void;
  onDeleteItem: (item: ArchiveItem) => Promise<void>;
}

function ImageThumbnail({ item }: { item: ArchiveItem }) {
  const [failed, setFailed] = React.useState(false);

  if (failed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-500 p-4 text-center">
        <ImageIcon className="h-7 w-7 text-slate-400 mb-2" />
        <span className="text-xs font-medium text-slate-700 line-clamp-2">
          {item.title}
        </span>
      </div>
    );
  }

  return (
    <img
      src={item.fileUrl}
      alt={item.title}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
    />
  );
}

function DocumentThumbnail({ item }: { item: ArchiveItem }) {
  const ext = item.fileName.split('.').pop()?.toUpperCase() || 'DOC';
  const isSpreadsheet = ['XLS', 'XLSX', 'CSV'].includes(ext);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 p-5 text-center border-b border-slate-100">
      <div className="h-12 w-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#0F4C81] mb-2.5">
        {isSpreadsheet ? (
          <FileSpreadsheet className="h-6 w-6" />
        ) : (
          <FileText className="h-6 w-6" />
        )}
      </div>
      <span className="font-mono text-xs font-semibold text-slate-700">
        {ext} Document
      </span>
      <span className="mt-1 text-[11px] font-mono text-slate-500 truncate max-w-full">
        {item.fileName}
      </span>
    </div>
  );
}

export function FileExplorer({
  category,
  activeSubfolderId,
  items,
  loading,
  searchQuery,
  mediaFilter,
  viewMode,
  onSelectSubfolder,
  onMediaFilterChange,
  onViewModeChange,
  onOpenUpload,
  onSelectItem,
  onDeleteItem,
}: FileExplorerProps) {
  const [copiedPath, setCopiedPath] = React.useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);

  const activeSubfolder: SubfolderDefinition | undefined =
    activeSubfolderId === 'all'
      ? undefined
      : category.subfolders.find((s) => s.id === activeSubfolderId);

  const uploadTargetSubId = activeSubfolder?.id ?? category.subfolders[0].id;
  const activeDiskPath = activeSubfolder?.diskPath ?? category.diskRoot;
  const activeUploadEndpoint =
    activeSubfolder?.uploadEndpoint ?? `/api/upload/${category.id}/<subfolder>`;

  const handleCopyPath = () => {
    navigator.clipboard.writeText(
      activeSubfolder ? activeSubfolder.uploadEndpoint : category.diskRoot
    );
    setCopiedPath(true);
    setTimeout(() => setCopiedPath(false), 1500);
  };

  const getDownloadHref = (item: ArchiveItem) => {
    if (item.fileUrl.startsWith('/api/storage-file/')) {
      return `${item.fileUrl}?download=1`;
    }
    return item.fileUrl;
  };

  return (
    <div className="space-y-6">
      {/* Category / Subfolder Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 text-balance">
              {activeSubfolder
                ? `${category.label} — ${activeSubfolder.label}`
                : category.label}
            </h1>
            <p className="text-sm text-slate-600">
              {activeSubfolder ? activeSubfolder.description : category.description}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenUpload(category.id, uploadTargetSubId)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#0F4C81] hover:bg-[#0B3A63] rounded-lg transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>
              Upload to {activeSubfolder ? activeSubfolder.shortLabel : category.label}
            </span>
          </button>
        </div>

        {/* Dedicated Path & Endpoint Info Row */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="text-slate-500">Disk Folder:</span>
              <code className="font-mono text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded">
                {activeDiskPath}
              </code>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="text-slate-500">Upload Path:</span>
              <code className="font-mono text-[#0F4C81] bg-[#0F4C81]/8 px-1.5 py-0.5 rounded">
                POST {activeUploadEndpoint}
              </code>
              <button
                type="button"
                onClick={handleCopyPath}
                aria-label="Copy upload path"
                className="p-1 text-slate-400 hover:text-slate-800 rounded hover:bg-slate-100"
              >
                {copiedPath ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </span>
          </div>

          {activeSubfolder && (
            <span className="text-slate-500 font-mono">
              Accepts: {activeSubfolder.acceptedFormatsLabel}
            </span>
          )}
        </div>
      </div>

      {/* Subfolder Switcher + Media Filter + View Mode Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Subfolder tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          <button
            type="button"
            onClick={() => onSelectSubfolder('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeSubfolderId === 'all'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All {category.label}
          </button>
          {category.subfolders.map((sub) => (
            <button
              key={sub.id}
              type="button"
              onClick={() => onSelectSubfolder(sub.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeSubfolderId === sub.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {sub.shortLabel}
            </button>
          ))}
        </div>

        {/* Media Type Filter & View Switcher */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['all', 'image', 'document'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => onMediaFilterChange(type)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  mediaFilter === type
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {type === 'all' ? 'All Types' : type === 'image' ? 'Photos' : 'Docs'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => onViewModeChange('grid')}
              aria-label="Grid view"
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('table')}
              aria-label="Table view"
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'table'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-slate-100" />
              <div className="p-4 space-y-2.5">
                <div className="h-4 bg-slate-100 rounded w-3/4" />
                <div className="h-3 bg-slate-100 rounded w-1/2" />
                <div className="h-3 bg-slate-100 rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        /* Empty State */
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <div className="mx-auto h-12 w-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
            <FolderOpen className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">
            {searchQuery
              ? 'No matching files in this folder'
              : `No files in ${activeSubfolder ? activeSubfolder.label : category.label} yet`}
          </h3>
          <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
            {searchQuery
              ? `No records matched "${searchQuery}". Try clearing the search filter or switching subfolders.`
              : `Upload photos or documents directly to ${activeDiskPath} using the dedicated upload path.`}
          </p>
          {!searchQuery && (
            <button
              type="button"
              onClick={() => onOpenUpload(category.id, uploadTargetSubId)}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#0F4C81] hover:bg-[#0B3A63] rounded-lg transition-colors"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Upload First File</span>
            </button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => {
            const subLabel =
              category.subfolders.find((s) => s.id === item.subfolder)?.shortLabel ??
              item.subfolder;
            const ext = item.fileName.split('.').pop()?.toUpperCase() || 'FILE';

            return (
              <div
                key={item.id}
                className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:border-slate-300 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelectItem(item)}
                  className="aspect-[4/3] w-full overflow-hidden bg-slate-100 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0F4C81]"
                >
                  {item.mediaKind === 'image' ? (
                    <ImageThumbnail item={item} />
                  ) : (
                    <DocumentThumbnail item={item} />
                  )}
                </button>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <button
                      type="button"
                      onClick={() => onSelectItem(item)}
                      className="text-[15px] font-semibold text-slate-900 hover:text-[#0F4C81] transition-colors text-left line-clamp-1"
                    >
                      {item.title}
                    </button>

                    <div className="mt-1 text-[13px] text-slate-700 truncate">
                      {item.personName}
                      {item.referenceNumber && item.referenceNumber !== 'N/A' && (
                        <>
                          <span className="mx-1.5 text-slate-300" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-mono text-xs text-slate-600 tabular-nums">
                            {item.referenceNumber}
                          </span>
                        </>
                      )}
                    </div>

                    {/* Clean unboxed zero-pill metadata */}
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                      <span>{subLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{ext}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatFileSize(item.fileSize)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-slate-500 tabular-nums">
                      {item.recordDate}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onSelectItem(item)}
                        aria-label={`Preview ${item.title}`}
                        className="p-1.5 rounded-md text-slate-500 hover:text-[#0F4C81] hover:bg-slate-100 transition-colors"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <a
                        href={getDownloadHref(item)}
                        download={item.fileName}
                        aria-label={`Download ${item.fileName}`}
                        className="p-1.5 rounded-md text-slate-500 hover:text-[#0F4C81] hover:bg-slate-100 transition-colors"
                      >
                        <Download className="h-4 w-4" />
                      </a>
                      {confirmDeleteId === item.id ? (
                        <button
                          type="button"
                          onClick={async () => {
                            await onDeleteItem(item);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2 py-1 text-[11px] font-medium text-white bg-red-600 hover:bg-red-700 rounded transition-colors whitespace-nowrap"
                        >
                          Confirm
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          aria-label={`Delete ${item.title}`}
                          className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* High-Density Table View */
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <th className="py-2.5 px-4">Record Title</th>
                  <th className="py-2.5 px-4">Person / Subject</th>
                  <th className="py-2.5 px-4">Reference / ID</th>
                  <th className="py-2.5 px-4">Subfolder</th>
                  <th className="py-2.5 px-4 text-right">Size</th>
                  <th className="py-2.5 px-4 text-right">Date</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[13px]">
                {items.map((item) => {
                  const subLabel =
                    category.subfolders.find((s) => s.id === item.subfolder)
                      ?.shortLabel ?? item.subfolder;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-2.5 px-4">
                        <button
                          type="button"
                          onClick={() => onSelectItem(item)}
                          className="font-medium text-slate-900 hover:text-[#0F4C81] text-left block truncate max-w-[240px]"
                        >
                          {item.title}
                        </button>
                        <div className="text-[11px] font-mono text-slate-500 truncate max-w-[240px]">
                          {item.fileName}
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-slate-700 whitespace-nowrap">
                        {item.personName}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {item.referenceNumber}
                      </td>
                      <td className="py-2.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {subLabel}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {formatFileSize(item.fileSize)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                        {item.recordDate}
                      </td>
                      <td className="py-2.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onSelectItem(item)}
                            aria-label={`Preview ${item.title}`}
                            className="p-1.5 rounded text-slate-500 hover:text-[#0F4C81] hover:bg-slate-100"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <a
                            href={getDownloadHref(item)}
                            download={item.fileName}
                            aria-label={`Download ${item.fileName}`}
                            className="p-1.5 rounded text-slate-500 hover:text-[#0F4C81] hover:bg-slate-100"
                          >
                            <Download className="h-4 w-4" />
                          </a>
                          {confirmDeleteId === item.id ? (
                            <button
                              type="button"
                              onClick={async () => {
                                await onDeleteItem(item);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2 py-1 text-[11px] font-medium text-white bg-red-600 hover:bg-red-700 rounded"
                            >
                              Confirm
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              aria-label={`Delete ${item.title}`}
                              className="p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

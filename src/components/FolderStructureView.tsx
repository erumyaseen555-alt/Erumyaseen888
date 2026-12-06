import React from 'react';
import {
  Check,
  Copy,
  FileText,
  Folder,
  FolderOpen,
  Image as ImageIcon,
  Upload,
} from 'lucide-react';
import {
  ARCHIVE_CATEGORIES,
  CategoryId,
  FolderStats,
} from '../shared/folderSchema';
import { ActiveRoute } from './Sidebar';

interface FolderStructureViewProps {
  stats: FolderStats | null;
  onNavigate: (route: ActiveRoute) => void;
  onOpenUpload: (categoryId: CategoryId, subfolderId: string) => void;
}

export function FolderStructureView({
  stats,
  onNavigate,
  onOpenUpload,
}: FolderStructureViewProps) {
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  const handleCopy = (value: string, key: string) => {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1500);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 text-balance">
          File Structure & Upload Paths Blueprint
        </h1>
        <p className="mt-1 text-sm text-slate-600 max-w-3xl">
          Every school record category has an isolated physical storage directory under{' '}
          <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
            storage/school-archive/
          </code>{' '}
          and a dedicated HTTP upload route validating file formats for images and documents.
        </p>
      </div>

      {/* Visual Directory Tree */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <FolderOpen className="h-4 w-4 text-[#0F4C81]" />
            <span className="font-mono">storage/school-archive/</span>
          </div>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {ARCHIVE_CATEGORIES.length} Root Folders ·{' '}
            {ARCHIVE_CATEGORIES.reduce((acc, c) => acc + c.subfolders.length, 0)} Subfolders
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-6 font-mono text-xs">
          {ARCHIVE_CATEGORIES.map((cat) => (
            <div key={cat.id} className="space-y-1.5">
              <button
                type="button"
                onClick={() =>
                  onNavigate({
                    view: 'folder',
                    categoryId: cat.id,
                    subfolderId: 'all',
                  })
                }
                className="flex items-center gap-2 font-semibold text-slate-900 hover:text-[#0F4C81] transition-colors"
              >
                <Folder className="h-4 w-4 text-[#0F4C81] shrink-0" />
                <span>{cat.id}/</span>
                <span className="font-sans font-normal text-slate-500">
                  ({cat.label})
                </span>
              </button>

              <div className="pl-5 border-l border-slate-200 ml-2 space-y-1.5">
                {cat.subfolders.map((sub) => {
                  const count = stats?.subfolderCounts[`${cat.id}/${sub.id}`] ?? 0;
                  return (
                    <div
                      key={sub.id}
                      className="flex items-center justify-between gap-2 py-0.5"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate({
                            view: 'folder',
                            categoryId: cat.id,
                            subfolderId: sub.id,
                          })
                        }
                        className="flex items-center gap-2 text-slate-700 hover:text-[#0F4C81] transition-colors text-left"
                      >
                        {sub.kind === 'image' ? (
                          <ImageIcon className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        ) : (
                          <FileText className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        )}
                        <span>{sub.id}/</span>
                        <span className="font-sans text-slate-500">
                          — {sub.label}
                        </span>
                      </button>

                      <span className="text-slate-500 tabular-nums shrink-0">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Complete Upload Path Specification Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            Dedicated Category & Subfolder Upload Paths
          </h2>
          <span className="text-xs text-slate-500">
            Multipart form-data · Max 15 MB per file
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="py-3 px-4">Category & Subfolder</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Disk Storage Directory</th>
                <th className="py-3 px-4">Upload API Route</th>
                <th className="py-3 px-4">Allowed Formats</th>
                <th className="py-3 px-4 text-right">Files</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {ARCHIVE_CATEGORIES.map((cat) =>
                cat.subfolders.map((sub) => {
                  const key = `${cat.id}/${sub.id}`;
                  const count = stats?.subfolderCounts[key] ?? 0;

                  return (
                    <tr key={key} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() =>
                            onNavigate({
                              view: 'folder',
                              categoryId: cat.id,
                              subfolderId: sub.id,
                            })
                          }
                          className="font-medium text-slate-900 hover:text-[#0F4C81] text-left"
                        >
                          {cat.label} / {sub.label}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {sub.kind === 'image' ? 'Images' : 'Documents & Scans'}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-600 whitespace-nowrap">
                        {sub.diskPath}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[#0F4C81]">
                          <span>POST {sub.uploadEndpoint}</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(sub.uploadEndpoint, key)}
                            aria-label={`Copy upload path ${sub.uploadEndpoint}`}
                            className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-900"
                          >
                            {copiedKey === key ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-500 whitespace-nowrap">
                        {sub.acceptedFormatsLabel}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs text-slate-700 tabular-nums">
                        {count}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onOpenUpload(cat.id, sub.id)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#0F4C81] bg-[#0F4C81]/8 hover:bg-[#0F4C81]/15 rounded-md transition-colors"
                        >
                          <Upload className="h-3 w-3" />
                          <span>Upload Here</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

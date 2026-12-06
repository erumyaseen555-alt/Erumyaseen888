import React from 'react';
import {
  ArrowRight,
  Building2,
  FileText,
  FolderOpen,
  GraduationCap,
  Image as ImageIcon,
  Upload,
  Users,
  UserCheck,
} from 'lucide-react';
import {
  ARCHIVE_CATEGORIES,
  ArchiveItem,
  CategoryId,
  FolderStats,
  formatFileSize,
} from '../shared/folderSchema';
import { ActiveRoute } from './Sidebar';

interface OverviewViewProps {
  stats: FolderStats | null;
  recentItems: ArchiveItem[];
  onNavigate: (route: ActiveRoute) => void;
  onOpenUpload: (categoryId?: CategoryId, subfolderId?: string) => void;
  onSelectItem: (item: ArchiveItem) => void;
}

const CATEGORY_ICONS: Record<CategoryId, React.ComponentType<{ className?: string }>> = {
  students: GraduationCap,
  'school-council': Users,
  'teacher-data': UserCheck,
  'important-documents': FileText,
  'building-infrastructure': Building2,
};

export function OverviewView({
  stats,
  recentItems,
  onNavigate,
  onOpenUpload,
  onSelectItem,
}: OverviewViewProps) {
  return (
    <div className="space-y-8">
      {/* Page intro + quick summary metrics */}
      <div className="flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 text-balance">
              School Records & Photo Archive
            </h1>
            <p className="mt-1 text-sm text-slate-600 max-w-2xl">
              Separate, organized folders for Students, School Council, Teacher Data, Important Documents, and Building Infrastructure with dedicated image and document upload paths.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'structure' })}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#0F4C81] bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>Inspect Upload Path Tree</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* 4-column flat summary strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs font-medium text-slate-500">Total Archived Files</div>
            <div className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {stats?.totalFiles ?? 0}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs font-medium text-slate-500">Photo & Scan Images</div>
            <div className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {stats?.imageCount ?? 0}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs font-medium text-slate-500">Office Documents</div>
            <div className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {stats?.documentCount ?? 0}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs font-medium text-slate-500">Total Storage Used</div>
            <div className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {formatFileSize(stats?.totalBytes ?? 0)}
            </div>
          </div>
        </div>
      </div>

      {/* 5 Organized Category Directories */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-900">
            Organized Category Folders
          </h2>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {ARCHIVE_CATEGORIES.length} Categories ·{' '}
            {ARCHIVE_CATEGORIES.reduce((acc, c) => acc + c.subfolders.length, 0)} Dedicated Subfolders
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {ARCHIVE_CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category.id];
            const count = stats?.categoryCounts[category.id] ?? 0;

            return (
              <div
                key={category.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-10 w-10 rounded-lg bg-[#0F4C81]/10 text-[#0F4C81] flex items-center justify-center shrink-0">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() =>
                            onNavigate({
                              view: 'folder',
                              categoryId: category.id,
                              subfolderId: 'all',
                            })
                          }
                          className="text-base font-semibold text-slate-900 hover:text-[#0F4C81] transition-colors text-left truncate block"
                        >
                          {category.label}
                        </button>
                        <div className="text-xs text-slate-500 font-mono truncate">
                          {category.diskRoot}
                        </div>
                      </div>
                    </div>

                    <span className="font-mono text-xs tabular-nums text-slate-600 shrink-0 pt-1">
                      {count} {count === 1 ? 'file' : 'files'}
                    </span>
                  </div>

                  <p className="mt-3 text-[13px] leading-relaxed text-slate-600">
                    {category.description}
                  </p>

                  {/* Subfolder rows */}
                  <div className="mt-4 pt-3 border-t border-slate-100 divide-y divide-slate-100">
                    {category.subfolders.map((sub) => {
                      const subCount =
                        stats?.subfolderCounts[`${category.id}/${sub.id}`] ?? 0;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() =>
                            onNavigate({
                              view: 'folder',
                              categoryId: category.id,
                              subfolderId: sub.id,
                            })
                          }
                          className="w-full py-2 flex items-center justify-between text-left group hover:bg-slate-50 px-1.5 -mx-1.5 rounded-md transition-colors"
                        >
                          <span className="flex items-center gap-2 min-w-0 text-[13px] text-slate-700 group-hover:text-slate-900">
                            {sub.kind === 'image' ? (
                              <ImageIcon className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            ) : (
                              <FileText className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            )}
                            <span className="truncate">{sub.label}</span>
                          </span>
                          <span className="text-xs font-mono tabular-nums text-slate-500 ml-2 shrink-0">
                            {subCount}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({
                        view: 'folder',
                        categoryId: category.id,
                        subfolderId: 'all',
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-[#0F4C81] transition-colors whitespace-nowrap"
                  >
                    <FolderOpen className="h-3.5 w-3.5" />
                    <span>Open Folder</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onOpenUpload(category.id, category.subfolders[0].id)
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0F4C81] bg-[#0F4C81]/8 hover:bg-[#0F4C81]/15 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Archive Records */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-slate-900">
            Recent Archive Records
          </h2>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            Showing latest {Math.min(recentItems.length, 6)} uploads
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {recentItems.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-slate-600">No records archived yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-600">
                    <th className="py-2.5 px-4">Title & File</th>
                    <th className="py-2.5 px-4">Person / Subject</th>
                    <th className="py-2.5 px-4">Reference / ID</th>
                    <th className="py-2.5 px-4">Folder Path</th>
                    <th className="py-2.5 px-4 text-right">Size</th>
                    <th className="py-2.5 px-4 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[13px]">
                  {recentItems.slice(0, 6).map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => onSelectItem(item)}
                      className="hover:bg-slate-50 cursor-pointer transition-colors"
                    >
                      <td className="py-2.5 px-4 font-medium text-slate-900">
                        <div className="truncate max-w-[260px]">{item.title}</div>
                        <div className="text-[11px] font-mono text-slate-500 truncate max-w-[260px]">
                          {item.fileName}
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-slate-700 whitespace-nowrap">
                        {item.personName}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {item.referenceNumber}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-xs text-slate-500 whitespace-nowrap">
                        {item.category}/{item.subfolder}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {formatFileSize(item.fileSize)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                        {item.recordDate}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

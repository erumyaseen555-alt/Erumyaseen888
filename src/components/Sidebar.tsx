import React from 'react';
import {
  Building2,
  ChevronDown,
  ChevronRight,
  FileText,
  FolderKanban,
  FolderTree,
  GraduationCap,
  Image as ImageIcon,
  LayoutGrid,
  Search,
  Users,
  UserCheck,
  X,
} from 'lucide-react';
import {
  ARCHIVE_CATEGORIES,
  CategoryId,
  FolderStats,
  formatFileSize,
} from '../shared/folderSchema';

export type ActiveRoute =
  | { view: 'overview' }
  | { view: 'structure' }
  | { view: 'ai-search' }
  | { view: 'folder'; categoryId: CategoryId; subfolderId: string | 'all' };

interface SidebarProps {
  route: ActiveRoute;
  stats: FolderStats | null;
  onSelectRoute: (route: ActiveRoute) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const CATEGORY_ICONS: Record<CategoryId, React.ComponentType<{ className?: string }>> = {
  students: GraduationCap,
  'school-council': Users,
  'teacher-data': UserCheck,
  'important-documents': FileText,
  'building-infrastructure': Building2,
};

export function Sidebar({
  route,
  stats,
  onSelectRoute,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const [expandedCategories, setExpandedCategories] = React.useState<Record<string, boolean>>({
    students: true,
    'school-council': true,
    'teacher-data': true,
    'important-documents': true,
    'building-infrastructure': true,
  });

  const toggleExpand = (catId: string) => {
    setExpandedCategories((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  const handleNavigate = (next: ActiveRoute) => {
    onSelectRoute(next);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200 select-none">
      {/* Brand header */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200 shrink-0">
        <button
          type="button"
          onClick={() => handleNavigate({ view: 'overview' })}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] rounded-md"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F4C81] text-white shrink-0">
            <FolderKanban className="h-4 w-4" />
          </span>
          <span className="font-semibold text-[15px] tracking-tight text-slate-900 whitespace-nowrap">
            JS School Archive
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Scrollable directory navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => handleNavigate({ view: 'overview' })}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap ${
              route.view === 'overview'
                ? 'bg-[#0F4C81]/10 text-[#0F4C81]'
                : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <LayoutGrid className="h-4 w-4 shrink-0" />
              <span>All Folders Overview</span>
            </span>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              {stats?.totalFiles ?? 0}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleNavigate({ view: 'ai-search' })}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap ${
              route.view === 'ai-search'
                ? 'bg-[#0F4C81]/10 text-[#0F4C81]'
                : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Search className="h-4 w-4 shrink-0" />
              <span>AI Search</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleNavigate({ view: 'structure' })}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap ${
              route.view === 'structure'
                ? 'bg-[#0F4C81]/10 text-[#0F4C81]'
                : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <FolderTree className="h-4 w-4 shrink-0" />
              <span>File Structure & Paths</span>
            </span>
          </button>
        </div>

        <div>
          <div className="px-3 mb-2 text-xs font-semibold text-slate-500">
            School Folders
          </div>

          <div className="space-y-1.5">
            {ARCHIVE_CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICONS[category.id];
              const isCategorySelected =
                route.view === 'folder' && route.categoryId === category.id;
              const isExpanded = expandedCategories[category.id];
              const catCount = stats?.categoryCounts[category.id] ?? 0;

              return (
                <div key={category.id} className="space-y-0.5">
                  <div
                    className={`flex items-center rounded-lg transition-colors ${
                      isCategorySelected && route.subfolderId === 'all'
                        ? 'bg-[#0F4C81]/10 text-[#0F4C81]'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleExpand(category.id)}
                      aria-label={`Toggle ${category.label} subfolders`}
                      className="p-2 text-slate-400 hover:text-slate-700 shrink-0"
                    >
                      {isExpanded ? (
                        <ChevronDown className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleNavigate({
                          view: 'folder',
                          categoryId: category.id,
                          subfolderId: 'all',
                        })
                      }
                      className="flex-1 flex items-center justify-between pr-3 py-2 text-left text-[13.5px] font-medium min-w-0"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{category.label}</span>
                      </span>
                      <span className="font-mono text-xs tabular-nums text-slate-500 ml-2 shrink-0">
                        {catCount}
                      </span>
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="pl-7 pr-1 space-y-0.5">
                      {category.subfolders.map((sub) => {
                        const isSubSelected =
                          isCategorySelected && route.subfolderId === sub.id;
                        const subCount =
                          stats?.subfolderCounts[`${category.id}/${sub.id}`] ?? 0;

                        return (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() =>
                              handleNavigate({
                                view: 'folder',
                                categoryId: category.id,
                                subfolderId: sub.id,
                              })
                            }
                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[12.5px] transition-colors ${
                              isSubSelected
                                ? 'bg-[#0F4C81] text-white font-medium'
                                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              {sub.kind === 'image' ? (
                                <ImageIcon className="h-3.5 w-3.5 shrink-0 opacity-80" />
                              ) : (
                                <FileText className="h-3.5 w-3.5 shrink-0 opacity-80" />
                              )}
                              <span className="truncate">{sub.shortLabel}</span>
                            </span>
                            <span
                              className={`font-mono text-[11px] tabular-nums ml-2 shrink-0 ${
                                isSubSelected ? 'text-white/85' : 'text-slate-400'
                              }`}
                            >
                              {subCount}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Storage summary footer */}
      <div className="p-4 border-t border-slate-200 bg-slate-50/70">
        <div className="flex items-center justify-between text-xs text-slate-600">
          <span>Archive Storage</span>
          <span className="font-mono tabular-nums font-medium text-slate-800">
            {formatFileSize(stats?.totalBytes ?? 0)}
          </span>
        </div>
        <div className="mt-1 text-[11px] font-mono text-slate-500 truncate">
          storage/school-archive/
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[272px] shrink-0 h-screen sticky top-0">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-[280px] max-w-[85vw] h-full z-10 shadow-xl">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}

import React from 'react';
import { Menu, Search, Upload, X } from 'lucide-react';
import { AiSearchView } from './components/AiSearchView';
import { FileExplorer } from './components/FileExplorer';
import { FilePreviewModal } from './components/FilePreviewModal';
import { FolderStructureView } from './components/FolderStructureView';
import { OverviewView } from './components/OverviewView';
import { ActiveRoute, Sidebar } from './components/Sidebar';
import { UploadModal } from './components/UploadModal';
import {
  ArchiveItem,
  CategoryId,
  FolderStats,
  findCategory,
  findSubfolder,
} from './shared/folderSchema';

export default function App() {
  const [route, setRoute] = React.useState<ActiveRoute>({ view: 'overview' });
  const [stats, setStats] = React.useState<FolderStats | null>(null);
  const [items, setItems] = React.useState<ArchiveItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [mediaFilter, setMediaFilter] = React.useState<'all' | 'image' | 'document'>('all');
  const [viewMode, setViewMode] = React.useState<'grid' | 'table'>('grid');
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const [uploadState, setUploadState] = React.useState<{
    open: boolean;
    categoryId: CategoryId;
    subfolderId: string;
  }>({
    open: false,
    categoryId: 'students',
    subfolderId: 'photos',
  });

  const [previewItem, setPreviewItem] = React.useState<ArchiveItem | null>(null);

  const loadStructure = React.useCallback(async () => {
    try {
      const res = await fetch('/api/structure');
      if (res.ok) {
        const data = await res.json();
        setStats(data.stats);
      }
    } catch {
      // Handled gracefully via UI state
    }
  }, []);

  const loadFiles = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (route.view === 'folder') {
        params.set('category', route.categoryId);
        if (route.subfolderId !== 'all') {
          params.set('subfolder', route.subfolderId);
        }
      }
      if (mediaFilter !== 'all') {
        params.set('type', mediaFilter);
      }
      if (searchQuery.trim()) {
        params.set('q', searchQuery.trim());
      }

      const res = await fetch(`/api/files?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setItems(data.items ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [route, mediaFilter, searchQuery]);

  React.useEffect(() => {
    loadStructure();
  }, [loadStructure]);

  React.useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  const handleOpenUpload = (
    categoryId?: CategoryId,
    subfolderId?: string
  ) => {
    const defaultCat: CategoryId =
      categoryId ?? (route.view === 'folder' ? route.categoryId : 'students');
    const catDef = findCategory(defaultCat);
    const defaultSub =
      subfolderId ??
      (route.view === 'folder' && route.subfolderId !== 'all'
        ? route.subfolderId
        : catDef?.subfolders[0].id ?? 'photos');

    setUploadState({
      open: true,
      categoryId: defaultCat,
      subfolderId: defaultSub,
    });
  };

  const handleUploaded = () => {
    loadStructure();
    loadFiles();
  };

  const handleDeleteItem = async (item: ArchiveItem) => {
    const res = await fetch(`/api/files/${encodeURIComponent(item.id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      await Promise.all([loadStructure(), loadFiles()]);
    }
  };

  const handleUpdatedItem = (updated: ArchiveItem) => {
    setItems((prev) => prev.map((it) => (it.id === updated.id ? updated : it)));
    setPreviewItem(updated);
  };

  const renderBreadcrumb = () => {
    if (route.view === 'overview') {
      return (
        <div className="flex items-center gap-2 text-sm text-slate-600 truncate">
          <span className="font-medium text-slate-900">All Folders Overview</span>
        </div>
      );
    }
    if (route.view === 'ai-search') {
      return (
        <div className="flex items-center gap-2 text-sm text-slate-600 truncate">
          <button
            type="button"
            onClick={() => setRoute({ view: 'overview' })}
            className="hover:text-slate-900 transition-colors"
          >
            Archive
          </button>
          <span className="text-slate-400" aria-hidden="true">/</span>
          <span className="font-medium text-slate-900 truncate">
            AI Archive Search
          </span>
        </div>
      );
    }
    if (route.view === 'structure') {
      return (
        <div className="flex items-center gap-2 text-sm text-slate-600 truncate">
          <button
            type="button"
            onClick={() => setRoute({ view: 'overview' })}
            className="hover:text-slate-900 transition-colors"
          >
            Archive
          </button>
          <span className="text-slate-400" aria-hidden="true">/</span>
          <span className="font-medium text-slate-900 truncate">
            File Structure & Upload Paths
          </span>
        </div>
      );
    }

    const cat = findCategory(route.categoryId);
    const sub =
      route.subfolderId !== 'all'
        ? findSubfolder(route.categoryId, route.subfolderId)
        : undefined;

    return (
      <div className="flex items-center gap-2 text-sm text-slate-600 truncate">
        <button
          type="button"
          onClick={() => setRoute({ view: 'overview' })}
          className="hover:text-slate-900 transition-colors hidden sm:inline"
        >
          Archive
        </button>
        <span className="text-slate-400 hidden sm:inline" aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() =>
            setRoute({
              view: 'folder',
              categoryId: route.categoryId,
              subfolderId: 'all',
            })
          }
          className={`transition-colors truncate ${
            sub ? 'hover:text-slate-900' : 'font-medium text-slate-900'
          }`}
        >
          {cat?.label}
        </button>
        {sub && (
          <>
            <span className="text-slate-400" aria-hidden="true">/</span>
            <span className="font-medium text-slate-900 truncate">{sub.label}</span>
          </>
        )}
      </div>
    );
  };

  const activeCategory =
    route.view === 'folder' ? findCategory(route.categoryId) : undefined;

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-slate-900">
      <Sidebar
        route={route}
        stats={stats}
        onSelectRoute={(next) => {
          setRoute(next);
          setMediaFilter('all');
        }}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Workspace Header */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open folder navigation"
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <Menu className="h-5 w-5" />
            </button>
            {renderBreadcrumb()}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="relative hidden sm:block w-56 md:w-72">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (route.view === 'structure') {
                    setRoute({ view: 'overview' });
                  }
                }}
                placeholder="Search name, CNIC, B-Form, bill..."
                className="w-full h-9 pl-9 pr-8 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81] focus:border-[#0F4C81]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setRoute({ view: 'ai-search' })}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                route.view === 'ai-search'
                  ? 'bg-[#0F4C81]/10 text-[#0F4C81] border-[#0F4C81]/30'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Search className="h-3.5 w-3.5" />
              <span>AI Search</span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenUpload()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#0F4C81] hover:bg-[#0B3A63] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Upload File</span>
            </button>
          </div>
        </header>

        {/* Mobile Search Bar */}
        <div className="sm:hidden px-4 pt-3">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, CNIC, B-Form, bill..."
              className="w-full h-9 pl-9 pr-8 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
            />
          </div>
        </div>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {route.view === 'overview' && (
            <OverviewView
              stats={stats}
              recentItems={items}
              onNavigate={(next) => setRoute(next)}
              onOpenUpload={handleOpenUpload}
              onSelectItem={(item) => setPreviewItem(item)}
            />
          )}

          {route.view === 'ai-search' && (
            <AiSearchView
              initialQuery={searchQuery}
              onNavigate={(next) => setRoute(next)}
              onSelectItem={(item) => setPreviewItem(item)}
            />
          )}

          {route.view === 'structure' && (
            <FolderStructureView
              stats={stats}
              onNavigate={(next) => setRoute(next)}
              onOpenUpload={handleOpenUpload}
            />
          )}

          {route.view === 'folder' && activeCategory && (
            <FileExplorer
              category={activeCategory}
              activeSubfolderId={route.subfolderId}
              items={items}
              loading={loading}
              searchQuery={searchQuery}
              mediaFilter={mediaFilter}
              viewMode={viewMode}
              onSelectSubfolder={(subId) =>
                setRoute({
                  view: 'folder',
                  categoryId: activeCategory.id,
                  subfolderId: subId,
                })
              }
              onMediaFilterChange={setMediaFilter}
              onViewModeChange={setViewMode}
              onOpenUpload={handleOpenUpload}
              onSelectItem={(item) => setPreviewItem(item)}
              onDeleteItem={handleDeleteItem}
            />
          )}
        </main>
      </div>

      <UploadModal
        open={uploadState.open}
        initialCategoryId={uploadState.categoryId}
        initialSubfolderId={uploadState.subfolderId}
        onClose={() => setUploadState((prev) => ({ ...prev, open: false }))}
        onUploaded={handleUploaded}
      />

      <FilePreviewModal
        item={previewItem}
        onClose={() => setPreviewItem(null)}
        onUpdated={handleUpdatedItem}
        onDeleted={handleDeleteItem}
      />
    </div>
  );
}

import React from 'react';
import {
  ArrowRight,
  Download,
  Eye,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Loader2,
  Search,
} from 'lucide-react';
import {
  ArchiveItem,
  CategoryId,
  findCategory,
  findSubfolder,
  formatFileSize,
} from '../shared/folderSchema';
import { ActiveRoute } from './Sidebar';

interface AiSearchViewProps {
  initialQuery?: string;
  onNavigate: (route: ActiveRoute) => void;
  onSelectItem: (item: ArchiveItem) => void;
}

interface AiSearchResult {
  answer: string;
  items: ArchiveItem[];
  suggestedFolder: {
    categoryId: CategoryId;
    subfolderId: string | 'all';
    label: string;
  } | null;
}

const EXAMPLE_QUERIES = [
  'Ayesha ka B-Form dikhao',
  'November bijli bill',
  'Grade 5 assessment register pics',
  'Teacher portrait & CNIC',
  'School council chairman CNIC',
  'Building & classroom photos',
];

function ResultThumbnail({ item }: { item: ArchiveItem }) {
  const [failed, setFailed] = React.useState(false);

  if (item.mediaKind !== 'image' || failed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 text-slate-400">
        {item.mediaKind === 'image' ? (
          <ImageIcon className="h-6 w-6" />
        ) : (
          <FileText className="h-6 w-6 text-[#0F4C81]" />
        )}
      </div>
    );
  }

  return (
    <img
      src={item.fileUrl}
      alt={item.title}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover"
    />
  );
}

export function AiSearchView({
  initialQuery = '',
  onNavigate,
  onSelectItem,
}: AiSearchViewProps) {
  const [query, setQuery] = React.useState(initialQuery);
  const [searching, setSearching] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<AiSearchResult | null>(null);

  const runSearch = React.useCallback(async (searchText: string) => {
    const trimmed = searchText.trim();
    if (!trimmed) {
      setErrorMsg('Please enter a search query in English, Urdu, or Roman Urdu.');
      return;
    }

    setSearching(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/ai-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: trimmed }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || 'AI Search failed.');
      }

      setResult({
        answer: payload.answer,
        items: payload.items ?? [],
        suggestedFolder: payload.suggestedFolder ?? null,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to run AI Search.');
    } finally {
      setSearching(false);
    }
  }, []);

  React.useEffect(() => {
    if (initialQuery.trim()) {
      setQuery(initialQuery);
      runSearch(initialQuery);
    }
  }, [initialQuery, runSearch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  const getDownloadHref = (item: ArchiveItem) => {
    if (item.fileUrl.startsWith('/api/storage-file/')) {
      return `${item.fileUrl}?download=1`;
    }
    return item.fileUrl;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 text-balance">
          AI Archive Search
        </h1>
        <p className="mt-1 text-sm text-slate-600 max-w-2xl">
          Search across all school folders using natural English or Roman Urdu phrases for B-Forms, CNICs, electricity bills, assessment register pics, teacher data, and campus photos.
        </p>
      </div>

      {/* Search Form */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask e.g. 'Ayesha ka B-Form', 'November bijli bill', 'Grade 5 assessment register'..."
              className="w-full h-11 pl-10 pr-4 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81] focus:border-[#0F4C81]"
            />
          </div>

          <button
            type="submit"
            disabled={searching}
            className="inline-flex items-center justify-center gap-2 px-5 h-11 text-xs font-medium text-white bg-[#0F4C81] hover:bg-[#0B3A63] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {searching ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Searching...</span>
              </>
            ) : (
              <span>Search with AI</span>
            )}
          </button>
        </form>

        {/* Quick Example Queries */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-slate-500 mr-1">Try:</span>
          {EXAMPLE_QUERIES.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => {
                setQuery(example);
                runSearch(example);
              }}
              className="px-2.5 py-1 text-xs text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-md transition-colors whitespace-nowrap"
            >
              {example}
            </button>
          ))}
        </div>
      </div>

      {/* Error State */}
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {/* Loading State */}
      {searching && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3 animate-pulse">
          <div className="h-4 bg-slate-100 rounded w-2/3" />
          <div className="h-3 bg-slate-100 rounded w-1/2" />
          <div className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-24 bg-slate-100 rounded-lg" />
            <div className="h-24 bg-slate-100 rounded-lg" />
          </div>
        </div>
      )}

      {/* Results State */}
      {!searching && result && (
        <div className="space-y-5">
          {/* AI Answer Summary */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-500">
                Search Summary · {result.items.length}{' '}
                {result.items.length === 1 ? 'record' : 'records'} found
              </div>
              <p className="text-sm text-slate-900 leading-relaxed">
                {result.answer}
              </p>
            </div>

            {result.suggestedFolder && (
              <button
                type="button"
                onClick={() =>
                  onNavigate({
                    view: 'folder',
                    categoryId: result.suggestedFolder!.categoryId,
                    subfolderId: result.suggestedFolder!.subfolderId,
                  })
                }
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#0F4C81] bg-[#0F4C81]/8 hover:bg-[#0F4C81]/15 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
              >
                <FolderOpen className="h-3.5 w-3.5" />
                <span>Open {result.suggestedFolder.label}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Matched Records List */}
          {result.items.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
              <p className="text-sm font-medium text-slate-900">
                No matching files found for this query
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Try another keyword or upload the missing file into its folder.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.items.map((item) => {
                const cat = findCategory(item.category);
                const sub = findSubfolder(item.category, item.subfolder);
                return (
                  <div
                    key={item.id}
                    className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-4 hover:border-slate-300 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectItem(item)}
                      className="h-20 w-20 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0"
                    >
                      <ResultThumbnail item={item} />
                    </button>

                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onSelectItem(item)}
                        className="text-sm font-semibold text-slate-900 hover:text-[#0F4C81] transition-colors text-left truncate block w-full"
                      >
                        {item.title}
                      </button>

                      <div className="mt-0.5 text-xs text-slate-700 truncate">
                        {item.personName}
                        {item.referenceNumber && item.referenceNumber !== 'N/A' && (
                          <>
                            <span className="mx-1.5 text-slate-300" aria-hidden="true">
                              ·
                            </span>
                            <span className="font-mono tabular-nums text-slate-600">
                              {item.referenceNumber}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500 truncate">
                        <span>{cat?.label}</span>
                        <span aria-hidden="true">/</span>
                        <span>{sub?.shortLabel ?? item.subfolder}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatFileSize(item.fileSize)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSelectItem(item)}
                        aria-label={`Preview ${item.title}`}
                        className="p-1.5 rounded-md text-slate-500 hover:text-[#0F4C81] hover:bg-slate-100"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <a
                        href={getDownloadHref(item)}
                        download={item.fileName}
                        aria-label={`Download ${item.fileName}`}
                        className="p-1.5 rounded-md text-slate-500 hover:text-[#0F4C81] hover:bg-slate-100"
                      >
                        <Download className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

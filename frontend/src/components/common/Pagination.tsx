import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps { currentPage: number; totalPages: number; onPageChange: (page: number) => void; }

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const showEllipsis = totalPages > 7;
  let visiblePages: (number | string)[] = pages;
  if (showEllipsis) {
    if (currentPage <= 4) visiblePages = [...pages.slice(0, 5), '...', totalPages];
    else if (currentPage >= totalPages - 3) visiblePages = [1, '...', ...pages.slice(totalPages - 5)];
    else visiblePages = [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
  }

  return (
    <div className="flex items-center justify-center gap-1 py-5">
      <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} className="flex h-9 w-9 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 disabled:opacity-40"><ChevronLeft size={18} /></button>
      {visiblePages.map((p, i) => p === '...' ? <span key={`e-${i}`} className="px-1 text-sm text-neutral-400">...</span> : (
        <button key={p} onClick={() => onPageChange(p as number)} className={['flex h-9 min-w-[36px] items-center justify-center rounded-lg px-2 text-sm font-semibold transition-all', currentPage === p ? 'bg-violet-600 text-white shadow-sm' : 'text-neutral-600 hover:bg-neutral-100'].join(' ')}>{p}</button>
      ))}
      <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages} className="flex h-9 w-9 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 disabled:opacity-40"><ChevronRight size={18} /></button>
    </div>
  );
}
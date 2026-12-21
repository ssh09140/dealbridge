import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const start = Math.max(0, Math.min(page - 2, totalPages - 5));
  return <nav className="pagination" aria-label="검색 결과 페이지">
    <button disabled={page === 0} onClick={() => onChange(page - 1)} aria-label="이전 페이지"><ChevronLeft size={18} /></button>
    {Array.from({ length: Math.min(5, totalPages) }, (_, index) => start + index).map(value => <button key={value} aria-current={page === value ? 'page' : undefined} onClick={() => onChange(value)}>{value + 1}</button>)}
    <button disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)} aria-label="다음 페이지"><ChevronRight size={18} /></button>
  </nav>;
}

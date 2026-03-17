import React from 'react'

export default function Pagination({ page, totalPages, onPage }) {
  if (totalPages <= 1) return null

  // Show a window of 5 pages around current
  const start = Math.max(1, page - 2)
  const end   = Math.min(totalPages, page + 2)
  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i)

  return (
    <div className="pagination">
      <button
        className="page-btn"
        disabled={page === 1}
        onClick={() => onPage(page - 1)}
      >
        ← Prev
      </button>

      {start > 1 && (
        <>
          <button className="page-btn" onClick={() => onPage(1)}>1</button>
          {start > 2 && <span style={{ fontFamily: 'var(--mono)', color: 'var(--muted)', fontSize: 12 }}>…</span>}
        </>
      )}

      {pages.map(p => (
        <button
          key={p}
          className={`page-btn${p === page ? ' active' : ''}`}
          onClick={() => onPage(p)}
        >
          {p}
        </button>
      ))}

      {end < totalPages && (
        <>
          {end < totalPages - 1 && <span style={{ fontFamily: 'var(--mono)', color: 'var(--muted)', fontSize: 12 }}>…</span>}
          <button className="page-btn" onClick={() => onPage(totalPages)}>{totalPages}</button>
        </>
      )}

      <button
        className="page-btn"
        disabled={page >= totalPages}
        onClick={() => onPage(page + 1)}
      >
        Next →
      </button>
    </div>
  )
}

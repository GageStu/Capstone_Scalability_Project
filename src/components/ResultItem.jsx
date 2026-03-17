import React from 'react'

/**
 * Wraps matched keywords in <mark> tags for highlighting.
 * Returns an array of strings and <mark> elements.
 */
function highlight(text, query) {
  if (!text || !query?.trim()) return text
  const words = query.trim().split(/\s+/).filter(w => w.length > 1)
  if (!words.length) return text
  const pattern = new RegExp(
    `(${words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`,
    'gi'
  )
  return text.split(pattern).map((part, i) =>
    pattern.test(part) ? <mark key={i}>{part}</mark> : part
  )
}

function displayUrl(url) {
  try {
    const u = new URL(url)
    const path = u.pathname.length > 55 ? u.pathname.slice(0, 55) + '…' : u.pathname
    return u.hostname + path
  } catch {
    return url.slice(0, 65)
  }
}

function fmtDate(iso) {
  if (!iso) return null
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric'
    })
  } catch {
    return iso.slice(0, 10)
  }
}

export default function ResultItem({ article, query, index }) {
  const snippet = article.description || article.content || ''

  return (
    <div className="result-item" style={{ animationDelay: `${index * 0.045}s` }}>
      {article.image && (
        <img
          className="result-img"
          src={article.image}
          alt=""
          onError={e => (e.target.style.display = 'none')}
        />
      )}

      <div className="result-source">
        {article.source?.name || 'Unknown Source'}
        {article.publishedAt && <> · {fmtDate(article.publishedAt)}</>}
      </div>

      <div className="result-title">
        <a href={article.url} target="_blank" rel="noopener noreferrer">
          {highlight(article.title, query)}
        </a>
      </div>

      <div className="result-url">{displayUrl(article.url)}</div>

      <div className="result-snippet" style={{ clear: 'none' }}>
        {highlight(snippet.slice(0, 300) + (snippet.length > 300 ? '…' : ''), query)}
      </div>

      <div style={{ clear: 'both' }} />
    </div>
  )
}

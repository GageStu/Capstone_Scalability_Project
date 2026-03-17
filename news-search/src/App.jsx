import React, { useState } from 'react'
import ResultItem from './components/ResultItem.jsx'
import Pagination from './components/Pagination.jsx'
import { useNewsSearch } from './hooks/useNewsSearch.js'

export default function App() {
  // API key stored in localStorage so it survives page refreshes
  const [apiKey, setApiKey]         = useState(() => localStorage.getItem('gnews_token') || '')
  const [keyInput, setKeyInput]     = useState('')

  function saveKey() {
    const k = keyInput.trim()
    if (!k) return
    localStorage.setItem('gnews_token', k)
    setApiKey(k)
    setKeyInput('')
  }

  function resetKey() {
    localStorage.removeItem('gnews_token')
    setApiKey('')
  }

  const {
    query, setQuery,
    language, setLanguage,
    fromDate, setFromDate,
    pageArticles, allArticles,
    totalResults, totalPages,
    page, setPage,
    loading, error, lastQuery,
  } = useNewsSearch(apiKey)

  return (
    <>
      {/* ── Masthead ── */}
      <header className="masthead">
        <div className="masthead-eyebrow">CS-310 · Scalable Software Architecture · HW3</div>
        <h1 className="masthead-title">News<em>Search</em></h1>
        <div className="masthead-sub">Live REST API · React 18 · Search-as-you-type · Pagination</div>
      </header>

      <main className="page">

        {/* ── API Key Setup ── */}
        {!apiKey && (
          <div className="setup-banner">
            <strong>One-time setup required.</strong> This app queries{' '}
            <a href="https://gnews.io" target="_blank" rel="noopener">GNews.io</a>{' '}
            — a free news REST API. The Vite dev server proxies all requests server-side
            so there are no CORS restrictions.
            <ol>
              <li>Register free at <a href="https://gnews.io/register" target="_blank" rel="noopener"><strong>gnews.io/register</strong></a></li>
              <li>Copy your API token from the dashboard</li>
              <li>Paste it below and click Save</li>
            </ol>
            <div className="key-row">
              <input
                type="text"
                placeholder="Paste your GNews token here…"
                value={keyInput}
                onChange={e => setKeyInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && saveKey()}
              />
              <button className="btn-primary" onClick={saveKey}>Save Token</button>
            </div>
          </div>
        )}

        {apiKey && (
          <div className="key-bar">
            <span>🔑 GNews token active</span>
            <button className="btn-ghost" onClick={resetKey}>Change token</button>
          </div>
        )}

        {/* ── Search Box ── */}
        <div className="search-wrap">
          <span className="search-icon">⌕</span>
          <input
            className="search-input"
            type="text"
            placeholder="Search the news…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            autoFocus
          />
          {query && (
            <button
              className="search-clear"
              onClick={() => setQuery('')}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        {/* ── Filters ── */}
        <div className="filters">
          <span className="filter-label">Language</span>
          <select
            className="filter-select"
            value={language}
            onChange={e => { setLanguage(e.target.value); setPage(1) }}
          >
            <option value="en">English</option>
            <option value="fr">French</option>
            <option value="de">German</option>
            <option value="es">Spanish</option>
            <option value="it">Italian</option>
            <option value="pt">Portuguese</option>
            <option value="ar">Arabic</option>
            <option value="zh">Chinese</option>
          </select>

          <span className="filter-label" style={{ marginLeft: 8 }}>From date</span>
          <input
            className="filter-date"
            type="date"
            value={fromDate}
            max={new Date().toISOString().slice(0, 10)}
            onChange={e => { setFromDate(e.target.value); setPage(1) }}
          />
          {fromDate && (
            <button className="btn-clear-filter" onClick={() => setFromDate('')}>
              ✕ clear
            </button>
          )}
        </div>

        {/* ── Status bar ── */}
        {(loading || (allArticles.length > 0 && !error)) && (
          <div className="status-bar">
            {loading ? (
              <>
                <div className="spinner" />
                <span>Fetching from GNews REST endpoint…</span>
              </>
            ) : (
              <>
                <div className="status-dot" />
                <span>
                  {allArticles.length} articles for <strong>"{lastQuery}"</strong>
                  {' · '}{language === 'en' ? 'English' : language}
                  {fromDate ? ` · from ${fromDate}` : ''}
                  {totalPages > 1 ? ` · page ${page} of ${totalPages}` : ''}
                </span>
              </>
            )}
          </div>
        )}

        {/* ── Error state ── */}
        {error && (
          <div className="state-box is-error">
            <div className="icon">⚠</div>
            <h3>Request Failed</h3>
            <p>{error}</p>
            <button
              className="btn-primary"
              style={{ marginTop: 16 }}
              onClick={resetKey}
            >
              Reset Token
            </button>
          </div>
        )}

        {/* ── No results ── */}
        {!loading && !error && query.length >= 2 && allArticles.length === 0 && lastQuery && (
          <div className="state-box">
            <div className="icon">◎</div>
            <h3>No results found</h3>
            <p>Try different keywords, remove the date filter, or switch language.</p>
          </div>
        )}

        {/* ── Idle prompt ── */}
        {!loading && !error && query.length < 2 && apiKey && (
          <div className="state-box">
            <div className="icon">✦</div>
            <h3>Start typing to search</h3>
            <p>
              Results appear as you type. Each search sends a concurrent REST request
              to the GNews service — demonstrating scalable service request handling,
              the core concept from CS-310 Lecture 1 on Types of Scaling.
            </p>
          </div>
        )}

        {/* ── Results list ── */}
        {!error && pageArticles.length > 0 && (
          <>
            {pageArticles.map((article, i) => (
              <ResultItem
                key={article.url + i}
                article={article}
                query={query}
                index={i}
              />
            ))}
            <Pagination page={page} totalPages={totalPages} onPage={setPage} />
          </>
        )}

      </main>

      <footer className="footer">
        CS-310 Scalable Software Architectures · HW3 Adaptation · NewsSearch<br />
        Powered by GNews.io · React 18 · Vite · REST + JSON
      </footer>
    </>
  )
}

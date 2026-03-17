import { useState, useEffect, useRef, useCallback } from 'react'

const PAGE_SIZE = 10

/**
 * Custom hook that manages all search state and API calls.
 *
 * Architecture notes (CS-310 HW3):
 * - Requests go to /api/news which Vite proxies to https://gnews.io server-side,
 *   bypassing browser CORS restrictions entirely.
 * - Debouncing (400ms) prevents a new HTTP request on every single keystroke.
 * - A requestId counter cancels stale responses — if the user types "war" quickly,
 *   only the response to the final query is applied to state.
 * - Client-side pagination slices the fetched results array (GNews free tier
 *   returns up to 10 articles per call, so pagination works over that set).
 */
export function useNewsSearch(apiKey) {
  const [query, setQuery]               = useState('')
  const [language, setLanguage]         = useState('en')
  const [fromDate, setFromDate]         = useState('')
  const [allArticles, setAllArticles]   = useState([])
  const [totalResults, setTotalResults] = useState(0)
  const [page, setPage]                 = useState(1)
  const [loading, setLoading]           = useState(false)
  const [error, setError]               = useState(null)
  const [lastQuery, setLastQuery]       = useState('')

  const debounceRef  = useRef(null)
  const requestIdRef = useRef(0)

  const fetchNews = useCallback(async (q, lang, from, key) => {
    const k = key || apiKey
    if (!k || !q || q.trim().length < 2) {
      setAllArticles([])
      setTotalResults(0)
      setError(null)
      return
    }

    const thisId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    // Build URL — Vite proxy rewrites /api/news → https://gnews.io/api/v4/search
    const params = new URLSearchParams({
      q:      q.trim(),
      lang:   lang || 'en',
      max:    10,
      token:  k,
    })
    if (from) params.set('from', from + 'T00:00:00Z')

    try {
      const res  = await fetch(`/api/news?${params}`)
      const data = await res.json()

      // Discard stale responses — user may have typed more while this was in flight
      if (thisId !== requestIdRef.current) return

      if (!res.ok || data.errors) {
        const msg = data.errors
          ? (Array.isArray(data.errors) ? data.errors.join(' ') : JSON.stringify(data.errors))
          : `HTTP ${res.status}`
        setError(msg)
        setAllArticles([])
        setTotalResults(0)
      } else {
        setAllArticles(data.articles || [])
        setTotalResults(data.totalArticles || data.articles?.length || 0)
        setPage(1)
        setLastQuery(q)
      }
    } catch (e) {
      if (thisId !== requestIdRef.current) return
      setError('Network error — make sure the Vite dev server is running (npm run dev).')
      setAllArticles([])
    } finally {
      if (thisId === requestIdRef.current) setLoading(false)
    }
  }, [apiKey])

  // Debounced search whenever query, language, date, or key changes
  useEffect(() => {
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      fetchNews(query, language, fromDate, apiKey)
    }, 400)
    return () => clearTimeout(debounceRef.current)
  }, [query, language, fromDate, apiKey])

  // Current page's slice of results (client-side pagination)
  const pageArticles = allArticles.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const totalPages   = Math.ceil(allArticles.length / PAGE_SIZE)

  return {
    query, setQuery,
    language, setLanguage,
    fromDate, setFromDate,
    pageArticles, allArticles,
    totalResults, totalPages,
    page, setPage,
    loading, error, lastQuery,
    PAGE_SIZE,
  }
}

import { useEffect, useState } from 'react'

// Runs an async function and tracks { data, loading, error }.
// Pass deps (like useEffect) to re-run when they change, e.g. useAsync(() => load(id), [id]).
// Call reload() to retry after an error.
export function useAsync(fn, deps = []) {
  const key = JSON.stringify(deps)
  const [state, setState] = useState({ key, data: null, loading: true, error: '' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    setState({ key, data: null, loading: true, error: '' })
    fn()
      .then((data) => !cancelled && setState({ key, data, loading: false, error: '' }))
      .catch(
        (err) => !cancelled && setState({ key, data: null, loading: false, error: err.message || 'Something went wrong.' })
      )
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt])

  // If the inputs changed but the effect has not run yet, never show the old result.
  const stale = state.key !== key
  return {
    data: stale ? null : state.data,
    loading: stale || state.loading,
    error: stale ? '' : state.error,
    reload: () => setAttempt((n) => n + 1),
  }
}

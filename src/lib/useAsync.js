import { useEffect, useState } from 'react'

// Runs an async function and tracks { data, loading, error }. Call reload() to retry.
export function useAsync(fn) {
  const [state, setState] = useState({ data: null, loading: true, error: '' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    setState((s) => ({ ...s, loading: true, error: '' }))
    fn()
      .then((data) => !cancelled && setState({ data, loading: false, error: '' }))
      .catch((err) =>
        !cancelled && setState({ data: null, loading: false, error: err.message || 'Something went wrong.' })
      )
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt])

  return { ...state, reload: () => setAttempt((n) => n + 1) }
}

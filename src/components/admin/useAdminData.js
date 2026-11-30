import { useCallback, useEffect, useState } from 'react'

// Small helper used by the dashboard pages: runs a loader, tracks loading / error.
export default function useAdminData(loader) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setData(await loader())
    } catch (e) {
      setError(e.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => { load() }, [load])
  return { data, setData, error, loading, reload: load }
}

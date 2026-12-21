import { useCallback, useEffect, useState } from 'react';

// Pass a memoized loader (useCallback) so a render does not restart the request.
export function useResource(loader, { keepPreviousData = false } = {}) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    setState(previous => ({ data: keepPreviousData ? previous.data : null, loading: true, error: null }));
    Promise.resolve().then(loader)
      .then(data => { if (active) setState({ data, loading: false, error: null }); })
      .catch(error => { if (active) setState({ data: null, loading: false, error }); });
    return () => { active = false; };
  }, [loader, revision, keepPreviousData]);
  const reload = useCallback(() => setRevision(value => value + 1), []);
  return { ...state, reload };
}

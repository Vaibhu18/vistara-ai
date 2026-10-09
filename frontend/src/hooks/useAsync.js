import { useEffect, useEffectEvent, useState, useCallback } from "react";

export function useAsync(fn, deps, { enabled = true } = {}) {
  const [tick, setTick] = useState(0);
  const [res, setRes] = useState({ key: null, data: null, error: null });
  const key = enabled ? `${JSON.stringify(deps)}#${tick}` : null;
  const run = useEffectEvent(fn);

  useEffect(() => {
    if (key === null) return undefined;
    let cancelled = false;
    run()
      .then((data) => !cancelled && setRes({ key, data, error: null }))
      .catch((error) => !cancelled && setRes((prev) => ({ key, data: prev.data, error })));
    return () => { cancelled = true; };
  }, [key]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const settled = key !== null && res.key === key;
  return { data: enabled ? res.data : null, error: settled ? res.error : null, loading: enabled && !settled, reload };
}

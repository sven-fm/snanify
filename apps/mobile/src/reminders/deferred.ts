import { useEffect, useRef, useState } from "react";

/**
 * A value worked out after the frame: the sky behind the occasion dates is
 * heavy on a first reading of the day, and the screen draws before it. Null
 * until it is in. `key` names what the value depends on; null computes nothing.
 */
export function useDeferred<T>(key: string | null, compute: () => T): T | null {
  const [found, setFound] = useState<{ key: string; value: T } | null>(null);
  const latest = useRef(compute);
  latest.current = compute;
  useEffect(() => {
    if (!key) return;
    const id = setTimeout(() => setFound({ key, value: latest.current() }), 0);
    return () => clearTimeout(id);
  }, [key]);
  return found && found.key === key ? found.value : null;
}

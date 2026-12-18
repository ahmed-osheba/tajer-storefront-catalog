import { useEffect, useRef, useState } from 'react';

/** The value, but only after it stopped changing for `delay` ms. */
export function useDebounced<T>(value: T, delay = 350): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

/**
 * A field that edits locally and commits to the outside (the URL) after a pause.
 * Outside changes (Back button, "clear all") flow back in, without fighting what the shopper is typing.
 */
export function useDebouncedField<T>(external: T, commit: (v: T) => void, delay = 350, same: (a: T, b: T) => boolean = Object.is) {
  const [local, setLocal] = useState(external);
  const committed = useRef(external);
  const commitRef = useRef(commit);
  commitRef.current = commit;
  const debounced = useDebounced(local, delay);

  useEffect(() => {
    if (same(debounced, committed.current)) return;
    committed.current = debounced;
    commitRef.current(debounced);
  }, [debounced]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (same(external, committed.current)) return;
    committed.current = external;
    setLocal(external);
  }, [external]); // eslint-disable-line react-hooks/exhaustive-deps

  return [local, setLocal] as const;
}

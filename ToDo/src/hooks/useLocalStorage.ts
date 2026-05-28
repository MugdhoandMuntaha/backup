"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export interface UseLocalStorageOptions<T> {
  /** Custom serialization (default: JSON.stringify) */
  serialize?: (value: T) => string;
  /** Custom deserialization (default: JSON.parse) — should throw on invalid data */
  deserialize?: (raw: string) => T;
}

function defaultSerialize<T>(value: T): string {
  return JSON.stringify(value);
}

function defaultDeserialize<T>(raw: string): T {
  return JSON.parse(raw) as T;
}

function safeRead<T>(
  key: string,
  initialValue: T,
  deserialize: (raw: string) => T
): T {
  if (typeof window === "undefined") {
    return initialValue;
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return initialValue;
    }
    return deserialize(raw);
  } catch {
    return initialValue;
  }
}

function safeWrite(key: string, serialized: string): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(key, serialized);
  } catch (e) {
    console.error(`[useLocalStorage] Failed to write key "${key}"`, e);
  }
}

function safeRemove(key: string): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.removeItem(key);
  } catch (e) {
    console.error(`[useLocalStorage] Failed to remove key "${key}"`, e);
  }
}

/**
 * Syncs state with `localStorage` on the client. First paint uses `initialValue`
 * to avoid SSR/hydration mismatches; after mount, reads stored JSON and sets
 * `isHydrated` to true (use for skeletons).
 *
 * Supports custom serialize/deserialize for non-JSON-safe values if needed.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  options?: UseLocalStorageOptions<T>
): readonly [
  value: T,
  setValue: (updater: T | ((prev: T) => T)) => void,
  remove: () => void,
  isHydrated: boolean,
] {
  const serialize = options?.serialize ?? defaultSerialize;
  const deserialize = options?.deserialize ?? defaultDeserialize;

  const serializeRef = useRef(serialize);
  const deserializeRef = useRef(deserialize);
  serializeRef.current = serialize;
  deserializeRef.current = deserialize;

  const initialRef = useRef(initialValue);
  initialRef.current = initialValue;

  const [value, setValueState] = useState<T>(() => initialValue);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const loaded = safeRead(key, initialRef.current, deserializeRef.current);
    setValueState(loaded);
    setIsHydrated(true);
  }, [key]);

  const setValue = useCallback(
    (updater: T | ((prev: T) => T)) => {
      setValueState((prev) => {
        const next = typeof updater === "function" ? (updater as (p: T) => T)(prev) : updater;
        safeWrite(key, serializeRef.current(next));
        return next;
      });
    },
    [key]
  );

  const remove = useCallback(() => {
    safeRemove(key);
    setValueState(initialRef.current);
  }, [key]);

  useEffect(() => {
    if (typeof window === "undefined" || !isHydrated) {
      return;
    }
    const onStorage = (event: StorageEvent) => {
      if (event.key !== key || event.storageArea !== window.localStorage) {
        return;
      }
      if (event.newValue === null) {
        setValueState(initialRef.current);
        return;
      }
      try {
        setValueState(deserializeRef.current(event.newValue));
      } catch {
        setValueState(initialRef.current);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [key, isHydrated]);

  return useMemo(
    () => [value, setValue, remove, isHydrated] as const,
    [value, setValue, remove, isHydrated]
  );
}

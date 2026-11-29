"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

const STORAGE_KEY = "rfa-sepa-favorites";

interface FavoritesValue {
  has: (key: string) => boolean;
  toggle: (key: string) => void;
}

const FavoritesContext = createContext<FavoritesValue>({ has: () => false, toggle: () => {} });

/** Menyimpan item favorit (kartu daya tarik & villa) di browser, dipakai bersama seluruh halaman Sepa. */
export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [keys, setKeys] = useState<Set<string>>(new Set());

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
      if (Array.isArray(saved)) setKeys(new Set(saved.filter((k): k is string => typeof k === "string")));
    } catch {
      /* favorit tetap bisa dipakai tanpa penyimpanan */
    }
  }, []);

  const toggle = useCallback((key: string) => {
    setKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(next)));
      } catch {
        /* status tetap aktif selama halaman terbuka */
      }
      return next;
    });
  }, []);

  const value = useMemo<FavoritesValue>(() => ({ has: (k) => keys.has(k), toggle }), [keys, toggle]);
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function FavoriteButton({ favKey, name }: { favKey: string; name: string }) {
  const { has, toggle } = useContext(FavoritesContext);
  const active = has(favKey);
  return (
    <button
      type="button"
      className={"sp-suite-favorite" + (active ? " is-active" : "")}
      aria-pressed={active}
      aria-label={(active ? "Hapus " : "Tambahkan ") + name + (active ? " dari favorit" : " ke favorit")}
      onClick={() => toggle(favKey)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
      </svg>
    </button>
  );
}

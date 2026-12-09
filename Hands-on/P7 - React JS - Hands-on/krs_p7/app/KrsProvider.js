"use client";

// Membagikan daftar mata kuliah yang diambil ke semua halaman,
// sehingga total SKS bisa tampil di menu atas.
import { createContext, useContext, useReducer } from "react";

const KrsContext = createContext(null);

function reducer(state, aksi) {
  switch (aksi.type) {
    case "ambil":
      return [...state, aksi.matkul];
    case "kosongkan":
      return [];
    default:
      return state;
  }
}

export function KrsProvider({ children }) {
  const [diambil, kirim] = useReducer(reducer, []);
  const total = diambil.reduce((a, m) => a + m.sks, 0);

  return (
    <KrsContext.Provider value={{ diambil, kirim, total }}>
      {children}
    </KrsContext.Provider>
  );
}

export function useKrs() {
  return useContext(KrsContext);
}

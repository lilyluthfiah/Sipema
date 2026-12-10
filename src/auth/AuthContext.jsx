import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/* ========================================
   SESI AUTENTIKASI
   Status login disinkronkan dengan sesi backend (cookie HttpOnly).
   localStorage hanya menyimpan salinan info pengguna untuk tampilan
   saat muat ulang; sumber kebenaran tetap sesi backend (/api/auth/me).
   ======================================== */

const KUNCI_SESI = "sipema_sesi";

const AuthContext = createContext(null);

function bacaSesi() {
  try {
    if (typeof window === "undefined") return null;
    const mentah = sessionStorage.getItem(KUNCI_SESI) || localStorage.getItem(KUNCI_SESI);
    if (!mentah) return null;
    const data = JSON.parse(mentah);
    if (data && data.sudahLogin && data.username && data.peran) return data;
    return null;
  } catch {
    return null;
  }
}

function tulisSesi(data) {
  try {
    if (typeof window === "undefined") return;
    if (data) {
      const teks = JSON.stringify(data);
      localStorage.setItem(KUNCI_SESI, teks);
      sessionStorage.setItem(KUNCI_SESI, teks);
    } else {
      localStorage.removeItem(KUNCI_SESI);
      sessionStorage.removeItem(KUNCI_SESI);
    }
  } catch {
    /* penyimpanan tidak tersedia — abaikan */
  }
}

function normalisasiPengguna(user) {
  if (!user || !user.username || !user.role) return null;
  return {
    id: user.id ?? null,
    nama: user.nama || user.username,
    username: user.username,
    peran: user.role,
  };
}

export function AuthProvider({ children }) {
  const [sesi, setSesi] = useState(() => bacaSesi());
  const [memeriksaSesi, setMemeriksaSesi] = useState(true);

  const terapkanPengguna = useCallback((user) => {
    const pengguna = normalisasiPengguna(user);
    if (!pengguna) return null;
    const data = { sudahLogin: true, ...pengguna };
    setSesi(data);
    tulisSesi(data);
    return pengguna;
  }, []);

  const hapusSesiLokal = useCallback(() => {
    setSesi(null);
    tulisSesi(null);
  }, []);

  useEffect(() => {
    let aktif = true;
    async function sinkronkanSesi() {
      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "include",
          headers: { Accept: "application/json" },
        });
        const payload = await response.json().catch(() => null);
        if (!aktif) return;
        if (response.ok && payload?.success && payload?.data?.user) {
          terapkanPengguna(payload.data.user);
        } else {
          hapusSesiLokal();
        }
      } catch {
        // Jika backend tidak bisa dihubungi, pertahankan salinan lokal agar tidak logout paksa.
      } finally {
        if (aktif) setMemeriksaSesi(false);
      }
    }
    sinkronkanSesi();
    return () => {
      aktif = false;
    };
  }, [terapkanPengguna, hapusSesiLokal]);

  const nilai = useMemo(() => {
    const sudahLogin = Boolean(sesi && sesi.sudahLogin && sesi.username && sesi.peran);

    return {
      sudahLogin,
      memeriksaSesi,
      pengguna: sudahLogin
        ? { id: sesi.id ?? null, nama: sesi.nama || sesi.username, username: sesi.username, peran: sesi.peran }
        : null,
      login: (user) => terapkanPengguna(user),
      logout: async () => {
        try {
          await fetch("/api/auth/logout", {
            method: "POST",
            credentials: "include",
            headers: { Accept: "application/json" },
          });
        } catch {
          /* abaikan kegagalan jaringan saat logout */
        } finally {
          hapusSesiLokal();
        }
      },
    };
  }, [sesi, memeriksaSesi, terapkanPengguna, hapusSesiLokal]);

  return <AuthContext.Provider value={nilai}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const konteks = useContext(AuthContext);
  if (!konteks) {
    throw new Error("useAuth harus dipakai di dalam AuthProvider.");
  }
  return konteks;
}

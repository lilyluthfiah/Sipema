import { useState } from "react";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import OutlinedInput from "@mui/material/OutlinedInput";
import SvgIcon from "@mui/material/SvgIcon";
import Typography from "@mui/material/Typography";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";

/* ========================================
   PALET WARNA KHUSUS HALAMAN LOGIN
   Konsisten Navy, Putih, Abu Netral & Aksen Kuning
   ======================================== */

const WARNA_LOGIN = {
  navyUtama: "#0B2348",
  navyGelap: "#071B38",
  kuningAksen: "#F5C542",
  putih: "#FFFFFF",
  latarKanan: "#F5F7FA",
  teksUtama: "#14213D",
  teksSekunder: "#7B8495",
  borderInput: "#DCE2EB",
};

const loginTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: WARNA_LOGIN.navyUtama,
      dark: WARNA_LOGIN.navyGelap,
      light: "#1C3B6E",
      contrastText: WARNA_LOGIN.putih,
    },
    background: {
      default: WARNA_LOGIN.latarKanan,
      paper: WARNA_LOGIN.putih,
    },
    text: {
      primary: WARNA_LOGIN.teksUtama,
      secondary: WARNA_LOGIN.teksSekunder,
    },
    divider: WARNA_LOGIN.borderInput,
  },
  typography: {
    fontFamily: "'Inter', 'Plus Jakarta Sans', Arial, sans-serif",
    fontSize: 13,
    button: { textTransform: "none", fontWeight: 700 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 10, boxShadow: "none" },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: WARNA_LOGIN.putih,
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: WARNA_LOGIN.borderInput,
            borderWidth: "1.2px",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#B5C0D0",
          },
          "&.Mui-focused": {
            boxShadow: "0 0 0 3px rgba(11, 35, 72, 0.12)",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: WARNA_LOGIN.navyUtama,
            borderWidth: "1.5px",
          },
        },
      },
    },
  },
});

const KEUNGGULAN_SISTEM = [
  "Jadwal & Peserta",
  "Notulen & Arsip",
  "Pelacakan PIC",
];

/* ========================================
   PENYIMPANAN "INGAT SAYA"
   Hanya username yang disimpan (tanpa password)
   ======================================== */

const KUNCI_INGAT = "sipema_ingat_saya";
const KUNCI_USERNAME = "sipema_username";

function ambilUsernameTersimpan() {
  try {
    if (typeof window === "undefined" || !window.localStorage) return "";
    return localStorage.getItem(KUNCI_INGAT) === "1" ? localStorage.getItem(KUNCI_USERNAME) || "" : "";
  } catch {
    return "";
  }
}

function simpanIngatSaya(username, ingat) {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    if (ingat) {
      localStorage.setItem(KUNCI_INGAT, "1");
      localStorage.setItem(KUNCI_USERNAME, username);
    } else {
      localStorage.removeItem(KUNCI_INGAT);
      localStorage.removeItem(KUNCI_USERNAME);
    }
  } catch {
    /* penyimpanan tidak tersedia — abaikan */
  }
}

/* ========================================
   IKON FORM LOGIN (MUI SvgIcon Outline Minimalis)
   ======================================== */

function IkonOutline({ children, sx }) {
  return (
    <SvgIcon
      viewBox="0 0 24 24"
      aria-hidden="true"
      sx={{
        fontSize: "18px",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.6,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        ...sx,
      }}
    >
      {children}
    </SvgIcon>
  );
}

function IkonUserOutline() {
  return (
    <IkonOutline>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M5 19.5c0-3.2 3.1-5.3 7-5.3s7 2.1 7 5.3" />
    </IkonOutline>
  );
}

function IkonGembokOutline() {
  return (
    <IkonOutline>
      <rect x="5" y="10.5" width="14" height="10" rx="2.2" />
      <path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" />
      <circle cx="12" cy="15.5" r="0.9" fill="currentColor" stroke="none" />
    </IkonOutline>
  );
}

function IkonMataOutline({ terbuka }) {
  if (terbuka) {
    return (
      <IkonOutline>
        <path d="M17.94 17.94A10.9 10.9 0 0 1 12 18.2c-6.2 0-9.8-6.2-9.8-6.2a18.2 18.2 0 0 1 4.4-4.8" />
        <path d="M9.9 6.1A10.7 10.7 0 0 1 12 5.8c6.2 0 9.8 6.2 9.8 6.2a18.2 18.2 0 0 1-2.2 2.9" />
        <path d="M14.12 14.12a2.8 2.8 0 0 1-4.24-4.24" />
        <path d="m3 3 18 18" />
      </IkonOutline>
    );
  }

  return (
    <IkonOutline>
      <path d="M2.2 12s3.6-6.2 9.8-6.2 9.8 6.2 9.8 6.2-3.6 6.2-9.8 6.2-9.8-6.2-9.8-6.2Z" />
      <circle cx="12" cy="12" r="2.8" />
    </IkonOutline>
  );
}

function IkonKotakCheckbox({ checked = false }) {
  return (
    <IkonOutline sx={{ fontSize: "18px" }}>
      <rect
        x="3.5"
        y="3.5"
        width="17"
        height="17"
        rx="4"
        fill={checked ? "currentColor" : "none"}
        stroke="currentColor"
      />
      {checked && <path d="m8 12.2 2.6 2.6 5.4-5.6" stroke="#FFFFFF" strokeWidth="1.9" />}
    </IkonOutline>
  );
}

/* ========================================
   ILUSTRASI UTAMA HALAMAN LOGIN
   ======================================== */

function IlustrasiProduktivitas() {
  return (
    <Box
      sx={{
        width: "500%",
        maxWidth: "650px",
        height: "min(48vh, 390px)",
        position: "absolute",
        top: "auto",
        left: "58%",
        bottom: "76px",
        transform: "translateX(-50%)",
        margin: 0,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background:
          "radial-gradient(ellipse at 52% 72%, rgba(30, 59, 99, 0.22) 0%, rgba(18, 42, 77, 0.1) 42%, transparent 72%)",
        zIndex: 0,
        pointerEvents: "none",
        "&::before": {
          content: '""',
          position: "absolute",
          left: "9%",
          bottom: "7%",
          width: "82%",
          height: "12%",
          borderRadius: "50%",
          background:
            "radial-gradient(ellipse, rgba(1, 7, 18, 0.48) 0%, rgba(1, 7, 18, 0.2) 42%, transparent 76%)",
          filter: "blur(14px)",
          zIndex: 0,
        },
        "@media (max-width:900px)": {
          display: "none",
        },
      }}
    >
      <Box
        component="img"
        src="/images/login-laptop.png"
        alt=""
        aria-hidden="true"
        sx={{
          display: "block",
          width: "100%",
          height: "100%",
          objectFit: "contain",
          position: "relative",
          zIndex: 1,
          maskImage: "radial-gradient(ellipse 100% 100% at 50% 50%, #000 78%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 100% 100% at 50% 50%, #000 78%, transparent 100%)",
        }}
      />
      <Box
        component="svg"
        viewBox="0 0 460 300"
        aria-hidden="true"
        sx={{
          display: "none",
          width: "100%",
          height: "auto",
          overflow: "visible",
          filter: "drop-shadow(0 26px 40px rgba(3, 10, 26, 0.55))",
        }}
      >
        <defs>
          <radialGradient id="cahayaLatar" cx="50%" cy="55%" r="50%">
            <stop offset="0%" stopColor="#1E4D92" stopOpacity="0.48" />
            <stop offset="65%" stopColor="#0E2C59" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#071B38" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="bukuSampul" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1B3F77" />
            <stop offset="55%" stopColor="#112C57" />
            <stop offset="100%" stopColor="#0A1E3E" />
          </linearGradient>

          <linearGradient id="bukuHalaman" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F1F5F9" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>

          <linearGradient id="tabletLayar" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#16386B" />
            <stop offset="50%" stopColor="#0F2850" />
            <stop offset="100%" stopColor="#091B38" />
          </linearGradient>

          <linearGradient id="tabletBelakang" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0C2245" />
            <stop offset="100%" stopColor="#051329" />
          </linearGradient>

          <linearGradient id="aksenEmas" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDE073" />
            <stop offset="55%" stopColor="#F5C542" />
            <stop offset="100%" stopColor="#C9961A" />
          </linearGradient>

          <linearGradient id="penaBadan" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E4682" />
            <stop offset="50%" stopColor="#0F2952" />
            <stop offset="100%" stopColor="#081834" />
          </linearGradient>
        </defs>

        {/* Cahaya lembut di belakang ilustrasi */}
        <ellipse cx="230" cy="175" rx="195" ry="105" fill="url(#cahayaLatar)" />

        {/* Bayangan meja di bawah buku & pena */}
        <path
          d="M66 205 L235 128 L412 204 L240 278 Z"
          fill="#041024"
          opacity="0.62"
        />

        {/* BUKU CATATAN (Notebook) */}
        {/* Alas bawah sampul */}
        <path
          d="M72 195 L232 121 L392 189 C398 192 398 200 392 203 L236 271 C230 274 222 274 216 271 L72 209 C66 206 66 198 72 195 Z"
          fill="#06152E"
        />

        {/* Tumpukan kertas putih di sisi kanan-bawah buku */}
        <path
          d="M234 256 L386 190 L386 200 L234 267 Z"
          fill="url(#bukuHalaman)"
        />
        <path
          d="M76 198 L234 256 L234 267 L76 207 Z"
          fill="#94A3B8"
          opacity="0.65"
        />
        <line x1="238" y1="260" x2="384" y2="195" stroke="#94A3B8" strokeWidth="0.8" opacity="0.6" />

        {/* Sampul atas buku */}
        <path
          d="M72 187 L230 115 C235 113 241 113 246 115 L391 178 C397 181 397 188 391 191 L236 258 C230 261 222 261 216 258 L72 197 C66 194 66 190 72 187 Z"
          fill="url(#bukuSampul)"
          stroke="#265193"
          strokeWidth="1.2"
        />

        {/* Garis jahitan tepi buku */}
        <path
          d="M84 190 L232 122 L380 185 L232 250 Z"
          fill="none"
          stroke="#315E9E"
          strokeWidth="1"
          strokeDasharray="4 4"
          opacity="0.55"
        />

        {/* TABLET / STAND DUDUKAN */}
        {/* Sisi penopang belakang tablet (membentuk sudut A-frame) */}
        <path
          d="M174 34 L296 81 L322 188 L224 218 Z"
          fill="url(#tabletBelakang)"
          stroke="#193B70"
          strokeWidth="1.2"
        />

        {/* Celah dalam stand tablet */}
        <path
          d="M238 112 L292 86 L313 177 L240 202 Z"
          fill="#040F22"
        />

        {/* Bayangan tablet di atas sampul buku */}
        <path
          d="M112 178 L226 225 L318 186 L210 145 Z"
          fill="#051329"
          opacity="0.65"
        />

        {/* Frame luar tablet */}
        <path
          d="M170 36 C171 30 177 27 183 29 L293 74 C298 76 301 82 299 88 L266 208 C264 214 258 217 252 215 L127 166 C121 164 118 158 120 152 Z"
          fill="#0E2850"
          stroke="#2A579C"
          strokeWidth="1.4"
        />

        {/* Permukaan layar tablet */}
        <path
          d="M176 42 C177 38 181 36 185 38 L285 78 C289 80 291 84 290 88 L259 200 C258 204 254 206 250 204 L135 160 C131 158 129 154 130 150 Z"
          fill="url(#tabletLayar)"
          stroke="#1F4782"
          strokeWidth="1"
        />

        {/* Engsel aksen emas di bagian atas tablet */}
        <path
          d="M173 34 L186 29 L295 74 L286 79 Z"
          fill="url(#aksenEmas)"
          opacity="0.92"
        />
        <circle cx="293" cy="79" r="3" fill="#FDE073" />

        {/* Layar tablet dibiarkan polos seperti ilustrasi referensi */}
        {/* PENA EKSEKUTIF NAVY & EMAS */}
        <g transform="translate(302, 232) rotate(-29)">
          {/* Bayangan pena */}
          <ellipse cx="42" cy="16" rx="58" ry="6" fill="#030D1F" opacity="0.55" />

          {/* Ujung runcing pena (nib emas) */}
          <path d="M-24 6 L-6 1.5 L-6 10.5 Z" fill="url(#aksenEmas)" />
          <circle cx="-23" cy="6" r="1.4" fill="#FDE073" />

          {/* Leher pena */}
          <rect x="-6" y="1.5" width="14" height="9" rx="1.5" fill="#0B1F3F" />

          {/* Cincin tengah emas */}
          <rect x="8" y="1" width="4" height="10" rx="1" fill="url(#aksenEmas)" />

          {/* Badan utama pena */}
          <rect x="12" y="1" width="76" height="10" rx="5" fill="url(#penaBadan)" stroke="#2A5699" strokeWidth="0.8" />

          {/* Kilap cahaya pada badan pena */}
          <line x1="16" y1="3.5" x2="82" y2="3.5" stroke="#5382C7" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />

          {/* Cincin tutup & ujung belakang emas */}
          <rect x="44" y="0.8" width="3.5" height="10.4" fill="url(#aksenEmas)" />
          <rect x="84" y="1.4" width="6" height="9.2" rx="3" fill="url(#aksenEmas)" />

          {/* Klip emas pena */}
          <path
            d="M48 2 L79 2 C81 2 82 3.2 80 3.8 L51 3.8 Z"
            fill="url(#aksenEmas)"
          />
        </g>
      </Box>
    </Box>
  );
}

/* ========================================
   HALAMAN LOGIN SIPEMA
   ======================================== */

export default function LoginPage({ onLoginSuccess }) {
  const [username, setUsername] = useState(() => ambilUsernameTersimpan());
  const [password, setPassword] = useState("");
  const [tampilPassword, setTampilPassword] = useState(false);
  const [ingatSaya, setIngatSaya] = useState(() => ambilUsernameTersimpan() !== "");
  const [pesan, setPesan] = useState([]);
  const [sedangMasuk, setSedangMasuk] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  async function handleLogin(e) {
    e.preventDefault();

    const validasi = [];
    if (!username.trim()) validasi.push("Username wajib diisi");
    if (!password) validasi.push("Password wajib diisi");
    if (validasi.length) {
      setPesan(validasi);
      return;
    }

    const namaBersih = username.trim();
    setSedangMasuk(true);
    setPesan([]);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ username: namaBersih, password }),
      });

      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.success) {
        const pesanGagal =
          (payload && typeof payload.message === "string" && payload.message) ||
          "Login gagal. Silakan coba lagi.";
        setPesan([pesanGagal]);
        return;
      }

      const user = payload?.data?.user;
      const redirect = payload?.data?.redirect;
      if (!user || !redirect) {
        setPesan(["Respons server tidak valid."]);
        return;
      }

      simpanIngatSaya(namaBersih, ingatSaya);
      login(user);
      if (onLoginSuccess) onLoginSuccess();
      navigate(redirect, { replace: true });
    } catch {
      setPesan(["Tidak dapat terhubung ke server. Pastikan backend berjalan."]);
    } finally {
      setSedangMasuk(false);
    }
  }

  const gayaLabel = {
    display: "block",
    margin: "0 0 8px",
    color: WARNA_LOGIN.teksUtama,
    fontSize: "13.5px",
    fontWeight: 600,
    lineHeight: 1.4,
    letterSpacing: "normal",
  };

  const gayaInput = {
    height: "48px",
    alignItems: "center",
    gap: "10px",
    px: "14px",
    mb: "18px",
    borderRadius: "10px",
    backgroundColor: WARNA_LOGIN.putih,
    color: WARNA_LOGIN.teksUtama,
    transition: "border-color 0.2s ease, box-shadow 0.2s ease",
    "& .MuiOutlinedInput-notchedOutline": {
      borderColor: WARNA_LOGIN.borderInput,
      borderWidth: "1.2px",
    },
    "&:hover .MuiOutlinedInput-notchedOutline": {
      borderColor: "#B5C0D0",
    },
    "&.Mui-focused": {
      boxShadow: "0 0 0 3px rgba(11, 35, 72, 0.12)",
    },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: WARNA_LOGIN.navyUtama,
      borderWidth: "1.5px",
    },
    "& .MuiInputBase-input": {
      fontSize: "14px",
      fontFamily: "inherit",
      lineHeight: "normal",
      letterSpacing: "normal",
      color: WARNA_LOGIN.teksUtama,
      padding: "0",
      minWidth: 0,
      "&::placeholder": {
        color: WARNA_LOGIN.teksSekunder,
        opacity: 1,
      },
    },
    "& .MuiInputAdornment-root": {
      margin: 0,
      color: WARNA_LOGIN.navyUtama,
      transition: "color 0.2s ease",
    },
  };

  return (
    <ThemeProvider theme={loginTheme}>
      <Box
        component="main"
        sx={{
          minHeight: "100vh",
          width: "100%",
          overflowX: "hidden",
          display: "grid",
          gridTemplateColumns: "1.08fr 0.92fr",
          backgroundColor: WARNA_LOGIN.latarKanan,
          fontFamily: "'Inter', 'Plus Jakarta Sans', Arial, sans-serif",
          "@media (max-width:1080px)": {
            gridTemplateColumns: "1fr 1fr",
          },
          "@media (max-width:900px)": {
            gridTemplateColumns: "1fr",
          },
        }}
      >
        {/* ========================================
            BAGIAN KIRI – BRANDING SIPEMA
            ======================================== */}
        <Box
          component="section"
          sx={{
            minHeight: "100vh",
            position: "relative",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "42px clamp(32px, 5vw, 72px) 38px",
            color: WARNA_LOGIN.putih,
            background: `radial-gradient(ellipse at 65% 60%, rgba(26, 70, 134, 0.28) 0%, transparent 58%), linear-gradient(155deg, ${WARNA_LOGIN.navyUtama} 0%, ${WARNA_LOGIN.navyGelap} 100%)`,
            "@media (max-width:1080px)": {
              padding: "36px 32px",
            },
            "@media (max-width:900px)": {
              minHeight: "auto",
              padding: "28px 24px 26px",
              gap: "18px",
            },
          }}
        >
          {/* Dekorasi geometris sudut kanan atas */}
          <Box
            component="svg"
            viewBox="0 0 180 180"
            aria-hidden="true"
            sx={{
              position: "absolute",
              top: 0,
              right: 0,
              width: "155px",
              height: "155px",
              pointerEvents: "none",
              zIndex: 0,
              "@media (max-width:900px)": {
                width: "105px",
                height: "105px",
              },
            }}
          >
            <polygon points="88,0 180,0 180,92 126,92" fill="#16396E" opacity="0.7" />
            <polygon points="125,0 180,0 180,82 104,82" fill={WARNA_LOGIN.kuningAksen} />
            <polygon
              points="102,82 138,82 124,104 88,104"
              fill="none"
              stroke={WARNA_LOGIN.kuningAksen}
              strokeWidth="1.6"
              opacity="0.85"
            />
          </Box>

          {/* Dekorasi geometris sudut kiri bawah */}
          <Box
            component="svg"
            viewBox="0 0 190 190"
            aria-hidden="true"
            sx={{
              position: "absolute",
              bottom: 0,
              left: 0,
              width: "165px",
              height: "165px",
              pointerEvents: "none",
              zIndex: 0,
              "@media (max-width:900px)": {
                width: "96px",
                height: "96px",
                opacity: 0.7,
              },
            }}
          >
            <polygon points="0,84 106,190 58,190 0,132" fill={WARNA_LOGIN.kuningAksen} />
            <polygon points="0,148 42,190 0,190" fill="#133365" />
            <polyline
              points="0,56 134,190"
              fill="none"
              stroke={WARNA_LOGIN.kuningAksen}
              strokeWidth="1.6"
              opacity="0.85"
            />
          </Box>

          {/* Identitas sistem (hanya teks Sipema, tanpa logo S atau ikon lain) */}
          <Box sx={{ position: "relative", zIndex: 1 }}>
            <Typography
              component="span"
              sx={{
                display: "inline-block",
                color: WARNA_LOGIN.putih,
                fontSize: "27px",
                fontWeight: 800,
                letterSpacing: "-0.7px",
                lineHeight: 1.2,
                "@media (max-width:900px)": {
                  fontSize: "23px",
                },
              }}
            >
              
            </Typography>
          </Box>

          {/* Konten utama & ilustrasi tengah-bawah */}
          <Box
            sx={{
              position: "relative",
              zIndex: 1,
              width: "100%",
              maxWidth: "820px",
              margin: "auto 0",
              top: "-120px",
              py: "20px",
              "@media (max-width:1080px)": {
                maxWidth: "540px",
              },
              "@media (max-width:900px)": {
                py: 0,
              },
            }}
          >
            <Typography
              component="h1"
              sx={{
                position: "relative",
                zIndex: 1,
                color: WARNA_LOGIN.putih,
                fontSize: "clamp(28px, 3vw, 42px)",
                fontWeight: 800,
                lineHeight: 1.18,
                letterSpacing: "-0.9px",
                margin: "0 0 16px",
                "@media (max-width:900px)": {
                  fontSize: "24px",
                  marginBottom: "10px",
                },
              }}
            >
              Kelola Meeting,
              <br />
              Dokumentasi, dan
              <br />
              Tindak Lanjut
            </Typography>

            <Typography
              component="p"
              sx={{
                position: "relative",
                zIndex: 1,
                maxWidth: "560px",
                color: "rgba(255, 255, 255, 0.78)",
                fontSize: "14.5px",
                fontWeight: 100,
                lineHeight: 1.72,
                letterSpacing: "normal",
                margin: 0,
                "@media (max-width:900px)": {
                  fontSize: "13.5px",
                  lineHeight: 1.6,
                },
              }}
            >
              Sipema membantu Anda mengelola jadwal meeting, mencatat hasil, dan memantau tindak lanjut dalam satu sistem
              yang terintegrasi.
            </Typography>

          </Box>

          <IlustrasiProduktivitas />

          {/* Poin keunggulan horizontal di bagian bawah */}
          <Box
            component="ul"
            sx={{
              position: "relative",
              zIndex: 1,
              listStyle: "none",
              margin: 0,
              left: "30px",
              padding: 0,
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "12px 28px",
              "@media (max-width:900px)": {
                gap: "8px 18px",
              },
            }}
          >
            {KEUNGGULAN_SISTEM.map((poin) => (
              <Box
                key={poin}
                component="li"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  color: "rgba(255, 255, 255, 0.9)",
                  fontSize: "12.5px",
                  fontWeight: 500,
                  letterSpacing: "normal",
                }}
              >
                <Box
                  component="span"
                  sx={{
                    width: "7px",
                    height: "7px",
                    borderRadius: "50%",
                    backgroundColor: WARNA_LOGIN.kuningAksen,
                    flexShrink: 0,
                  }}
                />
                {poin}
              </Box>
            ))}
          </Box>
        </Box>

        {/* ========================================
            BAGIAN KANAN – FORM LOGIN
            ======================================== */}
        <Box
          component="section"
          sx={{
            minHeight: "100vh",
            position: "relative",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "40px clamp(20px, 4vw, 56px)",
            backgroundColor: WARNA_LOGIN.latarKanan,
            "@media (max-width:900px)": {
              minHeight: "auto",
              padding: "32px 18px 44px",
            },
          }}
        >
          {/* Aksen lingkaran halus bernuansa netral & aksen kuning kecil di area luar card */}
          <Box
            aria-hidden="true"
            sx={{
              position: "absolute",
              top: "10%",
              right: "8%",
              width: "76px",
              height: "76px",
              borderRadius: "50%",
              border: `1.5px solid ${WARNA_LOGIN.borderInput}`,
              pointerEvents: "none",
            }}
          />
          <Box
            aria-hidden="true"
            sx={{
              position: "absolute",
              bottom: "8%",
              right: "7%",
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              border: "1.5px solid rgba(245, 197, 66, 0.55)",
              backgroundColor: "rgba(245, 197, 66, 0.14)",
              pointerEvents: "none",
            }}
          />

          {/* Card Form Login */}
          <Box
            sx={{
              width: "100%",
              maxWidth: "460px",
              position: "relative",
              zIndex: 1,
              backgroundColor: WARNA_LOGIN.putih,
              borderRadius: "24px",
              border: `1px solid ${WARNA_LOGIN.borderInput}`,
              boxShadow: "0 20px 55px rgba(11, 35, 72, 0.08)",
              padding: "40px 38px 36px",
              "@media (max-width:600px)": {
                padding: "30px 22px 28px",
                borderRadius: "20px",
              },
            }}
          >
            {/* Header Card: hanya teks "Sipema" + deskripsi sistem */}
            <Box component="header" sx={{ textAlign: "center" }}>
              <Typography
                component="span"
                sx={{
                  display: "block",
                  color: WARNA_LOGIN.navyUtama,
                  fontSize: "32px",
                  fontWeight: 800,
                  letterSpacing: "-0.8px",
                  lineHeight: 1.2,
                  marginBottom: "8px",
                }}
              >
                Sipema
              </Typography>
              <Typography
                component="p"
                sx={{
                  color: WARNA_LOGIN.teksSekunder,
                  fontSize: "13px",
                  fontWeight: 400,
                  lineHeight: 1.6,
                  letterSpacing: "normal",
                  margin: 0,
                }}
              >
                Sistem Informasi Pengelolaan Meeting
                <br />
                dan Tindak Lanjut
              </Typography>
            </Box>

            {/* Garis horizontal pemisah */}
            <Box
              sx={{
                height: "1px",
                width: "100%",
                backgroundColor: WARNA_LOGIN.borderInput,
                my: "24px",
              }}
            />

            {/* Judul Form */}
            <Typography
              component="h2"
              sx={{
                margin: "0 0 24px",
                color: WARNA_LOGIN.navyUtama,
                fontSize: "24px",
                fontWeight: 700,
                lineHeight: 1.25,
                letterSpacing: "-0.4px",
                textAlign: "center",
              }}
            >
              Selamat Datang!
            </Typography>

            <Box component="form" noValidate onSubmit={handleLogin} sx={{ display: "flex", flexDirection: "column" }}>
              <Typography component="label" htmlFor="username" sx={gayaLabel}>
                Username
              </Typography>
              <OutlinedInput
                id="username"
                name="username"
                type="text"
                placeholder="Masukkan username"
                autoComplete="username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setPesan([]);
                }}
                required
                fullWidth
                startAdornment={
                  <InputAdornment position="start">
                    <IkonUserOutline />
                  </InputAdornment>
                }
                sx={gayaInput}
              />

              <Typography component="label" htmlFor="password" sx={gayaLabel}>
                Password
              </Typography>
              <OutlinedInput
                id="password"
                name="password"
                type={tampilPassword ? "text" : "password"}
                placeholder="Masukkan password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setPesan([]);
                }}
                required
                fullWidth
                startAdornment={
                  <InputAdornment position="start">
                    <IkonGembokOutline />
                  </InputAdornment>
                }
                endAdornment={
                  <InputAdornment position="end">
                    <IconButton
                      type="button"
                      onClick={() => setTampilPassword((prev) => !prev)}
                      edge="end"
                      size="small"
                      aria-label={tampilPassword ? "Sembunyikan password" : "Tampilkan password"}
                      sx={{
                        color: WARNA_LOGIN.navyUtama,
                        "&:hover": {
                          color: WARNA_LOGIN.navyGelap,
                          backgroundColor: "transparent",
                        },
                      }}
                    >
                      <IkonMataOutline terbuka={tampilPassword} />
                    </IconButton>
                  </InputAdornment>
                }
                sx={{ ...gayaInput, mb: "14px" }}
              />

              <FormControlLabel
                control={
                  <Checkbox
                    checked={ingatSaya}
                    onChange={(e) => {
                      setIngatSaya(e.target.checked);
                      setPesan([]);
                    }}
                    icon={<IkonKotakCheckbox />}
                    checkedIcon={<IkonKotakCheckbox checked />}
                    size="small"
                    sx={{
                      color: WARNA_LOGIN.teksSekunder,
                      padding: "4px 8px 4px 4px",
                      "&.Mui-checked": {
                        color: WARNA_LOGIN.navyUtama,
                      },
                      "& .MuiSvgIcon-root": {
                        fontSize: "18px",
                      },
                    }}
                  />
                }
                label="Ingat Saya"
                sx={{
                  alignSelf: "flex-start",
                  margin: "0 0 22px -4px",
                  "& .MuiFormControlLabel-label": {
                    color: WARNA_LOGIN.teksUtama,
                    fontSize: "13px",
                    fontWeight: 500,
                    letterSpacing: "normal",
                  },
                }}
              />

              <Button
                type="submit"
                disabled={sedangMasuk}
                fullWidth
                sx={{
                  minHeight: "48px",
                  padding: "12px 20px",
                  borderRadius: "10px",
                  backgroundColor: WARNA_LOGIN.navyUtama,
                  color: WARNA_LOGIN.putih,
                  fontSize: "15px",
                  fontWeight: 700,
                  lineHeight: 1.4,
                  letterSpacing: "normal",
                  transition: "background-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease",
                  "&:hover": {
                    backgroundColor: WARNA_LOGIN.navyGelap,
                    transform: "translateY(-1px)",
                    boxShadow: "0 10px 22px rgba(11, 35, 72, 0.24)",
                  },
                  "&.Mui-disabled": {
                    backgroundColor: "#6D7D96",
                    color: WARNA_LOGIN.putih,
                  },
                }}
              >
                {sedangMasuk ? "Memproses..." : "Masuk"}
              </Button>
            </Box>

            {pesan.length > 0 && (
              <Box
                role="status"
                aria-live="polite"
                sx={{
                  mt: "16px",
                  px: "14px",
                  py: "10px",
                  borderRadius: "10px",
                  backgroundColor: "#FEF2F2",
                  border: "1px solid #FECACA",
                  display: "flex",
                  flexDirection: "column",
                  gap: "4px",
                }}
              >
                {pesan.map((item) => (
                  <Typography
                    key={item}
                    component="p"
                    sx={{
                      margin: 0,
                      color: "#B91C1C",
                      fontSize: "12.5px",
                      fontWeight: 500,
                      lineHeight: 1.5,
                    }}
                  >
                    {item}
                  </Typography>
                ))}
              </Box>
            )}
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

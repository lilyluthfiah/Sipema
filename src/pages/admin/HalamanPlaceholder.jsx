import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { useNavigate, useLocation } from "react-router-dom";
import { menuNavigasi, menuNavigasiSekretaris, rute } from "../../router/rute";

/* ========================================
   HALAMAN PLACEHOLDER
   Dipakai untuk menu yang belum punya halaman khusus,
   memakai judul dari lokasi URL (bukan state palsu).
   ======================================== */

export default function HalamanPlaceholder({ judul, kembaliPath = rute.beranda }) {
  const navigate = useNavigate();
  const lokasi = useLocation();

  const namaHalaman =
    judul ||
    menuNavigasi.find((item) => item.path === lokasi.pathname)?.nama ||
    menuNavigasiSekretaris?.find((item) => item.path === lokasi.pathname)?.nama ||
    "Halaman";

  return (
    <Box
      sx={{
        minHeight: 390,
        p: "30px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: "17px",
        backgroundColor: "background.paper",
        textAlign: "center",
      }}
    >
      <Box
        sx={{
          width: 65,
          height: 65,
          mb: "22px",
          display: "grid",
          placeItems: "center",
          borderRadius: "20px",
          background: (theme) =>
            `linear-gradient(135deg, ${theme.palette.primary.light}, ${theme.palette.primary.main})`,
          boxShadow: "0 8px 20px rgba(9, 24, 39, 0.16)",
          color: "primary.contrastText",
          fontSize: "31px",
          fontWeight: 800,
        }}
      >
        {namaHalaman.charAt(0)}
      </Box>
      <Typography sx={{ m: "0 0 11px", color: "text.secondary", fontSize: "10px", fontWeight: 750, letterSpacing: "1.5px" }}>
        SIPEMA WORKSPACE
      </Typography>
      <Typography component="h1" sx={{ m: 0, color: "text.primary", fontSize: "25px", fontWeight: 800 }}>
        {namaHalaman}
      </Typography>
      <Typography sx={{ maxWidth: 440, mt: "12px", mb: "22px", color: "text.secondary", fontSize: "12px", lineHeight: 1.8 }}>
        Halaman {namaHalaman.toLowerCase()} sedang dikembangkan.
      </Typography>
      <Button
        onClick={() => navigate(kembaliPath)}
        sx={{
          px: "17px",
          py: "12px",
          minHeight: 0,
          borderRadius: "9px",
          background: "primary.main",
          color: "primary.contrastText",
          fontSize: "12px",
          "&:hover": { background: "primary.dark" },
        }}
      >
        ← Kembali ke Beranda
      </Button>
    </Box>
  );
}

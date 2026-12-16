import { useOutletContext } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { animasiMasuk } from "../../theme/animasi";
import { WARNA } from "../../theme/sipemaTheme";

export default function TindakLanjutKaryawan() {
  const { mounted = true } = useOutletContext() || {};

  return (
    <>
      <Box component="header" sx={{ mb: 2.5, ...(mounted ? animasiMasuk("0ms") : {}) }}>
        <Typography
          component="h1"
          sx={{
            m: 0,
            color: WARNA.teksGelap,
            fontSize: { xs: 23, md: 28 },
            fontWeight: 800,
            letterSpacing: "-0.8px",
          }}
        >
          Tindak lanjut saya
        </Typography>
        <Typography sx={{ mt: 0.75, color: WARNA.teksRedup, fontSize: 13 }}>
          Tindak lanjut yang ditugaskan kepada Anda sebagai PIC.
        </Typography>
      </Box>

      <Box
        component="section"
        aria-label="Daftar tindak lanjut karyawan"
        sx={{
          minWidth: 0,
          minHeight: 260,
          p: { xs: "16px 12px", md: "18px 16px" },
          display: "grid",
          placeItems: "center",
          border: `1px solid ${WARNA.garis}`,
          borderRadius: "10px",
          backgroundColor: "background.paper",
          textAlign: "center",
          ...(mounted ? animasiMasuk("80ms") : {}),
        }}
      >
        <Box>
          <Typography sx={{ color: "text.primary", fontSize: 14, fontWeight: 700 }}>
            Tindak lanjut belum tersedia
          </Typography>
          <Typography sx={{ mt: 1, color: "text.secondary", fontSize: 12, lineHeight: 1.7 }}>
            Data tugas, PIC, status, dan bukti belum terhubung ke backend.
          </Typography>
        </Box>
      </Box>
    </>
  );
}

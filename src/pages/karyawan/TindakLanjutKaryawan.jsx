import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";
import { ambilTindakLanjut } from "../../api/followUpApi";
import { detailTindakLanjutKaryawanPath } from "../../router/rute";
import { animasiMasuk } from "../../theme/animasi";
import { WARNA } from "../../theme/sipemaTheme";

export default function TindakLanjutKaryawan() {
  const navigate = useNavigate();
  const { mounted = true } = useOutletContext() || {};
  const [daftar, setDaftar] = useState([]);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [pesanError, setPesanError] = useState("");
  const [percobaan, setPercobaan] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setSedangMemuat(true);
    setPesanError("");
    ambilTindakLanjut({ signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setDaftar(data);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setPesanError(error instanceof Error ? error.message : "Data tindak lanjut tidak dapat dimuat.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setSedangMemuat(false);
      });
    return () => controller.abort();
  }, [percobaan]);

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
        {sedangMemuat ? (
          <Box role="status" sx={{ display: "flex", alignItems: "center", gap: 1.5, color: "text.secondary" }}>
            <CircularProgress size={20} />
            <Typography sx={{ fontSize: 12 }}>Memuat tindak lanjut...</Typography>
          </Box>
        ) : pesanError ? (
          <Box>
            <Typography role="alert" sx={{ color: "error.main", fontSize: 13 }}>{pesanError}</Typography>
            <Button onClick={() => setPercobaan((nilai) => nilai + 1)} sx={{ mt: 1, minHeight: 44 }}>
              Coba lagi
            </Button>
          </Box>
        ) : daftar.length === 0 ? (
          <Box>
            <Typography sx={{ color: "text.primary", fontSize: 14, fontWeight: 700 }}>
              Belum ada tindak lanjut
            </Typography>
            <Typography sx={{ mt: 1, color: "text.secondary", fontSize: 12, lineHeight: 1.7 }}>
              Tindak lanjut yang ditugaskan kepada Anda akan muncul di sini.
            </Typography>
          </Box>
        ) : (
          <Box sx={{ width: "100%", display: "grid", gap: 1.5 }}>
            {daftar.map((item) => (
              <Box
                key={item.id}
                sx={{
                  p: 1.5,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1.5,
                  border: `1px solid ${WARNA.garis}`,
                  borderRadius: 2,
                  textAlign: "left",
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ color: "text.primary", fontSize: 13, fontWeight: 700 }}>
                    {item.judul}
                  </Typography>
                  <Typography sx={{ mt: 0.5, color: "text.secondary", fontSize: 11 }}>
                    {item.meeting} · Tenggat {item.tenggat} · {item.status}
                  </Typography>
                </Box>
                <Button
                  onClick={() => navigate(detailTindakLanjutKaryawanPath(item.id))}
                  sx={{ minHeight: 44, flexShrink: 0, color: "primary.main" }}
                >
                  Detail
                </Button>
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </>
  );
}

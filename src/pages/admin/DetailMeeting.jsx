import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Typography from "@mui/material/Typography";
import { useNavigate, useParams } from "react-router-dom";
import { ambilMeeting } from "../../api/meetingApi";
import { WARNA } from "../../theme/sipemaTheme";
import { animasiMasuk } from "../../theme/animasi";
import { rute } from "../../router/rute";

/* ========================================
   DETAIL MEETING (useParams)
   Membuka detail satu meeting berdasarkan :id pada URL.
   ======================================== */

export default function DetailMeeting() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    ambilMeeting(id, { signal: controller.signal })
      .then(setMeeting)
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Detail meeting tidak dapat dimuat.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <Typography role="status" sx={{ py: 4, color: WARNA.teksRedup }}>
        Memuat detail meeting...
      </Typography>
    );
  }

  if (!meeting) {
    return (
      <Box
        sx={{
          minHeight: 390,
          p: "30px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          border: `1px solid ${WARNA.garis}`,
          borderRadius: "17px",
          background: "#fff",
          textAlign: "center",
        }}
      >
        <Typography component="h1" sx={{ m: 0, color: "#302040", fontSize: "22px", fontWeight: 800 }}>
          Meeting tidak ditemukan
        </Typography>
        <Typography sx={{ maxWidth: 440, mt: "12px", mb: "22px", color: "#90869e", fontSize: "12px", lineHeight: 1.8 }}>
          {error || <>Data meeting dengan ID <strong>{id}</strong> tidak tersedia.</>}
        </Typography>
        <Button
          onClick={() => navigate(rute.monitoringMeeting)}
          sx={{
            px: "17px",
            py: "12px",
            minHeight: 0,
            borderRadius: "9px",
            background: WARNA.ungu,
            color: "#fff",
            fontSize: "12px",
            "&:hover": { background: WARNA.unguHover },
          }}
        >
          ← Kembali ke Monitoring meeting
        </Button>
      </Box>
    );
  }

  return (
    <>
      <Box component="header" sx={{ mb: "24px", ...animasiMasuk("0ms") }}>
        <Button
          onClick={() => navigate(kembaliPath)}
          sx={{
            mb: "14px",
            p: 0,
            minHeight: 0,
            background: "transparent",
            color: WARNA.ungu,
            fontSize: "11px",
            fontWeight: 700,
            "&:hover": { background: "transparent", color: WARNA.unguHover },
          }}
        >
          ← Kembali
        </Button>
        <Typography component="h1" sx={{ m: 0, color: WARNA.teksGelap, fontSize: { xs: "23px", md: "28px" }, fontWeight: 800, letterSpacing: "-0.8px" }}>
          {meeting.judul}
        </Typography>
        <Typography sx={{ mt: "8px", color: WARNA.teksRedup, fontSize: "13px", lineHeight: 1.6 }}>
          {meeting.kode} · {meeting.tanggalLengkap}
        </Typography>
      </Box>

      <Card
        component="section"
        variant="outlined"
        sx={{ p: { xs: "16px 12px", md: "22px" }, borderColor: WARNA.garis, ...animasiMasuk("80ms") }}
      >
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" }, gap: 2 }}>
          {[
            ["Tanggal", meeting.tanggalLong || meeting.tanggalLengkap],
            ["Waktu", meeting.waktu],
            ["Jenis", meeting.jenisMeeting === "online" ? "Online" : "Offline"],
            [meeting.jenisMeeting === "online" ? "Link meeting" : "Lokasi", meeting.lokasi],
            ["Status", meeting.status],
            ["Dibuat oleh", meeting.dibuatOleh],
          ].map(([label, value]) => (
            <Box key={label}>
              <Typography sx={{ color: WARNA.teksRedup, fontSize: 11 }}>{label}</Typography>
              <Typography sx={{ color: WARNA.teks, fontSize: 13, fontWeight: 600, overflowWrap: "anywhere" }}>{value || "—"}</Typography>
            </Box>
          ))}
        </Box>
        <Box sx={{ borderTop: `1px solid ${WARNA.garis}`, pt: 2, mt: 2 }}>
          <Typography sx={{ mb: 0.75, color: WARNA.teksRedup, fontSize: 11 }}>Agenda</Typography>
          {meeting.agenda.length ? meeting.agenda.map((item, index) => (
            <Typography key={`${item}-${index}`} sx={{ mb: 0.5, color: WARNA.teks, fontSize: 13 }}>{index + 1}. {item}</Typography>
          )) : <Typography sx={{ color: WARNA.teksRedup, fontSize: 12 }}>Belum ada agenda.</Typography>}
          <Typography sx={{ mt: 2, mb: 0.75, color: WARNA.teksRedup, fontSize: 11 }}>Peserta</Typography>
          {meeting.daftarPeserta.length ? meeting.daftarPeserta.map((name) => (
            <Typography key={name} sx={{ mb: 0.5, color: WARNA.teks, fontSize: 13 }}>{name}</Typography>
          )) : <Typography sx={{ color: WARNA.teksRedup, fontSize: 12 }}>Belum ada peserta.</Typography>}
          <Typography sx={{ mt: 2, mb: 0.75, color: WARNA.teksRedup, fontSize: 11 }}>Catatan</Typography>
          <Typography sx={{ color: WARNA.teks, fontSize: 13, whiteSpace: "pre-wrap" }}>{meeting.catatan || "Belum ada catatan meeting."}</Typography>
        </Box>
      </Card>
    </>
  );
}

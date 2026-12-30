import { useEffect, useState } from "react";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Typography from "@mui/material/Typography";
import {
  useNavigate,
  useParams,
} from "react-router-dom";
import { ambilMeeting } from "../../api/meetingApi";
import { ruteKaryawan } from "../../router/rute";
import { animasiMasuk } from "../../theme/animasi";

const NAMA_TAB = ["Info", "Peserta"];

function inisial(nama) {
  return nama
    .split(" ")
    .map((bagian) => bagian[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function DetailMeetingKaryawan() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tabAktif, setTabAktif] = useState(0);
  const [meeting, setMeeting] = useState(null);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [pesanError, setPesanError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setSedangMemuat(true);
    setPesanError("");
    ambilMeeting(id, { signal: controller.signal })
      .then(setMeeting)
      .catch((error) => {
        if (!controller.signal.aborted) {
          setPesanError(
            error instanceof Error
              ? error.message
              : "Detail meeting tidak dapat dimuat.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setSedangMemuat(false);
      });
    return () => controller.abort();
  }, [id]);

  if (sedangMemuat) {
    return (
      <Typography role="status" sx={{ py: 4, color: "text.secondary" }}>
        Memuat detail meeting...
      </Typography>
    );
  }

  if (!meeting) {
    return (
      <Box
        sx={{
          minHeight: 300,
          p: 3,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          border: "1px solid",
          borderColor: "divider",
          borderRadius: "12px",
          backgroundColor: "background.paper",
          textAlign: "center",
        }}
      >
        <Typography component="h1" sx={{ color: "text.primary", fontSize: 20, fontWeight: 700 }}>
          Meeting tidak ditemukan
        </Typography>
        <Typography sx={{ mt: 0.5, color: "text.secondary", fontSize: 12 }}>
          {pesanError || "Data meeting yang diminta tidak tersedia."}
        </Typography>
        <Button
          onClick={() => navigate(ruteKaryawan.meeting)}
          sx={{ mt: 2, color: "primary.main", fontSize: 12 }}
        >
          Kembali ke jadwal meeting
        </Button>
      </Box>
    );
  }

  const agenda = Array.isArray(meeting.agenda) ? meeting.agenda : [];
  const peserta = Array.isArray(meeting.daftarPeserta)
    ? meeting.daftarPeserta
    : [];

  return (
    <>
      <Box sx={{ mb: 2, ...animasiMasuk("0ms") }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(ruteKaryawan.meeting)}
          sx={{ mb: 1, px: 0, color: "text.secondary", fontSize: 12 }}
        >
          Kembali ke jadwal meeting
        </Button>
        <Typography
          component="h1"
          sx={{
            m: 0,
            color: "text.primary",
            fontSize: { xs: 23, md: 28 },
            fontWeight: 800,
            letterSpacing: "-0.8px",
          }}
        >
          {meeting.judul}
        </Typography>
        <Typography sx={{ mt: 0.5, color: "text.secondary", fontSize: 12 }}>
          {meeting.kode} · {meeting.tanggalLengkap} · {meeting.lokasi}
        </Typography>
      </Box>

      <Card
        variant="outlined"
        sx={{
          borderColor: "divider",
          borderRadius: "3px",
          overflow: "hidden",
          ...animasiMasuk("80ms"),
        }}
      >
        <Tabs
          value={tabAktif}
          onChange={(_, value) => setTabAktif(value)}
          variant="scrollable"
          scrollButtons="auto"
          aria-label="Tab detail meeting"
          sx={{
            px: { xs: 1, md: 1.5 },
            borderBottom: "1px solid",
            borderColor: "divider",
            "& .MuiTab-root": {
              minHeight: 48,
              px: { xs: 1.5, md: 2 },
              textTransform: "none",
              color: "text.secondary",
              fontSize: 12,
              fontWeight: 600,
            },
            "& .Mui-selected": { color: "text.primary" },
            "& .MuiTabs-indicator": { height: 2, backgroundColor: "primary.main" },
          }}
        >
          {NAMA_TAB.map((nama, index) => (
            <Tab
              key={nama}
              label={nama}
              id={`meeting-tab-${index}`}
              aria-controls={`meeting-tabpanel-${index}`}
            />
          ))}
        </Tabs>

        <Box
          role="tabpanel"
          id={`meeting-tabpanel-${tabAktif}`}
          aria-labelledby={`meeting-tab-${tabAktif}`}
          sx={{ p: { xs: 2, md: 2.5 } }}
        >
          {tabAktif === 0 && (
            <Box sx={{ display: "grid", gap: 2 }}>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, minmax(0, 1fr))",
                    md: "repeat(3, minmax(0, 1fr))",
                  },
                  gap: 2,
                }}
              >
                {[
                  ["Judul meeting", meeting.judul],
                  ["Kode meeting", meeting.kode],
                  ["Tanggal", meeting.tanggalLengkap],
                  ["Jam", meeting.waktu],
                  ["Lokasi", meeting.lokasi],
                  ["Jumlah peserta", `${peserta.length} orang`],
                ].map(([label, value]) => (
                  <Box key={label}>
                    <Typography sx={{ mb: 0.5, color: "text.secondary", fontSize: 11 }}>
                      {label}
                    </Typography>
                    <Typography sx={{ color: "text.primary", fontSize: 13, fontWeight: 600 }}>
                      {value || "—"}
                    </Typography>
                  </Box>
                ))}
                <Box>
                  <Typography sx={{ mb: 0.5, color: "text.secondary", fontSize: 11 }}>
                    Status meeting
                  </Typography>
                  <Chip
                    size="small"
                    label={meeting.status}
                    color={
                      meeting.statusApi === "selesai"
                        ? "success"
                        : meeting.statusApi === "berlangsung"
                          ? "warning"
                          : "info"
                    }
                    variant="outlined"
                  />
                </Box>
              </Box>
              <Box>
                <Typography sx={{ mb: 1, color: "text.secondary", fontSize: 11 }}>
                  Agenda
                </Typography>
                {agenda.length ? (
                  <Box component="ol" sx={{ m: 0, pl: 2.5 }}>
                    {agenda.map((item, index) => (
                      <Typography
                        component="li"
                        key={`${item}-${index}`}
                        sx={{ mb: 0.5, color: "text.primary", fontSize: 13 }}
                      >
                        {item}
                      </Typography>
                    ))}
                  </Box>
                ) : (
                  <Typography sx={{ color: "text.secondary", fontSize: 12 }}>
                    Agenda belum tersedia.
                  </Typography>
                )}
              </Box>
            </Box>
          )}

          {tabAktif === 1 && (
            <Box>
              <Typography sx={{ mb: 1.5, fontSize: 14, fontWeight: 700 }}>
                Peserta ({peserta.length})
              </Typography>
              <Box sx={{ display: "grid", gap: 1 }}>
                {peserta.map((nama) => (
                  <Box
                    key={nama}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1.25,
                      p: 1.25,
                      border: "1px solid",
                      borderColor: "divider",
                      borderRadius: 1,
                    }}
                  >
                    <Avatar
                      sx={{
                        width: 32,
                        height: 32,
                        bgcolor: "primary.main",
                        color: "primary.contrastText",
                        fontSize: 10,
                        fontWeight: 700,
                      }}
                    >
                      {inisial(nama)}
                    </Avatar>
                    <Typography sx={{ color: "text.primary", fontSize: 13 }}>
                      {nama}
                    </Typography>
                  </Box>
                ))}
                {!peserta.length && (
                  <Typography sx={{ color: "text.secondary", fontSize: 12 }}>
                    Belum ada peserta meeting.
                  </Typography>
                )}
              </Box>
            </Box>
          )}

        </Box>
      </Card>
    </>
  );
}

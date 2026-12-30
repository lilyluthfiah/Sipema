import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Typography from "@mui/material/Typography";
import { ambilMeeting } from "../../api/meetingApi";
import { ruteSekretaris } from "../../router/rute";

const NAMA_TAB = ["Info", "Peserta"];

function inisial(nama) {
  return nama
    .split(" ")
    .map((bagian) => bagian[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function DetailInfo({ label, children }) {
  return (
    <Box>
      <Typography sx={{ mb: 0.5, color: "text.secondary", fontSize: 11 }}>
        {label}
      </Typography>
      <Typography sx={{ color: "text.primary", fontSize: 13, fontWeight: 600 }}>
        {children || "—"}
      </Typography>
    </Box>
  );
}

function DetailMeetingSekretarisView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState(null);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [tabAktif, setTabAktif] = useState(0);
  const [pesan, setPesan] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setSedangMemuat(true);
    ambilMeeting(id, { signal: controller.signal })
      .then(setMeeting)
      .catch((error) => {
        if (!controller.signal.aborted) {
          setPesan(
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
    return <Typography role="status">Memuat detail meeting...</Typography>;
  }

  if (!meeting) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography component="h1" sx={{ fontSize: 20, fontWeight: 700 }}>
          {pesan || "Meeting tidak ditemukan"}
        </Typography>
        <Button onClick={() => navigate(ruteSekretaris.meeting)}>
          Kembali ke daftar meeting
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(ruteSekretaris.meeting)}
        sx={{ mb: 1.5, px: 0, color: "text.secondary" }}
      >
        Kembali ke daftar meeting
      </Button>
      <Box
        sx={{
          mb: 2,
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 2,
          flexWrap: "wrap",
        }}
      >
        <Box>
          <Typography
            component="h1"
            sx={{ m: 0, color: "text.primary", fontSize: 23, fontWeight: 800 }}
          >
            {meeting.judul}
          </Typography>
          <Typography sx={{ mt: 0.5, color: "text.secondary", fontSize: 12 }}>
            {meeting.kode} · {meeting.tanggalLengkap} · {meeting.lokasi}
          </Typography>
        </Box>
        {meeting.statusApi === "terjadwal" && (
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              variant="outlined"
              onClick={() =>
                navigate(`${ruteSekretaris.meeting}/${meeting.id}/ubah`)
              }
            >
              Ubah meeting
            </Button>
          </Box>
        )}
      </Box>

      <Card
        variant="outlined"
        sx={{ borderColor: "divider", overflow: "hidden" }}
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
                <DetailInfo label="Judul meeting">{meeting.judul}</DetailInfo>
                <DetailInfo label="Kode meeting">{meeting.kode}</DetailInfo>
                <DetailInfo label="Tanggal">{meeting.tanggalLengkap}</DetailInfo>
                <DetailInfo label="Jam mulai">{meeting.jamMulai}</DetailInfo>
                <DetailInfo label="Jam selesai">{meeting.jamSelesai}</DetailInfo>
                <DetailInfo label="Jenis meeting">
                  {meeting.jenisMeeting === "online" ? "Online" : "Offline"}
                </DetailInfo>
                <DetailInfo label="Lokasi / link">{meeting.lokasi}</DetailInfo>
                <DetailInfo label="Dibuat oleh">{meeting.dibuatOleh}</DetailInfo>
                <DetailInfo label="Status meeting">
                  <Chip
                    size="small"
                    label={
                      meeting.statusApi === "terjadwal"
                        ? "Dijadwalkan"
                        : meeting.status
                    }
                    color={
                      meeting.statusApi === "selesai"
                        ? "success"
                        : meeting.statusApi === "berlangsung"
                          ? "warning"
                          : "info"
                    }
                    variant="outlined"
                  />
                </DetailInfo>
              </Box>
              <Box>
                <Typography
                  sx={{ mb: 1, color: "text.secondary", fontSize: 11 }}
                >
                  Agenda
                </Typography>
                <Box component="ol" sx={{ m: 0, pl: 2.5 }}>
                  {meeting.agenda.map((item, index) => (
                    <Typography
                      component="li"
                      key={`${item}-${index}`}
                      sx={{ mb: 0.5, color: "text.primary", fontSize: 13 }}
                    >
                      {item}
                    </Typography>
                  ))}
                  {!meeting.agenda.length && (
                    <Typography sx={{ color: "text.secondary", fontSize: 12 }}>
                      Belum ada agenda meeting.
                    </Typography>
                  )}
                </Box>
              </Box>
            </Box>
          )}

          {tabAktif === 1 && (
            <Box>
              <Typography sx={{ mb: 1.5, fontSize: 14, fontWeight: 700 }}>
                Peserta ({meeting.daftarPeserta.length})
              </Typography>
              <Box sx={{ display: "grid", gap: 1 }}>
                {meeting.daftarPeserta.map((nama) => (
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
                {!meeting.daftarPeserta.length && (
                  <Typography sx={{ color: "text.secondary", fontSize: 12 }}>
                    Belum ada peserta meeting.
                  </Typography>
                )}
              </Box>
            </Box>
          )}

        </Box>
      </Card>

    </Box>
  );
}

export default function DetailMeetingSekretaris() {
  const { id } = useParams();
  return <DetailMeetingSekretarisView key={id} />;
}

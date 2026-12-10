import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ThemeProvider } from "@mui/material/styles";
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlineOutlined";
import EditIcon from "@mui/icons-material/Edit";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import SearchIcon from "@mui/icons-material/Search";
import Snackbar from "@mui/material/Snackbar";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { ambilMeeting, ambilMeetings, hapusMeeting } from "../../api/meetingApi";
import { animasiMasuk } from "../../theme/animasi";
import { rute, ubahMeetingPath } from "../../router/rute";
import { sipemaTheme, WARNA } from "../../theme/sipemaTheme";

const OPSI_STATUS = [
  { label: "Semua status", value: "" },
  { label: "Terjadwal", value: "terjadwal" },
  { label: "Berlangsung", value: "berlangsung" },
  { label: "Selesai", value: "selesai" },
  { label: "Dibatalkan", value: "dibatalkan" },
];

function inisial(nama) {
  return String(nama || "")
    .split(/\s+/)
    .filter(Boolean)
    .map((bagian) => bagian[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function DetailMeetingView({ meeting, onKembali }) {
  const [activeTab, setActiveTab] = useState(0);
  const details = [
    ["Tanggal", meeting.tanggalLong || meeting.tanggalLengkap],
    ["Waktu", `${meeting.jamMulai}–${meeting.jamSelesai} WIB`],
    ["Jenis meeting", meeting.jenisMeeting === "online" ? "Online" : "Offline"],
    [meeting.jenisMeeting === "online" ? "Link meeting" : "Lokasi", meeting.lokasi],
    ["Status", meeting.status],
    ["Dibuat oleh", meeting.dibuatOleh],
  ];

  return (
    <Box sx={{ ...animasiMasuk("0ms") }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={onKembali}
        sx={{ mb: 1.5, px: 0, color: WARNA.teksRedup }}
      >
        Kembali ke monitoring meeting
      </Button>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: WARNA.teksGelap, lineHeight: 1.3, mb: 0.5 }}>
          {meeting.judul}
        </Typography>
        <Typography sx={{ color: WARNA.teksRedup, fontSize: 12 }}>
          {meeting.kode} · {meeting.tanggalLengkap}
        </Typography>
      </Box>
      <Card
        elevation={0}
        sx={{
          borderRadius: 3,
          boxShadow: "0 1px 3px rgba(30, 20, 48, 0.02)",
          border: `1px solid ${WARNA.garis}`,
          backgroundColor: "#ffffff",
          overflow: "hidden",
        }}
      >
        <Tabs
          value={activeTab}
          onChange={(_, value) => setActiveTab(value)}
          variant="scrollable"
          scrollButtons="auto"
          aria-label="Detail meeting"
          sx={{
            px: { xs: 1.5, md: 2.5 },
            minHeight: 48,
            borderBottom: `1px solid ${WARNA.garis}`,
            "& .MuiTab-root": {
              textTransform: "none",
              fontWeight: 600,
              color: WARNA.teksRedup,
              minHeight: 48,
              px: { xs: 1.5, md: 2 },
            },
            "& .Mui-selected": { color: WARNA.ungu },
            "& .MuiTabs-indicator": { backgroundColor: WARNA.ungu, height: 2 },
          }}
        >
          <Tab label="Info" />
          <Tab label="Peserta" />
          <Tab label="Notulen" />
          <Tab label="Tindak lanjut" />
          <Tab label="Dokumentasi" />
        </Tabs>
        {activeTab === 0 && (
          <Box sx={{ p: { xs: 2, md: 3 }, display: "grid", gap: 2 }}>
            <Card
              elevation={0}
              sx={{
                borderRadius: 2.5,
                border: `1px solid ${WARNA.garis}`,
                backgroundColor: "#f8f6fe",
                p: { xs: 2, md: 2.5 },
              }}
            >
              <Typography sx={{ fontWeight: 700, color: WARNA.teks, mb: 1.5, fontSize: 14 }}>
                Informasi Meeting
              </Typography>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", md: "repeat(3, minmax(0, 1fr))" },
                  gap: 2,
                }}
              >
                {details.map(([label, value]) => (
                  <Box key={label}>
                    <Typography sx={{ mb: 0.5, color: WARNA.teksRedupLembut, fontSize: 12 }}>
                      {label}
                    </Typography>
                    <Typography sx={{ color: WARNA.teks, fontWeight: 600, fontSize: 13, overflowWrap: "anywhere" }}>
                      {value || "—"}
                    </Typography>
                  </Box>
                ))}
              </Box>
              <Box sx={{ mt: 2 }}>
                <Typography sx={{ mb: 0.5, color: WARNA.teksRedupLembut, fontSize: 12 }}>
                  Catatan
                </Typography>
                <Typography sx={{ color: WARNA.teks, fontSize: 13, whiteSpace: "pre-wrap" }}>
                  {meeting.catatan || "Belum ada catatan meeting."}
                </Typography>
              </Box>
            </Card>
            <Card
              elevation={0}
              sx={{
                borderRadius: 2.5,
                border: `1px solid ${WARNA.garis}`,
                backgroundColor: "#f8f6fe",
                p: { xs: 2, md: 2.5 },
              }}
            >
              <Typography sx={{ fontWeight: 700, color: WARNA.teks, mb: 1.5, fontSize: 14 }}>
                Agenda
              </Typography>
              {meeting.agenda.length ? (
                <Box component="ol" sx={{ m: 0, pl: 2.5 }}>
                  {meeting.agenda.map((item, index) => (
                    <Typography component="li" key={`${item}-${index}`} sx={{ mb: 0.5, color: WARNA.teks, fontSize: 13 }}>
                      {item}
                    </Typography>
                  ))}
                </Box>
              ) : (
                <Typography sx={{ color: WARNA.teksRedup, fontSize: 12 }}>
                  Belum ada agenda meeting.
                </Typography>
              )}
            </Card>
          </Box>
        )}
        {activeTab === 1 && (
          <Box sx={{ p: { xs: 2, md: 3 } }}>
            <Typography sx={{ fontWeight: 700, color: WARNA.teks, mb: 1.5, fontSize: 14 }}>
              Daftar Peserta ({meeting.daftarPeserta.length})
            </Typography>
            <Box sx={{ display: "grid", gap: 1 }}>
              {meeting.participants.map((participant) => (
                <Box
                  key={participant.id}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.25,
                    p: 1.25,
                    border: `1px solid ${WARNA.garis}`,
                    borderRadius: 2,
                  }}
                >
                  <Avatar sx={{ width: 34, height: 34, bgcolor: "rgba(109, 40, 217, 0.14)", color: WARNA.ungu, fontSize: 11, fontWeight: 700 }}>
                    {inisial(participant.name)}
                  </Avatar>
                  <Box>
                    <Typography sx={{ color: WARNA.teks, fontSize: 13, fontWeight: 600 }}>
                      {participant.name}
                    </Typography>
                    <Typography sx={{ color: WARNA.teksRedup, fontSize: 11 }}>
                      @{participant.username}
                    </Typography>
                  </Box>
                </Box>
              ))}
              {!meeting.participants.length && (
                <Typography sx={{ color: WARNA.teksRedup, fontSize: 12 }}>
                  Belum ada peserta meeting.
                </Typography>
              )}
            </Box>
          </Box>
        )}
        {activeTab > 1 && (
          <Box sx={{ p: { xs: 2, md: 3 } }}>
            <Typography sx={{ color: WARNA.teksRedup, fontSize: 12 }}>
              Data {["", "", "notulen", "tindak lanjut", "dokumentasi"][activeTab]} belum tersedia.
            </Typography>
          </Box>
        )}
      </Card>
    </Box>
  );
}

export default function MonitoringMeetingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mounted] = useState(true);
  const [cari, setCari] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [meetings, setMeetings] = useState([]);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [meetingToDelete, setMeetingToDelete] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState("");
  const [notification, setNotification] = useState("");

  useEffect(() => {
    const message = location.state?.meetingNotification;
    if (!message) return;
    setNotification(message);
    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const data = await ambilMeetings(
          { search: cari.trim(), status: statusFilter },
          { signal: controller.signal },
        );
        setMeetings(data);
      } catch (requestError) {
        if (requestError?.name !== "AbortError") {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Data meeting tidak dapat dimuat.",
          );
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [cari, statusFilter]);

  const bukaDetail = async (id) => {
    setLoadingDetail(true);
    setError("");
    try {
      setSelectedMeeting(await ambilMeeting(id));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Detail meeting tidak dapat dimuat.",
      );
    } finally {
      setLoadingDetail(false);
    }
  };

  const hapus = async () => {
    if (!meetingToDelete) return;
    try {
      await hapusMeeting(meetingToDelete.id);
      setMeetings((current) =>
        current.filter((meeting) => meeting.id !== meetingToDelete.id),
      );
      setNotification(`Meeting "${meetingToDelete.judul}" berhasil dihapus.`);
    } catch (requestError) {
      setNotification(
        requestError instanceof Error
          ? requestError.message
          : "Meeting tidak dapat dihapus.",
      );
    } finally {
      setMeetingToDelete(null);
    }
  };

  if (selectedMeeting) {
    return (
      <ThemeProvider theme={sipemaTheme}>
        <Box sx={{ maxWidth: "1400px", width: "100%", margin: "0 auto" }}>
          <DetailMeetingView
            meeting={selectedMeeting}
            onKembali={() => setSelectedMeeting(null)}
          />
        </Box>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={sipemaTheme}>
      <Box sx={{ maxWidth: "1400px", width: "100%", margin: "0 auto" }}>
        <Box
          sx={{
            mb: 3,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            flexWrap: "wrap",
            ...(mounted ? animasiMasuk("0ms") : {}),
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: "bold", color: WARNA.teksGelap }}>
            Monitoring meeting
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate(rute.meetingBaru)}
          >
            Buat meeting
          </Button>
        </Box>

        <Card
          elevation={0}
          sx={{
            borderRadius: 3,
            padding: 3,
            boxShadow: "0 1px 3px rgba(30, 20, 48, 0.02)",
            border: `1px solid ${WARNA.garis}`,
            backgroundColor: "#ffffff",
            ...(mounted ? animasiMasuk("80ms") : {}),
            "@media (max-width:700px)": { padding: 2 },
            overflow: "hidden",
          }}
        >
          <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", mb: 3 }}>
            <TextField
              size="small"
              value={cari}
              onChange={(event) => setCari(event.target.value)}
              placeholder="Cari judul meeting"
              sx={{ width: "100%", maxWidth: 340, "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: WARNA.teksAbu, fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              select
              size="small"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter status meeting"
              sx={{ minWidth: 160, "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
            >
              {OPSI_STATUS.map((status) => (
                <MenuItem key={status.value || "all"} value={status.value}>
                  {status.label}
                </MenuItem>
              ))}
            </TextField>
          </Box>

          {error && (
            <Typography role="alert" sx={{ mb: 2, color: WARNA.bahaya, fontSize: 13 }}>
              {error}
            </Typography>
          )}
          {loading || loadingDetail ? (
            <Typography role="status" sx={{ py: 4, color: WARNA.teksRedup, textAlign: "center" }}>
              Memuat data meeting...
            </Typography>
          ) : meetings.length === 0 ? (
            <Typography sx={{ py: 4, color: WARNA.teksRedup, textAlign: "center", fontSize: 13 }}>
              {cari || statusFilter ? "Tidak ada meeting yang cocok dengan pencarian atau filter." : "Belum ada data meeting."}
            </Typography>
          ) : (
            <TableContainer sx={{ maxWidth: "100%", borderRadius: 2, border: `1px solid ${WARNA.garis}`, overflow: "auto" }}>
              <Table>
                <TableHead>
                  <TableRow>
                    {["Meeting", "Waktu", "Lokasi / link", "Peserta", "Status", "Aksi"].map((heading) => (
                      <TableCell key={heading} sx={{ fontWeight: 700, color: WARNA.teks, fontSize: 13, py: 1.5, backgroundColor: "#f7f5ff", borderBottom: `1px solid ${WARNA.garis}` }}>
                        {heading}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {meetings.map((meeting) => (
                    <TableRow key={meeting.id} sx={{ "&:last-child td, &:last-child th": { border: 0 } }}>
                      <TableCell sx={{ py: 1.25, borderBottom: `1px solid ${WARNA.garis}` }}>
                        <Typography sx={{ fontWeight: 700, color: WARNA.teks, fontSize: 13 }}>
                          {meeting.judul}
                        </Typography>
                        <Typography sx={{ color: WARNA.teksRedupLembut, fontSize: 12, mt: 0.25 }}>
                          {meeting.kode}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ py: 1.25, borderBottom: `1px solid ${WARNA.garis}` }}>
                        <Typography sx={{ color: WARNA.teks, fontSize: 13 }}>
                          {meeting.tanggalLengkap}
                        </Typography>
                        <Typography sx={{ color: WARNA.teksRedupLembut, fontSize: 12, mt: 0.25 }}>
                          {meeting.waktu}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ py: 1.25, borderBottom: `1px solid ${WARNA.garis}`, overflowWrap: "anywhere" }}>
                        {meeting.lokasi}
                      </TableCell>
                      <TableCell align="center" sx={{ py: 1.25, borderBottom: `1px solid ${WARNA.garis}` }}>
                        {meeting.peserta}
                      </TableCell>
                      <TableCell sx={{ py: 1.25, borderBottom: `1px solid ${WARNA.garis}` }}>
                        <Chip size="small" label={meeting.status} />
                      </TableCell>
                      <TableCell sx={{ py: 1.25, borderBottom: `1px solid ${WARNA.garis}` }}>
                        <Box sx={{ display: "flex", gap: 0.5, justifyContent: "flex-end", flexWrap: "wrap" }}>
                          <Button size="small" onClick={() => bukaDetail(meeting.id)}>
                            Detail
                          </Button>
                          <Button size="small" startIcon={<EditIcon />} onClick={() => navigate(ubahMeetingPath(meeting.id))}>
                            Ubah
                          </Button>
                          <Button size="small" color="error" startIcon={<DeleteOutlineIcon />} onClick={() => setMeetingToDelete(meeting)}>
                            Hapus
                          </Button>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Card>

        <Dialog open={Boolean(meetingToDelete)} onClose={() => setMeetingToDelete(null)} maxWidth="xs" fullWidth>
          <DialogTitle>Hapus meeting?</DialogTitle>
          <DialogContent>
            <Typography sx={{ color: WARNA.teksRedup, fontSize: 13 }}>
              {meetingToDelete
                ? `Meeting "${meetingToDelete.judul}" akan dihapus.`
                : ""}
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setMeetingToDelete(null)}>Batal</Button>
            <Button color="error" onClick={hapus}>Hapus meeting</Button>
          </DialogActions>
        </Dialog>
        <Snackbar
          open={Boolean(notification)}
          autoHideDuration={3500}
          message={notification}
          onClose={() => setNotification("")}
        />
      </Box>
    </ThemeProvider>
  );
}

import { useEffect, useState } from "react";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { useNavigate, useOutletContext, useLocation } from "react-router-dom";
import { animasiMasuk } from "../../theme/animasi";
import {
  detailMeetingSekretarisPath,
  ruteSekretaris,
  ubahMeetingSekretarisPath,
} from "../../router/rute";
import { ambilMeetings, hapusMeeting } from "../../api/meetingApi";
import Snackbar from "@mui/material/Snackbar";

/* ========================================
   ICON (SVG inline, konsisten dengan SIPEMA)
   ======================================== */

function IkonCari() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="17"
      height="17"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function IkonPanah({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function IkonTambah() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function IkonKalender() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
      <line x1="16" x2="16" y1="2" y2="6" />
      <line x1="8" x2="8" y1="2" y2="6" />
      <line x1="3" x2="21" y1="10" y2="10" />
    </svg>
  );
}

/* ========================================
   KONSTANTA & OPSI
   ======================================== */

const OPSI_STATUS = [
  "Semua status",
  "Dijadwalkan",
  "Berlangsung",
  "Selesai",
];
const DOKUMENTASI_MEETING_KEY = "sipema_dokumentasi_meeting";

function bacaIdMeetingDenganDokumentasi() {
  try {
    const raw = window.localStorage.getItem(DOKUMENTASI_MEETING_KEY);
    if (!raw) return { ids: new Set(), error: "" };
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new Error("Data dokumentasi tidak valid.");
    }
    return {
      ids: new Set(
        Object.entries(data)
          .filter(([, files]) => Array.isArray(files) && files.length > 0)
          .map(([id]) => Number(id)),
      ),
      error: "",
    };
  } catch {
    return {
      ids: new Set(),
      error: "Dokumentasi lokal tidak dapat diperiksa. Meeting tidak dihapus.",
    };
  }
}

/* ========================================
   STYLE OBJECTS (MUI sx tokens)
   ======================================== */

const gayaHeader = (mounted) => ({
  minHeight: "auto",
  marginBottom: "24px",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "20px",
  flexWrap: "wrap",
  "& h1": {
    margin: 0,
    color: "text.primary",
    fontSize: 28,
    fontWeight: 800,
    letterSpacing: "-0.8px",
    lineHeight: 1.2,
  },
  "& p": {
    margin: "8px 0 0",
    color: "text.secondary",
    fontSize: 13,
    lineHeight: 1.6,
  },
  "@media (max-width:700px)": {
    flexDirection: "column",
    alignItems: "flex-start",
    gap: "14px",
    marginBottom: "22px",
    "& h1": { fontSize: 23 },
  },
  ...(mounted ? animasiMasuk("0ms") : {}),
});

const gayaKartu = (mounted) => ({
  minWidth: 0,
  padding: "22px",
  border: "1px solid",
  borderColor: "divider",
  borderRadius: "12px",
  backgroundColor: "background.paper",
  boxShadow: "0 1px 3px rgba(9, 24, 39, 0.04)",
  "@media (max-width:700px)": { padding: "16px 12px" },
  ...(mounted ? animasiMasuk("80ms") : {}),
});

const gayaTombolBatal = {
  padding: "10px 16px",
  minHeight: 0,
  border: "1px solid",
  borderColor: "divider",
  borderRadius: "9px",
  backgroundColor: "background.paper",
  color: "primary.main",
  fontSize: 12,
  fontWeight: 600,
  "&:hover": { backgroundColor: "action.hover" },
  "&:focus-visible": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: 2 },
};

const gayaCari = {
  width: "100%",
  maxWidth: "280px",
  "& .MuiOutlinedInput-root": {
    height: 38,
    borderRadius: "8px",
    backgroundColor: "background.paper",
  },
  "& .MuiOutlinedInput-input": {
    padding: "8px 12px",
    fontSize: 12,
    color: "text.primary",
  },
  "& .MuiInputAdornment-root": {
    marginRight: "6px",
    color: "text.secondary",
  },
  "@media (max-width:700px)": { maxWidth: "none" },
};

const gayaFilter = {
  width: "fit-content",
  "& .MuiOutlinedInput-root": {
    height: 38,
    borderRadius: "8px",
    width: "fit-content",
    minWidth: 140,
    backgroundColor: "background.paper",
  },
  "& .MuiSelect-select.MuiOutlinedInput-input": {
    padding: "8px 36px 8px 12px",
    fontSize: 12,
    fontWeight: 600,
    color: "text.primary",
  },
  "& .MuiSelect-icon": { right: 10, color: "text.secondary" },
};

const gayaBadgeTotal = {
  height: 38,
  boxSizing: "border-box",
  px: "10px",
  border: "1px solid",
  borderColor: "divider",
  borderRadius: "8px",
  backgroundColor: "action.hover",
  color: "text.secondary",
  fontSize: 11,
  fontWeight: 600,
};

const gayaIkonAksi = {
  width: 44,
  height: 44,
  p: 1,
  color: "text.primary",
  backgroundColor: "transparent",
  "&:hover": {
    backgroundColor: "transparent",
    transform: "scale(1.08)",
  },
  "&:active": {
    backgroundColor: "transparent",
    transform: "scale(0.96)",
  },
  "&:focus-visible": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: 2 },
};

const gayaTabel = {
  width: "100%",
  minWidth: 980,
  tableLayout: "fixed",
  borderCollapse: "collapse",
  "& thead th": {
    padding: "0 12px 12px",
    borderBottom: "1px solid",
    borderColor: "divider",
    color: "text.secondary",
    fontSize: 10,
    fontWeight: 750,
    letterSpacing: "1.1px",
    textTransform: "uppercase",
    whiteSpace: "nowrap",
  },
  "& thead th:last-child": { textAlign: "center" },
  "& tbody td": {
    padding: "14px 12px",
    borderBottom: "1px solid",
    borderColor: "divider",
    color: "text.primary",
    fontSize: 12,
    verticalAlign: "middle",
  },
  "& tbody tr": {
    transition: "background-color 140ms ease",
  },
  "& tbody tr:hover": {
    backgroundColor: "action.hover",
  },
  "& tbody tr:last-child td": {
    borderBottom: "none",
  },
};

/* ========================================
   BADGE STATUS PILL
   ======================================== */

function BadgeStatus({ status }) {
  const dark = useTheme().palette.mode === "dark";
  const styles = {
    Dijadwalkan: {
      backgroundColor: dark ? "#193C55" : "#EAF2F8",
      color: dark ? "#B8DDF4" : "#214E78",
      borderColor: dark ? "#5E9BBE" : "#B8D3EA",
    },
    Berlangsung: {
      backgroundColor: dark ? "#4A3B1A" : "#FFF3CE",
      color: dark ? "#F5D98D" : "#70510B",
      borderColor: dark ? "#D9B760" : "#E6C66A",
    },
    Selesai: {
      backgroundColor: dark ? "#1B4333" : "#E8F3EB",
      color: dark ? "#A9E4BD" : "#245B3C",
      borderColor: dark ? "#2FA66A" : "#B8D8C3",
    },
  }[status];

  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        px: "14px",
        py: "4px",
        borderRadius: "20px",
        fontSize: "11px",
        fontWeight: 650,
        lineHeight: 1.2,
        whiteSpace: "nowrap",
        backgroundColor: styles?.backgroundColor ?? (dark ? "#193C55" : "#EAF2F8"),
        color: styles?.color ?? (dark ? "#B8DDF4" : "#214E78"),
        border: `1px solid ${styles?.borderColor ?? (dark ? "#5E9BBE" : "#B8D3EA")}`,
      }}
    >
      {status}
    </Box>
  );
}

/* ========================================
   HALAMAN UTAMA: DAFTAR MEETING SEKRETARIS
   ======================================== */

export default function DaftarMeetingSekretaris() {
  const navigate = useNavigate();
  const location = useLocation();
  const outletCtx = useOutletContext();
  const mounted = outletCtx?.mounted ?? true;

  const [daftarMeeting, setDaftarMeeting] = useState([]);
  const [cari, setCari] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua status");
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [pesanError, setPesanError] = useState("");
  const [notifikasi, setNotifikasi] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(
      () => setRefreshTick((tick) => tick + 1),
      60_000,
    );
    return () => window.clearInterval(interval);
  }, []);
  const [meetingUntukDihapus, setMeetingUntukDihapus] = useState(null);
  const [pesanHapusError, setPesanHapusError] = useState("");
  const [sedangHapus, setSedangHapus] = useState(false);
  const [dokumentasiLokal] = useState(bacaIdMeetingDenganDokumentasi);

  useEffect(() => {
    const message = location.state?.meetingNotification;
    if (!message) return;
    setNotifikasi(message);
    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    const controller = new AbortController();
    const statusApi = {
      Dijadwalkan: "terjadwal",
      Berlangsung: "berlangsung",
      Selesai: "selesai",
    }[statusFilter];
    const timer = window.setTimeout(async () => {
      if (refreshTick === 0) setSedangMemuat(true);
      setPesanError("");
      try {
        const meetings = await ambilMeetings(
          { search: cari.trim(), status: statusApi },
          { signal: controller.signal },
        );
        setDaftarMeeting(meetings);
      } catch (error) {
        if (error.name !== "AbortError") {
          setPesanError(
            error instanceof Error
              ? error.message
              : "Data meeting tidak dapat dimuat.",
          );
        }
      } finally {
        if (!controller.signal.aborted) setSedangMemuat(false);
      }
    }, 250);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [cari, refreshTick, statusFilter]);

  const bukaTambah = () => {
    navigate(ruteSekretaris.meetingBaru);
  };

  const bukaUbah = (item) => {
    navigate(ubahMeetingSekretarisPath(item.id));
  };

  const konfirmasiHapus = async () => {
    if (!meetingUntukDihapus) return;
    setPesanHapusError("");
    const dokumentasiTerbaru = bacaIdMeetingDenganDokumentasi();
    if (dokumentasiTerbaru.error) {
      setPesanHapusError(dokumentasiTerbaru.error);
      return;
    }
    if (dokumentasiTerbaru.ids.has(meetingUntukDihapus.id)) {
      setPesanHapusError(
        "Meeting tidak dapat dihapus karena masih memiliki dokumentasi.",
      );
      return;
    }

    setSedangHapus(true);
    try {
      await hapusMeeting(meetingUntukDihapus.id);
      setDaftarMeeting((current) =>
        current.filter((meeting) => meeting.id !== meetingUntukDihapus.id),
      );
      await outletCtx?.muatMeetings?.();
      setMeetingUntukDihapus(null);
      setNotifikasi("Meeting berhasil dihapus.");
    } catch (error) {
      setPesanHapusError(
        error instanceof Error ? error.message : "Meeting tidak dapat dihapus.",
      );
    } finally {
      setSedangHapus(false);
    }
  };

  // Tampilkan tabel utama
  return (
    <>
      {/* CONTENT HEADER */}
      <Box component="header" sx={gayaHeader(mounted)}>
        <Box sx={{ minWidth: 0 }}>
          <h1>Daftar meeting</h1>
          <p>Buat, ubah, dan pantau jadwal meeting.</p>
        </Box>
        <Button
          variant="contained"
          startIcon={<IkonTambah />}
          onClick={bukaTambah}
          sx={{ minHeight: 44, bgcolor: "primary.main", color: "primary.contrastText" }}
        >
          Buat meeting
        </Button>
      </Box>

      {/* KARTU DAFTAR & FILTER */}
      <Box component="section" sx={gayaKartu(mounted)}>
        {/* AREA FILTER */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            flexWrap: "wrap",
            mb: "20px",
          }}
        >
          {/* SEARCH INPUT */}
          <TextField
            size="small"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="cari meeting"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <IkonCari />
                  </InputAdornment>
                ),
              },
              htmlInput: { "aria-label": "Cari meeting" },
            }}
            sx={gayaCari}
          />

          {/* FILTER STATUS & TOTAL */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              flexWrap: "wrap",
            }}
          >
            <TextField
              select
              size="small"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              slotProps={{
                select: {
                  IconComponent: IkonPanah,
                  "aria-label": "Filter status meeting",
                },
              }}
              sx={gayaFilter}
            >
              {OPSI_STATUS.map((status) => (
                <MenuItem key={status} value={status}>
                  {status}
                </MenuItem>
              ))}
            </TextField>

            <Chip
              label={`${daftarMeeting.length} meeting`}
              variant="outlined"
              sx={gayaBadgeTotal}
            />
          </Box>
        </Box>

        {/* TABEL ATAU EMPTY STATE */}
        {pesanError ? (
          <Typography role="alert" sx={{ py: 4, color: "error.main", textAlign: "center", fontSize: 13 }}>
            {pesanError}
          </Typography>
        ) : sedangMemuat ? (
          <Typography role="status" sx={{ py: 4, color: "text.secondary", textAlign: "center", fontSize: 13 }}>
            Memuat data meeting...
          </Typography>
        ) : daftarMeeting.length === 0 ? (
          <Box
            sx={{
              padding: "48px 20px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
            }}
          >
            <Box
              sx={{
                width: 56,
                height: 56,
                marginBottom: "16px",
                display: "grid",
                placeItems: "center",
                borderRadius: "18px",
                background: (theme) =>
                  `linear-gradient(135deg, ${theme.palette.primary.light}, ${theme.palette.primary.main})`,
                color: "primary.contrastText",
              }}
            >
              <IkonKalender />
            </Box>
            <Typography
              sx={{
                color: "text.primary",
                fontSize: 16,
                fontWeight: 700,
                marginBottom: "6px",
              }}
            >
              Meeting tidak ditemukan
            </Typography>
            <Typography
              sx={{
                maxWidth: 400,
                color: "text.secondary",
                fontSize: 12,
                lineHeight: 1.6,
                marginBottom: "16px",
              }}
            >
              {cari || statusFilter !== "Semua status"
                ? `Tidak ada jadwal meeting yang cocok dengan pencarian atau filter.`
                : "Belum ada data meeting."}
            </Typography>
            {(cari || statusFilter !== "Semua status") && (
              <Button
                variant="outlined"
                disableElevation
                onClick={() => {
                  setCari("");
                  setStatusFilter("Semua status");
                }}
                sx={gayaTombolBatal}
              >
                Reset pencarian
              </Button>
            )}
          </Box>
        ) : (
          <TableContainer>
            <Table sx={gayaTabel} aria-label="Tabel daftar meeting sekretaris">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ width: "21%" }}>Meeting</TableCell>
                  <TableCell sx={{ width: "14%" }}>Waktu</TableCell>
                  <TableCell sx={{ width: "13%" }}>Lokasi</TableCell>
                  <TableCell sx={{ width: "8%" }}>Peserta</TableCell>
                  <TableCell align="center" sx={{ width: "16%" }}>Status</TableCell>
                  <TableCell align="center" sx={{ width: "28%" }}>Aksi</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {daftarMeeting.map((meeting) => (
                  <TableRow key={meeting.id}>
                    {/* KOLOM MEETING */}
                    <TableCell>
                      <Typography
                        component="div"
                        sx={{
                          color: "text.primary",
                          fontSize: 13,
                          fontWeight: 700,
                          lineHeight: 1.4,
                          overflowWrap: "anywhere",
                        }}
                      >
                        {meeting.judul}
                      </Typography>
                      <Typography
                        component="div"
                        sx={{
                          color: "text.secondary",
                          fontSize: 11,
                          fontWeight: 500,
                          marginTop: "2px",
                        }}
                      >
                        {meeting.kode}
                      </Typography>
                    </TableCell>

                    {/* KOLOM WAKTU */}
                    <TableCell>
                      <Typography
                        component="div"
                        sx={{
                          color: "text.primary",
                          fontSize: 12,
                          fontWeight: 600,
                          lineHeight: 1.3,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {meeting.tanggalLengkap}
                      </Typography>
                      <Typography
                        component="div"
                        sx={{
                          color: "text.secondary",
                          fontSize: 11,
                          marginTop: "2px",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {meeting.waktu}
                      </Typography>
                    </TableCell>

                    {/* KOLOM LOKASI */}
                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: 12,
                          color: "text.primary",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {meeting.lokasi}
                      </Typography>
                    </TableCell>

                    {/* KOLOM PESERTA */}
                    <TableCell>
                      <Typography sx={{ fontSize: 12, color: "text.primary" }}>
                        {meeting.peserta}
                      </Typography>
                    </TableCell>

                    {/* KOLOM STATUS */}
                    <TableCell align="center">
                      <BadgeStatus status={meeting.status} />
                    </TableCell>

                    {/* KOLOM AKSI */}
                    <TableCell align="center">
                      <Box
                        sx={{
                          display: "grid",
                          justifyItems: "center",
                          gap: "4px",
                        }}
                      >
                        {meeting.statusApi === "terjadwal" &&
                          (!meeting.canDelete ||
                            dokumentasiLokal.ids.has(meeting.id) ||
                            dokumentasiLokal.error) && (
                            <Typography
                              role={dokumentasiLokal.error ? "alert" : undefined}
                              sx={{
                                maxWidth: 190,
                                color: "text.secondary",
                                fontSize: 10,
                                textAlign: "left",
                              }}
                            >
                              {dokumentasiLokal.error ||
                                (dokumentasiLokal.ids.has(meeting.id)
                                  ? "Meeting memiliki dokumentasi."
                                  : meeting.deleteBlockReason)}
                            </Typography>
                          )}
                        <Box
                          sx={{
                            display: "grid",
                            gridTemplateColumns: "repeat(3, 44px)",
                            gap: "8px",
                          }}
                        >
                          <Tooltip title="Detail meeting" describeChild>
                            <IconButton
                              aria-label={`Lihat detail meeting ${meeting.judul}`}
                              disableRipple
                              onClick={() =>
                                navigate(detailMeetingSekretarisPath(meeting.id))
                              }
                              sx={{ ...gayaIkonAksi, gridColumn: 1 }}
                            >
                              <VisibilityOutlinedIcon
                                aria-hidden="true"
                                fontSize="small"
                              />
                            </IconButton>
                          </Tooltip>
                          {meeting.statusApi !== "selesai" && (
                            <Tooltip title="Ubah meeting" describeChild>
                              <IconButton
                                aria-label={`Ubah meeting ${meeting.judul}`}
                                disableRipple
                                onClick={() => bukaUbah(meeting)}
                                sx={{ ...gayaIkonAksi, gridColumn: 2 }}
                              >
                                <EditOutlinedIcon
                                  aria-hidden="true"
                                  fontSize="small"
                                />
                              </IconButton>
                            </Tooltip>
                          )}
                          {meeting.statusApi === "terjadwal" &&
                            meeting.canDelete &&
                            !dokumentasiLokal.ids.has(meeting.id) &&
                            !dokumentasiLokal.error && (
                              <Tooltip title="Hapus meeting" describeChild>
                                <IconButton
                                  aria-label={`Hapus meeting ${meeting.judul}`}
                                  disableRipple
                                  onClick={() => {
                                    setPesanHapusError("");
                                    setMeetingUntukDihapus(meeting);
                                  }}
                                  sx={{
                                    ...gayaIkonAksi,
                                    color: "error.main",
                                    gridColumn: 3,
                                  }}
                                >
                                  <DeleteOutlinedIcon
                                    aria-hidden="true"
                                    fontSize="small"
                                  />
                                </IconButton>
                              </Tooltip>
                            )}
                        </Box>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>
      <Snackbar
        open={Boolean(notifikasi)}
        autoHideDuration={3000}
        message={notifikasi}
        onClose={() => setNotifikasi("")}
      />
      <Dialog
        open={Boolean(meetingUntukDihapus)}
        onClose={() => {
          if (!sedangHapus) {
            setMeetingUntukDihapus(null);
            setPesanHapusError("");
          }
        }}
        aria-labelledby="konfirmasi-hapus-meeting-title"
      >
        <DialogTitle id="konfirmasi-hapus-meeting-title">
          Hapus meeting?
        </DialogTitle>
        <DialogContent dividers>
          <Typography sx={{ color: "text.primary", fontSize: 13, fontWeight: 700 }}>
            {meetingUntukDihapus?.judul}
          </Typography>
          <Typography sx={{ mt: 0.5, color: "text.secondary", fontSize: 12 }}>
            {meetingUntukDihapus?.kode} · {meetingUntukDihapus?.tanggalLengkap} ·{" "}
            {meetingUntukDihapus?.waktu}
          </Typography>
          <Typography sx={{ mt: 1.5, color: "text.secondary", fontSize: 12 }}>
            Meeting dengan notulen, tindak lanjut, atau dokumentasi tidak dapat
            dihapus. Tindakan ini tidak dapat dibatalkan.
          </Typography>
          {pesanHapusError && (
            <Typography role="alert" sx={{ mt: 1.5, color: "error.main", fontSize: 12 }}>
              {pesanHapusError}
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ gap: 1 }}>
          <Button
            onClick={() => {
              setMeetingUntukDihapus(null);
              setPesanHapusError("");
            }}
            disabled={sedangHapus}
            sx={{ minHeight: 44, color: "text.primary" }}
          >
            Batal
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={konfirmasiHapus}
            disabled={sedangHapus}
            sx={{ minHeight: 44 }}
          >
            {sedangHapus ? "Menghapus..." : "Hapus meeting"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

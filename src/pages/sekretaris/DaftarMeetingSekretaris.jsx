import { useEffect, useState } from "react";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useNavigate, useOutletContext, useLocation } from "react-router-dom";
import { WARNA } from "../../theme/sipemaTheme";
import { animasiMasuk } from "../../theme/animasi";
import {
  detailMeetingSekretarisPath,
  ruteSekretaris,
  ubahMeetingSekretarisPath,
} from "../../router/rute";
import { ambilMeetings, batalkanMeeting } from "../../api/meetingApi";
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
      stroke={WARNA.ungu}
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
  "Terjadwalkan",
  "Berlangsung",
  "Selesai",
  "Dibatalkan",
];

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
    color: WARNA.teksGelap,
    fontSize: 28,
    fontWeight: 800,
    letterSpacing: "-0.8px",
    lineHeight: 1.2,
  },
  "& p": {
    margin: "8px 0 0",
    color: WARNA.teksRedup,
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
  border: `1px solid ${WARNA.garis}`,
  borderRadius: "12px",
  backgroundColor: "#ffffff",
  boxShadow: "0 1px 3px rgba(30, 20, 48, 0.02)",
  "@media (max-width:700px)": { padding: "16px 12px" },
  ...(mounted ? animasiMasuk("80ms") : {}),
});

const gayaTombolBatal = {
  padding: "10px 16px",
  minHeight: 0,
  border: "1px solid #e7dcfa",
  borderRadius: "9px",
  backgroundColor: "#ffffff",
  color: WARNA.ungu,
  fontSize: 12,
  fontWeight: 600,
  "&:hover": { backgroundColor: "#f1eaff", borderColor: "#e7dcfa" },
  "&:focus-visible": { outline: "2px solid #6d28d9", outlineOffset: 2 },
};

const gayaCari = {
  width: "100%",
  maxWidth: "280px",
  "& .MuiOutlinedInput-root": {
    height: 38,
    borderRadius: "8px",
    backgroundColor: "#ffffff",
  },
  "& .MuiOutlinedInput-input": {
    padding: "8px 12px",
    fontSize: 12,
    color: WARNA.teks,
  },
  "& .MuiInputAdornment-root": {
    marginRight: "6px",
    color: WARNA.teksRedup,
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
    backgroundColor: "#ffffff",
  },
  "& .MuiSelect-select.MuiOutlinedInput-input": {
    padding: "8px 36px 8px 12px",
    fontSize: 12,
    fontWeight: 600,
    color: WARNA.teks,
  },
  "& .MuiSelect-icon": { right: 10, color: WARNA.teksRedup },
};

const gayaBadgeTotal = {
  height: 38,
  boxSizing: "border-box",
  padding: "0 10px",
  border: `1px solid ${WARNA.garis}`,
  borderRadius: "8px",
  backgroundColor: "#fbf9fe",
  color: WARNA.teksRedup,
  fontSize: 11,
  fontWeight: 600,
};

const gayaTombolAksi = {
  flexShrink: 0,
  padding: "6px 8px",
  minHeight: 44,
  borderRadius: "8px",
  fontSize: 11,
  fontWeight: 600,
  "& .MuiButton-startIcon": { mr: 0.75 },
  "&:focus-visible": {
    outline: `2px solid ${WARNA.navy}`,
    outlineOffset: 2,
  },
};

const gayaTombolDetail = {
  ...gayaTombolAksi,
  backgroundColor: WARNA.navy,
  border: `1px solid ${WARNA.navy}`,
  color: "#ffffff",
  "&:hover": { backgroundColor: "#102940", borderColor: "#102940" },
};

const gayaTombolUbah = {
  ...gayaTombolAksi,
  backgroundColor: WARNA.emas,
  border: `1px solid ${WARNA.emas}`,
  color: WARNA.navy,
  "&:hover": { backgroundColor: "#E1C572", borderColor: "#E1C572" },
};

const gayaTombolBatalkan = {
  ...gayaTombolAksi,
  backgroundColor: "#ffffff",
  border: `1px solid ${WARNA.navy}`,
  color: WARNA.navy,
  "&:hover": { backgroundColor: WARNA.emas, borderColor: WARNA.navy },
};

const gayaTabel = {
  width: "100%",
  minWidth: 980,
  tableLayout: "fixed",
  borderCollapse: "collapse",
  "& thead th": {
    padding: "0 12px 12px",
    borderBottom: `1px solid ${WARNA.garis}`,
    color: WARNA.teksRedupLembut,
    fontSize: 10,
    fontWeight: 750,
    letterSpacing: "1.1px",
    textTransform: "uppercase",
    textAlign: "left",
    whiteSpace: "nowrap",
  },
  "& thead th:last-child": { textAlign: "center" },
  "& tbody td": {
    padding: "14px 12px",
    borderBottom: `1px solid ${WARNA.garisBaris}`,
    color: WARNA.teks,
    fontSize: 12,
    verticalAlign: "middle",
  },
  "& tbody tr": {
    transition: "background-color 140ms ease",
  },
  "& tbody tr:hover": {
    backgroundColor: "#faf8fe",
  },
  "& tbody tr:last-child td": {
    borderBottom: "none",
  },
};

/* ========================================
   BADGE STATUS PILL
   ======================================== */

function BadgeStatus({ status }) {
  const isSelesai = status === "Selesai";
  const isBerlangsung = status === "Berlangsung";
  const isDibatalkan = status === "Dibatalkan";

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
        background: isSelesai
          ? "#ecfdf5"
          : isBerlangsung
            ? WARNA.navy
            : isDibatalkan
              ? "#ffffff"
              : WARNA.emas,
        color: isSelesai
          ? "#16a34a"
          : isBerlangsung
            ? "#ffffff"
            : WARNA.navy,
        border: `1px solid ${
          isSelesai
            ? "#bbf7d0"
            : isDibatalkan
              ? WARNA.emas
              : isBerlangsung
                ? WARNA.navy
                : WARNA.emas
        }`,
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
  const [meetingUntukBatal, setMeetingUntukBatal] = useState(null);
  const [alasanPembatalan, setAlasanPembatalan] = useState("");
  const [pesanPembatalan, setPesanPembatalan] = useState("");
  const [sedangMembatalkan, setSedangMembatalkan] = useState(false);

  useEffect(() => {
    const interval = window.setInterval(
      () => setRefreshTick((tick) => tick + 1),
      60_000,
    );
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const message = location.state?.meetingNotification;
    if (!message) return;
    setNotifikasi(message);
    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    const controller = new AbortController();
    const statusApi = {
      Terjadwalkan: "terjadwal",
      Berlangsung: "berlangsung",
      Selesai: "selesai",
      Dibatalkan: "dibatalkan",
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

  const bukaPembatalan = (meeting) => {
    setMeetingUntukBatal(meeting);
    setAlasanPembatalan("");
    setPesanPembatalan("");
  };

  const submitPembatalan = async (event) => {
    event.preventDefault();
    if (!meetingUntukBatal) return;
    if (!alasanPembatalan.trim()) {
      setPesanPembatalan("Alasan pembatalan wajib diisi.");
      return;
    }

    setSedangMembatalkan(true);
    setPesanPembatalan("");
    try {
      await batalkanMeeting(meetingUntukBatal.id, alasanPembatalan.trim());
      setMeetingUntukBatal(null);
      setNotifikasi("Meeting berhasil dibatalkan.");
      setRefreshTick((tick) => tick + 1);
      outletCtx?.muatMeetings?.();
    } catch (error) {
      setPesanPembatalan(
        error instanceof Error ? error.message : "Meeting tidak dapat dibatalkan.",
      );
    } finally {
      setSedangMembatalkan(false);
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
          <Typography role="alert" sx={{ py: 4, color: WARNA.bahaya, textAlign: "center", fontSize: 13 }}>
            {pesanError}
          </Typography>
        ) : sedangMemuat ? (
          <Typography role="status" sx={{ py: 4, color: WARNA.teksRedup, textAlign: "center", fontSize: 13 }}>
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
                background: `linear-gradient(135deg, ${WARNA.unguLight}, ${WARNA.ungu})`,
                color: "#ffffff",
              }}
            >
              <IkonKalender />
            </Box>
            <Typography
              sx={{
                color: WARNA.teksGelap,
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
                color: WARNA.teksRedup,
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
                  <TableCell sx={{ width: "16%" }}>Status</TableCell>
                  <TableCell sx={{ width: "28%" }}>Aksi</TableCell>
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
                          color: WARNA.teks,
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
                          color: WARNA.teksRedup,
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
                          color: WARNA.teks,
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
                          color: WARNA.teksRedup,
                          fontSize: 11,
                          marginTop: "2px",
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
                          color: WARNA.teks,
                          overflowWrap: "anywhere",
                        }}
                      >
                        {meeting.lokasi}
                      </Typography>
                    </TableCell>

                    {/* KOLOM PESERTA */}
                    <TableCell>
                      <Typography sx={{ fontSize: 12, color: WARNA.teks }}>
                        {meeting.peserta}
                      </Typography>
                    </TableCell>

                    {/* KOLOM STATUS */}
                    <TableCell>
                      <BadgeStatus
                        status={
                          meeting.statusApi === "terjadwal"
                            ? "Terjadwalkan"
                            : meeting.status
                        }
                      />
                    </TableCell>

                    {/* KOLOM AKSI */}
                    <TableCell sx={{ textAlign: "right" }}>
                      <Box
                        sx={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "flex-end",
                          gap: "6px",
                        }}
                      >
                        <Button
                          variant="outlined"
                          disableElevation
                          startIcon={<VisibilityOutlinedIcon fontSize="small" />}
                          onClick={() =>
                            navigate(detailMeetingSekretarisPath(meeting.id))
                          }
                          sx={gayaTombolDetail}
                        >
                          Detail
                        </Button>
                        {meeting.statusApi === "terjadwal" && (
                          <>
                            <Button
                              variant="outlined"
                              disableElevation
                              startIcon={<EditOutlinedIcon fontSize="small" />}
                              onClick={() => bukaUbah(meeting)}
                              sx={gayaTombolUbah}
                            >
                              Ubah
                            </Button>
                            <Button
                              variant="outlined"
                              disableElevation
                              startIcon={<CancelOutlinedIcon fontSize="small" />}
                              onClick={() => bukaPembatalan(meeting)}
                              sx={gayaTombolBatalkan}
                            >
                              Batalkan
                            </Button>
                          </>
                        )}
                        {meeting.statusApi === "berlangsung" && (
                          <Button
                            variant="outlined"
                            disableElevation
                            startIcon={<CancelOutlinedIcon fontSize="small" />}
                            onClick={() => bukaPembatalan(meeting)}
                            sx={gayaTombolBatalkan}
                          >
                            Batalkan
                          </Button>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>
      <Dialog
        open={Boolean(meetingUntukBatal)}
        onClose={() => {
          if (!sedangMembatalkan) setMeetingUntukBatal(null);
        }}
        maxWidth="sm"
        fullWidth
        aria-labelledby="meeting-cancellation-title"
      >
        <Box component="form" onSubmit={submitPembatalan}>
          <DialogTitle id="meeting-cancellation-title">
            Batalkan meeting
          </DialogTitle>
          <DialogContent sx={{ display: "grid", gap: 1.5 }}>
            <Typography sx={{ color: WARNA.teks, fontWeight: 700 }}>
              {meetingUntukBatal?.judul}
            </Typography>
            <Typography sx={{ color: WARNA.teksRedup, fontSize: 13 }}>
              {meetingUntukBatal?.tanggalLengkap} · {meetingUntukBatal?.jamLengkap}
              {" · "}
              {meetingUntukBatal?.lokasi}
            </Typography>
            <Typography sx={{ color: WARNA.teksRedup, fontSize: 13 }}>
              {meetingUntukBatal?.peserta} peserta
            </Typography>
            <TextField
              autoFocus
              required
              multiline
              minRows={3}
              label="Alasan pembatalan"
              value={alasanPembatalan}
              onChange={(event) => {
                setAlasanPembatalan(event.target.value);
                setPesanPembatalan("");
              }}
              helperText="Wajib diisi (maksimal 2000 karakter)."
              slotProps={{ htmlInput: { maxLength: 2000 } }}
              fullWidth
            />
            {pesanPembatalan && (
              <Typography role="alert" sx={{ color: WARNA.bahaya, fontSize: 13 }}>
                {pesanPembatalan}
              </Typography>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button
              onClick={() => setMeetingUntukBatal(null)}
              disabled={sedangMembatalkan}
            >
              Kembali
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={sedangMembatalkan || !alasanPembatalan.trim()}
              sx={{ bgcolor: WARNA.bahaya }}
            >
              {sedangMembatalkan ? "Membatalkan..." : "Batalkan meeting"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
      <Snackbar
        open={Boolean(notifikasi)}
        autoHideDuration={3000}
        message={notifikasi}
        onClose={() => setNotifikasi("")}
      />
    </>
  );
}

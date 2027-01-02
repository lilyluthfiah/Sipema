import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import SearchIcon from "@mui/icons-material/Search";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import CloseIcon from "@mui/icons-material/Close";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import DownloadIcon from "@mui/icons-material/Download";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import VideocamOutlinedIcon from "@mui/icons-material/VideocamOutlined";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import Snackbar from "@mui/material/Snackbar";
import Select from "@mui/material/Select";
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
import { useTheme } from "@mui/material/styles";
import { ambilMeetings } from "../../api/meetingApi";
import { ambilTindakLanjut } from "../../api/followUpApi";
import {
  ambilDaftarNotulen,
  ambilNotulenById,
} from "../../api/meetingMinutesApi";
import { useAuth } from "../../auth/AuthContext";
import {
  daftarPeriodeMeeting,
  filterMeetingList,
  filterParticipantList,
} from "./meetingFilters";

const STATUS_TABS = [
  { label: "Semua", value: "" },
  { label: "Dijadwalkan", value: "terjadwal" },
  { label: "Berlangsung", value: "berlangsung" },
  { label: "Selesai", value: "selesai" },
];

const STATUS_STYLE = {
  light: {
    terjadwal: { backgroundColor: "#EAF2F8", color: "#214E78" },
    berlangsung: { backgroundColor: "#FFF3CE", color: "#70510B" },
    selesai: { backgroundColor: "#E2F1E8", color: "#2D684C" },
  },
  dark: {
    terjadwal: { backgroundColor: "#193C55", color: "#B8DDF4" },
    berlangsung: { backgroundColor: "#4A3B1A", color: "#F5D98D" },
    selesai: { backgroundColor: "#1B4333", color: "#A9E4BD" },
  },
};

function StatusMeeting({ meeting, dark }) {
  return (
    <Chip
      size="small"
      label={meeting.status}
      sx={{
        ...STATUS_STYLE[dark ? "dark" : "light"][meeting.statusApi],
        minHeight: 24,
        px: 0.5,
        fontWeight: 650,
        whiteSpace: "nowrap",
      }}
    />
  );
}

function TombolDetail({ onClick, dark }) {
  return (
    <Button
      variant="text"
      onClick={onClick}
      sx={{
        minWidth: 64,
        minHeight: 44,
        color: dark ? "#E6CB81" : "#8A6721",
        "&:hover": { backgroundColor: dark ? "#153750" : "#FBF8EF" },
      }}
    >
      Detail
    </Button>
  );
}

function labelPeriode(periode, bulan = "long") {
  const [tahun, nomorBulan] = periode.split("-");
  return new Intl.DateTimeFormat("id-ID", {
    month: bulan,
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${tahun}-${nomorBulan}-01T00:00:00.000Z`));
}

function DetailMeetingField({ label, children, colors }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography sx={{ color: colors.muted, fontSize: 11 }}>
        {label}
      </Typography>
      <Typography
        sx={{
          mt: 0.25,
          color: colors.text,
          fontSize: 12,
          lineHeight: 1.45,
          overflowWrap: "anywhere",
        }}
      >
        {children || "Belum tersedia"}
      </Typography>
    </Box>
  );
}

function DialogDetailMeeting({ meeting, colors, dark, onClose, onShowParticipants }) {
  const { pengguna } = useAuth();
  const participants = meeting.participants ?? [];
  const [minutes, setMinutes] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      ambilDaftarNotulen({ signal: controller.signal }),
      ambilTindakLanjut({ signal: controller.signal }),
    ])
      .then(([minuteData, followUpData]) => {
        if (controller.signal.aborted) return;
        setMinutes(minuteData);
        setFollowUps(followUpData);
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Dokumen notulen dan tindak lanjut tidak dapat dimuat.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [meeting.id, reloadKey]);

  const minute = minutes.find(
    (item) =>
      Number(item.meeting.id) === Number(meeting.id) &&
      item.status === "finalized",
  );
  const relatedFollowUps = followUps.filter(
    (item) => Number(item.meetingId) === Number(meeting.id),
  );
  const statusStyles = STATUS_STYLE[dark ? "dark" : "light"];
  const meetingStatusStyle =
    statusStyles[meeting.statusApi] ?? statusStyles.terjadwal;

  const downloadPdf = async () => {
    const namaPengunduh = pengguna?.nama?.trim();
    if (!minute?.minuteId) {
      setPdfError("Notulen final tidak tersedia untuk meeting ini.");
      return;
    }
    if (!namaPengunduh) {
      setPdfError("Nama pengguna tidak tersedia untuk watermark PDF.");
      return;
    }

    setDownloadingPdf(true);
    setPdfError("");
    try {
      const minuteDetails = await ambilNotulenById(minute.minuteId);
      if (!minuteDetails || minuteDetails.status !== "finalized") {
        throw new Error("Notulen final tidak tersedia untuk meeting ini.");
      }
      const { buatDokumenNotulenPDF } = await import("../../utils/notulenPdf.js");
      const pdf = buatDokumenNotulenPDF({
        minute: minuteDetails,
        meetingDetails: [
          ["Kode meeting", minuteDetails.meeting.code],
          ["Judul meeting", minuteDetails.meeting.title],
          ["Tanggal", meeting.tanggalLong || meeting.tanggalLengkap],
          ["Waktu", meeting.jamLengkap],
          ["Lokasi", meeting.lokasi || "Tidak tersedia"],
          ["Agenda", meeting.agenda.join(" · ") || "Tidak tersedia"],
          [
            "Peserta",
            participants.map((participant) => participant.name).join(", ") ||
              "Belum ada peserta",
          ],
        ],
        namaPengunduh,
        waktuUnduh: new Date(),
      });
      pdf.save(`Notulen_${minuteDetails.meeting.code}.pdf`);
    } catch (downloadError) {
      setPdfError(
        downloadError instanceof Error
          ? downloadError.message
          : "PDF notulen tidak dapat dibuat.",
      );
    } finally {
      setDownloadingPdf(false);
    }
  };

  const statusFollowUpStyle = (status) => {
    if (status === "selesai") return statusStyles.selesai;
    if (status === "proses") return statusStyles.berlangsung;
    return statusStyles.terjadwal;
  };

  return (
    <Dialog
      open
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="detail-meeting-title"
      slotProps={{
        paper: {
          sx: {
            width: { xs: "calc(100% - 16px)", sm: 480 },
            maxWidth: "480px",
            maxHeight: "calc(100% - 32px)",
            border: `1px solid ${colors.border}`,
            borderRadius: 2,
            backgroundColor: colors.paper,
          },
        },
      }}
    >
      <DialogTitle
        component="div"
        sx={{
          position: "relative",
          px: { xs: 2, sm: 2.5 },
          py: 1.75,
          borderBottom: `1px solid ${colors.border}`,
        }}
      >
        <Typography
          sx={{
            color: colors.muted,
            fontSize: 10,
            letterSpacing: 0.35,
            textTransform: "uppercase",
          }}
        >
          Detail meeting <Box component="span" sx={{ px: 0.5 }}>·</Box>{" "}
          {meeting.kode}
        </Typography>
        <Typography
          id="detail-meeting-title"
          component="h2"
          sx={{
            mt: 0.5,
            color: colors.text,
            fontSize: 17,
            fontWeight: 750,
            lineHeight: 1.35,
            overflowWrap: "anywhere",
          }}
        >
          {meeting.judul}
        </Typography>
        <Chip
          size="small"
          label={meeting.status}
          sx={{
            mt: 0.75,
            ...meetingStatusStyle,
            minHeight: 22,
            fontSize: 10,
            fontWeight: 700,
          }}
        />
      </DialogTitle>

      <DialogContent
        sx={{
          px: { xs: 2, sm: 2.5 },
          py: 1.75,
          display: "grid",
          gap: 1.75,
        }}
      >
        <Box
          component="section"
          aria-labelledby="detail-informasi-title"
          sx={{ pb: 1.75, borderBottom: `1px solid ${colors.border}` }}
        >
          <Typography
            id="detail-informasi-title"
            component="h3"
            sx={{
              mb: 1.1,
              color: colors.text,
              fontSize: 10,
              fontWeight: 700,
              textTransform: "uppercase",
            }}
          >
            Informasi rapat
          </Typography>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              columnGap: 2,
              rowGap: 1.25,
            }}
          >
            <DetailMeetingField label="Jadwal" colors={colors}>
              {meeting.tanggalLengkap} · {meeting.jamLengkap}
            </DetailMeetingField>
            <DetailMeetingField label="Sekretaris" colors={colors}>
              {meeting.dibuatOleh}
            </DetailMeetingField>
            <DetailMeetingField label="Lokasi" colors={colors}>
              {meeting.lokasi}
            </DetailMeetingField>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ color: colors.muted, fontSize: 11 }}>
                Peserta
              </Typography>
              <Box
                sx={{
                  mt: 0.25,
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 0.5,
                }}
              >
                <Typography sx={{ color: colors.text, fontSize: 12 }}>
                  {participants.length} orang terdaftar
                </Typography>
                {participants.length > 6 && (
                  <Button
                    onClick={onShowParticipants}
                    aria-label={`Lihat daftar lengkap ${participants.length} peserta`}
                    sx={{
                      minWidth: 44,
                      minHeight: 44,
                      px: 0.5,
                      color: colors.accentText,
                      fontSize: 11,
                      textTransform: "none",
                    }}
                  >
                    Lihat daftar
                  </Button>
                )}
              </Box>
            </Box>
          </Box>
        </Box>

        <Box
          component="section"
          aria-labelledby="detail-agenda-title"
          sx={{ pb: 1.75, borderBottom: `1px solid ${colors.border}` }}
        >
          <Typography
            id="detail-agenda-title"
            component="h3"
            sx={{
              mb: 1,
              color: colors.text,
              fontSize: 10,
              fontWeight: 700,
              textTransform: "uppercase",
            }}
          >
            Agenda rapat
          </Typography>
          {meeting.agenda.length ? (
            <Box component="ol" sx={{ m: 0, pl: 2.25, color: colors.text }}>
              {meeting.agenda.map((item, index) => (
                <Typography
                  component="li"
                  key={`${item}-${index}`}
                  sx={{ mb: 0.5, fontSize: 12, lineHeight: 1.55 }}
                >
                  {item}
                </Typography>
              ))}
            </Box>
          ) : (
            <Typography sx={{ color: colors.muted, fontSize: 12 }}>
              Agenda belum tersedia.
            </Typography>
          )}
        </Box>

        <Box
          component="section"
          aria-labelledby="detail-notulen-title"
          sx={{ pb: 1.75, borderBottom: `1px solid ${colors.border}` }}
        >
          <Typography
            id="detail-notulen-title"
            component="h3"
            sx={{
              mb: 1,
              color: colors.text,
              fontSize: 10,
              fontWeight: 700,
              textTransform: "uppercase",
            }}
          >
            Dokumen notulen
          </Typography>
          {loading ? (
            <Box role="status" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CircularProgress size={16} />
              <Typography sx={{ color: colors.muted, fontSize: 12 }}>
                Memuat dokumen...
              </Typography>
            </Box>
          ) : error ? (
            <Alert severity="error" sx={{ py: 0 }}>
              {error}
            </Alert>
          ) : minute ? (
            <Box
              sx={{
                px: 1,
                py: 0.5,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 0.75,
                border: `1px solid ${colors.border}`,
                borderRadius: 1,
                backgroundColor: dark ? "#0D2233" : "#F8FAFC",
              }}
            >
              <Box sx={{ minWidth: 0, display: "flex", alignItems: "center", gap: 0.75 }}>
                <DescriptionOutlinedIcon
                  aria-hidden="true"
                  sx={{ flexShrink: 0, color: colors.muted, fontSize: 18 }}
                />
                <Typography
                  sx={{
                    minWidth: 0,
                    color: colors.text,
                    fontSize: 12,
                    overflowWrap: "anywhere",
                  }}
                >
                  {`Notulen_${minute.meeting.code}.pdf`}
                </Typography>
              </Box>
              <Button
                onClick={() => void downloadPdf()}
                disabled={downloadingPdf}
                aria-busy={downloadingPdf}
                startIcon={<DownloadIcon aria-hidden="true" />}
                sx={{
                  minHeight: 44,
                  color: colors.accentText,
                  fontSize: 11,
                  whiteSpace: "nowrap",
                }}
              >
                {downloadingPdf ? "Menyiapkan PDF..." : "Unduh PDF"}
              </Button>
            </Box>
          ) : (
            <Typography sx={{ color: colors.muted, fontSize: 12 }}>
              Belum ada notulen final.
            </Typography>
          )}
          {pdfError && (
            <Alert severity="error" sx={{ mt: 1, py: 0 }}>
              {pdfError}
            </Alert>
          )}
        </Box>

        <Box component="section" aria-labelledby="detail-tindak-lanjut-title">
          <Typography
            id="detail-tindak-lanjut-title"
            component="h3"
            sx={{
              mb: 1,
              color: colors.text,
              fontSize: 10,
              fontWeight: 700,
              textTransform: "uppercase",
            }}
          >
            Tindak lanjut terkait
          </Typography>
          {loading ? (
            <Box role="status" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CircularProgress size={16} />
              <Typography sx={{ color: colors.muted, fontSize: 12 }}>
                Memuat tindak lanjut...
              </Typography>
            </Box>
          ) : error ? (
            <Alert severity="error" sx={{ py: 0 }}>
              {error}
            </Alert>
          ) : relatedFollowUps.length ? (
            <Box component="ul" sx={{ m: 0, p: 0, display: "grid", gap: 0.75 }}>
              {relatedFollowUps.map((item) => (
                <Box
                  component="li"
                  key={item.id}
                  sx={{
                    listStyle: "none",
                    px: 1,
                    py: 0.5,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 0.75,
                    border: `1px solid ${colors.border}`,
                    borderRadius: 1,
                  }}
                >
                  <Typography
                    sx={{
                      minWidth: 0,
                      flex: "1 1 190px",
                      color: colors.text,
                      fontSize: 12,
                      lineHeight: 1.45,
                      overflowWrap: "anywhere",
                    }}
                  >
                    · {item.kode} {item.judul} · PIC: {item.pic}
                  </Typography>
                  <Chip
                    size="small"
                    label={item.status}
                    sx={{
                      flexShrink: 0,
                      minHeight: 24,
                      ...statusFollowUpStyle(item.statusApi),
                      fontSize: 10,
                      fontWeight: 650,
                    }}
                  />
                </Box>
              ))}
            </Box>
          ) : (
            <Typography sx={{ color: colors.muted, fontSize: 12 }}>
              Belum ada tindak lanjut terkait.
            </Typography>
          )}
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          px: 2.5,
          py: 1.25,
          borderTop: `1px solid ${colors.border}`,
        }}
      >
        {error && (
          <Button
            onClick={() => {
              setLoading(true);
              setError("");
              setReloadKey((key) => key + 1);
            }}
            sx={{ minHeight: 44, mr: "auto", color: colors.accentText }}
          >
            Coba lagi
          </Button>
        )}
        <Button
          variant="outlined"
          onClick={onClose}
          sx={{ minHeight: 44, minWidth: 72 }}
        >
          Tutup
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function DialogPeserta({ meeting, onClose, colors }) {
  const participants = meeting?.participants ?? [];
  const [participantSearch, setParticipantSearch] = useState("");
  const visibleParticipants = filterParticipantList(
    participants,
    participantSearch,
  );
  const closeDialog = () => {
    setParticipantSearch("");
    onClose();
  };

  return (
    <Dialog
      open={Boolean(meeting)}
      onClose={closeDialog}
      fullWidth
      maxWidth="sm"
      aria-labelledby="daftar-peserta-title"
      slotProps={{
        paper: {
          sx: {
            maxHeight: "min(680px, calc(100% - 32px))",
            border: `1px solid ${colors.border}`,
            borderRadius: 2,
          },
        },
      }}
    >
      <DialogTitle
        id="daftar-peserta-title"
        sx={{
          pr: 7,
          borderBottom: `1px solid ${colors.border}`,
          color: colors.text,
          fontSize: 16,
          fontWeight: 750,
        }}
      >
        Daftar Peserta ({participants.length} Orang)
        <Typography sx={{ mt: 0.25, color: colors.muted, fontSize: 11 }}>
          {meeting?.judul}
        </Typography>
        <IconButton
          aria-label="Tutup daftar peserta"
          onClick={closeDialog}
          sx={{
            position: "absolute",
            top: 8,
            right: 8,
            width: 44,
            height: 44,
            color: colors.muted,
          }}
        >
          <CloseIcon aria-hidden="true" />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ pt: 2.5 }}>
        {participants.length > 0 && (
          <TextField
            id="participant-search"
            label="Cari peserta"
            placeholder="Cari nama atau akun..."
            size="small"
            fullWidth
            value={participantSearch}
            onChange={(event) => setParticipantSearch(event.target.value)}
            sx={{
              mt: 1,
              mb: 2,
              "& .MuiOutlinedInput-root": {
                minHeight: 44,
                borderRadius: 1.25,
                color: colors.text,
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: colors.muted,
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: colors.gold,
                },
              },
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: colors.border,
              },
              "& .MuiInputLabel-root": { color: colors.muted },
              "& .MuiInputLabel-root.Mui-focused": { color: colors.gold },
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon
                      aria-hidden="true"
                      sx={{ color: colors.muted, fontSize: 18 }}
                    />
                  </InputAdornment>
                ),
              },
            }}
          />
        )}
        {participants.length ? (
          <TableContainer sx={{ maxHeight: 360 }}>
            <Table
              stickyHeader
              size="small"
              aria-label={`Daftar peserta ${meeting?.judul ?? ""}`}
            >
              <TableHead>
                <TableRow>
                  <TableCell
                    sx={{
                      backgroundColor: colors.dialogTableHeader,
                      color: colors.muted,
                      fontSize: 10,
                      fontWeight: 700,
                    }}
                  >
                    NAMA
                  </TableCell>
                  <TableCell
                    sx={{
                      backgroundColor: colors.dialogTableHeader,
                      color: colors.muted,
                      fontSize: 10,
                      fontWeight: 700,
                    }}
                  >
                    AKUN
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {visibleParticipants.length ? (
                  visibleParticipants.map((participant) => (
                    <TableRow key={participant.id}>
                      <TableCell
                        sx={{
                          maxWidth: 0,
                          borderColor: colors.rowBorder,
                          color: colors.text,
                          fontSize: 12,
                          overflowWrap: "anywhere",
                        }}
                      >
                        {participant.name}
                      </TableCell>
                      <TableCell
                        sx={{
                          maxWidth: 0,
                          borderColor: colors.rowBorder,
                          color: colors.text,
                          fontSize: 12,
                          overflowWrap: "anywhere",
                        }}
                      >
                        {participant.username
                          ? `@${participant.username}`
                          : "Belum tersedia"}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={2}
                      sx={{
                        py: 3,
                        borderColor: colors.rowBorder,
                        color: colors.muted,
                        fontSize: 12,
                        textAlign: "center",
                      }}
                    >
                      Tidak ada peserta yang cocok.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Typography
            sx={{ py: 3, color: colors.muted, fontSize: 12, textAlign: "center" }}
          >
            Belum ada peserta meeting.
          </Typography>
        )}
      </DialogContent>
      <DialogActions
        sx={{
          px: 2,
          py: 1.5,
          justifyContent: "space-between",
          borderTop: `1px solid ${colors.border}`,
        }}
      >
        <Typography
          role="status"
          aria-live="polite"
          sx={{ color: colors.muted, fontSize: 11 }}
        >
          {visibleParticipants.length === participants.length
            ? `${participants.length} peserta`
            : `${visibleParticipants.length} dari ${participants.length} peserta`}
        </Typography>
        <Button
          variant="outlined"
          onClick={closeDialog}
          sx={{
            minWidth: 64,
            minHeight: 44,
            borderColor: colors.border,
            color: colors.text,
          }}
        >
          Tutup
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default function MonitoringMeetingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const dark = theme.palette.mode === "dark";
  const colors = {
    text: theme.palette.text.primary,
    muted: theme.palette.text.secondary,
    border: theme.palette.divider,
    paper: theme.palette.background.paper,
    tableHeader: dark ? "#0D2233" : "#1C2E4D",
    dialogTableHeader: dark ? "#0D2233" : "#F7F9FB",
    rowBorder: dark ? "#213A50" : "#EDF1F4",
    gold: theme.palette.primary.main,
    error: theme.palette.error.main,
    accentText: dark ? "#E6CB81" : "#8A6721",
  };
  const [meetings, setMeetings] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [periodFilter, setPeriodFilter] = useState("");
  const [search, setSearch] = useState("");
  const [detailMeeting, setDetailMeeting] = useState(null);
  const [participantsMeeting, setParticipantsMeeting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notification, setNotification] = useState(
    () => location.state?.meetingNotification || "",
  );
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const message = location.state?.meetingNotification;
    if (!message) return;
    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    const controller = new AbortController();
    ambilMeetings({}, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setMeetings(data);
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Data meeting tidak dapat dimuat.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [reloadKey]);

  const statusCounts = useMemo(() => {
    const counts = {
      "": meetings.length,
      terjadwal: 0,
      berlangsung: 0,
      selesai: 0,
    };
    meetings.forEach((meeting) => {
      if (Object.hasOwn(counts, meeting.statusApi) && meeting.statusApi) {
        counts[meeting.statusApi] += 1;
      }
    });
    return counts;
  }, [meetings]);

  const periods = useMemo(() => daftarPeriodeMeeting(meetings), [meetings]);
  const filteredMeetings = useMemo(
    () =>
      filterMeetingList(meetings, {
        status: statusFilter,
        period: periodFilter,
        search,
      }),
    [meetings, search, statusFilter, periodFilter],
  );
  return (
    <Box sx={{ width: "100%", minWidth: 0, maxWidth: 1400, mx: "auto" }}>
      <Box component="header" sx={{ mb: 2.25 }}>
        <Typography
          component="h1"
          sx={{
            m: 0,
            color: colors.text,
            fontSize: { xs: 22, md: 25 },
            fontWeight: 800,
            lineHeight: 1.25,
          }}
        >
          Monitoring Meeting
        </Typography>
        <Typography sx={{ mt: 0.5, color: colors.muted, fontSize: 12, lineHeight: 1.5 }}>
          Daftar dan status seluruh meeting.
        </Typography>
      </Box>

      <Box
        component="section"
        aria-label="Daftar monitoring meeting"
        sx={{
          minWidth: 0,
          mb: 1.5,
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "minmax(0, 1fr)", lg: "minmax(0, 1fr) auto" },
            alignItems: "center",
            gap: { xs: 1, lg: 2 },
            borderBottom: `1px solid ${colors.border}`,
          }}
        >
          <Tabs
            value={statusFilter}
            onChange={(_, value) => setStatusFilter(value)}
            variant="scrollable"
            scrollButtons="auto"
            aria-label="Filter status meeting"
            sx={{
              minWidth: 0,
              "& .MuiTab-root": {
                minWidth: { xs: 82, sm: 96 },
                minHeight: 48,
                px: { xs: 1, sm: 1.5 },
                color: colors.muted,
                fontSize: 12,
                fontWeight: 600,
                textTransform: "none",
                whiteSpace: "nowrap",
              },
              "& .Mui-selected": { color: colors.text },
              "& .MuiTabs-indicator": {
                height: 2,
                backgroundColor: colors.gold,
              },
            }}
          >
            {STATUS_TABS.map((tab) => (
              <Tab
                key={tab.value || "semua"}
                value={tab.value}
                label={`${tab.label} (${statusCounts[tab.value]})`}
              />
            ))}
          </Tabs>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "minmax(0, 1fr) 125px", sm: "230px 135px" },
              gap: 1,
              pb: { xs: 1, lg: 0 },
            }}
          >
            <TextField
              id="meeting-search"
              size="small"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari meeting..."
              aria-label="Cari meeting"
              sx={{
                minWidth: 0,
                "& .MuiOutlinedInput-root": {
                  minHeight: 40,
                  borderRadius: 1.25,
                  backgroundColor: colors.paper,
                  color: colors.text,
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: colors.muted,
                  },
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    borderColor: colors.gold,
                  },
                },
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: colors.border,
                },
                "& .MuiOutlinedInput-input": {
                  py: 1,
                  fontSize: 12,
                },
                "& .MuiOutlinedInput-input::placeholder": {
                  color: colors.muted,
                  opacity: 1,
                },
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: colors.muted, fontSize: 18 }} />
                    </InputAdornment>
                  ),
                },
              }}
            />
            <Select
              size="small"
              value={periodFilter}
              onChange={(event) => setPeriodFilter(event.target.value)}
              displayEmpty
              aria-label="Filter periode meeting"
              renderValue={(value) =>
                value ? labelPeriode(value, "short") : "Periode"
              }
              startAdornment={
                <InputAdornment position="start">
                  <CalendarMonthOutlinedIcon sx={{ color: colors.text, fontSize: 17 }} />
                </InputAdornment>
              }
              sx={{
                minHeight: 40,
                borderRadius: 1.25,
                backgroundColor: colors.paper,
                color: colors.text,
                fontSize: 12,
                "& .MuiSelect-select": {
                  display: "flex",
                  alignItems: "center",
                  minWidth: 0,
                  py: 1,
                  pl: 0,
                  pr: 3.5,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                },
                "& .MuiOutlinedInput-notchedOutline": { borderColor: colors.border },
                "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: colors.muted },
              }}
            >
              <MenuItem value="">Semua periode</MenuItem>
              {periods.map((period) => (
                <MenuItem key={period} value={period}>
                  {labelPeriode(period)}
                </MenuItem>
              ))}
            </Select>
          </Box>
        </Box>
      </Box>

      <Card
        elevation={0}
        sx={{
          minWidth: 0,
          overflow: "hidden",
          border: `1px solid ${colors.border}`,
          borderRadius: 1.5,
          backgroundColor: colors.paper,
        }}
      >
        {loading ? (
          <Typography
            role="status"
            sx={{ py: 5, color: colors.muted, textAlign: "center", fontSize: 13 }}
          >
            Memuat data meeting...
          </Typography>
        ) : error ? (
          <Box sx={{ py: 4, px: 2, textAlign: "center" }}>
            <Typography
              role="alert"
              sx={{ mb: 1, color: colors.error, fontSize: 13 }}
            >
              {error}
            </Typography>
            <Button
              onClick={() => {
                setError("");
                setLoading(true);
                setReloadKey((key) => key + 1);
              }}
              sx={{ minHeight: 44, color: colors.accentText }}
            >
              Coba lagi
            </Button>
          </Box>
        ) : filteredMeetings.length === 0 ? (
          <Typography
            sx={{ py: 5, px: 2, color: colors.muted, textAlign: "center", fontSize: 13 }}
          >
            {search || statusFilter || periodFilter
              ? "Tidak ada meeting yang cocok dengan pencarian, status, atau periode."
              : "Belum ada data meeting."}
          </Typography>
        ) : (
          <>
            <TableContainer
              sx={{
                display: { xs: "none", lg: "block" },
                width: "100%",
                overflowX: "hidden",
              }}
            >
              <Table
                aria-label="Tabel monitoring meeting"
                sx={{
                  width: "100%",
                  tableLayout: "fixed",
                  "& thead th": {
                    py: 1.5,
                    px: 1.5,
                    color: "#FFFFFF",
                    backgroundColor: colors.tableHeader,
                    borderBottom: `1px solid ${colors.border}`,
                    fontSize: 10,
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                    textTransform: "uppercase",
                  },
                  "& tbody td": {
                    py: 1.5,
                    px: 1.5,
                    color: colors.text,
                    borderBottom: `1px solid ${colors.rowBorder}`,
                    fontSize: 12,
                    verticalAlign: "middle",
                  },
                  "& tbody tr:last-child td": { borderBottom: "none" },
                }}
              >
                <colgroup>
                  <col style={{ width: "28%" }} />
                  <col style={{ width: "19%" }} />
                  <col style={{ width: "10%" }} />
                  <col style={{ width: "12%" }} />
                  <col style={{ width: "16%" }} />
                  <col style={{ width: "15%" }} />
                </colgroup>
                <TableHead>
                  <TableRow>
                    <TableCell>Meeting</TableCell>
                    <TableCell>Tanggal &amp; Waktu</TableCell>
                    <TableCell>Jenis</TableCell>
                    <TableCell>Peserta</TableCell>
                    <TableCell align="center">Status</TableCell>
                    <TableCell align="center">Aksi</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredMeetings.map((meeting) => (
                    <TableRow key={meeting.id} hover>
                      <TableCell>
                        <Typography sx={{ color: colors.text, fontSize: 13, fontWeight: 700, overflowWrap: "anywhere" }}>
                          {meeting.judul}
                        </Typography>
                        <Box sx={{ mt: 0.4, display: "flex", alignItems: "center", gap: 0.5, minWidth: 0 }}>
                          {meeting.jenisMeeting === "online" ? (
                            <VideocamOutlinedIcon sx={{ color: colors.muted, fontSize: 15 }} />
                          ) : (
                            <PlaceOutlinedIcon sx={{ color: colors.muted, fontSize: 15 }} />
                          )}
                          <Typography sx={{ minWidth: 0, color: colors.muted, fontSize: 11, overflowWrap: "anywhere" }}>
                            {meeting.jenisMeeting === "online"
                              ? "Online"
                              : meeting.location || "Lokasi belum tersedia"}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography sx={{ color: colors.text, fontSize: 12 }}>
                          {meeting.tanggalLengkap} · {meeting.jamMulai}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {meeting.jenisMeeting === "online" ? "Online" : "Offline"}
                      </TableCell>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>
                        {meeting.peserta} orang
                      </TableCell>
                      <TableCell align="center">
                        <StatusMeeting meeting={meeting} dark={dark} />
                      </TableCell>
                      <TableCell align="center">
                        <TombolDetail
                          onClick={() => setDetailMeeting(meeting)}
                          dark={dark}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            <Box
              sx={{
                display: { xs: "grid", lg: "none" },
                gap: 1.25,
                p: 1.5,
              }}
            >
              {filteredMeetings.map((meeting) => (
                <Box
                  key={meeting.id}
                  sx={{
                    p: 1.5,
                    display: "grid",
                    gap: 1.25,
                    border: `1px solid ${colors.border}`,
                    borderRadius: 1.25,
                    backgroundColor: colors.paper,
                  }}
                >
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1 }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ color: colors.text, fontSize: 13, fontWeight: 700, overflowWrap: "anywhere" }}>
                        {meeting.judul}
                      </Typography>
                      <Box sx={{ mt: 0.4, display: "flex", alignItems: "center", gap: 0.5, minWidth: 0 }}>
                        {meeting.jenisMeeting === "online" ? (
                          <VideocamOutlinedIcon sx={{ color: colors.muted, fontSize: 15 }} />
                        ) : (
                          <PlaceOutlinedIcon sx={{ color: colors.muted, fontSize: 15 }} />
                        )}
                        <Typography sx={{ minWidth: 0, color: colors.muted, fontSize: 11, overflowWrap: "anywhere" }}>
                          {meeting.jenisMeeting === "online"
                            ? "Online"
                            : meeting.location || "Lokasi belum tersedia"}
                        </Typography>
                      </Box>
                    </Box>
                    <StatusMeeting meeting={meeting} dark={dark} />
                  </Box>
                  <Typography sx={{ color: colors.text, fontSize: 12 }}>
                    {meeting.tanggalLengkap} · {meeting.jamMulai}
                  </Typography>
                  <Typography sx={{ color: colors.muted, fontSize: 12 }}>
                    {meeting.jenisMeeting === "online" ? "Online" : "Offline"} · {meeting.peserta} peserta
                  </Typography>
                  <Box sx={{ display: "flex" }}>
                    <TombolDetail
                      onClick={() => setDetailMeeting(meeting)}
                      dark={dark}
                    />
                  </Box>
                </Box>
              ))}
            </Box>
          </>
        )}
      </Card>

      {detailMeeting && (
        <DialogDetailMeeting
          key={detailMeeting.id}
          meeting={detailMeeting}
          colors={colors}
          dark={dark}
          onClose={() => setDetailMeeting(null)}
          onShowParticipants={() => setParticipantsMeeting(detailMeeting)}
        />
      )}

      <DialogPeserta
        meeting={participantsMeeting}
        onClose={() => setParticipantsMeeting(null)}
        colors={colors}
      />

      <Snackbar
        open={Boolean(notification)}
        autoHideDuration={3500}
        message={notification}
        onClose={() => setNotification("")}
      />
    </Box>
  );
}

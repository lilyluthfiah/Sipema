import { useEffect, useMemo, useState } from "react";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import CheckIcon from "@mui/icons-material/Check";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import SearchIcon from "@mui/icons-material/Search";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Divider from "@mui/material/Divider";
import InputAdornment from "@mui/material/InputAdornment";
import Link from "@mui/material/Link";
import MenuItem from "@mui/material/MenuItem";
import Pagination from "@mui/material/Pagination";
import Select from "@mui/material/Select";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import { alpha, useTheme } from "@mui/material/styles";
import { Link as RouterLink } from "react-router-dom";
import {
  ambilBuktiTindakLanjut,
  ambilTindakLanjut,
  ubahStatusTindakLanjut,
} from "../../api/followUpApi";
import { filterFollowUpList, getFollowUpPeriods } from "./followUpFilters.js";
import { useAuth } from "../../auth/AuthContext";
import { ambilPengguna } from "../../api/usersApi";
import { detailMeetingPath } from "../../router/rute";
import PanelBuktiTindakLanjut from "../tindak-lanjut/PanelBuktiTindakLanjut";

const KOLOM_STATUS = [
  { value: "belum_dimulai", label: "Belum dimulai" },
  { value: "proses", label: "Proses" },
  { value: "selesai", label: "Selesai" },
];

const PEMFORMAT_TANGGAL = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function formatTanggal(value) {
  if (!value) return "Tidak tersedia";
  const tanggal = new Date(`${value}T00:00:00`);
  return Number.isNaN(tanggal.getTime())
    ? value
    : PEMFORMAT_TANGGAL.format(tanggal);
}

function tanggalHariIni() {
  const sekarang = new Date();
  const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
  const hari = String(sekarang.getDate()).padStart(2, "0");
  return `${sekarang.getFullYear()}-${bulan}-${hari}`;
}

function terlambat(item, hariIni) {
  return item.statusApi !== "selesai" && item.tenggat < hariIni;
}

function inisial(nama) {
  return nama
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((bagian) => bagian[0].toLocaleUpperCase("id-ID"))
    .join("");
}

function warnaStatus(theme, status) {
  const gelap = theme.palette.mode === "dark";
  if (status === "selesai") {
    return {
      color: gelap ? "#A9E4BD" : "#256440",
      backgroundColor: alpha(theme.palette.success.main, gelap ? 0.2 : 0.12),
    };
  }
  if (status === "proses") {
    return {
      color: gelap ? "#F5D98D" : "#795A14",
      backgroundColor: alpha(theme.palette.warning.main, gelap ? 0.2 : 0.18),
    };
  }
  return {
    color: theme.palette.text.secondary,
    backgroundColor: alpha(theme.palette.text.secondary, gelap ? 0.18 : 0.12),
  };
}

function StatusChip({ item, theme }) {
  return (
    <Chip
      size="small"
      label={item.status}
      sx={{
        ...warnaStatus(theme, item.statusApi),
        height: 26,
        px: 0.5,
        fontWeight: 650,
        whiteSpace: "nowrap",
      }}
    />
  );
}

const UKURAN_HALAMAN = 6;

function labelPeriode(value) {
  const [year, month] = value.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(date);
}

function KartuTindakLanjut({ item, theme, hariIni, onDetail }) {
  const lewatTenggat = terlambat(item, hariIni);
  const namaPIC = item.pic || "PIC tidak tersedia";

  return (
    <Card
      component="article"
      elevation={0}
      sx={{
        p: 1.5,
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: 1.5,
        backgroundColor: theme.palette.background.paper,
      }}
    >
      <Typography
        sx={{
          color: theme.palette.text.primary,
          fontSize: 13,
          fontWeight: 700,
          lineHeight: 1.45,
          overflowWrap: "anywhere",
        }}
      >
        {item.judul}
      </Typography>
      <Typography
        sx={{
          mt: 0.25,
          color: theme.palette.text.secondary,
          fontSize: 11,
          lineHeight: 1.45,
        }}
      >
        Dari: {item.judulMeeting || "Meeting tidak tersedia"}
      </Typography>
      <Box sx={{ mt: 0.75 }}>
        <StatusChip item={item} theme={theme} />
      </Box>

      <Box
        sx={{
          mt: 1.25,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          columnGap: 1,
          rowGap: 0.75,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, minWidth: 0 }}>
          <Avatar
            aria-hidden="true"
            sx={{
              width: 24,
              height: 24,
              flexShrink: 0,
              bgcolor: alpha(theme.palette.primary.main, 0.14),
              color: theme.palette.mode === "dark" ? "#F5D98D" : "#795A14",
              fontSize: 9,
              fontWeight: 700,
            }}
          >
            {inisial(namaPIC)}
          </Avatar>
          <Typography
            sx={{
              color: theme.palette.text.primary,
              fontSize: 11,
              overflowWrap: "anywhere",
            }}
          >
            {namaPIC}
          </Typography>
        </Box>
        <Typography
          sx={{
            color: lewatTenggat
              ? theme.palette.error.main
              : theme.palette.text.secondary,
            fontSize: 10,
            whiteSpace: "nowrap",
          }}
        >
          {formatTanggal(item.tenggat)}
          {lewatTenggat ? " · Terlambat" : ""}
        </Typography>
      </Box>

      <Divider sx={{ my: 1, borderColor: theme.palette.divider }} />
      <Button
        onClick={onDetail}
        sx={{
          minHeight: 44,
          px: 0,
          color: theme.palette.primary.main,
          fontSize: 11,
          fontWeight: 600,
          justifyContent: "flex-start",
          "&:hover": { backgroundColor: "transparent", textDecoration: "underline" },
        }}
      >
        Detail
      </Button>
    </Card>
  );
}

function DetailTindakLanjut({ item, onClose, theme }) {
  const { pengguna } = useAuth();
  const [status, setStatus] = useState(item.statusApi);
  const [statusSaving, setStatusSaving] = useState(false);
  const [statusError, setStatusError] = useState("");
  const [picProfile, setPicProfile] = useState(null);
  const [evidence, setEvidence] = useState(item.evidence || []);
  const [evidenceError, setEvidenceError] = useState("");
  const statusLabel = KOLOM_STATUS.find((entry) => entry.value === status)?.label || item.status;
  const statusItem = { ...item, statusApi: status, status: statusLabel };
  const tanggalLewat = terlambat(statusItem, tanggalHariIni());
  const isAssignedAdmin =
    pengguna?.peran === "Admin" &&
    pengguna.id != null &&
    item.assigneeId != null &&
    Number(pengguna.id) === Number(item.assigneeId);
  const profile = picProfile?.assigneeId === item.assigneeId ? picProfile : null;
  const urutanStatus = KOLOM_STATUS.findIndex(
    (entry) => entry.value === status,
  );
  const statusAktif = Math.max(0, urutanStatus);
  const perbaruiStatus = async (nextStatus) => {
    setStatusSaving(true);
    setStatusError("");
    try {
      const updated = await ubahStatusTindakLanjut(item.id, nextStatus);
      setStatus(updated.statusApi);
    } catch (requestError) {
      setStatusError(
        requestError instanceof Error
          ? requestError.message
          : "Status tindak lanjut tidak dapat diperbarui.",
      );
    } finally {
      setStatusSaving(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    ambilBuktiTindakLanjut(item.id, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setEvidence(data);
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setEvidenceError(
            requestError instanceof Error
              ? requestError.message
              : "Bukti tindak lanjut tidak dapat dimuat.",
          );
        }
      });
    return () => controller.abort();
  }, [item.id]);

  useEffect(() => {
    if (item.assigneeId === null) return undefined;

    const controller = new AbortController();
    ambilPengguna({ signal: controller.signal })
      .then((users) => {
        if (controller.signal.aborted) return;
        const pengguna = users.find(
          (user) => Number(user.id) === item.assigneeId,
        );
        setPicProfile({
          assigneeId: item.assigneeId,
          divisi: pengguna?.divisi?.trim() || "",
          error: pengguna ? "" : "Data PIC tidak ditemukan.",
        });
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setPicProfile({
            assigneeId: item.assigneeId,
            error: requestError instanceof Error
              ? requestError.message
              : "Divisi PIC tidak dapat dimuat.",
          });
        }
      });

    return () => controller.abort();
  }, [item.assigneeId]);

  return (
    <Dialog
      open
      onClose={onClose}
      fullWidth
      maxWidth={false}
      scroll="paper"
      aria-labelledby="detail-tindak-lanjut-title"
      sx={{
        "& .MuiDialog-paper": {
          m: { xs: 1, sm: 2 },
          width: { xs: "calc(100% - 16px)", sm: 480 },
          maxWidth: "calc(100% - 32px)",
          maxHeight: { xs: "calc(100% - 16px)", sm: "min(680px, calc(100% - 32px))" },
          borderRadius: 2,
        },
      }}
    >
      <DialogTitle
        component="div"
        sx={{
          p: { xs: 2, sm: 2.5 },
          pb: 2,
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                color: theme.palette.text.secondary,
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: 0.5,
                textTransform: "uppercase",
              }}
            >
              Detail tindak lanjut · {item.kode}
            </Typography>
            <Typography
              id="detail-tindak-lanjut-title"
              component="h2"
              sx={{
                mt: 0.5,
                color: theme.palette.text.primary,
                fontSize: 18,
                fontWeight: 750,
                lineHeight: 1.35,
                overflowWrap: "anywhere",
              }}
            >
              {item.judul}
            </Typography>
            <Box
              sx={{
                mt: 0.75,
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: 0.75,
              }}
            >
              <StatusChip item={statusItem} theme={theme} />
              {tanggalLewat && (
                <Chip
                  size="small"
                  label={`Terlambat · ${formatTanggal(item.tenggat)}`}
                  sx={{
                    height: 26,
                    color: theme.palette.mode === "dark"
                      ? theme.palette.error.light
                      : theme.palette.error.dark,
                    backgroundColor: alpha(
                      theme.palette.error.main,
                      theme.palette.mode === "dark" ? 0.22 : 0.12,
                    ),
                    fontSize: 11,
                  }}
                />
              )}
            </Box>
          </Box>
        </Box>
      </DialogTitle>

      <DialogContent
        sx={{
          px: { xs: 2, sm: 2.5 },
          py: 0,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          "& > section": {
            py: 1.75,
            borderBottom: `1px solid ${theme.palette.divider}`,
          },
          "& > [aria-label='Bukti penyelesaian']": {
            mt: 0,
            p: 0,
            border: 0,
            borderTop: `1px solid ${theme.palette.divider}`,
            borderRadius: 0,
            backgroundColor: "transparent",
          },
          "& > [aria-label='Bukti penyelesaian'] h3": {
            fontSize: 11,
            fontWeight: 700,
            textTransform: "uppercase",
          },
          "& > [aria-label='Bukti penyelesaian'] h3 + p": {
            display: isAssignedAdmin ? "block" : "none",
          },
        }}
      >
        <Box
          component="section"
          aria-labelledby="detail-ringkasan-title"
        >
          <Typography
            id="detail-ringkasan-title"
            component="h3"
            sx={{
              mb: 1.25,
              color: theme.palette.text.primary,
              fontSize: 11,
              fontWeight: 700,
              textTransform: "uppercase",
            }}
          >
            Informasi utama
          </Typography>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "repeat(2, minmax(0, 1fr))" },
              columnGap: 2,
              rowGap: 1.25,
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ color: theme.palette.text.secondary, fontSize: 11 }}>
                PIC
              </Typography>
              <Typography sx={{ mt: 0.5, color: theme.palette.text.primary, fontSize: 12, fontWeight: 650 }}>
                {item.pic || "Belum ditentukan"}
                {profile?.divisi ? ` (${profile.divisi})` : ""}
              </Typography>
              {!profile && item.assigneeId !== null && (
                <Typography sx={{ color: theme.palette.text.secondary, fontSize: 10 }}>
                  Memuat divisi...
                </Typography>
              )}
              {profile?.error && (
                <Typography role="alert" sx={{ mt: 0.25, color: theme.palette.error.main, fontSize: 10, overflowWrap: "anywhere" }}>
                  {profile.error}
                </Typography>
              )}
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ color: theme.palette.text.secondary, fontSize: 11 }}>
                Tenggat
              </Typography>
              <Typography sx={{ mt: 0.5, color: tanggalLewat ? theme.palette.error.main : theme.palette.text.primary, fontSize: 12 }}>
                {formatTanggal(item.tenggat)}
                {tanggalLewat ? " (Terlambat)" : ""}
              </Typography>
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ color: theme.palette.text.secondary, fontSize: 11 }}>
                Meeting terkait
              </Typography>
              {item.meetingId ? (
                <Link
                  component={RouterLink}
                  to={detailMeetingPath(item.meetingId)}
                  underline="hover"
                  sx={{
                    mt: 0,
                    minHeight: 44,
                    display: "inline-flex",
                    alignItems: "flex-start",
                    pt: 0.5,
                    gap: 0.5,
                    color: theme.palette.mode === "dark" ? "#F5D98D" : "#795A14",
                    fontSize: 12,
                    overflowWrap: "anywhere",
                  }}
                >
                  {item.judulMeeting || item.meeting}
                  <OpenInNewIcon aria-hidden="true" sx={{ flexShrink: 0, fontSize: 14 }} />
                </Link>
              ) : (
                <Typography sx={{ mt: 0.5, color: theme.palette.text.primary, fontSize: 12 }}>
                  Meeting tidak tersedia
                </Typography>
              )}
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ color: theme.palette.text.secondary, fontSize: 11 }}>
                Dibuat oleh
              </Typography>
              <Typography sx={{ mt: 0.5, color: theme.palette.text.primary, fontSize: 12 }}>
                {item.dibuatOleh || "Tidak tersedia"}
              </Typography>
            </Box>
          </Box>
        </Box>

        <Box component="section" aria-labelledby="detail-agenda-title">
          <Typography
            id="detail-agenda-title"
            component="h3"
            sx={{ color: theme.palette.text.primary, fontSize: 11, fontWeight: 700, textTransform: "uppercase" }}
          >
            Keputusan / Agenda Terkait
          </Typography>
          {item.keputusan.length > 0 ? (
            <Box component="ul" sx={{ mt: 0.75, mb: 0, pl: 2.5, color: theme.palette.text.primary, fontSize: 12, lineHeight: 1.5 }}>
              {item.keputusan.map((keputusan, index) => (
                <Box component="li" key={`${index}-${keputusan}`}>
                  {keputusan}
                </Box>
              ))}
            </Box>
          ) : (
            <Typography sx={{ mt: 0.75, color: theme.palette.text.secondary, fontSize: 12 }}>
              Keputusan atau agenda belum tersedia.
            </Typography>
          )}
        </Box>

        <Box component="section" aria-labelledby="detail-status-title">
          <Typography
            id="detail-status-title"
            component="h3"
            sx={{ mb: 1, color: theme.palette.text.primary, fontSize: 11, fontWeight: 700, textTransform: "uppercase" }}
          >
            Status &amp; Waktu
          </Typography>
          <Box
            component="ol"
            aria-label={`Tahapan status, saat ini ${statusLabel}`}
            sx={{
              m: 0,
              p: 0,
              display: "flex",
              alignItems: "center",
              listStyle: "none",
            }}
          >
            {KOLOM_STATUS.map((entry, index) => {
              const selesai = index < statusAktif;
              const aktif = index === statusAktif;
              return (
                <Box
                  key={entry.value}
                  component="li"
                  sx={{ minWidth: 0, display: "flex", alignItems: "center", flex: index === KOLOM_STATUS.length - 1 ? "0 1 auto" : "1 1 0" }}
                >
                  <Box sx={{ minWidth: 0, display: "flex", alignItems: "center", gap: 0.75 }}>
                    <Box
                      aria-hidden="true"
                      sx={{
                        width: 20,
                        height: 20,
                        flexShrink: 0,
                        display: "grid",
                        placeItems: "center",
                        border: `2px solid ${selesai || aktif ? "#D9B760" : theme.palette.divider}`,
                        borderRadius: "50%",
                        color: "#091827",
                        backgroundColor: selesai || aktif ? "#D9B760" : "transparent",
                        fontSize: 10,
                        fontWeight: 700,
                      }}
                    >
                      {selesai ? <CheckIcon sx={{ fontSize: 14 }} /> : index + 1}
                    </Box>
                    <Typography
                      aria-current={aktif ? "step" : undefined}
                      sx={{ minWidth: 0, color: aktif ? theme.palette.text.primary : theme.palette.text.secondary, fontSize: 10, fontWeight: aktif ? 700 : 500, lineHeight: 1.25 }}
                    >
                      {entry.label}
                    </Typography>
                  </Box>
                  {index < KOLOM_STATUS.length - 1 && (
                    <Box
                      aria-hidden="true"
                      sx={{ height: 2, minWidth: 12, flex: 1, mx: 0.75, backgroundColor: selesai ? "#D9B760" : theme.palette.divider }}
                    />
                  )}
                </Box>
              );
            })}
          </Box>
          {isAssignedAdmin && (
            <Box sx={{ mt: 1.25, display: "flex", alignItems: "center", flexWrap: "wrap", gap: 0.75 }}>
              <Typography sx={{ mr: 0.25, color: "text.secondary", fontSize: 11 }}>
                Perbarui progres:
              </Typography>
              {KOLOM_STATUS.map((entry) => (
                <Button
                  key={entry.value}
                  variant={status === entry.value ? "contained" : "outlined"}
                  disabled={statusSaving || status === entry.value}
                  onClick={() => void perbaruiStatus(entry.value)}
                  sx={{
                    minHeight: 40,
                    px: 1,
                    ...(status === entry.value
                      ? {}
                      : {
                          color: theme.palette.mode === "dark" ? "#F5D98D" : "#795A14",
                          borderColor: theme.palette.mode === "dark" ? "#F5D98D" : "#795A14",
                        }),
                  }}
                >
                  {entry.label}
                </Button>
              ))}
            </Box>
          )}
          {statusError && (
            <Typography role="alert" sx={{ mt: 1, color: "error.main", fontSize: 12 }}>
              {statusError}
            </Typography>
          )}
          <Typography sx={{ mt: 1.5, color: theme.palette.text.secondary, fontSize: 11 }}>
            Dibuat: {formatTanggal(item.dibuatTanggal)}
          </Typography>
        </Box>
        {evidenceError && (
          <Typography role="alert" sx={{ py: 1, color: theme.palette.error.main, fontSize: 12 }}>
            {evidenceError}
          </Typography>
        )}
        <PanelBuktiTindakLanjut
          followUpId={item.id}
          assigneeId={item.assigneeId}
          evidence={evidence}
        />
      </DialogContent>
      <DialogActions
        sx={{
          px: { xs: 2, sm: 2.5 },
          py: 1.5,
          justifyContent: "flex-end",
          flexWrap: "wrap",
          borderTop: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Button
          onClick={onClose}
          variant="outlined"
          sx={{ minHeight: 44, minWidth: 72 }}
        >
          Tutup
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default function TindakLanjutPage() {
  const theme = useTheme();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("semua");
  const [periodFilter, setPeriodFilter] = useState("semua");
  const [page, setPage] = useState(1);
  const [selectedTL, setSelectedTL] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const hariIni = tanggalHariIni();

  useEffect(() => {
    const controller = new AbortController();
    ambilTindakLanjut({ signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setItems(data);
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Data tindak lanjut tidak dapat dimuat.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [reloadKey]);

  const periods = useMemo(() => getFollowUpPeriods(items), [items]);
  const statusCounts = useMemo(
    () => ({
      semua: items.length,
      belum_dimulai: items.filter((item) => item.statusApi === "belum_dimulai").length,
      proses: items.filter((item) => item.statusApi === "proses").length,
      selesai: items.filter((item) => item.statusApi === "selesai").length,
    }),
    [items],
  );
  const filteredItems = useMemo(
    () =>
      filterFollowUpList(items, {
        query: search,
        status: statusFilter,
        period: periodFilter,
      }),
    [items, periodFilter, search, statusFilter],
  );
  const pageCount = Math.ceil(filteredItems.length / UKURAN_HALAMAN);
  const currentPage = Math.min(page, Math.max(pageCount, 1));
  const pageItems = filteredItems.slice(
    (currentPage - 1) * UKURAN_HALAMAN,
    currentPage * UKURAN_HALAMAN,
  );
  const periodsWithAll = [
    { value: "semua", label: "Semua periode" },
    ...periods.map((period) => ({ value: period, label: labelPeriode(period) })),
  ];

  const tampilkanDetail = (item) => setSelectedTL(item);
  const tutupDetail = () => {
    setSelectedTL(null);
    setReloadKey((key) => key + 1);
  };
  const cobaMuatLagi = () => {
    setLoading(true);
    setError("");
    setPage(1);
    setReloadKey((key) => key + 1);
  };

  return (
    <Box sx={{ width: "100%", minWidth: 0, maxWidth: 1400, mx: "auto" }}>
      <Box sx={{ mb: 2 }}>
        <Typography
          component="h1"
          sx={{
            color: theme.palette.text.primary,
            fontSize: { xs: 22, sm: 26 },
            fontWeight: 750,
            lineHeight: 1.25,
          }}
        >
          Tindak Lanjut
        </Typography>
        <Typography sx={{ mt: 0.5, color: theme.palette.text.secondary, fontSize: 13 }}>
          Monitoring dan pelaksanaan rencana tindak lanjut hasil rapat.
        </Typography>
      </Box>

      <Box
        component="section"
        aria-label="Filter tindak lanjut"
        sx={{
          mb: 1.5,
          display: "flex",
          alignItems: { xs: "stretch", lg: "center" },
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1.25,
        }}
      >
        <ToggleButtonGroup
          exclusive
          value={statusFilter}
          onChange={(_, value) => {
            if (value) {
              setStatusFilter(value);
              setPage(1);
            }
          }}
          aria-label="Filter status tindak lanjut"
          sx={{
            display: "flex",
            flexWrap: "wrap",
            "& .MuiToggleButtonGroup-grouped": {
              border: 0,
              borderRadius: 0,
              "&:not(:first-of-type)": { marginLeft: 0 },
            },
            width: { xs: "100%", lg: "auto" },
            maxWidth: "100%",
            "& .MuiToggleButton-root": {
              minHeight: 44,
              px: { xs: 1, sm: 1.25 },
              color: theme.palette.text.secondary,
              borderBottom: "2px solid transparent",
              textTransform: "none",
              fontSize: 12,
              whiteSpace: "nowrap",
              "&.Mui-selected": {
                color: theme.palette.mode === "dark" ? "#F5D98D" : "#795A14",
                borderBottomColor: theme.palette.mode === "dark" ? "#F5D98D" : "#C69B37",
                backgroundColor: "transparent",
                "&:hover": { backgroundColor: "transparent" },
              },
              "&:hover": { backgroundColor: alpha(theme.palette.text.primary, 0.04) },
            },
          }}
        >
          {[
            { value: "semua", label: "Semua" },
            ...KOLOM_STATUS.map(({ value, label }) => ({ value, label })),
          ].map(({ value, label }) => (
            <ToggleButton key={value} value={value}>
              {label} ({statusCounts[value]})
            </ToggleButton>
          ))}
        </ToggleButtonGroup>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0, 1fr) 125px",
              sm: "minmax(0, 1fr) 135px",
            },
            alignItems: "center",
            gap: 1,
            flex: { xs: "1 1 100%", lg: "0 1 auto" },
            minWidth: 0,
          }}
        >
          <TextField
            id="tindak-lanjut-search"
            size="small"
            value={search}
            placeholder="Cari tindak lanjut..."
            aria-label="Cari tindak lanjut"
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            sx={{
              minWidth: 0,
              "& .MuiOutlinedInput-root": {
                minHeight: 40,
                borderRadius: 1.25,
                backgroundColor: theme.palette.background.paper,
                color: theme.palette.text.primary,
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: theme.palette.text.secondary,
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor:
                    theme.palette.mode === "dark" ? "#F5D98D" : "#C69B37",
                },
              },
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: theme.palette.divider,
              },
              "& .MuiOutlinedInput-input": {
                py: 1,
                fontSize: 12,
              },
              "& .MuiOutlinedInput-input::placeholder": {
                color: theme.palette.text.secondary,
                opacity: 1,
              },
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon
                      aria-hidden="true"
                      sx={{ color: theme.palette.text.secondary, fontSize: 18 }}
                    />
                  </InputAdornment>
                ),
              },
            }}
          />
          <Select
            id="tindak-lanjut-period"
            size="small"
            value={periodFilter}
            onChange={(event) => {
              setPeriodFilter(event.target.value);
              setPage(1);
            }}
            displayEmpty
            aria-label="Filter periode tindak lanjut"
            renderValue={(value) =>
              value === "semua" ? "Periode" : labelPeriode(value)
            }
            startAdornment={
              <InputAdornment position="start">
                <CalendarMonthOutlinedIcon
                  aria-hidden="true"
                  sx={{ color: theme.palette.text.primary, fontSize: 17 }}
                />
              </InputAdornment>
            }
            sx={{
              minHeight: 40,
              borderRadius: 1.25,
              backgroundColor: theme.palette.background.paper,
              color: theme.palette.text.primary,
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
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: theme.palette.divider,
              },
              "&:hover .MuiOutlinedInput-notchedOutline": {
                borderColor: theme.palette.text.secondary,
              },
            }}
          >
            {periodsWithAll.map((period) => (
              <MenuItem key={period.value} value={period.value}>
                {period.label}
              </MenuItem>
            ))}
          </Select>
        </Box>
      </Box>

      {loading ? (
        <Box
          role="status"
          sx={{
            py: 6,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 1.25,
            color: theme.palette.text.secondary,
          }}
        >
          <CircularProgress size={20} color="inherit" />
          <Typography sx={{ fontSize: 12 }}>Memuat tindak lanjut...</Typography>
        </Box>
      ) : error ? (
        <Box sx={{ py: 5, textAlign: "center" }}>
          <Typography role="alert" sx={{ mb: 1, color: theme.palette.error.main, fontSize: 12 }}>
            {error}
          </Typography>
          <Button
            onClick={cobaMuatLagi}
            sx={{ minHeight: 44, color: theme.palette.primary.main }}
          >
            Coba lagi
          </Button>
        </Box>
      ) : items.length === 0 ? (
        <Card
          elevation={0}
          sx={{
            p: 3,
            textAlign: "center",
            border: `1px solid ${theme.palette.divider}`,
            backgroundColor: theme.palette.background.paper,
          }}
        >
          <Typography sx={{ color: theme.palette.text.primary, fontSize: 13, fontWeight: 650 }}>
            Belum ada tindak lanjut
          </Typography>
          <Typography sx={{ mt: 0.5, color: theme.palette.text.secondary, fontSize: 12 }}>
            Data akan tampil di sini setelah tindak lanjut dibuat.
          </Typography>
        </Card>
      ) : filteredItems.length === 0 ? (
        <Typography sx={{ py: 5, color: theme.palette.text.secondary, textAlign: "center", fontSize: 12 }}>
          Tidak ada tindak lanjut yang cocok dengan filter.
        </Typography>
      ) : (
        <>
          <Box
            sx={{
              display: { xs: "grid", lg: "none" },
              gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "repeat(2, minmax(0, 1fr))" },
              gap: 1.25,
            }}
          >
            {pageItems.map((item) => (
              <KartuTindakLanjut
                key={item.id}
                item={item}
                theme={theme}
                hariIni={hariIni}
                onDetail={() => tampilkanDetail(item)}
              />
            ))}
          </Box>

          <TableContainer
            component={Card}
            elevation={0}
            sx={{
              display: { xs: "none", lg: "block" },
              maxWidth: "100%",
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 1.5,
              backgroundColor: theme.palette.background.paper,
            }}
          >
            <Table aria-label="Daftar tindak lanjut" sx={{ minWidth: 900 }}>
              <TableHead>
                <TableRow sx={{ backgroundColor: "#1B2A41" }}>
                  {["Kode", "Tindak lanjut", "Meeting terkait", "PIC", "Tenggat", "Status", "Aksi"].map((label) => (
                    <TableCell
                      key={label}
                      align={label === "Aksi" ? "center" : "left"}
                      sx={{
                        px: 1.5,
                        py: 1.25,
                        color: "#F7FAFC",
                        borderColor: "#34475F",
                        fontSize: 10,
                        fontWeight: 700,
                        textTransform: "uppercase",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {label}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {pageItems.map((item) => {
                  const lewatTenggat = terlambat(item, hariIni);
                  return (
                    <TableRow key={item.id} hover>
                      <TableCell sx={{ px: 1.5, py: 1.5, borderColor: theme.palette.divider, fontSize: 12 }}>
                        {item.kode}
                      </TableCell>
                      <TableCell sx={{ minWidth: 165, px: 1.5, py: 1.5, borderColor: theme.palette.divider }}>
                        <Typography sx={{ color: theme.palette.text.primary, fontSize: 12, fontWeight: 650, overflowWrap: "anywhere" }}>
                          {item.judul}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ minWidth: 150, px: 1.5, py: 1.5, borderColor: theme.palette.divider, fontSize: 12 }}>
                        {item.judulMeeting || "Meeting tidak tersedia"}
                      </TableCell>
                      <TableCell sx={{ px: 1.5, py: 1.5, borderColor: theme.palette.divider, fontSize: 12 }}>
                        {item.pic || "Tidak tersedia"}
                      </TableCell>
                      <TableCell
                        sx={{
                          px: 1.5,
                          py: 1.5,
                          borderColor: theme.palette.divider,
                          color: lewatTenggat ? theme.palette.error.main : theme.palette.text.primary,
                          fontSize: 11,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {formatTanggal(item.tenggat)}
                        {lewatTenggat ? " · Terlambat" : ""}
                      </TableCell>
                      <TableCell sx={{ px: 1.5, py: 1.5, borderColor: theme.palette.divider }}>
                        <StatusChip item={item} theme={theme} />
                      </TableCell>
                      <TableCell align="center" sx={{ px: 1, py: 1, borderColor: theme.palette.divider }}>
                        <Button
                          onClick={() => tampilkanDetail(item)}
                          sx={{
                            minHeight: 44,
                            px: 1,
                            color: theme.palette.mode === "dark" ? "#F5D98D" : "#795A14",
                            fontSize: 12,
                            textTransform: "none",
                          }}
                        >
                          Detail
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}

      {!loading && !error && pageCount > 1 && (
        <Box
          sx={{
            mt: 1,
            px: 1,
            py: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          <Pagination
            count={pageCount}
            page={currentPage}
            onChange={(_, nextPage) => setPage(nextPage)}
            color="primary"
            size="small"
            aria-label="Halaman tindak lanjut"
            siblingCount={0}
            boundaryCount={1}
          />
        </Box>
      )}

      {selectedTL && (
        <DetailTindakLanjut
          key={selectedTL.id}
          item={selectedTL}
          onClose={tutupDetail}
          theme={theme}
        />
      )}
    </Box>
  );
}

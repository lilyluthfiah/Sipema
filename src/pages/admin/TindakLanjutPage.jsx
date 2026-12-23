import { useEffect, useMemo, useState } from "react";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CheckIcon from "@mui/icons-material/Check";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import SearchIcon from "@mui/icons-material/Search";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import InputAdornment from "@mui/material/InputAdornment";
import LinearProgress from "@mui/material/LinearProgress";
import Link from "@mui/material/Link";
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
        Lihat detail
      </Button>
    </Card>
  );
}

function DetailTindakLanjut({ item, onKembali, theme }) {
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
  const tanggalParts = formatTanggal(item.tenggat).split(" ");
  const hari = item.tenggat ? String(Number(item.tenggat.slice(8, 10))) : "--";
  const bulan = item.tenggat ? tanggalParts[1]?.toLocaleUpperCase("id-ID") : "";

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
    <Box sx={{ width: "100%", maxWidth: 1400, minWidth: 0, mx: "auto" }}>
      <Button
        onClick={onKembali}
        startIcon={<ArrowBackIcon />}
        sx={{
          minHeight: 44,
          mb: 1.5,
          px: 0,
          color: theme.palette.text.primary,
          "&:hover": {
            backgroundColor: "transparent",
            color: theme.palette.text.secondary,
          },
        }}
      >
        Kembali ke tindak lanjut
      </Button>

      <Card
        component="header"
        aria-label="Status tindak lanjut"
        elevation={0}
        sx={{
          mb: 2,
          p: { xs: 2, sm: 2.5 },
          borderRadius: 2,
          backgroundColor: "#0C1928",
          color: "#F7FAFC",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            minWidth: 0,
          }}
        >
          <Box
            aria-hidden="true"
            sx={{
              width: 64,
              height: 64,
              flexShrink: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 1.5,
              color: "#0C1928",
              backgroundColor: "#D9B760",
            }}
          >
            <Typography sx={{ fontSize: 21, fontWeight: 800, lineHeight: 1 }}>
              {hari}
            </Typography>
            <Typography sx={{ mt: 0.25, fontSize: 9, fontWeight: 800 }}>
              {bulan || "TGL"}
            </Typography>
          </Box>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 1,
              }}
            >
              <Typography
                component="h1"
                sx={{
                  color: "#F7FAFC",
                  fontSize: { xs: 18, sm: 22 },
                  fontWeight: 750,
                  lineHeight: 1.3,
                  overflowWrap: "anywhere",
                }}
              >
                {item.judul}
              </Typography>
              <StatusChip item={statusItem} theme={theme} />
            </Box>
            <Typography
              sx={{
                mt: 0.35,
                color: "#B9C7D6",
                fontSize: 11,
                lineHeight: 1.5,
                overflowWrap: "anywhere",
              }}
            >
              {item.kode} · Tenggat {formatTanggal(item.tenggat)} · PIC {item.pic || "Belum ditentukan"}
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ my: 2, borderColor: "#29465F" }} />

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
          {KOLOM_STATUS.map((status, index) => {
            const selesai = index < statusAktif;
            const aktif = index === statusAktif;
            return (
              <Box
                key={status.value}
                component="li"
                sx={{
                  minWidth: 0,
                  display: "flex",
                  alignItems: "center",
                  flex: index === KOLOM_STATUS.length - 1 ? "0 1 auto" : "1 1 0",
                }}
              >
                <Box
                  sx={{
                    minWidth: 0,
                    display: "flex",
                    alignItems: "center",
                    gap: { xs: 0.5, sm: 0.75 },
                  }}
                >
                  <Box
                    aria-hidden="true"
                    sx={{
                      width: 26,
                      height: 26,
                      flexShrink: 0,
                      display: "grid",
                      placeItems: "center",
                      border: `2px solid ${selesai || aktif ? "#D9B760" : "#4B6278"}`,
                      borderRadius: "50%",
                      color: "#091827",
                      backgroundColor: selesai || aktif ? "#D9B760" : "transparent",
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    {selesai ? <CheckIcon sx={{ fontSize: 16 }} /> : index + 1}
                  </Box>
                  <Typography
                    aria-current={aktif ? "step" : undefined}
                    sx={{
                      minWidth: 0,
                      color: aktif ? "#F7FAFC" : "#B9C7D6",
                      fontSize: { xs: 9, sm: 11 },
                      fontWeight: aktif ? 700 : 500,
                      lineHeight: 1.25,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {status.label}
                  </Typography>
                </Box>
                {index < KOLOM_STATUS.length - 1 && (
                  <Box
                    aria-hidden="true"
                    sx={{
                      height: 2,
                      minWidth: { xs: 8, sm: 20 },
                      flex: 1,
                      mx: { xs: 0.5, sm: 1 },
                      backgroundColor: selesai ? "#D9B760" : "#4B6278",
                    }}
                  />
                )}
              </Box>
            );
          })}
        </Box>
        {isAssignedAdmin && (
          <Box sx={{ mt: 1.5, display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
            <Typography sx={{ mr: 0.5, color: "#B9C7D6", fontSize: 11 }}>
              Perbarui progres:
            </Typography>
            {KOLOM_STATUS.map((entry) => (
              <Button
                key={entry.value}
                variant={status === entry.value ? "contained" : "outlined"}
                disabled={statusSaving || status === entry.value}
                onClick={() => void perbaruiStatus(entry.value)}
                sx={{
                  minHeight: 44,
                  ...(status === entry.value
                    ? {}
                    : {
                        color: "#F5D98D",
                        borderColor: "#F5D98D",
                        "&:hover": { borderColor: "#F5D98D" },
                      }),
                  "&:focus-visible": {
                    outline: "3px solid #D9B760",
                    outlineOffset: 2,
                  },
                }}
              >
                {entry.label}
              </Button>
            ))}
          </Box>
        )}
        {statusError && (
          <Typography role="alert" sx={{ mt: 1, color: "#FFB4AB", fontSize: 12 }}>
            {statusError}
          </Typography>
        )}
      </Card>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            md: "minmax(0, 1.55fr) minmax(270px, 1fr)",
          },
          alignItems: "start",
          gap: 1.75,
        }}
      >
        <Box
          sx={{
            minWidth: 0,
            display: "grid",
            gap: 1.75,
            gridRow: { md: "span 2" },
          }}
        >
          <Card
            component="section"
            aria-labelledby="detail-agenda-title"
            elevation={0}
            sx={{
              minWidth: 0,
              p: { xs: 2, md: 2.25 },
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 1.5,
              backgroundColor: theme.palette.background.paper,
            }}
          >
            <Typography
              id="detail-agenda-title"
              component="h2"
              sx={{ color: theme.palette.text.primary, fontSize: 16, fontWeight: 700 }}
            >
              Deskripsi tugas
            </Typography>
            <Typography sx={{ mt: 1, color: theme.palette.text.secondary, fontSize: 13, lineHeight: 1.7 }}>
              Deskripsi terpisah belum tersedia pada data tindak lanjut.
            </Typography>
            {item.keputusan.length > 0 && (
              <>
                <Typography sx={{ mt: 1.5, color: theme.palette.text.primary, fontSize: 12, fontWeight: 700 }}>
                  Agenda terkait meeting
                </Typography>
              <Box
                component="ul"
                sx={{
                  mt: 0.75,
                  mb: 0,
                  pl: 2.5,
                  color: theme.palette.text.secondary,
                  fontSize: 13,
                  lineHeight: 1.7,
                }}
              >
                {item.keputusan.map((keputusan, index) => (
                  <Box component="li" key={`${index}-${keputusan}`}>
                    {keputusan}
                  </Box>
                ))}
              </Box>
              </>
            )}
          </Card>

          <Card
            component="section"
            aria-labelledby="detail-riwayat-title"
            elevation={0}
            sx={{
              minWidth: 0,
              p: { xs: 2, md: 2.25 },
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 1.5,
              backgroundColor: theme.palette.background.paper,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1,
              }}
            >
              <Typography
                id="detail-riwayat-title"
                component="h2"
                sx={{ color: theme.palette.text.primary, fontSize: 16, fontWeight: 700 }}
              >
                Riwayat dan catatan progres
              </Typography>
              {item.dibuatTanggal && (
                <Typography sx={{ flexShrink: 0, color: theme.palette.text.secondary, fontSize: 12 }}>
                  1 catatan
                </Typography>
              )}
            </Box>
            <Box
              component="ol"
              sx={{
                m: 0,
                mt: 1.5,
                p: 0,
                listStyle: "none",
              }}
            >
              <Box
                component="li"
                sx={{
                  position: "relative",
                  pl: 2.75,
                  "&::before": {
                    position: "absolute",
                    top: 5,
                    left: 0,
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    backgroundColor: theme.palette.warning.main,
                    content: '""',
                  },
                }}
              >
                <Typography
                  sx={{
                    color: theme.palette.text.primary,
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  Tindak lanjut dibuat
                </Typography>
                <Typography
                  sx={{
                    color: theme.palette.text.secondary,
                    fontSize: 11,
                  }}
                >
                  {formatTanggal(item.dibuatTanggal)} · {item.dibuatOleh || "Pembuat tidak tersedia"}
                </Typography>
              </Box>
            </Box>
            <Typography
              sx={{
                mt: 1.5,
                pl: 2.75,
                color: theme.palette.text.secondary,
                fontSize: 11,
                lineHeight: 1.5,
              }}
            >
              Riwayat perubahan status dan catatan progres belum tersedia.
            </Typography>
          </Card>
        </Box>

        <Card
          component="section"
          aria-labelledby="detail-ringkasan-title"
          elevation={0}
          sx={{
            minWidth: 0,
            p: { xs: 2, md: 2.25 },
            border: `1px solid ${theme.palette.divider}`,
            borderRadius: 1.5,
            backgroundColor: theme.palette.background.paper,
          }}
        >
          <Typography
            id="detail-ringkasan-title"
            component="h2"
            sx={{
              mb: 1.25,
              color: theme.palette.text.primary,
              fontSize: 16,
              fontWeight: 700,
            }}
          >
            Ringkasan
          </Typography>
          <Box>
            <Typography sx={{ color: theme.palette.text.secondary, fontSize: 11 }}>
              Status
            </Typography>
            <Box sx={{ mt: 0.5 }}>
              <StatusChip item={statusItem} theme={theme} />
            </Box>
          </Box>
          <Divider sx={{ my: 1.25, borderColor: theme.palette.divider }} />
          <Typography sx={{ color: theme.palette.text.secondary, fontSize: 11 }}>
            PIC
          </Typography>
          <Box sx={{ mt: 0.5, display: "flex", alignItems: "center", gap: 1 }}>
            {item.assigneeId !== null && (
              <Avatar
                aria-hidden="true"
                sx={{
                  width: 32,
                  height: 32,
                  bgcolor: alpha(theme.palette.primary.main, 0.14),
                  color: theme.palette.text.primary,
                  fontSize: 10,
                  fontWeight: 700,
                }}
              >
                {inisial(item.pic || "")}
              </Avatar>
            )}
            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  color: theme.palette.text.primary,
                  fontSize: 12,
                  fontWeight: 650,
                  overflowWrap: "anywhere",
                }}
              >
                {item.pic || "Belum ditentukan"}
              </Typography>
              <Typography
                sx={{ color: theme.palette.text.secondary, fontSize: 10 }}
              >
                {!item.assigneeId
                  ? "PIC belum ditentukan"
                  : profile
                    ? profile.error
                      ? "Divisi tidak tersedia"
                      : profile.divisi || "Divisi belum ditentukan"
                    : "Memuat divisi..."}
              </Typography>
            </Box>
          </Box>
          {profile?.error && (
            <Typography
              role="alert"
              sx={{
                mt: 0.5,
                color: theme.palette.error.main,
                fontSize: 10,
                overflowWrap: "anywhere",
              }}
            >
              Divisi PIC tidak dapat dimuat: {profile.error}
            </Typography>
          )}
          <Divider sx={{ my: 1.25, borderColor: theme.palette.divider }} />
          <Typography sx={{ color: theme.palette.text.secondary, fontSize: 11 }}>
            Tenggat
          </Typography>
          <Typography
            sx={{
              mt: 0.25,
              color: tanggalLewat
                ? theme.palette.error.main
                : theme.palette.text.primary,
              fontSize: 12,
              fontWeight: 650,
            }}
          >
            {formatTanggal(item.tenggat)}
            {tanggalLewat ? " · Terlambat" : ""}
          </Typography>
          <Divider sx={{ my: 1.25, borderColor: theme.palette.divider }} />
          <Typography sx={{ color: theme.palette.text.secondary, fontSize: 11 }}>
            Dibuat oleh
          </Typography>
          <Typography
            sx={{
              mt: 0.25,
              color: theme.palette.text.primary,
              fontSize: 12,
              fontWeight: 650,
              overflowWrap: "anywhere",
            }}
          >
            {item.dibuatOleh || "Tidak tersedia"}
          </Typography>
          <Divider sx={{ my: 1.25, borderColor: theme.palette.divider }} />
          <Typography sx={{ color: theme.palette.text.secondary, fontSize: 11 }}>
            Dari meeting
          </Typography>
          {item.meetingId ? (
            <Link
              component={RouterLink}
              to={detailMeetingPath(item.meetingId)}
              underline="hover"
              sx={{
                mt: 0.5,
                minHeight: 44,
                display: "inline-flex",
                alignItems: "center",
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
          <Box
            sx={{
              mt: 1.5,
              p: 1.25,
              borderRadius: 1,
              backgroundColor: alpha(
                theme.palette.text.primary,
                theme.palette.mode === "dark" ? 0.08 : 0.045,
              ),
            }}
          >
            <Typography
              sx={{
                color: theme.palette.text.secondary,
                fontSize: 10,
                lineHeight: 1.5,
              }}
            >
              {isAssignedAdmin
                ? "Anda terdaftar sebagai PIC dan dapat memperbarui progres."
                : "Status hanya dapat diperbarui oleh PIC. Admin memantau."}
            </Typography>
          </Box>
        </Card>
        {evidenceError && (
          <Typography role="alert" sx={{ mt: 1.5, color: theme.palette.error.main, fontSize: 12 }}>
            {evidenceError}
          </Typography>
        )}
        <PanelBuktiTindakLanjut
          followUpId={item.id}
          assigneeId={item.assigneeId}
          evidence={evidence}
        />
      </Box>
    </Box>
  );
}

export default function TindakLanjutPage() {
  const theme = useTheme();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [view, setView] = useState("papan");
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

  const filteredItems = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    if (!query) return items;
    return items.filter((item) =>
      [item.judul, item.pic, item.meeting, item.kode]
        .filter(Boolean)
        .some((value) => value.toLocaleLowerCase("id-ID").includes(query)),
    );
  }, [items, search]);

  const summary = useMemo(() => {
    const selesai = items.filter((item) => item.statusApi === "selesai").length;
    const total = items.length;
    const terlambatCount = items.filter((item) => terlambat(item, hariIni)).length;
    return {
      selesai,
      total,
      terlambat: terlambatCount,
      progress: total ? Math.round((selesai / total) * 100) : 0,
    };
  }, [hariIni, items]);

  const tampilkanDetail = (item) => setSelectedTL(item);
  const cobaMuatLagi = () => {
    setLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  };

  return (
    <Box sx={{ width: "100%", minWidth: 0, maxWidth: 1400, mx: "auto" }}>
      {selectedTL ? (
        <DetailTindakLanjut
          key={selectedTL.id}
          item={selectedTL}
          onKembali={() => {
            setSelectedTL(null);
            setReloadKey((key) => key + 1);
          }}
          theme={theme}
        />
      ) : (
        <>
          <Card
            component="section"
            aria-label="Ringkasan tindak lanjut"
            elevation={0}
            sx={{
              mb: 1.5,
              p: { xs: 1.75, sm: 2 },
              display: "flex",
              alignItems: "center",
              gap: { xs: 1.5, sm: 2 },
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 2,
              backgroundColor: theme.palette.background.paper,
            }}
          >
            <Typography
              sx={{
                minWidth: 62,
                color: theme.palette.text.primary,
                fontSize: { xs: 25, sm: 28 },
                fontWeight: 750,
                lineHeight: 1,
              }}
            >
              {summary.progress}%
            </Typography>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <LinearProgress
                variant="determinate"
                value={summary.progress}
                aria-label={`${summary.progress}% tindak lanjut selesai`}
                sx={{
                  height: 6,
                  borderRadius: 4,
                  backgroundColor: alpha(theme.palette.primary.main, 0.13),
                  "& .MuiLinearProgress-bar": {
                    borderRadius: 4,
                    backgroundColor: theme.palette.primary.main,
                  },
                }}
              />
              <Typography sx={{ mt: 0.75, color: theme.palette.text.secondary, fontSize: 11 }}>
                {summary.selesai} dari {summary.total} tindak lanjut selesai
                {" · "}
                <Box
                  component="span"
                  sx={{ color: summary.terlambat ? theme.palette.error.main : "inherit" }}
                >
                  {summary.terlambat} terlambat
                </Box>
              </Typography>
            </Box>
          </Card>

          <Box
            sx={{
              mb: 1.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1.5,
              flexWrap: "wrap",
            }}
          >
            <TextField
              id="tindak-lanjut-search"
              size="small"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              sx={{
                width: { xs: "100%", sm: 310 },
                "& .MuiOutlinedInput-root": { backgroundColor: theme.palette.background.paper },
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
            <ToggleButtonGroup
              exclusive
              value={view}
              onChange={(_, value) => {
                if (value) setView(value);
              }}
              aria-label="Tampilan tindak lanjut"
              sx={{
                height: 44,
                backgroundColor: theme.palette.background.paper,
                "& .MuiToggleButton-root": {
                  minWidth: 68,
                  px: 1.5,
                  color: theme.palette.text.primary,
                  borderColor: theme.palette.divider,
                  textTransform: "none",
                  fontSize: 12,
                  "&.Mui-selected": {
                    color: theme.palette.primary.contrastText,
                    backgroundColor: theme.palette.primary.main,
                    "&:hover": { backgroundColor: theme.palette.primary.dark },
                  },
                },
              }}
            >
              <ToggleButton value="papan" aria-label="Tampilan papan">
                Papan
              </ToggleButton>
              <ToggleButton value="daftar" aria-label="Tampilan daftar">
                Daftar
              </ToggleButton>
            </ToggleButtonGroup>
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
              Tidak ada tindak lanjut yang cocok dengan pencarian.
            </Typography>
          ) : view === "papan" ? (
            <Box
              component="section"
              aria-label="Papan status tindak lanjut"
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "repeat(3, minmax(0, 1fr))" },
                alignItems: "start",
                gap: 1.25,
              }}
            >
              {KOLOM_STATUS.map((kolom) => {
                const dataKolom = filteredItems.filter(
                  (item) => item.statusApi === kolom.value,
                );
                const status = warnaStatus(theme, kolom.value);
                return (
                  <Box
                    key={kolom.value}
                    component="section"
                    aria-label={`${kolom.label}, ${dataKolom.length} tindak lanjut`}
                    sx={{
                      minWidth: 0,
                      p: 1,
                      display: "grid",
                      alignContent: "start",
                      gap: 1,
                      borderRadius: 1.5,
                      backgroundColor: alpha(
                        theme.palette.text.primary,
                        theme.palette.mode === "dark" ? 0.08 : 0.045,
                      ),
                    }}
                  >
                    <Box sx={{ px: 0.25, display: "flex", alignItems: "center", gap: 0.75 }}>
                      <Box
                        aria-hidden="true"
                        sx={{
                          width: 7,
                          height: 7,
                          flexShrink: 0,
                          borderRadius: "50%",
                          backgroundColor: status.color,
                        }}
                      />
                      <Typography
                        sx={{
                          flex: 1,
                          color: theme.palette.text.primary,
                          fontSize: 12,
                          fontWeight: 700,
                        }}
                      >
                        {kolom.label}
                      </Typography>
                      <Typography
                        aria-label={`${dataKolom.length} item`}
                        sx={{ color: theme.palette.text.secondary, fontSize: 11 }}
                      >
                        {dataKolom.length}
                      </Typography>
                    </Box>
                    {dataKolom.length > 0 ? (
                      dataKolom.map((item) => (
                        <KartuTindakLanjut
                          key={item.id}
                          item={item}
                          theme={theme}
                          hariIni={hariIni}
                          onDetail={() => tampilkanDetail(item)}
                        />
                      ))
                    ) : (
                      <Typography
                        sx={{
                          px: 0.5,
                          py: 1,
                          color: theme.palette.text.secondary,
                          fontSize: 11,
                        }}
                      >
                        Tidak ada item.
                      </Typography>
                    )}
                  </Box>
                );
              })}
            </Box>
          ) : (
            <TableContainer
              component={Card}
              elevation={0}
              sx={{
                maxWidth: "100%",
                overflowX: "auto",
                border: `1px solid ${theme.palette.divider}`,
                borderRadius: 1.5,
                backgroundColor: theme.palette.background.paper,
              }}
            >
              <Table aria-label="Daftar tindak lanjut" sx={{ minWidth: 680 }}>
                <TableHead>
                  <TableRow sx={{ backgroundColor: alpha(theme.palette.text.primary, 0.035) }}>
                    {["Tindak lanjut", "PIC", "Tenggat", "Status", "Aksi"].map((label) => (
                      <TableCell
                        key={label}
                        align={label === "Aksi" ? "center" : "left"}
                        sx={{
                          color: theme.palette.text.secondary,
                          borderColor: theme.palette.divider,
                          fontSize: 11,
                          fontWeight: 700,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {label}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredItems.map((item) => (
                    <TableRow key={item.id} hover>
                      <TableCell sx={{ minWidth: 190, borderColor: theme.palette.divider }}>
                        <Typography sx={{ color: theme.palette.text.primary, fontSize: 12, fontWeight: 650 }}>
                          {item.judul}
                        </Typography>
                        <Typography sx={{ color: theme.palette.text.secondary, fontSize: 10 }}>
                          {item.kode} · {item.judulMeeting || "Meeting tidak tersedia"}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ borderColor: theme.palette.divider, fontSize: 12 }}>
                        {item.pic || "Tidak tersedia"}
                      </TableCell>
                      <TableCell
                        sx={{
                          borderColor: theme.palette.divider,
                          color: terlambat(item, hariIni)
                            ? theme.palette.error.main
                            : theme.palette.text.primary,
                          fontSize: 11,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {formatTanggal(item.tenggat)}
                        {terlambat(item, hariIni) ? " · Terlambat" : ""}
                      </TableCell>
                      <TableCell sx={{ borderColor: theme.palette.divider }}>
                        <StatusChip item={item} theme={theme} />
                      </TableCell>
                      <TableCell align="center" sx={{ borderColor: theme.palette.divider }}>
                        <Button
                          onClick={() => tampilkanDetail(item)}
                          sx={{ minHeight: 44, color: theme.palette.primary.main, fontSize: 11 }}
                        >
                          Lihat detail
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </>
      )}
    </Box>
  );
}

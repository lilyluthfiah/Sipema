import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import ChecklistOutlinedIcon from "@mui/icons-material/ChecklistOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Link from "@mui/material/Link";
import LinearProgress from "@mui/material/LinearProgress";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { ambilMeeting } from "../../api/meetingApi";
import { ambilTindakLanjut } from "../../api/followUpApi";
import { rute } from "../../router/rute";

const STATUS_STYLE = {
  light: {
    terjadwal: { backgroundColor: "#F5EBCB", color: "#6C561D" },
    berlangsung: { backgroundColor: "#E1EBF7", color: "#35577C" },
    selesai: { backgroundColor: "#E2F1E8", color: "#2D684C" },
    dibatalkan: { backgroundColor: "#F5E2DF", color: "#8A4038" },
  },
  dark: {
    terjadwal: { backgroundColor: "#4A3B1A", color: "#F5D98D" },
    berlangsung: { backgroundColor: "#193C55", color: "#B8DDF4" },
    selesai: { backgroundColor: "#1B4333", color: "#A9E4BD" },
    dibatalkan: { backgroundColor: "#4B2929", color: "#FFC1B8" },
  },
};

const STATUS_STEPS = [
  { value: "terjadwal", label: "Dijadwalkan" },
  { value: "berlangsung", label: "Berlangsung" },
  { value: "selesai", label: "Selesai" },
];

function useDetailColors() {
  const { palette } = useTheme();
  const dark = palette.mode === "dark";
  return {
    dark,
    navy: "#0C1928",
    gold: "#D9B760",
    ink: palette.text.primary,
    secondary: palette.text.secondary,
    border: palette.divider,
    paper: palette.background.paper,
    paleGold: dark ? "#253B4F" : "#F5ECCF",
    icon: dark ? "#E3C66F" : "#79622C",
    accentText: dark ? "#E6CB81" : "#8A6721",
    progressTrack: dark ? "#29465F" : "#E5E9EE",
    error: palette.error.main,
  };
}

function formatTanggalBadge(tanggalISO) {
  if (!tanggalISO) return { hari: "", bulan: "" };
  const tanggal = new Date(`${tanggalISO}T00:00:00.000Z`);
  if (Number.isNaN(tanggal.getTime())) return { hari: "", bulan: "" };
  return {
    hari: new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      timeZone: "UTC",
    }).format(tanggal),
    bulan: new Intl.DateTimeFormat("id-ID", {
      month: "short",
      timeZone: "UTC",
    })
      .format(tanggal)
      .replace(".", "")
      .toUpperCase(),
  };
}

function IkonBagian({ children }) {
  const colors = useDetailColors();
  return (
    <Box
      aria-hidden="true"
      sx={{
        width: 34,
        height: 34,
        flexShrink: 0,
        display: "grid",
        placeItems: "center",
        borderRadius: 1.25,
        backgroundColor: colors.paleGold,
        color: colors.icon,
      }}
    >
      {children}
    </Box>
  );
}

function JudulBagian({ icon, children, action }) {
  const colors = useDetailColors();
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 1.25,
        mb: 1.5,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
        <IkonBagian>{icon}</IkonBagian>
        <Typography
          component="h2"
          sx={{ m: 0, color: colors.ink, fontSize: 14, fontWeight: 750 }}
        >
          {children}
        </Typography>
      </Box>
      {action}
    </Box>
  );
}

function KartuBagian({ children, sx = {} }) {
  const colors = useDetailColors();
  return (
    <Card
      component="section"
      variant="outlined"
      sx={{
        minWidth: 0,
        p: { xs: 1.75, sm: 2 },
        borderColor: colors.border,
        borderRadius: 1.75,
        backgroundColor: colors.paper,
        ...sx,
      }}
    >
      {children}
    </Card>
  );
}

function ProgressMeeting({ status }) {
  const colors = useDetailColors();
  if (status === "dibatalkan") {
    return (
      <Box sx={{ pt: 1.5, borderTop: "1px solid rgba(255,255,255,0.14)" }}>
        <Chip
          size="small"
          label="Meeting dibatalkan"
          sx={{
            minHeight: 28,
            backgroundColor: STATUS_STYLE[colors.dark ? "dark" : "light"].dibatalkan.backgroundColor,
            color: STATUS_STYLE[colors.dark ? "dark" : "light"].dibatalkan.color,
            fontWeight: 700,
          }}
        />
      </Box>
    );
  }

  const activeStep = Math.max(
    0,
    STATUS_STEPS.findIndex((step) => step.value === status),
  );

  return (
    <Box
      role="group"
      aria-label={`Progress meeting: ${STATUS_STEPS[activeStep].label}`}
      sx={{
        pt: 1.5,
        borderTop: "1px solid rgba(255,255,255,0.14)",
        display: "flex",
        alignItems: "center",
        gap: { xs: 1, sm: 1.5 },
        flexWrap: "wrap",
      }}
    >
      {STATUS_STEPS.map((step, index) => {
        const selesai = index < activeStep;
        const aktif = index === activeStep;
        return (
          <Box
            key={step.value}
            sx={{ display: "flex", alignItems: "center", gap: { xs: 0.75, sm: 1.25 } }}
          >
            <Box
              aria-hidden="true"
              sx={{
                width: 27,
                height: 27,
                flexShrink: 0,
                display: "grid",
                placeItems: "center",
                border: `2px solid ${selesai || aktif ? colors.gold : "#526174"}`,
                borderRadius: "50%",
                backgroundColor: aktif ? colors.gold : "transparent",
                color: aktif ? colors.navy : selesai ? colors.gold : "#AAB6C2",
                fontSize: 11,
                fontWeight: 800,
              }}
            >
              {selesai ? <TaskAltIcon sx={{ fontSize: 17 }} /> : index + 1}
            </Box>
            <Typography
              sx={{
                color: aktif ? "#FFFFFF" : "#C4CED8",
                fontSize: 11,
                fontWeight: aktif ? 700 : 500,
                whiteSpace: "nowrap",
              }}
            >
              {step.label}
            </Typography>
            {index < STATUS_STEPS.length - 1 && (
              <Box
                aria-hidden="true"
                sx={{
                  width: { xs: 18, sm: 38 },
                  height: 2,
                  backgroundColor: selesai ? colors.gold : "#526174",
                  mx: { xs: 0.25, sm: 0.5 },
                }}
              />
            )}
          </Box>
        );
      })}
    </Box>
  );
}

function BarisDetail({ label, children }) {
  const colors = useDetailColors();
  return (
    <Box
      sx={{
        py: 1.1,
        borderBottom: `1px solid ${colors.border}`,
        "&:last-child": { borderBottom: "none", pb: 0 },
      }}
    >
      <Typography sx={{ color: colors.secondary, fontSize: 10 }}>
        {label}
      </Typography>
      <Typography
        sx={{
          mt: 0.25,
          color: colors.ink,
          fontSize: 12,
          fontWeight: 650,
          overflowWrap: "anywhere",
        }}
      >
        {children || "Belum tersedia"}
      </Typography>
    </Box>
  );
}

function inisial(nama) {
  return String(nama || "")
    .split(/\s+/)
    .filter(Boolean)
    .map((bagian) => bagian[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function DetailMeeting() {
  const { id } = useParams();
  return <DetailMeetingContent key={id} id={id} />;
}

function DetailMeetingContent({ id }) {
  const navigate = useNavigate();
  const colors = useDetailColors();
  const [meeting, setMeeting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [followUps, setFollowUps] = useState([]);
  const [loadingFollowUps, setLoadingFollowUps] = useState(true);
  const [followUpError, setFollowUpError] = useState("");
  const [showAllParticipants, setShowAllParticipants] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    ambilMeeting(id, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setMeeting(data);
      })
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

  useEffect(() => {
    const controller = new AbortController();
    ambilTindakLanjut({ signal: controller.signal })
      .then((items) => {
        if (!controller.signal.aborted) {
          setFollowUps(items.filter((item) => item.meetingId === Number(id)));
        }
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setFollowUpError(
            requestError instanceof Error
              ? requestError.message
              : "Progress tindak lanjut tidak dapat dimuat.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingFollowUps(false);
      });
    return () => controller.abort();
  }, [id]);

  const participants = meeting?.participants ?? [];
  const visibleParticipants = showAllParticipants
    ? participants
    : participants.slice(0, 5);
  const completedFollowUps = useMemo(
    () => followUps.filter((item) => item.statusApi === "selesai").length,
    [followUps],
  );
  const followUpProgress = followUps.length
    ? (completedFollowUps / followUps.length) * 100
    : 0;

  if (loading) {
    return (
      <Box
        role="status"
        sx={{
          minHeight: 260,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 1.5,
          color: colors.secondary,
        }}
      >
        <CircularProgress size={20} />
        <Typography sx={{ fontSize: 12 }}>Memuat detail meeting...</Typography>
      </Box>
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
          border: `1px solid ${colors.border}`,
          borderRadius: 2,
          backgroundColor: colors.paper,
          textAlign: "center",
        }}
      >
        <Typography
          component="h1"
          sx={{ color: colors.ink, fontSize: 20, fontWeight: 800 }}
        >
          Meeting tidak ditemukan
        </Typography>
        <Typography role="alert" sx={{ mt: 0.5, color: colors.secondary, fontSize: 12 }}>
          {error || "Data meeting yang diminta tidak tersedia."}
        </Typography>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(rute.monitoringMeeting)}
          sx={{ mt: 2, minHeight: 44, color: colors.accentText }}
        >
          Kembali ke monitoring meeting
        </Button>
      </Box>
    );
  }

  const tanggalBadge = formatTanggalBadge(meeting.tanggalISO);
  const statusStyles = STATUS_STYLE[colors.dark ? "dark" : "light"];
  const statusStyle =
    statusStyles[meeting.statusApi] ?? statusStyles.terjadwal;

  return (
    <Box sx={{ width: "100%", minWidth: 0, maxWidth: 1400, mx: "auto" }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(rute.monitoringMeeting)}
        sx={{
          minHeight: 44,
          mb: 1.25,
          px: 0,
          color: colors.secondary,
          "&:hover": { color: colors.ink, backgroundColor: "transparent" },
        }}
      >
        Kembali ke monitoring meeting
      </Button>

      <Box
        component="header"
        sx={{
          mb: 2,
          p: { xs: 2, sm: 2.5 },
          borderRadius: 2,
          backgroundColor: colors.navy,
          color: "#FFFFFF",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: { xs: 1.5, sm: 2 },
            mb: 1.75,
          }}
        >
          <Box
            sx={{
              width: 64,
              height: 64,
              flexShrink: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 1.5,
              backgroundColor: colors.gold,
              color: colors.navy,
            }}
          >
            <Typography sx={{ fontSize: 25, fontWeight: 800, lineHeight: 1 }}>
              {tanggalBadge.hari}
            </Typography>
            <Typography sx={{ mt: 0.3, fontSize: 9, fontWeight: 800, lineHeight: 1 }}>
              {tanggalBadge.bulan}
            </Typography>
          </Box>
          <Box sx={{ minWidth: 0 }}>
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
                  m: 0,
                  color: "#FFFFFF",
                  fontSize: { xs: 18, sm: 23, md: 25 },
                  fontWeight: 800,
                  lineHeight: 1.25,
                  overflowWrap: "anywhere",
                }}
              >
                {meeting.judul}
              </Typography>
              <Chip
                size="small"
                label={meeting.status}
                sx={{
                  ...statusStyle,
                  minHeight: 25,
                  fontWeight: 700,
                }}
              />
            </Box>
            <Typography sx={{ mt: 0.5, color: "#C4CED8", fontSize: 11 }}>
              {meeting.kode} · {meeting.tanggalLong || meeting.tanggalLengkap} ·{" "}
              {meeting.jamLengkap} ·{" "}
              {meeting.jenisMeeting === "online" ? "Online" : "Offline"}
            </Typography>
          </Box>
        </Box>
        <ProgressMeeting status={meeting.statusApi} />
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            md: "minmax(0, 1.55fr) minmax(280px, 0.9fr)",
          },
          alignItems: "start",
          gap: 1.5,
        }}
      >
        <Box sx={{ display: "grid", gap: 1.5, minWidth: 0 }}>
          <KartuBagian>
            <JudulBagian icon={<CalendarMonthOutlinedIcon fontSize="small" />}>
              Agenda dan catatan
            </JudulBagian>
            {meeting.agenda.length ? (
              <Box component="ol" sx={{ m: 0, p: 0, listStyle: "none" }}>
                {meeting.agenda.map((item, index) => (
                  <Box
                    component="li"
                    key={`${item}-${index}`}
                    sx={{ display: "flex", alignItems: "flex-start", gap: 1, mb: 1 }}
                  >
                    <Box
                      aria-hidden="true"
                      sx={{
                        width: 24,
                        height: 24,
                        flexShrink: 0,
                        display: "grid",
                        placeItems: "center",
                        borderRadius: "50%",
                        backgroundColor: colors.paleGold,
                        color: colors.accentText,
                        fontSize: 11,
                        fontWeight: 800,
                      }}
                    >
                      {index + 1}
                    </Box>
                    <Typography sx={{ pt: 0.25, color: colors.ink, fontSize: 12, lineHeight: 1.6 }}>
                      {item}
                    </Typography>
                  </Box>
                ))}
              </Box>
            ) : (
              <Typography sx={{ color: colors.secondary, fontSize: 12 }}>
                Agenda belum tersedia.
              </Typography>
            )}
            <Box sx={{ mt: 1.75 }}>
              <Typography sx={{ mb: 0.5, color: colors.secondary, fontSize: 10 }}>
                Catatan
              </Typography>
              <Typography sx={{ color: colors.ink, fontSize: 12, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>
                {meeting.catatan || "Belum ada catatan meeting."}
              </Typography>
            </Box>
          </KartuBagian>

          <KartuBagian>
            <JudulBagian icon={<DescriptionOutlinedIcon fontSize="small" />}>
              Notulen
            </JudulBagian>
            <Typography sx={{ color: colors.secondary, fontSize: 12, lineHeight: 1.6 }}>
              Notulen belum tersedia. Database dan API yang ada hanya menyediakan
              catatan meeting.
            </Typography>
          </KartuBagian>

          <KartuBagian>
            <JudulBagian
              icon={<ChecklistOutlinedIcon fontSize="small" />}
              action={
                followUps.length > 0 && (
                  <Typography sx={{ color: colors.secondary, fontSize: 10, whiteSpace: "nowrap" }}>
                    {completedFollowUps} dari {followUps.length} selesai
                  </Typography>
                )
              }
            >
              Tindak lanjut
            </JudulBagian>
            {loadingFollowUps ? (
              <Typography role="status" sx={{ color: colors.secondary, fontSize: 11 }}>
                Memuat progress tindak lanjut...
              </Typography>
            ) : followUpError ? (
              <Typography role="alert" sx={{ color: colors.error, fontSize: 11 }}>
                {followUpError}
              </Typography>
            ) : followUps.length ? (
              <LinearProgress
                variant="determinate"
                value={followUpProgress}
                aria-label={`${completedFollowUps} dari ${followUps.length} tindak lanjut selesai`}
                sx={{
                  height: 8,
                  borderRadius: 5,
                  backgroundColor: colors.progressTrack,
                  "& .MuiLinearProgress-bar": {
                    borderRadius: 5,
                    backgroundColor: colors.gold,
                  },
                }}
              />
            ) : (
              <Typography sx={{ color: colors.secondary, fontSize: 11 }}>
                Belum ada tindak lanjut untuk meeting ini.
              </Typography>
            )}
            <Button
              onClick={() => navigate(rute.tindakLanjut)}
              sx={{
                mt: 1,
                minHeight: 44,
                px: 0,
                color: colors.accentText,
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              Lihat rincian di menu Tindak lanjut
            </Button>
          </KartuBagian>
        </Box>

        <Box sx={{ display: "grid", gap: 1.5, minWidth: 0 }}>
          <KartuBagian>
            <JudulBagian icon={<InfoOutlinedIcon fontSize="small" />}>
              Detail
            </JudulBagian>
            <BarisDetail label="Tanggal">
              {meeting.tanggalLong || meeting.tanggalLengkap}
            </BarisDetail>
            <BarisDetail label="Waktu">{meeting.jamLengkap}</BarisDetail>
            <BarisDetail label="Jenis meeting">
              {meeting.jenisMeeting === "online" ? "Online" : "Offline"}
            </BarisDetail>
            <BarisDetail label={meeting.jenisMeeting === "online" ? "Link meeting" : "Lokasi"}>
              {meeting.jenisMeeting === "online"
                ? meeting.linkMeeting
                  ? (
                    <Link
                      href={meeting.linkMeeting}
                      target="_blank"
                      rel="noopener noreferrer"
                      underline="always"
                      sx={{
                        color: colors.accentText,
                        fontSize: "inherit",
                        fontWeight: "inherit",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {meeting.linkMeeting}
                    </Link>
                  )
                  : "Link meeting belum tersedia"
                : meeting.lokasi}
            </BarisDetail>
            <BarisDetail label="Dibuat oleh">{meeting.dibuatOleh}</BarisDetail>
          </KartuBagian>

          <KartuBagian>
            <JudulBagian
              icon={<GroupsOutlinedIcon fontSize="small" />}
              action={
                <Typography sx={{ color: colors.secondary, fontSize: 10 }}>
                  {participants.length} orang
                </Typography>
              }
            >
              Peserta
            </JudulBagian>
            <Box sx={{ display: "grid", gap: 0.75 }}>
              {visibleParticipants.map((participant) => (
                <Box
                  key={participant.id}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    py: 0.5,
                  }}
                >
                  <Box
                    aria-hidden="true"
                    sx={{
                      width: 32,
                      height: 32,
                      flexShrink: 0,
                      display: "grid",
                      placeItems: "center",
                      borderRadius: "50%",
                      backgroundColor: colors.dark ? "#29465F" : "#E9EEF3",
                      color: colors.dark ? "#D2DCE6" : "#52677B",
                      fontSize: 9,
                      fontWeight: 800,
                    }}
                  >
                    {inisial(participant.name)}
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ color: colors.ink, fontSize: 11, fontWeight: 700 }}>
                      {participant.name}
                    </Typography>
                    <Typography sx={{ color: colors.secondary, fontSize: 10, overflowWrap: "anywhere" }}>
                      @{participant.username}
                    </Typography>
                  </Box>
                </Box>
              ))}
              {!participants.length && (
                <Typography sx={{ color: colors.secondary, fontSize: 11 }}>
                  Belum ada peserta meeting.
                </Typography>
              )}
            </Box>
            {participants.length > 5 && (
              <Button
                onClick={() => setShowAllParticipants((visible) => !visible)}
                aria-expanded={showAllParticipants}
                sx={{
                  mt: 0.5,
                  minHeight: 44,
                  px: 0,
                  color: colors.accentText,
                  fontSize: 10,
                }}
              >
                {showAllParticipants
                  ? "Tampilkan lebih sedikit"
                  : `Lihat ${participants.length - 5} peserta lainnya`}
              </Button>
            )}
          </KartuBagian>

          <KartuBagian>
            <JudulBagian icon={<FolderOutlinedIcon fontSize="small" />}>
              Dokumentasi
            </JudulBagian>
            <Typography sx={{ color: colors.secondary, fontSize: 11, lineHeight: 1.6 }}>
              Dokumentasi meeting belum didukung oleh database dan API yang tersedia.
              Tidak ada berkas unduhan untuk meeting ini.
            </Typography>
          </KartuBagian>
        </Box>
      </Box>
    </Box>
  );
}

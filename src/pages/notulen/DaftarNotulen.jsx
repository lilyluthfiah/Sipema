import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { ambilDaftarNotulen } from "../../api/meetingMinutesApi";
import { useAuth } from "../../auth/AuthContext";
import {
  buatNotulenSekretarisPath,
  detailNotulenKaryawanPath,
  detailNotulenSekretarisPath,
  rute,
  ubahNotulenSekretarisPath,
} from "../../router/rute";

const STATUS = {
  not_created: { label: "Belum Dibuat", color: "default" },
  draft: { label: "Draft", color: "warning" },
  finalized: { label: "Selesai", color: "success" },
};

function formatTanggal(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value.slice(0, 10)}T00:00:00.000Z`));
}

function tujuanNotulen(item, role) {
  if (role === "Sekretaris") {
    if (item.status === "not_created") {
      return {
        label: "Buat Notulen",
        path: buatNotulenSekretarisPath(item.meeting.id),
      };
    }
    if (item.status === "draft") {
      return {
        label: "Lanjutkan",
        path: ubahNotulenSekretarisPath(item.minuteId),
      };
    }
    return {
      label: "Detail",
      path: detailNotulenSekretarisPath(item.minuteId),
    };
  }
  return {
    label: "Detail",
    path: role === "Karyawan"
      ? detailNotulenKaryawanPath(item.minuteId)
      : `${rute.notulen}/${item.minuteId}`,
  };
}

export default function DaftarNotulen() {
  const navigate = useNavigate();
  const { pengguna } = useAuth();
  const role = pengguna?.peran;
  const sekretaris = role === "Sekretaris";
  const [minutes, setMinutes] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    ambilDaftarNotulen({ signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setMinutes(data);
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Daftar notulen tidak dapat dimuat.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [reloadKey]);

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    return minutes.filter((item) => {
      const statusMatches =
        filterStatus === "all" || item.status === filterStatus;
      const searchMatches =
        !query ||
        [
          item.meeting.code,
          item.meeting.title,
          item.meeting.location,
          ...item.meeting.participants.map((participant) => participant.name),
        ]
          .filter(Boolean)
          .some((value) => value.toLocaleLowerCase("id-ID").includes(query));
      return statusMatches && searchMatches;
    });
  }, [filterStatus, minutes, search]);

  return (
    <Box sx={{ width: "100%", minWidth: 0, maxWidth: 1400, mx: "auto" }}>
      <Box sx={{ mb: 2.5 }}>
        <Typography
          component="h2"
          sx={{ color: "text.primary", fontSize: { xs: 22, md: 26 }, fontWeight: 800 }}
        >
          Notulen Meeting
        </Typography>
        <Typography sx={{ mt: 0.75, color: "text.secondary", fontSize: 13 }}>
          {sekretaris
            ? "Catat hasil meeting yang sudah selesai dan tindak lanjuti keputusannya."
            : "Notulen final dari meeting yang Anda ikuti."}
        </Typography>
      </Box>

      <Box
        component="section"
        aria-label="Cari dan filter notulen"
        sx={{
          mb: 1.5,
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "minmax(220px, 1fr) 220px" },
          gap: 1.25,
        }}
      >
        <TextField
          label="Cari meeting"
          size="small"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <TextField
          select
          label="Status notulen"
          size="small"
          value={filterStatus}
          onChange={(event) => setFilterStatus(event.target.value)}
        >
          <MenuItem value="all">Semua status</MenuItem>
          {sekretaris ? (
            <>
              <MenuItem value="not_created">Belum Dibuat</MenuItem>
              <MenuItem value="draft">Draft</MenuItem>
            </>
          ) : null}
          <MenuItem value="finalized">Selesai</MenuItem>
        </TextField>
      </Box>

      <Box
        component="section"
        aria-label="Daftar notulen meeting"
        sx={{
          borderTop: "1px solid",
          borderColor: "divider",
          backgroundColor: "background.paper",
        }}
      >
        {loading ? (
          <Typography role="status" sx={{ py: 4, color: "text.secondary", textAlign: "center" }}>
            Memuat daftar notulen...
          </Typography>
        ) : error ? (
          <Box sx={{ py: 4, textAlign: "center" }}>
            <Typography role="alert" sx={{ color: "error.main", fontSize: 13 }}>
              {error}
            </Typography>
            <Button
              onClick={() => setReloadKey((key) => key + 1)}
              sx={{ mt: 1, minHeight: 44 }}
            >
              Coba lagi
            </Button>
          </Box>
        ) : filtered.length ? (
          filtered.map((item) => {
            const status = STATUS[item.status];
            const action = tujuanNotulen(item, role);
            return (
              <Box
                key={item.meeting.id}
                component="article"
                sx={{
                  py: 2,
                  px: { xs: 1, sm: 1.5 },
                  display: "grid",
                  gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "minmax(0, 1fr) auto" },
                  alignItems: "center",
                  gap: 1.5,
                  borderBottom: "1px solid",
                  borderColor: "divider",
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ color: "text.primary", fontSize: 14, fontWeight: 700, overflowWrap: "anywhere" }}>
                    {item.meeting.title}
                  </Typography>
                  <Typography sx={{ mt: 0.5, color: "text.secondary", fontSize: 12 }}>
                    {item.meeting.code} · {formatTanggal(item.meeting.meetingDate)} ·{" "}
                    {item.meeting.startTime}–{item.meeting.endTime}
                  </Typography>
                  <Typography sx={{ mt: 0.35, color: "text.secondary", fontSize: 12, overflowWrap: "anywhere" }}>
                    {item.meeting.location || "Lokasi belum tersedia"} ·{" "}
                    {item.meeting.participants.length} peserta
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: { xs: "space-between", sm: "flex-end" },
                    gap: 1.5,
                  }}
                >
                  <Chip
                    label={status.label}
                    color={status.color}
                    variant={item.status === "finalized" ? "filled" : "outlined"}
                    size="small"
                  />
                  <Button
                    variant={item.status === "not_created" ? "contained" : "outlined"}
                    onClick={() => navigate(action.path)}
                    sx={{ minWidth: 112, minHeight: 44 }}
                  >
                    {action.label}
                  </Button>
                </Box>
              </Box>
            );
          })
        ) : (
          <Box sx={{ py: 4, textAlign: "center" }}>
            <Typography sx={{ color: "text.primary", fontSize: 14, fontWeight: 700 }}>
              {minutes.length ? "Tidak ada notulen yang cocok" : "Belum ada meeting selesai"}
            </Typography>
            <Typography sx={{ mt: 0.75, color: "text.secondary", fontSize: 12 }}>
              {minutes.length
                ? "Coba ubah kata pencarian atau filter status."
                : sekretaris
                  ? "Meeting yang berstatus selesai akan tampil di sini."
                  : "Notulen final akan tampil setelah meeting yang Anda ikuti selesai."}
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { ambilMeeting } from "../../api/meetingApi";
import {
  ambilNotulenById,
  buatDraftNotulen,
  finalisasiNotulen,
  simpanDraftNotulen,
} from "../../api/meetingMinutesApi";
import {
  detailNotulenSekretarisPath,
  ruteSekretaris,
} from "../../router/rute";

function formatTanggal(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "full",
    timeZone: "UTC",
  }).format(new Date(`${value.slice(0, 10)}T00:00:00.000Z`));
}

function daftarKeputusan(value) {
  return value
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function detailAgenda(value) {
  if (Array.isArray(value)) return value;
  if (typeof value !== "string") return [];
  return value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
}

export default function FormNotulenSekretaris() {
  const { id, meetingId } = useParams();
  const navigate = useNavigate();
  const [minute, setMinute] = useState(null);
  const [meeting, setMeeting] = useState(null);
  const [discussion, setDiscussion] = useState("");
  const [decisions, setDecisions] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmFinalization, setConfirmFinalization] = useState(false);
  const [error, setError] = useState("");
  const [createdMinuteId, setCreatedMinuteId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    async function loadForm() {
      setLoading(true);
      setError("");
      try {
        if (id) {
          const data = await ambilNotulenById(id, {
            signal: controller.signal,
          });
          if (controller.signal.aborted) return;
          if (data.status === "finalized") {
            navigate(detailNotulenSekretarisPath(data.id), { replace: true });
            return;
          }
          setMinute(data);
          setMeeting(data.meeting);
          setDiscussion(data.discussion);
          setDecisions(data.decisions.map((item) => item.text).join("\n"));
        } else {
          const data = await ambilMeeting(meetingId, {
            signal: controller.signal,
          });
          if (controller.signal.aborted) return;
          if (data.statusApi !== "selesai") {
            setError("Notulen hanya dapat dibuat untuk meeting yang sudah selesai.");
          }
          setMeeting(data);
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Data meeting tidak dapat dimuat.",
          );
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadForm();
    return () => controller.abort();
  }, [id, meetingId, navigate]);

  const currentMinuteId = id ? Number(id) : createdMinuteId;
  const content = () => ({
    discussion: discussion.trim(),
    decisions: daftarKeputusan(decisions),
  });

  const saveDraft = async () => {
    setSaving(true);
    setError("");
    try {
      const saved = currentMinuteId
        ? await simpanDraftNotulen(currentMinuteId, content())
        : await buatDraftNotulen({
            meetingId: Number(meetingId),
            ...content(),
          });
      setCreatedMinuteId(saved.id);
      navigate(detailNotulenSekretarisPath(saved.id));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Draft notulen tidak dapat disimpan.",
      );
    } finally {
      setSaving(false);
    }
  };

  const finalize = async () => {
    if (!discussion.trim()) {
      setError("Hasil pembahasan wajib diisi sebelum finalisasi.");
      setConfirmFinalization(false);
      return;
    }
    setSaving(true);
    setError("");
    try {
      let minuteId = currentMinuteId;
      if (!minuteId) {
        const draft = await buatDraftNotulen({
          meetingId: Number(meetingId),
          ...content(),
        });
        minuteId = draft.id;
        setCreatedMinuteId(minuteId);
      }
      await finalisasiNotulen(minuteId, content());
      navigate(detailNotulenSekretarisPath(minuteId));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Notulen tidak dapat difinalisasi.",
      );
    } finally {
      setSaving(false);
      setConfirmFinalization(false);
    }
  };

  if (loading) {
    return (
      <Typography role="status" sx={{ py: 4, color: "text.secondary" }}>
        Memuat data meeting...
      </Typography>
    );
  }

  if (!meeting) {
    return (
      <Box sx={{ py: 3 }}>
        <Typography component="h2" sx={{ color: "text.primary", fontSize: 20, fontWeight: 800 }}>
          Data meeting tidak dapat dimuat
        </Typography>
        {error && <Typography role="alert" sx={{ mt: 1, color: "error.main" }}>{error}</Typography>}
        <Button
          onClick={() => navigate(ruteSekretaris.notulen)}
          sx={{ mt: 1, minHeight: 44 }}
        >
          Kembali ke daftar notulen
        </Button>
      </Box>
    );
  }

  const agenda = detailAgenda(meeting.agenda);
  const participants = meeting.participants || [];
  const meetingCode = meeting.code || `M-${String(meeting.id).padStart(3, "0")}`;
  const title = meeting.title || meeting.judul;
  const meetingDate = meeting.meetingDate || meeting.tanggalISO;
  const startTime = meeting.startTime || meeting.jamMulai;
  const endTime = meeting.endTime || meeting.jamSelesai;
  const location = meeting.location || meeting.lokasi;

  return (
    <Box sx={{ width: "100%", minWidth: 0, maxWidth: 1100, mx: "auto" }}>
      <Button
        onClick={() => navigate(ruteSekretaris.notulen)}
        startIcon={<ArrowBackIcon />}
        sx={{ mb: 1.5, minHeight: 44, px: 0 }}
      >
        Kembali ke daftar notulen
      </Button>
      <Box sx={{ mb: 2.5 }}>
        <Typography component="h2" sx={{ color: "text.primary", fontSize: { xs: 22, md: 26 }, fontWeight: 800 }}>
          {id ? "Lanjutkan Draft Notulen" : "Buat Notulen"}
        </Typography>
        <Typography sx={{ mt: 0.75, color: "text.secondary", fontSize: 13 }}>
          Informasi meeting dan peserta diambil dari database.
        </Typography>
      </Box>

      <Box
        component="section"
        aria-label="Informasi meeting"
        sx={{
          mb: 2,
          p: { xs: 1.5, sm: 2 },
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
          gap: 1.5,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          backgroundColor: "background.paper",
        }}
      >
        {[
          ["Kode meeting", meetingCode],
          ["Judul meeting", title],
          ["Tanggal", formatTanggal(meetingDate)],
          ["Waktu", `${startTime || "-"}–${endTime || "-"}`],
          ["Lokasi", location || "Tidak tersedia"],
          ["Agenda", agenda.length ? agenda.join(" · ") : "Tidak tersedia"],
        ].map(([label, value]) => (
          <Box key={label} sx={{ minWidth: 0 }}>
            <Typography sx={{ color: "text.secondary", fontSize: 11 }}>{label}</Typography>
            <Typography sx={{ mt: 0.35, color: "text.primary", fontSize: 13, fontWeight: 650, overflowWrap: "anywhere" }}>
              {value}
            </Typography>
          </Box>
        ))}
        <Box sx={{ gridColumn: { sm: "1 / -1" }, minWidth: 0 }}>
          <Typography sx={{ color: "text.secondary", fontSize: 11 }}>Peserta</Typography>
          <Typography sx={{ mt: 0.35, color: "text.primary", fontSize: 13, overflowWrap: "anywhere" }}>
            {participants.length
              ? participants.map((participant) => participant.name).join(", ")
              : "Belum ada peserta"}
          </Typography>
        </Box>
      </Box>

      <Box
        component="form"
        onSubmit={(event) => {
          event.preventDefault();
          void saveDraft();
        }}
        sx={{ display: "grid", gap: 1.5 }}
      >
        <TextField
          label="Hasil pembahasan"
          multiline
          minRows={7}
          value={discussion}
          onChange={(event) => setDiscussion(event.target.value)}
          helperText="Catat ringkasan pembahasan yang disepakati dalam meeting."
        />
        <TextField
          label="Keputusan meeting"
          multiline
          minRows={4}
          value={decisions}
          onChange={(event) => setDecisions(event.target.value)}
          helperText="Satu keputusan per baris. Hanya keputusan yang dipilih nanti yang menjadi tindak lanjut."
        />
        {error && (
          <Typography role="alert" sx={{ color: "error.main", fontSize: 13 }}>
            {error}
          </Typography>
        )}
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            flexWrap: "wrap",
            gap: 1,
            pt: 1,
            borderTop: "1px solid",
            borderColor: "divider",
          }}
        >
          <Button
            type="button"
            variant="outlined"
            onClick={() => navigate(ruteSekretaris.notulen)}
            sx={{ minHeight: 44 }}
          >
            Batal
          </Button>
          <Button
            type="submit"
            variant="outlined"
            disabled={saving || Boolean(error && !minute && !createdMinuteId)}
            sx={{ minHeight: 44 }}
          >
            {saving ? "Menyimpan..." : "Simpan Draft"}
          </Button>
          <Button
            type="button"
            variant="contained"
            disabled={saving || Boolean(error && !minute && !createdMinuteId)}
            onClick={() => setConfirmFinalization(true)}
            sx={{ minHeight: 44 }}
          >
            Finalisasi Notulen
          </Button>
        </Box>
      </Box>

      <Dialog
        open={confirmFinalization}
        onClose={() => !saving && setConfirmFinalization(false)}
        aria-labelledby="finalisasi-notulen-title"
        aria-describedby="finalisasi-notulen-description"
      >
        <DialogTitle id="finalisasi-notulen-title">Finalisasi notulen?</DialogTitle>
        <DialogContent>
          <Typography id="finalisasi-notulen-description" sx={{ color: "text.secondary", fontSize: 13 }}>
            Setelah difinalisasi, notulen tidak dapat diubah atau dihapus. Pastikan hasil pembahasan dan keputusan sudah benar.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setConfirmFinalization(false)}
            disabled={saving}
            sx={{ minHeight: 44 }}
          >
            Periksa lagi
          </Button>
          <Button onClick={() => void finalize()} disabled={saving} variant="contained" sx={{ minHeight: 44 }}>
            {saving ? "Memfinalisasi..." : "Ya, finalisasi"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

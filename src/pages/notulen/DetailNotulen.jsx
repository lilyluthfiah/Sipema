import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DownloadIcon from "@mui/icons-material/Download";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { ambilPICNotulen, buatTindakLanjutDariKeputusan } from "../../api/followUpApi";
import { ambilNotulenById, hapusDraftNotulen } from "../../api/meetingMinutesApi";
import { useAuth } from "../../auth/AuthContext";
import {
  detailTindakLanjutSekretarisPath,
  rute,
  ruteKaryawan,
  ruteSekretaris,
  ubahNotulenSekretarisPath,
} from "../../router/rute";

function formatTanggal(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "full",
    timeZone: "UTC",
  }).format(new Date(`${value.slice(0, 10)}T00:00:00.000Z`));
}

function meetingDetails(meeting) {
  return [
    ["Kode meeting", meeting.code],
    ["Judul meeting", meeting.title],
    ["Tanggal", formatTanggal(meeting.meetingDate)],
    ["Waktu", `${meeting.startTime || "-"}–${meeting.endTime || "-"}`],
    ["Lokasi", meeting.location || "Tidak tersedia"],
    ["Agenda", Array.isArray(meeting.agenda) ? meeting.agenda.join(" · ") : meeting.agenda || "Tidak tersedia"],
    ["Peserta", meeting.participants?.map((participant) => participant.name).join(", ") || "Belum ada peserta"],
  ];
}

export default function DetailNotulen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dark = useTheme().palette.mode === "dark";
  const { pengguna } = useAuth();
  const sekretaris = pengguna?.peran === "Sekretaris";
  const [minute, setMinute] = useState(null);
  const [assignees, setAssignees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingAssignees, setLoadingAssignees] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [createdFollowUpId, setCreatedFollowUpId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedDecision, setSelectedDecision] = useState(null);
  const [taskDescription, setTaskDescription] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    setPdfError("");
    ambilNotulenById(id, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setMinute(data);
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(requestError instanceof Error ? requestError.message : "Detail notulen tidak dapat dimuat.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [id, reloadKey]);

  const openFollowUp = async (decision) => {
    setSelectedDecision(decision);
    setTaskDescription("");
    setAssigneeId("");
    setDueDate("");
    setError("");
    setSuccess("");
    setCreatedFollowUpId(null);
    setLoadingAssignees(true);
    try {
      setAssignees(await ambilPICNotulen());
    } catch (requestError) {
      setSelectedDecision(null);
      setError(requestError instanceof Error ? requestError.message : "Daftar PIC tidak dapat dimuat.");
    } finally {
      setLoadingAssignees(false);
    }
  };

  const createFollowUp = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const result = await buatTindakLanjutDariKeputusan({
        decisionId: selectedDecision.id,
        title: taskDescription.trim(),
        assigneeId,
        dueDate,
      });
      const followUpId = Number(result.id);
      setSelectedDecision(null);
      setSuccess("Tindak lanjut berhasil dibuat dan masuk ke daftar tindak lanjut.");
      setCreatedFollowUpId(followUpId);
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Tindak lanjut tidak dapat dibuat.");
    } finally {
      setSaving(false);
    }
  };

  const deleteDraft = async () => {
    setSaving(true);
    setError("");
    try {
      await hapusDraftNotulen(id);
      navigate(ruteSekretaris.notulen, { replace: true });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Draft notulen tidak dapat dihapus.");
    } finally {
      setSaving(false);
      setConfirmDelete(false);
    }
  };

  const downloadPdf = async () => {
    if (minute?.status !== "finalized") {
      setPdfError("Hanya notulen final yang dapat diunduh.");
      return;
    }
    const namaPengunduh = pengguna?.nama?.trim();
    if (!namaPengunduh) {
      setPdfError("Nama pengguna tidak tersedia untuk watermark PDF.");
      return;
    }

    setDownloadingPdf(true);
    setPdfError("");
    try {
      const { buatDokumenNotulenPDF } = await import("../../utils/notulenPdf.js");
      const pdf = buatDokumenNotulenPDF({
        minute,
        meetingDetails: meetingDetails(minute.meeting),
        namaPengunduh,
        waktuUnduh: new Date(),
      });
      pdf.save(`Notulen_${minute.meeting.code}.pdf`);
    } catch (downloadError) {
      setPdfError(downloadError instanceof Error ? downloadError.message : "PDF notulen tidak dapat dibuat.");
    } finally {
      setDownloadingPdf(false);
    }
  };

  const backPath = sekretaris
    ? ruteSekretaris.notulen
    : pengguna?.peran === "Karyawan"
      ? ruteKaryawan.notulen
      : rute.notulen;

  if (loading) {
    return <Typography role="status" sx={{ py: 4, color: "text.secondary" }}>Memuat detail notulen...</Typography>;
  }

  if (!minute) {
    return (
      <Box sx={{ py: 3 }}>
        <Typography component="h2" sx={{ color: "text.primary", fontSize: 20, fontWeight: 800 }}>
          Notulen tidak dapat dimuat
        </Typography>
        {error && <Typography role="alert" sx={{ mt: 1, color: "error.main", fontSize: 13 }}>{error}</Typography>}
        <Button onClick={() => navigate(backPath)} startIcon={<ArrowBackIcon />} sx={{ mt: 1, minHeight: 44 }}>
          Kembali ke daftar notulen
        </Button>
      </Box>
    );
  }

  const isDraft = minute.status === "draft";
  return (
    <Box sx={{ width: "100%", minWidth: 0, maxWidth: 1100, mx: "auto", pb: 3 }}>
      <Button
        onClick={() => navigate(backPath)}
        startIcon={<ArrowBackIcon />}
        sx={{ mb: 1.5, minHeight: 44, px: 0 }}
      >
        Kembali ke daftar notulen
      </Button>
      <Box sx={{ mb: 2.5, display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 1.5 }}>
        <Box>
          <Typography component="h2" sx={{ color: "text.primary", fontSize: { xs: 22, md: 26 }, fontWeight: 800 }}>
            Detail Notulen
          </Typography>
          <Typography sx={{ mt: 0.75, color: "text.secondary", fontSize: 13 }}>
            {minute.meeting.code} · {minute.meeting.title}
          </Typography>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
          {minute.status === "finalized" && (
            <Button
              type="button"
              variant="contained"
              startIcon={<DownloadIcon />}
              onClick={() => void downloadPdf()}
              disabled={downloadingPdf}
              aria-busy={downloadingPdf}
              sx={{
                minHeight: 44,
                px: 1.75,
                color: dark ? "#091827" : "#ffffff",
                backgroundColor: dark ? "#D9B760" : "#10243a",
                "& .MuiButton-startIcon": { color: dark ? "#091827" : "#d2b567" },
                "&:hover": { backgroundColor: dark ? "#E1C572" : "#19344f" },
                "&.Mui-focusVisible": {
                  outline: `3px solid ${dark ? "#F7FAFC" : "#a77d2d"}`,
                  outlineOffset: 2,
                },
                "&.Mui-disabled": {
                  color: dark ? "#B9C7D6" : "#5d6470",
                  backgroundColor: dark ? "#29465F" : "#d9dce0",
                  cursor: "not-allowed",
                },
              }}
            >
              {downloadingPdf ? "Menyiapkan PDF..." : "Download PDF"}
            </Button>
          )}
          <Chip
            label={isDraft ? "Draft" : "Final"}
            color={isDraft ? "warning" : "success"}
            variant={isDraft ? "outlined" : "filled"}
          />
        </Box>
      </Box>
      {pdfError && (
        <Typography role="alert" sx={{ mb: 2, color: "error.main", fontSize: 13 }}>
          {pdfError}
        </Typography>
      )}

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
        {meetingDetails(minute.meeting).map(([label, value]) => (
          <Box key={label} sx={{ minWidth: 0, gridColumn: label === "Peserta" ? { sm: "1 / -1" } : undefined }}>
            <Typography sx={{ color: "text.secondary", fontSize: 11 }}>{label}</Typography>
            <Typography sx={{ mt: 0.35, color: "text.primary", fontSize: 13, fontWeight: 650, overflowWrap: "anywhere" }}>
              {value}
            </Typography>
          </Box>
        ))}
      </Box>

      <Box
        component="section"
        aria-label="Hasil pembahasan"
        sx={{ p: { xs: 1.5, sm: 2 }, mb: 2, border: "1px solid", borderColor: "divider", borderRadius: 2, bgcolor: "background.paper" }}
      >
        <Typography component="h3" sx={{ mb: 1, color: "text.primary", fontSize: 15, fontWeight: 750 }}>
          Hasil pembahasan
        </Typography>
        <Typography sx={{ color: "text.primary", fontSize: 13, lineHeight: 1.8, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
          {minute.discussion || "Belum ada hasil pembahasan."}
        </Typography>
      </Box>

      <Box
        component="section"
        aria-label="Keputusan meeting"
        sx={{ p: { xs: 1.5, sm: 2 }, border: "1px solid", borderColor: "divider", borderRadius: 2, bgcolor: "background.paper" }}
      >
        <Typography component="h3" sx={{ mb: 1.5, color: "text.primary", fontSize: 15, fontWeight: 750 }}>
          Keputusan meeting
        </Typography>
        {minute.decisions.length ? (
          <Box sx={{ display: "grid", gap: 1.5 }}>
            {minute.decisions.map((decision, index) => (
              <Box
                key={decision.id}
                sx={{
                  p: 1.5,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: { xs: "flex-start", sm: "center" },
                  flexDirection: { xs: "column", sm: "row" },
                  gap: 1.25,
                  borderLeft: "3px solid",
                  borderColor: "primary.main",
                  bgcolor: "action.hover",
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ color: "text.secondary", fontSize: 11 }}>Keputusan {index + 1}</Typography>
                  <Typography sx={{ mt: 0.35, color: "text.primary", fontSize: 13, lineHeight: 1.7, overflowWrap: "anywhere" }}>
                    {decision.text}
                  </Typography>
                  {decision.followUp && (
                    <Typography sx={{ mt: 0.75, color: "text.secondary", fontSize: 12 }}>
                      Tindak lanjut: {decision.followUp.title} · {decision.followUp.assigneeName || "Belum ada PIC"}
                    </Typography>
                  )}
                </Box>
                {sekretaris && !isDraft && (
                  decision.followUp ? (
                    <Button
                      variant="outlined"
                      onClick={() => navigate(detailTindakLanjutSekretarisPath(decision.followUp.id))}
                      sx={{ minHeight: 44, flexShrink: 0 }}
                    >
                      Lihat Tindak Lanjut
                    </Button>
                  ) : (
                    <Button
                      variant="outlined"
                      onClick={() => void openFollowUp(decision)}
                      sx={{ minHeight: 44, flexShrink: 0 }}
                    >
                      Buat Tindak Lanjut
                    </Button>
                  )
                )}
              </Box>
            ))}
          </Box>
        ) : (
          <Typography sx={{ color: "text.secondary", fontSize: 13 }}>
            Belum ada keputusan meeting.
          </Typography>
        )}
      </Box>

      {error && (
        <Typography role="alert" sx={{ mt: 1.5, color: "error.main", fontSize: 13 }}>
          {error}
        </Typography>
      )}
      {success && (
        <Box sx={{ mt: 1.5, display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
          <Typography role="status" sx={{ color: "success.main", fontSize: 13 }}>
            {success}
          </Typography>
          {createdFollowUpId && (
            <Button
              onClick={() => navigate(detailTindakLanjutSekretarisPath(createdFollowUpId))}
              sx={{ minHeight: 44 }}
            >
              Lihat Tindak Lanjut
            </Button>
          )}
        </Box>
      )}

      {sekretaris && isDraft && (
        <Box sx={{ mt: 2, display: "flex", justifyContent: "flex-end", gap: 1, flexWrap: "wrap" }}>
          <Button variant="outlined" color="error" disabled={saving} onClick={() => setConfirmDelete(true)} sx={{ minHeight: 44 }}>
            Hapus Draft
          </Button>
          <Button variant="contained" disabled={saving} onClick={() => navigate(ubahNotulenSekretarisPath(minute.id))} sx={{ minHeight: 44 }}>
            Lanjutkan Draft
          </Button>
        </Box>
      )}

      <Dialog
        open={Boolean(selectedDecision)}
        onClose={() => !saving && setSelectedDecision(null)}
        fullWidth
        maxWidth="sm"
        aria-labelledby="buat-follow-up-title"
      >
        <Box component="form" onSubmit={(event) => void createFollowUp(event)}>
          <DialogTitle id="buat-follow-up-title">Buat Tindak Lanjut</DialogTitle>
          <DialogContent sx={{ display: "grid", gap: 1.5, pt: "12px !important" }}>
            <Typography sx={{ color: "text.secondary", fontSize: 12, lineHeight: 1.7 }}>
              Meeting: {minute.meeting.code} · {minute.meeting.title}
            </Typography>
            <Typography sx={{ p: 1.25, borderLeft: "3px solid", borderColor: "primary.main", bgcolor: "action.hover", fontSize: 13, lineHeight: 1.7 }}>
              {selectedDecision?.text}
            </Typography>
            <TextField
              label="Deskripsi pekerjaan"
              required
              multiline
              minRows={3}
              value={taskDescription}
              onChange={(event) => setTaskDescription(event.target.value)}
              autoFocus
            />
            <TextField
              select
              label="PIC"
              required
              value={assigneeId}
              onChange={(event) => setAssigneeId(event.target.value)}
              disabled={loadingAssignees}
              helperText={loadingAssignees ? "Memuat daftar pengguna..." : "PIC dipilih dari Admin atau Karyawan yang dapat ditugaskan."}
            >
              {assignees.map((assignee) => (
                <MenuItem key={assignee.id} value={assignee.id}>
                  {assignee.nama} · {assignee.peran}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Deadline"
              type="date"
              required
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            {error && <Typography role="alert" sx={{ color: "error.main", fontSize: 12 }}>{error}</Typography>}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setSelectedDecision(null)} disabled={saving} sx={{ minHeight: 44 }}>
              Batal
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={saving || loadingAssignees || !assignees.length}
              sx={{ minHeight: 44 }}
            >
              {saving ? "Menyimpan..." : "Simpan Tindak Lanjut"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog
        open={confirmDelete}
        onClose={() => !saving && setConfirmDelete(false)}
        aria-labelledby="hapus-draft-title"
      >
        <DialogTitle id="hapus-draft-title">Hapus draft notulen?</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: "text.secondary", fontSize: 13 }}>
            Draft ini akan dihapus dan tidak dapat dipulihkan. Notulen final tidak bisa dihapus melalui fitur ini.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDelete(false)} disabled={saving} sx={{ minHeight: 44 }}>Batal</Button>
          <Button onClick={() => void deleteDraft()} disabled={saving} color="error" variant="contained" sx={{ minHeight: 44 }}>
            {saving ? "Menghapus..." : "Hapus Draft"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

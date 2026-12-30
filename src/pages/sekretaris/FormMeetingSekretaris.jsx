import { useEffect, useState } from "react";
import {
  useLocation,
  useNavigate,
  useOutletContext,
  useParams,
} from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Checkbox from "@mui/material/Checkbox";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import {
  ambilKaryawan,
  ambilMeeting,
  simpanMeeting,
} from "../../api/meetingApi";
import { rute, ruteSekretaris } from "../../router/rute";
import {
  filterKaryawanByNama,
  pilihSemuaPeserta,
  ubahPilihanPeserta,
} from "./meetingParticipants.js";

function formKosong() {
  return {
    judul: "",
    tanggalISO: "",
    jamMulai: "",
    jamSelesai: "",
    jenisMeeting: "offline",
    lokasi: "",
    linkMeeting: "",
    agenda: "",
    daftarPesertaIds: [],
    statusApi: "terjadwal",
    catatan: "",
  };
}

function formDariMeeting(meeting) {
  return {
    judul: meeting.judul,
    tanggalISO: meeting.tanggalISO,
    jamMulai: meeting.jamMulai,
    jamSelesai: meeting.jamSelesai,
    jenisMeeting: meeting.jenisMeeting,
    lokasi: meeting.location || "",
    linkMeeting: meeting.linkMeeting || "",
    agenda: meeting.agenda.join("\n"),
    daftarPesertaIds: [...meeting.daftarPesertaIds],
    statusApi: meeting.statusApi,
    catatan: meeting.catatan,
  };
}

function Field({ label, htmlFor, children }) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}>
      <Typography
        component="label"
        htmlFor={htmlFor}
        sx={{ color: "text.primary", fontSize: 12, fontWeight: 700 }}
      >
        {label}
      </Typography>
      {children}
    </Box>
  );
}

function FormMeetingSekretarisView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const outletCtx = useOutletContext();
  const basePath = location.pathname.startsWith(rute.monitoringMeeting)
    ? rute.monitoringMeeting
    : ruteSekretaris.meeting;
  const [meeting, setMeeting] = useState(null);
  const [karyawan, setKaryawan] = useState([]);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [form, setForm] = useState(formKosong);
  const [dialogPesertaTerbuka, setDialogPesertaTerbuka] = useState(false);
  const [cariPeserta, setCariPeserta] = useState("");
  const [pesertaDraftIds, setPesertaDraftIds] = useState([]);
  const [pesanError, setPesanError] = useState("");
  const isEdit = Boolean(id);

  useEffect(() => {
    const controller = new AbortController();
    async function muatForm() {
      setSedangMemuat(true);
      try {
        const [daftarKaryawan, dataMeeting] = await Promise.all([
          ambilKaryawan({ signal: controller.signal }),
          id ? ambilMeeting(id, { signal: controller.signal }) : null,
        ]);
        if (controller.signal.aborted) return;
        setKaryawan(daftarKaryawan);
        setMeeting(dataMeeting);
        if (dataMeeting) setForm(formDariMeeting(dataMeeting));
      } catch (error) {
        if (!controller.signal.aborted) {
          setPesanError(
            error instanceof Error
              ? error.message
              : "Data form meeting tidak dapat dimuat.",
          );
        }
      } finally {
        if (!controller.signal.aborted) setSedangMemuat(false);
      }
    }
    muatForm();
    return () => controller.abort();
  }, [id]);

  const ubahField = (field) => (event) => {
    setForm((sebelumnya) => ({ ...sebelumnya, [field]: event.target.value }));
    setPesanError("");
  };

  const bukaDialogPeserta = () => {
    setPesertaDraftIds([...form.daftarPesertaIds]);
    setCariPeserta("");
    setDialogPesertaTerbuka(true);
  };

  const simpanPilihanPeserta = () => {
    setForm((sebelumnya) => ({
      ...sebelumnya,
      daftarPesertaIds: [...pesertaDraftIds],
    }));
    setPesanError("");
    setDialogPesertaTerbuka(false);
  };

  const karyawanTersaring = filterKaryawanByNama(karyawan, cariPeserta);

  const namaPeserta = form.daftarPesertaIds
    .map((participantId) =>
      karyawan.find((employee) => employee.id === participantId),
    )
    .filter(Boolean);

  const simpan = async (event) => {
    event.preventDefault();
    if (
      !form.judul.trim() ||
      !form.tanggalISO ||
      !form.jamMulai ||
      !form.jamSelesai ||
      form.jamSelesai <= form.jamMulai ||
      (form.jenisMeeting === "offline" && !form.lokasi.trim()) ||
      (form.jenisMeeting === "online" && !form.linkMeeting.trim())
    ) {
      setPesanError(
        "Lengkapi judul, tanggal, waktu, dan lokasi atau link meeting yang sesuai.",
      );
      return;
    }

    try {
      await simpanMeeting({
        ...form,
        agenda: form.agenda
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
      }, id);
      await outletCtx?.muatMeetings?.();
      navigate(basePath, {
        state: {
          meetingNotification: isEdit
            ? "Meeting berhasil diperbarui."
            : "Meeting berhasil dibuat.",
        },
      });
    } catch (error) {
      setPesanError(
        error instanceof Error
          ? `Meeting tidak dapat disimpan: ${error.message}`
          : "Meeting tidak dapat disimpan.",
      );
    }
  };

  if (sedangMemuat) {
    return <Typography role="status">Memuat data meeting...</Typography>;
  }

  if (isEdit && !meeting) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography component="h1" sx={{ fontSize: 20, fontWeight: 700 }}>
          {pesanError || "Meeting tidak ditemukan"}
        </Typography>
        <Button onClick={() => navigate(basePath)}>
          Kembali ke daftar meeting
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(basePath)}
        sx={{ mb: 1.5, px: 0, color: "text.secondary" }}
      >
        Kembali ke daftar meeting
      </Button>
      <Box sx={{ mb: 2 }}>
        <Typography
          component="h1"
          sx={{ m: 0, color: "text.primary", fontSize: 24, fontWeight: 800 }}
        >
          Form meeting
        </Typography>
        <Typography sx={{ mt: 0.5, color: "text.secondary", fontSize: 12 }}>
          Buat meeting baru atau ubah meeting yang sudah ada, lalu atur
          pesertanya.
        </Typography>
      </Box>

      <Box
        component="form"
        onSubmit={simpan}
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: "minmax(0, 1.2fr) minmax(320px, 1fr)",
          },
          gap: 1.5,
          alignItems: "start",
        }}
      >
        <Card
          variant="outlined"
          sx={{ p: { xs: 2, md: 2.5 }, borderColor: "divider" }}
        >
          <Box sx={{ display: "grid", gap: 1.5 }}>
            <Field label="Judul meeting" htmlFor="meeting-title">
              <TextField
                id="meeting-title"
                size="small"
                value={form.judul}
                onChange={ubahField("judul")}
                placeholder="Rapat Evaluasi Proyek Q3"
                required
                fullWidth
              />
            </Field>
            <Field label="Tanggal" htmlFor="meeting-date">
              <TextField
                id="meeting-date"
                type="date"
                size="small"
                value={form.tanggalISO}
                onChange={ubahField("tanggalISO")}
                required
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Field>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                gap: 1.5,
              }}
            >
              <Field label="Jam mulai" htmlFor="meeting-start">
                <TextField
                  id="meeting-start"
                  type="time"
                  size="small"
                  value={form.jamMulai}
                  onChange={ubahField("jamMulai")}
                  required
                  fullWidth
                />
              </Field>
              <Field label="Jam selesai" htmlFor="meeting-end">
                <TextField
                  id="meeting-end"
                  type="time"
                  size="small"
                  value={form.jamSelesai}
                  onChange={ubahField("jamSelesai")}
                  required
                  fullWidth
                />
              </Field>
            </Box>
            <Field label="Jenis meeting" htmlFor="meeting-type">
              <TextField
                id="meeting-type"
                select
                size="small"
                value={form.jenisMeeting}
                onChange={ubahField("jenisMeeting")}
                fullWidth
              >
                <MenuItem value="offline">Offline</MenuItem>
                <MenuItem value="online">Online</MenuItem>
              </TextField>
            </Field>
            {form.jenisMeeting === "offline" ? (
              <Field label="Lokasi" htmlFor="meeting-location">
                <TextField
                  id="meeting-location"
                  size="small"
                  value={form.lokasi}
                  onChange={ubahField("lokasi")}
                  placeholder="Ruang Rapat Utama"
                  required
                  fullWidth
                />
              </Field>
            ) : (
              <Field label="Link meeting" htmlFor="meeting-link">
                <TextField
                  id="meeting-link"
                  type="url"
                  size="small"
                  value={form.linkMeeting}
                  onChange={ubahField("linkMeeting")}
                  placeholder="https://..."
                  required
                  fullWidth
                />
              </Field>
            )}
            <Field label="Agenda" htmlFor="meeting-agenda">
              <TextField
                id="meeting-agenda"
                multiline
                minRows={3}
                size="small"
                value={form.agenda}
                onChange={ubahField("agenda")}
                placeholder={
                  "1. Capaian proyek kuartal ketiga\n2. Kendala dan kebutuhan sumber daya\n3. Rencana kuartal keempat"
                }
                fullWidth
              />
            </Field>
            {pesanError && (
              <Typography role="alert" sx={{ color: "error.main", fontSize: 12 }}>
                {pesanError}
              </Typography>
            )}
            <Box
              sx={{
                pt: 1.5,
                borderTop: "1px solid",
                borderColor: "divider",
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                justifyContent: "flex-end",
                gap: 1,
              }}
            >
              <Button
                type="button"
                variant="outlined"
                onClick={() => navigate(basePath)}
                sx={{ minHeight: 44, width: { xs: "100%", sm: "auto" } }}
              >
                Batal
              </Button>
              <Button
                type="submit"
                variant="contained"
                sx={{ minHeight: 44, width: { xs: "100%", sm: "auto" } }}
              >
                Simpan meeting
              </Button>
            </Box>
          </Box>
        </Card>

        <Card
          variant="outlined"
          sx={{ p: { xs: 2, md: 2.5 }, borderColor: "divider" }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1,
              mb: 1.5,
            }}
          >
            <Typography sx={{ fontSize: 14, fontWeight: 700 }}>
              Peserta meeting
            </Typography>
            <Typography
              aria-live="polite"
              sx={{ color: "text.secondary", fontSize: 11 }}
            >
              {namaPeserta.length} dipilih
            </Typography>
          </Box>
          <Button
            type="button"
            variant="outlined"
            fullWidth
            onClick={bukaDialogPeserta}
            sx={{ minHeight: 44, mb: 1.5 }}
          >
            Pilih peserta
          </Button>
          {namaPeserta.length === 0 ? (
            <Typography
              role="status"
              sx={{ color: "text.secondary", fontSize: 12 }}
            >
              Belum ada peserta dipilih.
            </Typography>
          ) : (
            <Box
              role="group"
              aria-label="Nama peserta yang dipilih"
              sx={{
                maxHeight: 200,
                display: "flex",
                flexWrap: "wrap",
                gap: 0.75,
                overflowY: "auto",
              }}
            >
              {namaPeserta.map((employee) => (
                <Chip
                  key={employee.id}
                  label={employee.nama}
                  variant="outlined"
                  sx={{
                    maxWidth: "100%",
                    "& .MuiChip-label": {
                      overflowWrap: "anywhere",
                      whiteSpace: "normal",
                    },
                  }}
                />
              ))}
            </Box>
          )}
          <Typography sx={{ mt: 1.5, color: "text.secondary", fontSize: 11 }}>
            Peserta tersimpan bersama meeting saat Anda menekan Simpan meeting.
          </Typography>
        </Card>
      </Box>
      <Dialog
        open={dialogPesertaTerbuka}
        onClose={() => setDialogPesertaTerbuka(false)}
        fullWidth
        maxWidth="sm"
        aria-labelledby="meeting-participants-dialog-title"
      >
        <DialogTitle id="meeting-participants-dialog-title">
          Pilih peserta meeting
        </DialogTitle>
        <DialogContent dividers sx={{ display: "grid", gap: 1.5 }}>
          <Typography sx={{ color: "text.secondary", fontSize: 12 }}>
            Pilihan ini tersimpan bersama meeting setelah Anda menekan Simpan
            meeting.
          </Typography>
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1,
            }}
          >
            <Button
              type="button"
              variant="outlined"
              disabled={karyawanTersaring.length === 0}
              onClick={() =>
                setPesertaDraftIds((sebelumnya) =>
                  pilihSemuaPeserta(
                    sebelumnya,
                    karyawanTersaring.map((employee) => employee.id),
                  ),
                )
              }
              sx={{ minHeight: 44 }}
            >
              Pilih Semua
            </Button>
            <Button
              type="button"
              variant="outlined"
              disabled={pesertaDraftIds.length === 0}
              onClick={() => setPesertaDraftIds([])}
              sx={{ minHeight: 44 }}
            >
              Batalkan Pilihan
            </Button>
          </Box>
          <TextField
            id="meeting-participant-search"
            label="Cari karyawan berdasarkan nama"
            size="small"
            autoFocus
            value={cariPeserta}
            onChange={(event) => setCariPeserta(event.target.value)}
            fullWidth
            sx={{
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: "text.secondary",
              },
            }}
          />
          <Typography sx={{ color: "text.secondary", fontSize: 11 }}>
            Pilih Semua berlaku untuk karyawan yang tampil pada daftar.
          </Typography>
          <Typography aria-live="polite" sx={{ fontSize: 12, fontWeight: 700 }}>
            {pesertaDraftIds.length} peserta dipilih
          </Typography>
          <Box
            role="group"
            aria-label="Daftar karyawan"
            sx={{
              maxHeight: { xs: "40vh", sm: 360 },
              overflowY: "auto",
              display: "grid",
              gap: 0.5,
              p: 1,
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 1,
            }}
          >
            {karyawanTersaring.length === 0 ? (
              <Typography
                role="status"
                sx={{ py: 1, color: "text.secondary", fontSize: 12 }}
              >
                {karyawan.length === 0
                  ? "Tidak ada karyawan aktif yang tersedia."
                  : "Tidak ada karyawan yang cocok dengan pencarian."}
              </Typography>
            ) : (
              karyawanTersaring.map((employee) => (
                <FormControlLabel
                  key={employee.id}
                  control={
                    <Checkbox
                      checked={pesertaDraftIds.includes(employee.id)}
                      onChange={(event) =>
                        setPesertaDraftIds((sebelumnya) =>
                          ubahPilihanPeserta(
                            sebelumnya,
                            employee.id,
                            event.target.checked,
                          ),
                        )
                      }
                    />
                  }
                  label={employee.nama}
                  sx={{
                    m: 0,
                    width: "100%",
                    minHeight: 44,
                    px: 0.5,
                    borderBottom: "1px solid",
                    borderColor: "divider",
                    cursor: "pointer",
                    "& .MuiFormControlLabel-label": {
                      flex: 1,
                      color: "text.primary",
                      fontSize: 12,
                    },
                  }}
                />
              ))
            )}
          </Box>
        </DialogContent>
        <DialogActions
          sx={{
            p: 2,
            gap: 1,
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "stretch", sm: "center" },
            "& > :not(style) ~ :not(style)": { ml: 0 },
          }}
        >
          <Button
            type="button"
            variant="outlined"
            onClick={() => setDialogPesertaTerbuka(false)}
            sx={{ minHeight: 44, width: { xs: "100%", sm: "auto" } }}
          >
            Batal
          </Button>
          <Button
            type="button"
            variant="contained"
            onClick={simpanPilihanPeserta}
            sx={{ minHeight: 44, width: { xs: "100%", sm: "auto" } }}
          >
            Simpan Pilihan
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default function FormMeetingSekretaris() {
  const { id } = useParams();
  return <FormMeetingSekretarisView key={id || "baru"} />;
}

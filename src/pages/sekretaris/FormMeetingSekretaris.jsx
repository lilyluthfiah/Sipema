import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { WARNA } from "../../theme/sipemaTheme";
import {
  ambilKaryawan,
  ambilMeeting,
  simpanMeeting,
} from "../../api/meetingApi";
import { rute, ruteSekretaris } from "../../router/rute";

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

function inisial(nama) {
  return nama
    .split(" ")
    .map((bagian) => bagian[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function Field({ label, htmlFor, children }) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}>
      <Typography
        component="label"
        htmlFor={htmlFor}
        sx={{ color: WARNA.teksLabel, fontSize: 12, fontWeight: 700 }}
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
  const basePath = location.pathname.startsWith(rute.monitoringMeeting)
    ? rute.monitoringMeeting
    : ruteSekretaris.meeting;
  const [meeting, setMeeting] = useState(null);
  const [karyawan, setKaryawan] = useState([]);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [form, setForm] = useState(formKosong);
  const [pesertaDipilih, setPesertaDipilih] = useState("");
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

  const tambahPeserta = () => {
    const userId = Number(pesertaDipilih);
    if (!userId || form.daftarPesertaIds.includes(userId)) return;
    setForm((sebelumnya) => ({
      ...sebelumnya,
      daftarPesertaIds: [...sebelumnya.daftarPesertaIds, userId],
    }));
    setPesertaDipilih("");
  };

  const hapusPeserta = (userId) => {
    setForm((sebelumnya) => ({
      ...sebelumnya,
      daftarPesertaIds: sebelumnya.daftarPesertaIds.filter(
        (idPeserta) => idPeserta !== userId,
      ),
    }));
  };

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

  const opsiPeserta = karyawan.filter(
    (employee) => !form.daftarPesertaIds.includes(employee.id),
  );
  const namaPeserta = form.daftarPesertaIds
    .map((participantId) =>
      karyawan.find((employee) => employee.id === participantId),
    )
    .filter(Boolean);

  return (
    <Box>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(basePath)}
        sx={{ mb: 1.5, px: 0, color: WARNA.teksRedup }}
      >
        Kembali ke daftar meeting
      </Button>
      <Box sx={{ mb: 2 }}>
        <Typography
          component="h1"
          sx={{ m: 0, color: WARNA.teksGelap, fontSize: 24, fontWeight: 800 }}
        >
          Form meeting
        </Typography>
        <Typography sx={{ mt: 0.5, color: WARNA.teksRedup, fontSize: 12 }}>
          Buat meeting baru atau ubah meeting yang sudah ada, lalu atur
          pesertanya.
        </Typography>
      </Box>

      <Box
        component="form"
        onSubmit={simpan}
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1.5fr) minmax(280px, 1fr)" },
          gap: 1.5,
          alignItems: "start",
        }}
      >
        <Card
          variant="outlined"
          sx={{ p: { xs: 2, md: 2.5 }, borderColor: WARNA.garis }}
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
            <Field label="Status meeting" htmlFor="meeting-status">
              <TextField
                id="meeting-status"
                select
                size="small"
                value={form.statusApi}
                onChange={ubahField("statusApi")}
                fullWidth
              >
                <MenuItem value="terjadwal">Terjadwal</MenuItem>
                <MenuItem value="berlangsung">Berlangsung</MenuItem>
                <MenuItem value="selesai">Selesai</MenuItem>
                <MenuItem value="dibatalkan">Dibatalkan</MenuItem>
              </TextField>
            </Field>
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
            <Field label="Catatan" htmlFor="meeting-notes">
              <TextField
                id="meeting-notes"
                multiline
                minRows={2}
                size="small"
                value={form.catatan}
                onChange={ubahField("catatan")}
                fullWidth
              />
            </Field>
            {pesanError && (
              <Typography role="alert" sx={{ color: WARNA.bahaya, fontSize: 12 }}>
                {pesanError}
              </Typography>
            )}
            <Box
              sx={{
                pt: 1.5,
                borderTop: `1px solid ${WARNA.garis}`,
                display: "flex",
                justifyContent: "flex-end",
                gap: 1,
              }}
            >
              <Button
                type="button"
                variant="outlined"
                onClick={() => navigate(basePath)}
              >
                Batal
              </Button>
              <Button type="submit" variant="contained">
                Simpan meeting
              </Button>
            </Box>
          </Box>
        </Card>

        <Card
          variant="outlined"
          sx={{ p: { xs: 2, md: 2.5 }, borderColor: WARNA.garis }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 1,
            }}
          >
            <Typography sx={{ fontSize: 14, fontWeight: 700 }}>
              Peserta
            </Typography>
            <Typography sx={{ color: WARNA.teksRedup, fontSize: 11 }}>
              {namaPeserta.length} orang
            </Typography>
          </Box>
          <Box>
            {namaPeserta.map((employee) => (
              <Box
                key={employee.id}
                sx={{
                  py: 0.75,
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  borderBottom: `1px solid ${WARNA.garis}`,
                }}
              >
                <Avatar
                  sx={{
                    width: 26,
                    height: 26,
                    bgcolor: WARNA.lavendel,
                    color: WARNA.teksRedup,
                    fontSize: 10,
                    fontWeight: 700,
                  }}
                >
                  {inisial(employee.nama)}
                </Avatar>
                <Typography sx={{ flex: 1, fontSize: 12 }}>
                  {employee.nama}
                </Typography>
                <Button
                  type="button"
                  size="small"
                  onClick={() => hapusPeserta(employee.id)}
                  aria-label={`Hapus ${employee.nama}`}
                >
                  Hapus
                </Button>
              </Box>
            ))}
          </Box>
          <Typography sx={{ mt: 1.5, mb: 0.75, fontSize: 11, fontWeight: 700 }}>
            Tambah peserta
          </Typography>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 1fr) auto",
              gap: 0.75,
            }}
          >
            <TextField
              select
              size="small"
              value={pesertaDipilih}
              onChange={(event) => setPesertaDipilih(event.target.value)}
              aria-label="Pilih karyawan"
              fullWidth
            >
              <MenuItem value="">Pilih karyawan</MenuItem>
              {opsiPeserta.map((employee) => (
                <MenuItem key={employee.id} value={employee.id}>
                  {employee.nama}
                </MenuItem>
              ))}
            </TextField>
            <Button
              type="button"
              variant="outlined"
              disabled={!pesertaDipilih}
              onClick={tambahPeserta}
            >
              + Tambah
            </Button>
          </Box>
        </Card>
      </Box>
    </Box>
  );
}

export default function FormMeetingSekretaris() {
  const { id } = useParams();
  return <FormMeetingSekretarisView key={id || "baru"} />;
}

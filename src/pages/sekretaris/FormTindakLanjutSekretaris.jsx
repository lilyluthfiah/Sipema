import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { ThemeProvider } from "@mui/material/styles";
import { ambilMeetings, ambilKaryawan } from "../../api/meetingApi";
import {
  ambilTindakLanjutById,
  simpanTindakLanjut,
} from "../../api/followUpApi";
import { ruteSekretaris } from "../../router/rute";
import { sipemaTheme, WARNA } from "../../theme/sipemaTheme";

function tanggalHariIni() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function FormTindakLanjutSekretaris() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [meetings, setMeetings] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [dataAwal, setDataAwal] = useState(null);
  const [meeting, setMeeting] = useState("");
  const [tindakLanjut, setTindakLanjut] = useState("");
  const [pic, setPic] = useState("");
  const [tenggat, setTenggat] = useState(tanggalHariIni);
  const [keputusan, setKeputusan] = useState([]);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [sedangMenyimpan, setSedangMenyimpan] = useState(false);
  const [pesanError, setPesanError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function muatForm() {
      setSedangMemuat(true);
      setPesanError("");
      try {
        const [daftarMeeting, daftarKaryawan, dataTindakLanjut] = await Promise.all([
          ambilMeetings({}, { signal: controller.signal }),
          ambilKaryawan({ signal: controller.signal }),
          id ? ambilTindakLanjutById(id, { signal: controller.signal }) : null,
        ]);
        if (controller.signal.aborted) return;
        setMeetings(daftarMeeting);
        setEmployees(daftarKaryawan);
        setDataAwal(dataTindakLanjut);
        setMeeting(String(
          dataTindakLanjut
            ? dataTindakLanjut.meetingId ?? ""
            : daftarMeeting[0]?.id ?? "",
        ));
        setTindakLanjut(dataTindakLanjut?.judul ?? "");
        setPic(String(
          dataTindakLanjut
            ? dataTindakLanjut.assigneeId ?? ""
            : daftarKaryawan[0]?.id ?? "",
        ));
        setTenggat(dataTindakLanjut?.tenggat ?? tanggalHariIni());
        setKeputusan(dataTindakLanjut?.keputusan ?? []);
      } catch (error) {
        if (!controller.signal.aborted) {
          setPesanError(error instanceof Error ? error.message : "Data form tidak dapat dimuat.");
        }
      } finally {
        if (!controller.signal.aborted) setSedangMemuat(false);
      }
    }
    muatForm();
    return () => controller.abort();
  }, [id]);

  const kembaliKeDaftar = () => navigate(ruteSekretaris.tindakLanjut);

  const simpan = async (event) => {
    event.preventDefault();
    setSedangMenyimpan(true);
    setPesanError("");
    try {
      await simpanTindakLanjut({
        meetingId: meeting,
        judul: tindakLanjut.trim(),
        assigneeId: pic,
        tenggat,
        keputusan,
      }, id ?? null);
    } catch (error) {
      setPesanError(
        error instanceof Error
          ? `Tindak lanjut tidak dapat disimpan: ${error.message}`
          : "Tindak lanjut tidak dapat disimpan.",
      );
      return;
    } finally {
      setSedangMenyimpan(false);
    }
    navigate(ruteSekretaris.tindakLanjut);
  };

  const meetingTerpilih = meetings.find((item) => String(item.id) === meeting);
  const pilihanAgenda = meetingTerpilih?.agenda ?? [];
  const handleKeputusanChange = (item, checked) => {
    setKeputusan((current) =>
      checked ? [...current, item] : current.filter((value) => value !== item),
    );
  };

  if (sedangMemuat) {
    return (
      <Box role="status" sx={{ p: 3, color: WARNA.teksRedup }}>
        Memuat data tindak lanjut...
      </Box>
    );
  }
  if (isEdit && !dataAwal) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography component="h1" sx={{ fontSize: 20, fontWeight: 700 }}>
          {pesanError ? "Tindak lanjut tidak dapat dimuat" : "Tindak lanjut tidak ditemukan"}
        </Typography>
        {pesanError && <Typography role="alert" sx={{ mt: 1 }}>{pesanError}</Typography>}
        <Button onClick={kembaliKeDaftar}>Kembali ke daftar tindak lanjut</Button>
      </Box>
    );
  }

  return (
    <ThemeProvider theme={sipemaTheme}>
      <Box sx={{ maxWidth: "1400px", width: "100%", margin: "0 auto", paddingBottom: 4 }}>
        <Box sx={{ mb: 2 }}>
          <Button
            onClick={kembaliKeDaftar}
            startIcon={<ArrowBackIcon />}
            sx={{
              textTransform: "none",
              color: "#4b5563",
              fontWeight: 600,
              fontSize: 14,
              padding: 0,
              "&:hover": { backgroundColor: "transparent", color: WARNA.ungu },
            }}
          >
            Kembali ke daftar tindak lanjut
          </Button>
        </Box>

        <Box sx={{ mb: 3 }}>
          <Typography variant="h5" sx={{ fontWeight: "bold", color: WARNA.teksGelap, mb: 0.5 }}>
            {isEdit ? "Ubah tindak lanjut" : "Form tindak lanjut"}
          </Typography>
          <Typography variant="body2" sx={{ color: "#6b7280" }}>
            Buat tindak lanjut dari hasil meeting dan tentukan PIC-nya.
          </Typography>
        </Box>

        <Box
          component="form"
          onSubmit={simpan}
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1.4fr) minmax(280px, 1fr)" },
            gap: 1.5,
            alignItems: "start",
          }}
        >
          <Card
            elevation={0}
            sx={{
              borderRadius: 3,
              padding: 3,
              border: `1px solid ${WARNA.garis}`,
              backgroundColor: "#ffffff",
              boxShadow: "0 1px 3px rgba(30, 20, 48, 0.02)",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
              <Box>
                <Typography sx={{ fontSize: 13, fontWeight: 600, color: WARNA.teksGelap, mb: 1 }}>
                  Dari meeting
                </Typography>
                <TextField
                  select
                  fullWidth
                  size="small"
                  value={meeting}
                  onChange={(event) => {
                    setMeeting(event.target.value);
                    setKeputusan([]);
                  }}
                  slotProps={{ select: { sx: { borderRadius: 2, fontSize: 14 } } }}
                  disabled={meetings.length === 0}
                  helperText={meetings.length === 0 ? "Belum ada meeting di database." : undefined}
                >
                  {meetings.map((item) => (
                    <MenuItem key={item.id} value={String(item.id)}>{item.kode} {item.judul}</MenuItem>
                  ))}
                </TextField>
              </Box>

              <Box>
                <Typography sx={{ fontSize: 13, fontWeight: 600, color: WARNA.teksGelap, mb: 1 }}>
                  Tindak lanjut
                </Typography>
                <TextField
                  multiline
                  rows={3}
                  fullWidth
                  size="small"
                  required
                  value={tindakLanjut}
                  onChange={(event) => setTindakLanjut(event.target.value)}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2, fontSize: 14 } }}
                />
              </Box>

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 7 }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, color: WARNA.teksGelap, mb: 1 }}>
                    PIC
                  </Typography>
                  <TextField
                    select
                    fullWidth
                    size="small"
                    value={pic}
                    onChange={(event) => setPic(event.target.value)}
                    slotProps={{ select: { sx: { borderRadius: 2, fontSize: 14 } } }}
                    disabled={employees.length === 0}
                    helperText={employees.length === 0 ? "Belum ada karyawan aktif di database." : undefined}
                  >
                    {employees.map((employee) => (
                      <MenuItem key={employee.id} value={String(employee.id)}>{employee.nama}</MenuItem>
                    ))}
                  </TextField>
                  <Typography sx={{ fontSize: 11, color: "#9ca3af", mt: 0.8 }}>
                    Penanggung jawab yang akan menjalankan dan memperbarui tindak lanjut ini.
                  </Typography>
                </Grid>
                <Grid size={{ xs: 12, sm: 5 }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, color: WARNA.teksGelap, mb: 1 }}>
                    Tenggat
                  </Typography>
                  <TextField
                    type="date"
                    fullWidth
                    size="small"
                    required
                    value={tenggat}
                    onChange={(event) => setTenggat(event.target.value)}
                    slotProps={{ inputLabel: { shrink: true } }}
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2, fontSize: 14 } }}
                  />
                </Grid>
              </Grid>
            </Box>

            {pesanError && (
              <Typography role="alert" sx={{ mt: 2, color: WARNA.bahaya, fontSize: 12 }}>
                {pesanError}
              </Typography>
            )}
            <Box
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 1.5,
                mt: 4,
                pt: 2,
                borderTop: `1px solid ${WARNA.garis}`,
              }}
            >
              <Button type="button" onClick={kembaliKeDaftar} variant="outlined">
                Batal
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={sedangMenyimpan || !meeting || !pic}
              >
                {sedangMenyimpan ? "Menyimpan..." : isEdit ? "Simpan perubahan" : "Simpan tindak lanjut"}
              </Button>
            </Box>
          </Card>

          <Card
            elevation={0}
            sx={{
              borderRadius: 3,
              padding: 3,
              border: `1px solid ${WARNA.garis}`,
              backgroundColor: "#ffffff",
              boxShadow: "0 1px 3px rgba(30, 20, 48, 0.02)",
              height: "100%",
            }}
          >
          <Typography sx={{ fontWeight: 700, fontSize: 15, color: WARNA.teksGelap, mb: 0.5 }}>
            Agenda terkait meeting
            </Typography>
            <Typography sx={{ fontSize: 12, color: "#6b7280", mb: 2 }}>
            Pilih agenda yang menjadi dasar tindak lanjut.
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
            {pilihanAgenda.map((item) => {
              const dipilih = keputusan.includes(item);
                return (
                  <Box
                    key={item}
                    sx={{
                      border: `1px solid ${dipilih ? "#1f2937" : "#e5e7eb"}`,
                      borderRadius: 2,
                      padding: 1.5,
                      backgroundColor: dipilih ? "#f9fafb" : "#ffffff",
                      transition: "all 0.2s",
                    }}
                  >
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={dipilih}
                          onChange={(event) => handleKeputusanChange(item, event.target.checked)}
                          size="small"
                          sx={{ color: "#9ca3af", "&.Mui-checked": { color: "#1f2937" } }}
                        />
                      }
                      label={
                        <Typography sx={{ fontSize: 13, color: WARNA.teksGelap, fontWeight: 500 }}>
                          {item}
                        </Typography>
                      }
                    />
                  </Box>
                );
              })}
              {pilihanAgenda.length === 0 && (
                <Typography sx={{ color: "#6b7280", fontSize: 12 }}>
                  Agenda belum tersedia untuk meeting ini.
                </Typography>
              )}
            </Box>
          </Card>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

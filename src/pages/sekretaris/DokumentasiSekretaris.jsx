import { useMemo, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import CloseIcon from "@mui/icons-material/Close";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import FilterAltOutlinedIcon from "@mui/icons-material/FilterAltOutlined";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";
import LinkIcon from "@mui/icons-material/Link";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import PhotoLibraryOutlinedIcon from "@mui/icons-material/PhotoLibraryOutlined";
import SearchIcon from "@mui/icons-material/Search";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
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
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Popover from "@mui/material/Popover";
import Snackbar from "@mui/material/Snackbar";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { animasiMasuk } from "../../theme/animasi";

const STORAGE_KEY = "sipema_dokumentasi_meeting";
const MAX_FILE_BYTES = 3 * 1024 * 1024;
const MEETINGS_EMPTY = [];

function bacaDokumentasiTersimpan() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch {
    return {};
  }
}

function simpanDokumentasiLokal(data) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function formatTanggalLengkap(tanggalISO) {
  if (!tanggalISO) return "-";
  const date = new Date(`${String(tanggalISO).slice(0, 10)}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return tanggalISO;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function formatBulanTahun(tanggalISO) {
  if (!tanggalISO) return "";
  const date = new Date(`${String(tanggalISO).slice(0, 10)}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function ukuranFileLabel(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${Math.ceil(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function bacaFileSebagaiDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name,
        type: file.type || "application/octet-stream",
        size: file.size,
        url: String(reader.result || ""),
        uploadedAt: new Date().toISOString(),
      });
    reader.onerror = () =>
      reject(new Error(`File "${file.name}" gagal dibaca.`));
    reader.readAsDataURL(file);
  });
}

function unduhSatuFile(file) {
  if (!file?.url) return;
  const link = document.createElement("a");
  link.href = file.url;
  link.download = file.name || "dokumentasi";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function lokasiMeeting(meeting) {
  if (meeting.jenisMeeting === "online") {
    return meeting.linkMeeting || meeting.lokasi || "Online";
  }
  return meeting.lokasi || "Lokasi belum tersedia";
}

export default function DokumentasiSekretaris() {
  const outletContext = useOutletContext() || {};
  const mounted = outletContext.mounted ?? true;
  const meetings = outletContext.meetings ?? MEETINGS_EMPTY;
  const sedangMemuat = outletContext.sedangMemuat ?? false;
  const pesanError = outletContext.pesanError ?? "";
  const muatMeetings = outletContext.muatMeetings;

  const [dokumentasiMap, setDokumentasiMap] = useState(() =>
    bacaDokumentasiTersimpan(),
  );
  const [cari, setCari] = useState("");
  const [filterBulan, setFilterBulan] = useState("semua");
  const [filterJenis, setFilterJenis] = useState("semua");
  const [filterKelengkapan, setFilterKelengkapan] = useState("semua");
  const [filterAnchorEl, setFilterAnchorEl] = useState(null);

  const [menuState, setMenuState] = useState({ anchorEl: null, meeting: null });
  const [detailMeetingId, setDetailMeetingId] = useState(null);
  const [previewFileIndex, setPreviewFileIndex] = useState(0);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadMeetingId, setUploadMeetingId] = useState("");
  const [uploadFiles, setUploadFiles] = useState([]);
  const [uploadError, setUploadError] = useState("");
  const [sedangSimpan, setSedangSimpan] = useState(false);
  const [notifikasi, setNotifikasi] = useState("");
  const fileInputRef = useRef(null);

  const meetingSelesai = useMemo(
    () =>
      meetings
        .filter((item) => item.statusApi === "selesai")
        .sort((a, b) => `${b.tanggalISO}`.localeCompare(`${a.tanggalISO}`)),
    [meetings],
  );

  const opsiBulan = useMemo(() => {
    const map = new Map();
    meetingSelesai.forEach((item) => {
      const key = String(item.tanggalISO || "").slice(0, 7);
      if (key && !map.has(key)) {
        map.set(key, formatBulanTahun(item.tanggalISO));
      }
    });
    return Array.from(map.entries()).map(([value, label]) => ({
      value,
      label,
    }));
  }, [meetingSelesai]);

  const meetingTersaring = useMemo(() => {
    const query = cari.trim().toLocaleLowerCase("id-ID");
    return meetingSelesai.filter((item) => {
      const files = dokumentasiMap[item.id] || [];
      const cocokCari =
        !query ||
        item.judul.toLocaleLowerCase("id-ID").includes(query) ||
        lokasiMeeting(item).toLocaleLowerCase("id-ID").includes(query);
      const cocokBulan =
        filterBulan === "semua" ||
        String(item.tanggalISO || "").startsWith(filterBulan);
      const cocokJenis =
        filterJenis === "semua" || item.jenisMeeting === filterJenis;
      const cocokKelengkapan =
        filterKelengkapan === "semua" ||
        (filterKelengkapan === "ada" && files.length > 0) ||
        (filterKelengkapan === "kosong" && files.length === 0);
      return cocokCari && cocokBulan && cocokJenis && cocokKelengkapan;
    });
  }, [
    cari,
    dokumentasiMap,
    filterBulan,
    filterJenis,
    filterKelengkapan,
    meetingSelesai,
  ]);

  const detailMeeting = useMemo(
    () => meetingSelesai.find((item) => item.id === detailMeetingId) || null,
    [detailMeetingId, meetingSelesai],
  );

  const detailFiles = detailMeeting ? dokumentasiMap[detailMeeting.id] || [] : [];
  const activePreviewFile =
    detailFiles[previewFileIndex] || detailFiles[0] || null;
  const filterAktifTambahan =
    filterJenis !== "semua" || filterKelengkapan !== "semua";

  const bukaDetail = (meeting) => {
    setDetailMeetingId(meeting.id);
    setPreviewFileIndex(0);
  };

  const bukaDialogUpload = (meetingIdPrefill = "") => {
    const defaultId =
      meetingIdPrefill || (meetingSelesai[0] ? String(meetingSelesai[0].id) : "");
    setUploadMeetingId(String(defaultId));
    setUploadFiles([]);
    setUploadError("");
    setUploadOpen(true);
  };

  const pilihFileUpload = (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;

    const terlaluBesar = files.find((file) => file.size > MAX_FILE_BYTES);
    if (terlaluBesar) {
      setUploadError(
        `Ukuran file "${terlaluBesar.name}" melebihi batas maksimal 3 MB.`,
      );
      return;
    }

    setUploadError("");
    setUploadFiles((prev) => [...prev, ...files]);
  };

  const simpanUpload = async (event) => {
    event.preventDefault();
    if (!uploadMeetingId) {
      setUploadError("Pilih meeting terlebih dahulu.");
      return;
    }
    if (!uploadFiles.length) {
      setUploadError("Pilih minimal satu file dokumentasi.");
      return;
    }

    setSedangSimpan(true);
    setUploadError("");
    try {
      const hasil = await Promise.all(uploadFiles.map(bacaFileSebagaiDataUrl));
      const berikutnya = {
        ...dokumentasiMap,
        [uploadMeetingId]: [
          ...(dokumentasiMap[uploadMeetingId] || []),
          ...hasil,
        ],
      };
      simpanDokumentasiLokal(berikutnya);
      setDokumentasiMap(berikutnya);
      setUploadOpen(false);
      setUploadFiles([]);
      setNotifikasi(`${hasil.length} file dokumentasi berhasil disimpan.`);
    } catch (error) {
      setUploadError(
        error instanceof Error
          ? error.message
          : "Dokumentasi gagal disimpan ke penyimpanan lokal.",
      );
    } finally {
      setSedangSimpan(false);
    }
  };

  const hapusFile = (meetingId, fileId) => {
    const daftarBaru = (dokumentasiMap[meetingId] || []).filter(
      (item) => item.id !== fileId,
    );
    const berikutnya = { ...dokumentasiMap, [meetingId]: daftarBaru };
    if (!daftarBaru.length) delete berikutnya[meetingId];
    try {
      simpanDokumentasiLokal(berikutnya);
      setDokumentasiMap(berikutnya);
      setPreviewFileIndex(0);
      setNotifikasi("File dokumentasi dihapus.");
    } catch {
      setNotifikasi("Gagal memperbarui penyimpanan dokumentasi.");
    }
  };

  const downloadSemua = (meeting) => {
    const files = dokumentasiMap[meeting.id] || [];
    if (!files.length) {
      setNotifikasi("Belum ada file dokumentasi untuk diunduh.");
      return;
    }
    files.forEach((file, index) => {
      window.setTimeout(() => unduhSatuFile(file), index * 150);
    });
    setNotifikasi(`Mengunduh ${files.length} file dokumentasi...`);
  };

  return (
    <Box
      sx={{
        width: "100%",
        minWidth: 0,
        maxWidth: 1400,
        mx: "auto",
        ...(mounted ? animasiMasuk("0ms") : {}),
      }}
    >
      {/* Header Halaman */}
      <Box
        sx={{
          mb: 2.5,
          display: "flex",
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          gap: 2,
          flexWrap: "wrap",
        }}
      >
        <Box>
          <Typography
            component="h1"
            sx={{
              m: 0,
              color: "text.primary",
              fontSize: { xs: 23, md: 28 },
              fontWeight: 800,
              letterSpacing: "-0.8px",
              lineHeight: 1.2,
            }}
          >
            Dokumentasi
          </Typography>
          <Typography
            sx={{
              mt: "8px",
              color: "text.secondary",
              fontSize: 13,
              lineHeight: 1.6,
            }}
          >
            Lihat dan kelola dokumentasi dari meeting yang sudah selesai.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<CloudUploadOutlinedIcon />}
          disabled={!meetingSelesai.length}
          onClick={() => bukaDialogUpload()}
          sx={{
            minHeight: 44,
            px: 2.25,
            bgcolor: "primary.main",
            color: "primary.contrastText",
          }}
        >
          Upload Dokumentasi
        </Button>
      </Box>

      {/* Tab tunggal Dokumentasi Meeting (tanpa Tindak Lanjut) */}
      <Box
        sx={{
          mb: 2,
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Tabs
          value={0}
          aria-label="Kategori dokumentasi"
          sx={{
            minHeight: 44,
            "& .MuiTab-root": {
              minHeight: 44,
              px: 1.5,
              textTransform: "none",
              fontSize: 13,
              fontWeight: 700,
              color: "text.primary",
            },
            "& .MuiTabs-indicator": {
              height: 2,
              bgcolor: "primary.main",
            },
          }}
        >
          <Tab
            icon={<PhotoLibraryOutlinedIcon sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label={
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <span>Dokumentasi Meeting</span>
                <Chip
                  size="small"
                  label={meetingSelesai.length}
                  sx={{
                    height: 20,
                    minWidth: 22,
                    fontSize: 11,
                    fontWeight: 700,
                    bgcolor: "action.hover",
                    color: "text.primary",
                  }}
                />
              </Box>
            }
          />
        </Tabs>
      </Box>

      {/* Area Pencarian & Filter */}
      <Box
        component="section"
        aria-label="Cari dan filter dokumentasi"
        sx={{
          mb: 2.5,
          p: 1.25,
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: "minmax(0, 1fr) 210px auto",
          },
          gap: 1.25,
          alignItems: "center",
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2.5,
          bgcolor: "background.paper",
        }}
      >
        <TextField
          size="small"
          value={cari}
          onChange={(event) => setCari(event.target.value)}
          placeholder="Cari judul meeting..."
          aria-label="Cari judul meeting"
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: "text.secondary", fontSize: 19 }} />
                </InputAdornment>
              ),
            },
          }}
        />

        <TextField
          select
          size="small"
          value={filterBulan}
          onChange={(event) => setFilterBulan(event.target.value)}
          aria-label="Filter tanggal meeting"
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <CalendarMonthOutlinedIcon
                    sx={{ color: "text.secondary", fontSize: 18 }}
                  />
                </InputAdornment>
              ),
            },
          }}
        >
          <MenuItem value="semua">Semua Tanggal</MenuItem>
          {opsiBulan.map((opsi) => (
            <MenuItem key={opsi.value} value={opsi.value}>
              {opsi.label}
            </MenuItem>
          ))}
        </TextField>

        <Button
          variant="outlined"
          startIcon={<FilterAltOutlinedIcon />}
          onClick={(event) => setFilterAnchorEl(event.currentTarget)}
          sx={{
            minHeight: 40,
            px: 2,
            borderColor: filterAktifTambahan ? "primary.main" : "divider",
            color: filterAktifTambahan ? "primary.main" : "text.primary",
          }}
        >
          Filter
        </Button>

        <Popover
          open={Boolean(filterAnchorEl)}
          anchorEl={filterAnchorEl}
          onClose={() => setFilterAnchorEl(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          transformOrigin={{ vertical: "top", horizontal: "right" }}
          slotProps={{
            paper: {
              sx: {
                mt: 1,
                p: 2,
                width: 260,
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 2.5,
              },
            },
          }}
        >
          <Typography
            sx={{ mb: 1.5, color: "text.primary", fontSize: 13, fontWeight: 700 }}
          >
            Filter Dokumentasi
          </Typography>
          <Box sx={{ display: "grid", gap: 1.5 }}>
            <TextField
              select
              size="small"
              label="Jenis meeting"
              value={filterJenis}
              onChange={(event) => setFilterJenis(event.target.value)}
            >
              <MenuItem value="semua">Semua jenis</MenuItem>
              <MenuItem value="offline">Offline</MenuItem>
              <MenuItem value="online">Online</MenuItem>
            </TextField>
            <TextField
              select
              size="small"
              label="Status file"
              value={filterKelengkapan}
              onChange={(event) => setFilterKelengkapan(event.target.value)}
            >
              <MenuItem value="semua">Semua status file</MenuItem>
              <MenuItem value="ada">Sudah ada file</MenuItem>
              <MenuItem value="kosong">Belum ada file</MenuItem>
            </TextField>
            <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
              <Button
                variant="text"
                onClick={() => {
                  setFilterBulan("semua");
                  setFilterJenis("semua");
                  setFilterKelengkapan("semua");
                }}
                sx={{ minHeight: 38 }}
              >
                Reset
              </Button>
              <Button
                variant="contained"
                onClick={() => setFilterAnchorEl(null)}
                sx={{
                  minHeight: 38,
                  bgcolor: "primary.main",
                  color: "primary.contrastText",
                }}
              >
                Terapkan
              </Button>
            </Box>
          </Box>
        </Popover>
      </Box>

      {/* Konten Utama: Loading / Error / Empty / Grid Kartu */}
      {pesanError ? (
        <Box
          role="alert"
          sx={{
            p: 3,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            flexWrap: "wrap",
            border: "1px solid",
            borderColor: "error.main",
            borderRadius: 2.5,
            bgcolor: "background.paper",
          }}
        >
          <Typography sx={{ color: "error.main", fontSize: 13 }}>
            {pesanError}
          </Typography>
          {muatMeetings && (
            <Button
              variant="outlined"
              onClick={muatMeetings}
              sx={{ minHeight: 44 }}
            >
              Coba lagi
            </Button>
          )}
        </Box>
      ) : sedangMemuat ? (
        <Box
          role="status"
          sx={{
            minHeight: 240,
            display: "grid",
            placeItems: "center",
            color: "text.secondary",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <CircularProgress size={20} />
            <Typography sx={{ fontSize: 13 }}>
              Memuat dokumentasi meeting...
            </Typography>
          </Box>
        </Box>
      ) : meetingTersaring.length === 0 ? (
        <Box
          sx={{
            py: 6,
            px: 2,
            textAlign: "center",
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2.5,
            bgcolor: "background.paper",
          }}
        >
          <PhotoLibraryOutlinedIcon
            sx={{ fontSize: 36, color: "text.secondary", mb: 1 }}
          />
          <Typography
            sx={{ color: "text.primary", fontSize: 15, fontWeight: 700 }}
          >
            {meetingSelesai.length === 0
              ? "Belum ada meeting yang selesai"
              : "Dokumentasi meeting tidak ditemukan"}
          </Typography>
          <Typography sx={{ mt: 0.75, color: "text.secondary", fontSize: 13 }}>
            {meetingSelesai.length === 0
              ? "Dokumentasi akan tersedia setelah ada jadwal meeting berstatus Selesai."
              : "Ubah kata kunci pencarian atau filter yang dipilih."}
          </Typography>
        </Box>
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, minmax(0, 1fr))",
              lg: "repeat(3, minmax(0, 1fr))",
            },
            gap: 2,
          }}
        >
          {meetingTersaring.map((meeting) => {
            const files = dokumentasiMap[meeting.id] || [];
            const thumbnail = files.find((file) =>
              String(file.type || "").startsWith("image/"),
            );
            const lokasi = lokasiMeeting(meeting);
            const isOnline = meeting.jenisMeeting === "online";

            return (
              <Card
                key={meeting.id}
                variant="outlined"
                sx={{
                  minWidth: 0,
                  display: "flex",
                  flexDirection: "column",
                  borderColor: "divider",
                  borderRadius: 2.5,
                  bgcolor: "background.paper",
                  overflow: "hidden",
                }}
              >
                {/* Thumbnail & Badge Status */}
                <Box
                  sx={{
                    position: "relative",
                    height: 176,
                    bgcolor: "action.hover",
                    borderBottom: "1px solid",
                    borderColor: "divider",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                  }}
                >
                  <Chip
                    size="small"
                    color="success"
                    icon={<CheckCircleOutlinedIcon />}
                    label="Selesai"
                    sx={{
                      position: "absolute",
                      top: 12,
                      left: 12,
                      zIndex: 1,
                      fontWeight: 700,
                      borderRadius: 1.5,
                    }}
                  />

                  {thumbnail ? (
                    <Box
                      component="img"
                      src={thumbnail.url}
                      alt={`Thumbnail ${meeting.judul}`}
                      sx={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  ) : (
                    <Box
                      sx={{
                        px: 2,
                        textAlign: "center",
                        color: "text.secondary",
                      }}
                    >
                      {files.length ? (
                        <InsertDriveFileOutlinedIcon sx={{ fontSize: 34 }} />
                      ) : (
                        <PhotoLibraryOutlinedIcon sx={{ fontSize: 34 }} />
                      )}
                      <Typography sx={{ mt: 0.75, fontSize: 12, fontWeight: 600 }}>
                        {files.length
                          ? `${files.length} dokumen terlampir`
                          : "Belum ada file dokumentasi"}
                      </Typography>
                    </Box>
                  )}
                </Box>

                {/* Informasi Meeting */}
                <Box sx={{ p: 2, flex: 1 }}>
                  <Typography
                    component="h3"
                    sx={{
                      m: 0,
                      color: "text.primary",
                      fontSize: 15,
                      fontWeight: 800,
                      lineHeight: 1.35,
                    }}
                  >
                    {meeting.judul}
                  </Typography>

                  <Box
                    sx={{
                      mt: 1.25,
                      display: "flex",
                      alignItems: "center",
                      gap: 0.75,
                      color: "text.secondary",
                    }}
                  >
                    <CalendarMonthOutlinedIcon sx={{ fontSize: 16 }} />
                    <Typography sx={{ fontSize: 12 }}>
                      {formatTanggalLengkap(meeting.tanggalISO)}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      mt: 0.65,
                      display: "flex",
                      alignItems: "center",
                      gap: 0.75,
                      color: "text.secondary",
                    }}
                  >
                    {isOnline ? (
                      <LinkIcon sx={{ fontSize: 16 }} />
                    ) : (
                      <LocationOnOutlinedIcon sx={{ fontSize: 16 }} />
                    )}
                    <Typography
                      sx={{
                        fontSize: 12,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {lokasi}
                    </Typography>
                  </Box>
                </Box>

                {/* Footer Kartu: Jumlah File, Lihat Detail, Menu Opsi */}
                <Box
                  sx={{
                    px: 2,
                    py: 1.5,
                    borderTop: "1px solid",
                    borderColor: "divider",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1,
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.75,
                      color: "text.secondary",
                    }}
                  >
                    <ImageOutlinedIcon sx={{ fontSize: 16 }} />
                    <Typography sx={{ fontSize: 12, fontWeight: 600 }}>
                      {files.length} file
                    </Typography>
                  </Box>

                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<VisibilityOutlinedIcon />}
                      onClick={() => bukaDetail(meeting)}
                      sx={{
                        minHeight: 38,
                        px: 1.5,
                        borderColor: "divider",
                        color: "text.primary",
                      }}
                    >
                      Lihat Detail
                    </Button>
                    <IconButton
                      aria-label={`Opsi dokumentasi ${meeting.judul}`}
                      onClick={(event) =>
                        setMenuState({
                          anchorEl: event.currentTarget,
                          meeting,
                        })
                      }
                      sx={{
                        width: 38,
                        height: 38,
                        border: "1px solid",
                        borderColor: "divider",
                        color: "text.primary",
                      }}
                    >
                      <MoreVertIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              </Card>
            );
          })}
        </Box>
      )}

      {/* Menu Opsi Kartu */}
      <Menu
        open={Boolean(menuState.anchorEl)}
        anchorEl={menuState.anchorEl}
        onClose={() => setMenuState({ anchorEl: null, meeting: null })}
      >
        <MenuItem
          onClick={() => {
            const target = menuState.meeting;
            setMenuState({ anchorEl: null, meeting: null });
            if (target) bukaDetail(target);
          }}
        >
          Lihat Detail
        </MenuItem>
        <MenuItem
          onClick={() => {
            const target = menuState.meeting;
            setMenuState({ anchorEl: null, meeting: null });
            if (target) bukaDialogUpload(target.id);
          }}
        >
          Upload Dokumentasi
        </MenuItem>
        <MenuItem
          disabled={
            !menuState.meeting ||
            !(dokumentasiMap[menuState.meeting.id] || []).length
          }
          onClick={() => {
            const target = menuState.meeting;
            setMenuState({ anchorEl: null, meeting: null });
            if (target) downloadSemua(target);
          }}
        >
          Download Semua
        </MenuItem>
      </Menu>

      {/* Modal Detail Dokumentasi */}
      <Dialog
        open={Boolean(detailMeeting)}
        onClose={() => setDetailMeetingId(null)}
        maxWidth="sm"
        fullWidth
        aria-labelledby="detail-dokumentasi-title"
      >
        {detailMeeting && (
          <>
            <DialogTitle
              id="detail-dokumentasi-title"
              sx={{
                pr: 6,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontSize: 16,
                fontWeight: 800,
              }}
            >
              <span>Detail Dokumentasi</span>
              <IconButton
                aria-label="Tutup detail dokumentasi"
                onClick={() => setDetailMeetingId(null)}
                sx={{ color: "text.secondary" }}
              >
                <CloseIcon />
              </IconButton>
            </DialogTitle>

            <DialogContent dividers sx={{ borderColor: "divider" }}>
              {/* Preview Utama */}
              <Box
                sx={{
                  mb: 2,
                  height: 220,
                  borderRadius: 2,
                  border: "1px solid",
                  borderColor: "divider",
                  bgcolor: "action.hover",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                {activePreviewFile ? (
                  String(activePreviewFile.type || "").startsWith("image/") ? (
                    <Box
                      component="img"
                      src={activePreviewFile.url}
                      alt={activePreviewFile.name}
                      sx={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  ) : (
                    <Box sx={{ p: 2, textAlign: "center" }}>
                      <InsertDriveFileOutlinedIcon
                        sx={{ fontSize: 40, color: "text.secondary" }}
                      />
                      <Typography
                        sx={{
                          mt: 1,
                          color: "text.primary",
                          fontSize: 13,
                          fontWeight: 700,
                        }}
                      >
                        {activePreviewFile.name}
                      </Typography>
                      <Typography
                        sx={{ color: "text.secondary", fontSize: 11, mb: 1.5 }}
                      >
                        {ukuranFileLabel(activePreviewFile.size)}
                      </Typography>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<DownloadOutlinedIcon />}
                        onClick={() => unduhSatuFile(activePreviewFile)}
                        sx={{ minHeight: 38 }}
                      >
                        Unduh File
                      </Button>
                    </Box>
                  )
                ) : (
                  <Box sx={{ p: 2, textAlign: "center" }}>
                    <PhotoLibraryOutlinedIcon
                      sx={{ fontSize: 38, color: "text.secondary" }}
                    />
                    <Typography
                      sx={{
                        mt: 1,
                        mb: 1.5,
                        color: "text.secondary",
                        fontSize: 12,
                      }}
                    >
                      Belum ada file dokumentasi untuk meeting ini.
                    </Typography>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<CloudUploadOutlinedIcon />}
                      onClick={() => {
                        const targetId = detailMeeting.id;
                        setDetailMeetingId(null);
                        bukaDialogUpload(targetId);
                      }}
                      sx={{ minHeight: 38 }}
                    >
                      Upload Dokumentasi
                    </Button>
                  </Box>
                )}
              </Box>

              {/* Info Meeting */}
              <Typography
                sx={{ color: "text.primary", fontSize: 17, fontWeight: 800 }}
              >
                {detailMeeting.judul}
              </Typography>
              <Box
                sx={{
                  mt: 1,
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 2,
                  color: "text.secondary",
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                  <CalendarMonthOutlinedIcon sx={{ fontSize: 16 }} />
                  <Typography sx={{ fontSize: 12 }}>
                    {formatTanggalLengkap(detailMeeting.tanggalISO)}
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                  {detailMeeting.jenisMeeting === "online" ? (
                    <LinkIcon sx={{ fontSize: 16 }} />
                  ) : (
                    <LocationOnOutlinedIcon sx={{ fontSize: 16 }} />
                  )}
                  <Typography sx={{ fontSize: 12 }}>
                    {lokasiMeeting(detailMeeting)}
                  </Typography>
                </Box>
              </Box>

              {/* Daftar / Galeri File Dokumentasi */}
              <Box sx={{ mt: 2.5 }}>
                <Box
                  sx={{
                    mb: 1.25,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1,
                  }}
                >
                  <Typography
                    sx={{ color: "text.primary", fontSize: 13, fontWeight: 800 }}
                  >
                    File Dokumentasi ({detailFiles.length})
                  </Typography>
                  <Button
                    size="small"
                    variant="text"
                    startIcon={<CloudUploadOutlinedIcon />}
                    onClick={() => {
                      const targetId = detailMeeting.id;
                      setDetailMeetingId(null);
                      bukaDialogUpload(targetId);
                    }}
                    sx={{ minHeight: 36 }}
                  >
                    Tambah File
                  </Button>
                </Box>

                {detailFiles.length > 0 && (
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fill, minmax(112px, 1fr))",
                      gap: 1.25,
                    }}
                  >
                    {detailFiles.map((file, index) => {
                      const isImage = String(file.type || "").startsWith(
                        "image/",
                      );
                      const terpilih = index === previewFileIndex;
                      return (
                        <Box
                          key={file.id}
                          sx={{
                            position: "relative",
                            borderRadius: 1.5,
                            overflow: "hidden",
                            border: "2px solid",
                            borderColor: terpilih ? "primary.main" : "divider",
                            bgcolor: "action.hover",
                            cursor: "pointer",
                          }}
                          onClick={() => setPreviewFileIndex(index)}
                        >
                          <Box
                            sx={{
                              height: 74,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              overflow: "hidden",
                            }}
                          >
                            {isImage ? (
                              <Box
                                component="img"
                                src={file.url}
                                alt={file.name}
                                sx={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                  display: "block",
                                }}
                              />
                            ) : (
                              <InsertDriveFileOutlinedIcon
                                sx={{ fontSize: 28, color: "text.secondary" }}
                              />
                            )}
                          </Box>
                          <Box
                            sx={{
                              px: 0.75,
                              py: 0.5,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: 0.5,
                              bgcolor: "background.paper",
                              borderTop: "1px solid",
                              borderColor: "divider",
                            }}
                          >
                            <Typography
                              sx={{
                                fontSize: 10,
                                fontWeight: 600,
                                color: "text.primary",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                              title={file.name}
                            >
                              {file.name}
                            </Typography>
                            <IconButton
                              size="small"
                              aria-label={`Hapus ${file.name}`}
                              onClick={(event) => {
                                event.stopPropagation();
                                hapusFile(detailMeeting.id, file.id);
                              }}
                              sx={{ p: 0.25, color: "text.secondary" }}
                            >
                              <DeleteOutlinedIcon sx={{ fontSize: 15 }} />
                            </IconButton>
                          </Box>
                        </Box>
                      );
                    })}
                  </Box>
                )}
              </Box>
            </DialogContent>

            <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
              <Button
                variant="outlined"
                startIcon={<DownloadOutlinedIcon />}
                disabled={!detailFiles.length}
                onClick={() => downloadSemua(detailMeeting)}
                sx={{
                  minHeight: 42,
                  borderColor: "divider",
                  color: "text.primary",
                }}
              >
                Download Semua
              </Button>
              <Button
                variant="contained"
                onClick={() => setDetailMeetingId(null)}
                sx={{
                  minHeight: 42,
                  px: 2.5,
                  bgcolor: "primary.main",
                  color: "primary.contrastText",
                }}
              >
                Tutup
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Modal Upload Dokumentasi */}
      <Dialog
        open={uploadOpen}
        onClose={() => !sedangSimpan && setUploadOpen(false)}
        maxWidth="sm"
        fullWidth
        aria-labelledby="upload-dokumentasi-title"
      >
        <Box component="form" onSubmit={simpanUpload}>
          <DialogTitle
            id="upload-dokumentasi-title"
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: 16,
              fontWeight: 800,
            }}
          >
            <span>Upload Dokumentasi</span>
            <IconButton
              aria-label="Tutup dialog upload"
              disabled={sedangSimpan}
              onClick={() => setUploadOpen(false)}
              sx={{ color: "text.secondary" }}
            >
              <CloseIcon />
            </IconButton>
          </DialogTitle>

          <DialogContent
            dividers
            sx={{ borderColor: "divider", display: "grid", gap: 2 }}
          >
            <TextField
              select
              label="Meeting Selesai"
              size="small"
              value={uploadMeetingId}
              onChange={(event) => {
                setUploadMeetingId(event.target.value);
                setUploadError("");
              }}
              fullWidth
            >
              {meetingSelesai.map((item) => (
                <MenuItem key={item.id} value={String(item.id)}>
                  {item.judul} ({formatTanggalLengkap(item.tanggalISO)})
                </MenuItem>
              ))}
            </TextField>

            <Box
              sx={{
                p: 3,
                textAlign: "center",
                border: "1px dashed",
                borderColor: "divider",
                borderRadius: 2,
                bgcolor: "action.hover",
              }}
            >
              <CloudUploadOutlinedIcon
                sx={{ fontSize: 32, color: "text.secondary" }}
              />
              <Typography
                sx={{ mt: 1, color: "text.primary", fontSize: 13, fontWeight: 700 }}
              >
                Pilih foto atau file dokumentasi meeting
              </Typography>
              <Typography sx={{ mt: 0.5, mb: 1.5, color: "text.secondary", fontSize: 11 }}>
                JPG, PNG, WEBP, PDF, DOC/DOCX, PPT/PPTX · Maksimal 3 MB per file
              </Typography>
              <Button
                variant="outlined"
                onClick={() => fileInputRef.current?.click()}
                sx={{
                  minHeight: 40,
                  borderColor: "divider",
                  color: "text.primary",
                }}
              >
                Pilih File
              </Button>
              <input
                ref={fileInputRef}
                hidden
                multiple
                type="file"
                accept="image/*,.pdf,.doc,.docx,.ppt,.pptx"
                onChange={pilihFileUpload}
              />
            </Box>

            {uploadFiles.length > 0 && (
              <Box sx={{ display: "grid", gap: 0.75 }}>
                <Typography
                  sx={{ color: "text.primary", fontSize: 12, fontWeight: 700 }}
                >
                  File dipilih ({uploadFiles.length})
                </Typography>
                {uploadFiles.map((file, index) => (
                  <Box
                    key={`${file.name}-${index}`}
                    sx={{
                      px: 1.25,
                      py: 0.75,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 1,
                      border: "1px solid",
                      borderColor: "divider",
                      borderRadius: 1.5,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 12,
                        color: "text.primary",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {file.name} ({ukuranFileLabel(file.size)})
                    </Typography>
                    <IconButton
                      size="small"
                      aria-label={`Hapus ${file.name} dari antrean`}
                      onClick={() =>
                        setUploadFiles((prev) =>
                          prev.filter((_, idx) => idx !== index),
                        )
                      }
                    >
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </Box>
                ))}
              </Box>
            )}

            {uploadError && (
              <Typography role="alert" sx={{ color: "error.main", fontSize: 12 }}>
                {uploadError}
              </Typography>
            )}
          </DialogContent>

          <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
            <Button
              type="button"
              variant="outlined"
              disabled={sedangSimpan}
              onClick={() => setUploadOpen(false)}
              sx={{
                minHeight: 42,
                borderColor: "divider",
                color: "text.primary",
              }}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={sedangSimpan || !uploadFiles.length}
              sx={{
                minHeight: 42,
                px: 2.5,
                bgcolor: "primary.main",
                color: "primary.contrastText",
              }}
            >
              {sedangSimpan ? "Menyimpan..." : "Simpan Dokumentasi"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Snackbar
        open={Boolean(notifikasi)}
        autoHideDuration={3500}
        message={notifikasi}
        onClose={() => setNotifikasi("")}
      />
    </Box>
  );
}

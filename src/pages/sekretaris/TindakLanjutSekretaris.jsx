import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import SearchIcon from "@mui/icons-material/Search";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { ambilTindakLanjut } from "../../api/followUpApi";
import {
  detailTindakLanjutSekretarisPath,
  ruteSekretaris,
  ubahTindakLanjutSekretarisPath,
} from "../../router/rute";

const statusTersedia = ["Semua", "Belum dimulai", "Proses", "Selesai"];

function warnaStatusChip(status) {
  if (status === "Selesai") return "success";
  if (status === "Proses") return "info";
  return "warning";
}

function formatTanggal(tanggal) {
  if (!tanggal) return "-";
  const [tahun, bulan, hari] = tanggal.split("-");
  const namaBulan = {
    "01": "Jan",
    "02": "Feb",
    "03": "Mar",
    "04": "Apr",
    "05": "Mei",
    "06": "Jun",
    "07": "Jul",
    "08": "Agu",
    "09": "Sep",
    "10": "Okt",
    "11": "Nov",
    "12": "Des",
  };
  return `${Number(hari)} ${namaBulan[bulan] ?? bulan} ${tahun}`;
}

const gayaFilterSelect = {
  width: { xs: "100%", sm: "fit-content" },
  "& .MuiOutlinedInput-root": {
    height: 38,
    minWidth: 145,
    width: { xs: "100%", sm: "fit-content" },
    borderRadius: "8px",
    backgroundColor: "background.paper",
  },
  "& .MuiSelect-select.MuiOutlinedInput-input": {
    py: "8px",
    pl: "12px",
    pr: "36px",
    fontSize: 12,
    fontWeight: 600,
    color: "text.primary",
  },
  "& .MuiSelect-icon": {
    right: 10,
    color: "text.secondary",
  },
};

export default function TindakLanjutSekretaris() {
  const navigate = useNavigate();
  const [daftar, setDaftar] = useState([]);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [pesanError, setPesanError] = useState("");
  const [percobaan, setPercobaan] = useState(0);
  const [cari, setCari] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua");
  const [filterPic, setFilterPic] = useState("Semua PIC");
  const [filterMeeting, setFilterMeeting] = useState("Semua meeting");

  useEffect(() => {
    const controller = new AbortController();
    setSedangMemuat(true);
    setPesanError("");
    ambilTindakLanjut({ signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setDaftar(data);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setPesanError(
            error instanceof Error
              ? error.message
              : "Data tindak lanjut tidak dapat dimuat.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setSedangMemuat(false);
      });
    return () => controller.abort();
  }, [percobaan]);

  const muatUlang = () => setPercobaan((nilai) => nilai + 1);
  const daftarPIC = [...new Set(daftar.map((item) => item.pic))];
  const daftarMeeting = [...new Set(daftar.map((item) => item.meeting))];
  const daftarTersaring = useMemo(() => {
    const kataKunci = cari.trim().toLowerCase();
    return daftar.filter((item) => {
      const cocokStatus =
        filterStatus === "Semua" || item.status === filterStatus;
      const cocokPic = filterPic === "Semua PIC" || item.pic === filterPic;
      const cocokMeeting =
        filterMeeting === "Semua meeting" || item.meeting === filterMeeting;
      const cocokCari =
        !kataKunci ||
        item.judul.toLowerCase().includes(kataKunci) ||
        item.kode.toLowerCase().includes(kataKunci) ||
        item.meeting.toLowerCase().includes(kataKunci) ||
        item.pic.toLowerCase().includes(kataKunci);
      return cocokStatus && cocokPic && cocokMeeting && cocokCari;
    });
  }, [cari, daftar, filterMeeting, filterPic, filterStatus]);

  return (
    <Box sx={{ maxWidth: "1400px", width: "100%", mx: "auto", pb: 4 }}>
      <Box
        component="header"
        sx={{
          mb: "24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "20px",
          flexWrap: "wrap",
        }}
      >
        <Box sx={{ minWidth: 0 }}>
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
            Daftar tindak lanjut
          </Typography>
          <Typography
            sx={{
              mt: "8px",
              color: "text.secondary",
              fontSize: 13,
              lineHeight: 1.6,
            }}
          >
            Buat, ubah, dan pantau tindak lanjut beserta PIC.
          </Typography>
        </Box>
        <Button
          onClick={() => navigate(ruteSekretaris.tindakLanjutBaru)}
          variant="contained"
          startIcon={<AddIcon />}
          sx={{
            minHeight: 44,
            bgcolor: "primary.main",
            color: "primary.contrastText",
          }}
        >
          Buat tindak lanjut
        </Button>
      </Box>

      <Card
        elevation={0}
        sx={{
          minWidth: 0,
          p: { xs: "16px 12px", md: "22px" },
          border: "1px solid",
          borderColor: "divider",
          borderRadius: "12px",
          backgroundColor: "background.paper",
          boxShadow: "0 1px 3px rgba(9, 24, 39, 0.04)",
        }}
      >
        <Box
          sx={{
            display: "flex",
            gap: 1.25,
            mb: "18px",
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          {statusTersedia.map((status) => {
            const aktif = filterStatus === status;
            const jumlah =
              status === "Semua"
                ? daftar.length
                : daftar.filter((item) => item.status === status).length;
            return (
              <Button
                key={status}
                onClick={() => setFilterStatus(status)}
                sx={{
                  minHeight: 36,
                  borderRadius: "20px",
                  px: 2,
                  py: 0.75,
                  fontSize: 12,
                  fontWeight: 700,
                  bgcolor: aktif ? "primary.main" : "action.hover",
                  color: aktif ? "primary.contrastText" : "text.primary",
                  "&:hover": {
                    bgcolor: aktif ? "primary.main" : "action.selected",
                  },
                }}
              >
                {status}
                <Box component="span" sx={{ ml: 0.75, opacity: 0.85 }}>
                  {jumlah}
                </Box>
              </Button>
            );
          })}
        </Box>

        <Box
          aria-label="Cari dan filter tindak lanjut"
          sx={{
            mb: "20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <TextField
            size="small"
            value={cari}
            onChange={(event) => setCari(event.target.value)}
            placeholder="Cari tindak lanjut"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ fontSize: 18, color: "text.secondary" }} />
                  </InputAdornment>
                ),
              },
              htmlInput: { "aria-label": "Cari tindak lanjut" },
            }}
            sx={{
              width: "100%",
              maxWidth: { xs: "none", sm: 280 },
              "& .MuiOutlinedInput-root": {
                height: 38,
                borderRadius: "8px",
                backgroundColor: "background.paper",
              },
              "& .MuiOutlinedInput-input": {
                py: "8px",
                px: "12px",
                fontSize: 12,
                color: "text.primary",
              },
              "& .MuiInputAdornment-root": {
                mr: "4px",
              },
            }}
          />

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              width: { xs: "100%", sm: "auto" },
              flexWrap: "wrap",
            }}
          >
            <TextField
              select
              size="small"
              value={filterPic}
              onChange={(event) => setFilterPic(event.target.value)}
              slotProps={{
                select: {
                  IconComponent: KeyboardArrowDownIcon,
                  "aria-label": "Filter PIC",
                },
              }}
              sx={gayaFilterSelect}
            >
              <MenuItem value="Semua PIC">Semua PIC</MenuItem>
              {daftarPIC.map((pic) => (
                <MenuItem key={pic} value={pic}>
                  {pic}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              size="small"
              value={filterMeeting}
              onChange={(event) => setFilterMeeting(event.target.value)}
              slotProps={{
                select: {
                  IconComponent: KeyboardArrowDownIcon,
                  "aria-label": "Filter meeting",
                },
              }}
              sx={gayaFilterSelect}
            >
              <MenuItem value="Semua meeting">Semua meeting</MenuItem>
              {daftarMeeting.map((meeting) => (
                <MenuItem key={meeting} value={meeting}>
                  {meeting}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: "action.hover" }}>
                <TableCell sx={{ fontWeight: 700, color: "text.secondary", fontSize: 12 }}>
                  Tindak lanjut
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: 700, color: "text.secondary", fontSize: 12 }}>
                  PIC
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: 700, color: "text.secondary", fontSize: 12 }}>
                  Tenggat
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: 700, color: "text.secondary", fontSize: 12 }}>
                  Status
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: 700, color: "text.secondary", fontSize: 12 }}>
                  Aksi
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sedangMemuat ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 4, color: "text.secondary" }}>
                    Memuat tindak lanjut...
                  </TableCell>
                </TableRow>
              ) : pesanError ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                    <Typography role="alert" sx={{ mb: 1, color: "error.main" }}>
                      {pesanError}
                    </Typography>
                    <Button onClick={muatUlang} variant="outlined" sx={{ minHeight: 40 }}>
                      Coba lagi
                    </Button>
                  </TableCell>
                </TableRow>
              ) : (
                daftarTersaring.map((item) => (
                  <TableRow
                    key={item.id}
                    sx={{ "&:hover": { backgroundColor: "action.hover" } }}
                  >
                    <TableCell>
                      <Typography
                        sx={{ fontWeight: 700, fontSize: 13, color: "text.primary", mb: 0.5 }}
                      >
                        {item.judul}
                      </Typography>
                      <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
                        {item.kode} · {item.meeting}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 1.25,
                        }}
                      >
                        <Avatar
                          sx={{
                            width: 28,
                            height: 28,
                            fontSize: 11,
                            bgcolor: "primary.main",
                            color: "primary.contrastText",
                            fontWeight: 700,
                          }}
                        >
                          {item.pic
                            .split(" ")
                            .slice(0, 2)
                            .map((bagian) => bagian[0])
                            .join("")}
                        </Avatar>
                        <Typography sx={{ fontSize: 13, color: "text.primary", fontWeight: 500 }}>
                          {item.pic}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="center" sx={{ fontSize: 13, color: "text.secondary" }}>
                      {formatTanggal(item.tenggat)}
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={item.status}
                        color={warnaStatusChip(item.status)}
                        variant={item.status === "Selesai" ? "filled" : "outlined"}
                        size="small"
                        sx={{
                          fontWeight: 600,
                          fontSize: 12,
                          borderRadius: "16px",
                          height: 26,
                        }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: "flex", justifyContent: "center", gap: 1 }}>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<VisibilityOutlinedIcon />}
                          onClick={() =>
                            navigate(detailTindakLanjutSekretarisPath(item.id))
                          }
                          sx={{
                            minHeight: 36,
                            borderColor: "divider",
                            color: "text.primary",
                            borderRadius: "8px",
                            fontSize: 12,
                            fontWeight: 600,
                            px: 1.5,
                            "&:hover": {
                              borderColor: "primary.main",
                              bgcolor: "action.hover",
                            },
                          }}
                        >
                          Lihat
                        </Button>
                        {!item.minuteDecisionId && (
                          <Button
                            variant="outlined"
                            size="small"
                            startIcon={<EditOutlinedIcon />}
                            onClick={() =>
                              navigate(ubahTindakLanjutSekretarisPath(item.id))
                            }
                            sx={{
                              minHeight: 36,
                              borderColor: "divider",
                              color: "text.primary",
                              borderRadius: "8px",
                              fontSize: 12,
                              fontWeight: 600,
                              px: 1.5,
                              "&:hover": {
                                borderColor: "primary.main",
                                bgcolor: "action.hover",
                              },
                            }}
                          >
                            Ubah
                          </Button>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
              {!sedangMemuat && !pesanError && daftarTersaring.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 4, color: "text.secondary" }}>
                    Tidak ada tindak lanjut yang cocok.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
}

import { useEffect, useState } from "react";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import SearchIcon from "@mui/icons-material/Search";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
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
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { useNavigate, useOutletContext } from "react-router-dom";
import { ambilMeetings } from "../../api/meetingApi";
import { detailMeetingKaryawanPath } from "../../router/rute";
import { animasiMasuk } from "../../theme/animasi";

const OPSI_STATUS = [
  "Semua status",
  "Dijadwalkan",
  "Berlangsung",
  "Selesai",
];

function BadgeStatus({ status }) {
  const theme = useTheme();
  const dark = theme.palette.mode === "dark";
  const isSelesai = status === "Selesai";
  const isBerlangsung = status === "Berlangsung";

  let background = dark ? "#193C55" : "#EAF2F8";
  let color = dark ? "#B8DDF4" : "#214E78";
  let borderColor = dark ? "#5E9BBE" : "#B8D3EA";

  if (isSelesai) {
    background = dark ? "#1B4333" : "#ecfdf5";
    color = dark ? "#A9E4BD" : "#256440";
    borderColor = dark ? "#2FA66A" : "#bbf7d0";
  } else if (isBerlangsung) {
    background = dark ? "#4A3B1A" : "#FFF3CE";
    color = dark ? "#F5D98D" : "#70510B";
    borderColor = dark ? "#D9B760" : "#E6C66A";
  }

  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        px: "14px",
        py: "4px",
        borderRadius: "20px",
        fontSize: "11px",
        fontWeight: 650,
        lineHeight: 1.2,
        whiteSpace: "nowrap",
        background,
        color,
        border: `1px solid ${borderColor}`,
      }}
    >
      {status}
    </Box>
  );
}

export default function JadwalMeetingKaryawan() {
  const navigate = useNavigate();
  const theme = useTheme();
  const dark = theme.palette.mode === "dark";
  const { mounted = true } = useOutletContext() || {};
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cari, setCari] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua status");

  useEffect(() => {
    const controller = new AbortController();
    const statusApi = {
      Dijadwalkan: "terjadwal",
      Berlangsung: "berlangsung",
      Selesai: "selesai",
    }[statusFilter];
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        setMeetings(
          await ambilMeetings(
            { search: cari.trim(), status: statusApi },
            { signal: controller.signal },
          ),
        );
      } catch (requestError) {
        if (requestError?.name !== "AbortError") {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Jadwal meeting tidak dapat dimuat.",
          );
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [cari, statusFilter]);

  return (
    <>
      <Box
        component="header"
        sx={{
          mb: "24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "20px",
          flexWrap: "wrap",
          ...(mounted ? animasiMasuk("0ms") : {}),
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
            Daftar meeting
          </Typography>
          <Typography
            sx={{
              mt: "8px",
              color: "text.secondary",
              fontSize: 13,
              lineHeight: 1.6,
            }}
          >
            Pantau jadwal dan lihat detail meeting yang Anda ikuti.
          </Typography>
        </Box>
      </Box>

      <Box
        component="section"
        aria-label="Daftar jadwal meeting"
        sx={{
          minWidth: 0,
          p: { xs: "16px 12px", md: "22px" },
          border: "1px solid",
          borderColor: "divider",
          borderRadius: "12px",
          backgroundColor: "background.paper",
          boxShadow: "0 1px 3px rgba(9, 24, 39, 0.04)",
          ...(mounted ? animasiMasuk("80ms") : {}),
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            flexWrap: "wrap",
            mb: "20px",
          }}
        >
          <TextField
            size="small"
            value={cari}
            onChange={(event) => setCari(event.target.value)}
            placeholder="cari meeting"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ fontSize: 18, color: "text.secondary" }} />
                  </InputAdornment>
                ),
              },
              htmlInput: { "aria-label": "Cari meeting" },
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
              flexWrap: "wrap",
            }}
          >
            <TextField
              select
              size="small"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              slotProps={{
                select: {
                  IconComponent: KeyboardArrowDownIcon,
                  "aria-label": "Filter status meeting",
                },
              }}
              sx={{
                width: "fit-content",
                "& .MuiOutlinedInput-root": {
                  height: 38,
                  minWidth: 140,
                  width: "fit-content",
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
              }}
            >
              {OPSI_STATUS.map((status) => (
                <MenuItem key={status} value={status}>
                  {status}
                </MenuItem>
              ))}
            </TextField>

            <Chip
              label={`${meetings.length} meeting`}
              variant="outlined"
              sx={{
                height: 38,
                boxSizing: "border-box",
                px: "4px",
                borderColor: "divider",
                borderRadius: "8px",
                bgcolor: "action.hover",
                color: "text.secondary",
                fontSize: 11,
                fontWeight: 600,
              }}
            />
          </Box>
        </Box>

        {error ? (
          <Typography
            role="alert"
            sx={{ py: 4, color: "error.main", textAlign: "center", fontSize: 13 }}
          >
            {error}
          </Typography>
        ) : loading ? (
          <Typography
            role="status"
            sx={{ py: 4, color: "text.secondary", textAlign: "center", fontSize: 13 }}
          >
            Memuat data meeting...
          </Typography>
        ) : meetings.length === 0 ? (
          <Box
            sx={{
              py: "48px",
              px: "20px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
            }}
          >
            <Box
              sx={{
                width: 56,
                height: 56,
                mb: "16px",
                display: "grid",
                placeItems: "center",
                borderRadius: "18px",
                bgcolor: "primary.main",
                color: "primary.contrastText",
              }}
            >
              <CalendarMonthOutlinedIcon />
            </Box>
            <Typography
              sx={{
                color: "text.primary",
                fontSize: 16,
                fontWeight: 700,
                mb: "6px",
              }}
            >
              Meeting tidak ditemukan
            </Typography>
            <Typography
              sx={{
                maxWidth: 400,
                color: "text.secondary",
                fontSize: 12,
                lineHeight: 1.6,
                mb: "16px",
              }}
            >
              {cari || statusFilter !== "Semua status"
                ? "Tidak ada jadwal meeting yang cocok dengan pencarian atau filter."
                : "Belum ada meeting yang melibatkan Anda."}
            </Typography>
            {(cari || statusFilter !== "Semua status") && (
              <Button
                variant="outlined"
                onClick={() => {
                  setCari("");
                  setStatusFilter("Semua status");
                }}
                sx={{
                  minHeight: 40,
                  px: 2,
                  borderColor: "divider",
                  borderRadius: "9px",
                  color: "text.primary",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                Reset pencarian
              </Button>
            )}
          </Box>
        ) : (
          <TableContainer>
            <Table
              aria-label="Tabel daftar meeting karyawan"
              sx={{
                width: "100%",
                minWidth: 820,
                tableLayout: "fixed",
                borderCollapse: "collapse",
                "& thead th": {
                  px: "12px",
                  pt: 0,
                  pb: "12px",
                  borderBottom: "1px solid",
                  borderColor: "divider",
                  color: "text.secondary",
                  fontSize: 10,
                  fontWeight: 750,
                  letterSpacing: "1.1px",
                  textTransform: "uppercase",
                  textAlign: "left",
                  whiteSpace: "nowrap",
                },
                "& thead th:nth-of-type(5), & thead th:last-child": {
                  textAlign: "center",
                },
                "& tbody td": {
                  px: "12px",
                  py: "14px",
                  borderBottom: "1px solid",
                  borderColor: "divider",
                  color: "text.primary",
                  fontSize: 12,
                  verticalAlign: "middle",
                },
                "& tbody tr": { transition: "background-color 140ms ease" },
                "& tbody tr:hover": { backgroundColor: "action.hover" },
                "& tbody tr:last-child td": { borderBottom: "none" },
              }}
            >
              <TableHead>
                <TableRow>
                  <TableCell sx={{ width: "28%" }}>Meeting</TableCell>
                  <TableCell sx={{ width: "17%" }}>Waktu</TableCell>
                  <TableCell sx={{ width: "19%" }}>Lokasi</TableCell>
                  <TableCell sx={{ width: "9%" }}>Peserta</TableCell>
                  <TableCell align="center" sx={{ width: "15%" }}>
                    Status
                  </TableCell>
                  <TableCell align="center" sx={{ width: "12%" }}>
                    Aksi
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {meetings.map((meeting) => (
                  <TableRow key={meeting.id}>
                    <TableCell>
                      <Typography
                        component="div"
                        sx={{
                          color: "text.primary",
                          fontSize: 13,
                          fontWeight: 700,
                          lineHeight: 1.4,
                          overflowWrap: "anywhere",
                        }}
                      >
                        {meeting.judul}
                      </Typography>
                      <Typography
                        component="div"
                        sx={{
                          color: "text.secondary",
                          fontSize: 11,
                          fontWeight: 500,
                          mt: "2px",
                        }}
                      >
                        {meeting.kode}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography
                        component="div"
                        sx={{
                          color: "text.primary",
                          fontSize: 12,
                          fontWeight: 600,
                          lineHeight: 1.3,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {meeting.tanggalLengkap}
                      </Typography>
                      <Typography
                        component="div"
                        sx={{
                          color: "text.secondary",
                          fontSize: 11,
                          mt: "2px",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {meeting.waktu}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: 12,
                          color: "text.primary",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {meeting.lokasi}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography sx={{ fontSize: 12, color: "text.primary" }}>
                        {meeting.peserta ?? meeting.daftarPeserta.length}
                      </Typography>
                    </TableCell>

                    <TableCell align="center">
                      <BadgeStatus
                        status={
                          meeting.statusApi === "terjadwal"
                            ? "Dijadwalkan"
                            : meeting.status
                        }
                      />
                    </TableCell>

                    <TableCell align="center">
                      <Tooltip title="Detail meeting" describeChild>
                        <IconButton
                          aria-label={`Lihat detail meeting ${meeting.judul}`}
                          disableRipple
                          onClick={() =>
                            navigate(detailMeetingKaryawanPath(meeting.id))
                          }
                          sx={{
                            width: 44,
                            height: 44,
                            p: 1,
                            color: dark ? "text.primary" : "#0C1928",
                            backgroundColor: "transparent",
                            "&:hover": {
                              backgroundColor: "transparent",
                              transform: "scale(1.08)",
                            },
                            "&:active": {
                              backgroundColor: "transparent",
                              transform: "scale(0.96)",
                            },
                            "&:focus-visible": {
                              outline: `2px solid ${dark ? "#D9B760" : "#0C1928"}`,
                              outlineOffset: 2,
                            },
                          }}
                        >
                          <VisibilityOutlinedIcon
                            aria-hidden="true"
                            fontSize="small"
                          />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>
    </>
  );
}

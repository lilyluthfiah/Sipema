import { useEffect, useMemo, useState } from "react";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import { alpha, useTheme } from "@mui/material/styles";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CircularProgress from "@mui/material/CircularProgress";
import Chip from "@mui/material/Chip";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { ambilMeetings } from "../../api/meetingApi";
import { ambilTindakLanjut } from "../../api/followUpApi";
import { ambilDaftarNotulen } from "../../api/meetingMinutesApi";
import {
  daftarMeetingSelesai,
  daftarTahunLaporan,
  susunRekapBulanan,
} from "./laporanData.js";

const MEETING_PER_HALAMAN = 6;

function StatusNotulen({ status, theme }) {
  if (status === "finalized") {
    return (
      <Chip
        label="Final"
        size="small"
        sx={{
          height: 24,
          color: theme.palette.mode === "dark" ? "#B9E6CE" : "#276749",
          backgroundColor: alpha(theme.palette.success.main, 0.14),
          fontSize: 12,
          fontWeight: 600,
        }}
      />
    );
  }

  return (
    <Typography
      component="span"
      sx={{ color: theme.palette.text.secondary, fontSize: 12 }}
    >
      Belum ada
    </Typography>
  );
}

function DetailMobile({ label, value }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        sx={{ color: "text.secondary", fontSize: 11, lineHeight: 1.4 }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          mt: 0.25,
          color: "text.primary",
          fontSize: 12,
          lineHeight: 1.45,
          overflowWrap: "anywhere",
        }}
      >
        {value ?? "-"}
      </Typography>
    </Box>
  );
}

function MeetingMobile({ meeting, nomor, statusNotulen, theme }) {
  return (
    <Box
      component="li"
      sx={{
        listStyle: "none",
        px: 2,
        py: 1.5,
        borderBottom: `1px solid ${theme.palette.divider}`,
      }}
    >
      <Typography
        sx={{
          color: theme.palette.text.primary,
          fontSize: 13,
          fontWeight: 700,
          lineHeight: 1.45,
          overflowWrap: "anywhere",
        }}
      >
        {nomor}. {meeting.judul || "-"}
      </Typography>
      <Box
        sx={{
          mt: 1.25,
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: 1.25,
        }}
      >
        <DetailMobile
          label="Jenis"
          value={meeting.jenisMeeting === "online" ? "Online" : "Offline"}
        />
        <DetailMobile label="Lokasi" value={meeting.lokasi} />
        <DetailMobile label="Tanggal" value={meeting.tanggalLengkap} />
        <DetailMobile label="Peserta" value={meeting.peserta} />
        <Box>
          <Typography
            sx={{ color: "text.secondary", fontSize: 11, lineHeight: 1.4 }}
          >
            Notulen
          </Typography>
          <Box sx={{ mt: 0.25 }}>
            <StatusNotulen status={statusNotulen} theme={theme} />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

function RekapMobile({ bulan, nomor, theme }) {
  const ringkasan = [
    ["Total", bulan.total],
    ["Selesai", bulan.selesai],
    ["Dijadwalkan", bulan.dijadwalkan],
    [
      "Tindak lanjut selesai",
      `${bulan.tindakLanjutSelesai} dari ${bulan.tindakLanjutTotal}`,
    ],
  ];

  return (
    <Box
      component="li"
      sx={{
        listStyle: "none",
        px: 2,
        py: 1.5,
        borderBottom: `1px solid ${theme.palette.divider}`,
      }}
    >
      <Typography
        sx={{
          mb: 1,
          color: theme.palette.text.primary,
          fontSize: 13,
          fontWeight: 700,
        }}
      >
        {nomor}. {bulan.label}
      </Typography>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: 1.25,
        }}
      >
        {ringkasan.map(([label, value]) => (
          <DetailMobile key={label} label={label} value={value} />
        ))}
      </Box>
    </Box>
  );
}

export default function LaporanPage() {
  const theme = useTheme();
  const [meetings, setMeetings] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [minutes, setMinutes] = useState([]);
  const [selectedYear, setSelectedYear] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      ambilMeetings({}, { signal: controller.signal }),
      ambilTindakLanjut({ signal: controller.signal }),
      ambilDaftarNotulen({ signal: controller.signal }),
    ])
      .then(([meetingData, followUpData, minuteData]) => {
        if (controller.signal.aborted) return;
        setMeetings(meetingData);
        setFollowUps(followUpData);
        setMinutes(minuteData);
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Data laporan tidak dapat dimuat.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [reloadKey]);

  const tahunTersedia = useMemo(
    () => daftarTahunLaporan(meetings),
    [meetings],
  );
  const tahunAktif = tahunTersedia.includes(selectedYear)
    ? selectedYear
    : tahunTersedia[0] || "";
  const meetingSelesai = useMemo(
    () => daftarMeetingSelesai(meetings, tahunAktif),
    [meetings, tahunAktif],
  );
  const jumlahHalaman = Math.max(
    1,
    Math.ceil(meetingSelesai.length / MEETING_PER_HALAMAN),
  );
  const halamanAktif = Math.min(page, jumlahHalaman);
  const daftarHalaman = meetingSelesai.slice(
    (halamanAktif - 1) * MEETING_PER_HALAMAN,
    halamanAktif * MEETING_PER_HALAMAN,
  );
  const rekapTahunan = useMemo(
    () =>
      susunRekapBulanan(meetings, followUps).filter((bulan) =>
        bulan.key.startsWith(`${tahunAktif}-`),
      ),
    [meetings, followUps, tahunAktif],
  );
  const statusNotulenByMeeting = useMemo(
    () =>
      new Map(
        minutes.map((item) => [
          Number(item.meeting.id),
          item.status,
        ]),
      ),
    [minutes],
  );
  const warnaHeader =
    theme.palette.mode === "dark" ? "#0D2233" : "#27304B";

  return (
    <Box sx={{ width: "100%", minWidth: 0, maxWidth: 1400, mx: "auto" }}>
      <Box component="header" sx={{ mb: 2.5 }}>
        <Typography
          component="h1"
          sx={{
            color: theme.palette.text.primary,
            fontSize: { xs: 22, md: 24 },
            fontWeight: 800,
            lineHeight: 1.25,
          }}
        >
          Laporan dan Rekapitulasi
        </Typography>
        <Typography
          sx={{ mt: 0.5, color: theme.palette.text.secondary, fontSize: 12 }}
        >
          Laporan dan rekapitulasi kegiatan meeting.
        </Typography>
      </Box>

      {error ? (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              onClick={() => {
                setLoading(true);
                setError("");
                setReloadKey((key) => key + 1);
              }}
            >
              Coba lagi
            </Button>
          }
          sx={{ alignItems: "center" }}
        >
          Laporan gagal dimuat: {error}
        </Alert>
      ) : loading ? (
        <Box
          role="status"
          sx={{
            minHeight: 180,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 1.5,
            color: theme.palette.text.secondary,
          }}
        >
          <CircularProgress size={22} aria-label="Memuat laporan" />
          <Typography sx={{ fontSize: 13 }}>Memuat data laporan...</Typography>
        </Box>
      ) : (
        <Box sx={{ display: "grid", gap: 2 }}>
          <Card
            component="section"
            aria-labelledby="laporan-meeting-title"
            elevation={0}
            sx={{
              minWidth: 0,
              overflow: "hidden",
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 2,
              backgroundColor: theme.palette.background.paper,
            }}
          >
            <Box
              sx={{
                px: { xs: 1.75, sm: 2.25 },
                pt: 1.75,
                pb: 1.25,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 1.5,
              }}
            >
              <Typography
                id="laporan-meeting-title"
                component="h2"
                sx={{
                  color: theme.palette.text.primary,
                  fontSize: 14,
                  fontWeight: 700,
                }}
              >
                Laporan meeting (selesai)
              </Typography>
              <Select
                size="small"
                value={tahunAktif}
                onChange={(event) => {
                  setSelectedYear(event.target.value);
                  setPage(1);
                }}
                displayEmpty
                aria-label="Filter tahun laporan"
                renderValue={() => "Periode"}
                startAdornment={
                  <InputAdornment position="start">
                    <CalendarMonthOutlinedIcon
                      sx={{
                        color: theme.palette.text.primary,
                        fontSize: 17,
                      }}
                    />
                  </InputAdornment>
                }
                disabled={tahunTersedia.length === 0}
                sx={{
                  minWidth: 140,
                  minHeight: { xs: 44, sm: 40 },
                  borderRadius: 1.25,
                  backgroundColor: theme.palette.background.paper,
                  color: theme.palette.text.primary,
                  fontSize: 12,
                  "& .MuiSelect-select": {
                    display: "flex",
                    alignItems: "center",
                    minWidth: 0,
                    py: 1,
                    pl: 0,
                    pr: 3.5,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  },
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: theme.palette.divider,
                  },
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: theme.palette.text.secondary,
                  },
                }}
              >
                {tahunTersedia.map((year) => (
                  <MenuItem key={year} value={year}>
                    {year}
                  </MenuItem>
                ))}
              </Select>
            </Box>

            <TableContainer
              sx={{
                display: { xs: "none", lg: "block" },
                px: 2.25,
                pb: 1,
              }}
            >
              <Table
                size="small"
                aria-label={`Laporan meeting selesai tahun ${tahunAktif}`}
                sx={{
                  minWidth: 850,
                  width: "100%",
                  tableLayout: "fixed",
                  border: `1px solid ${theme.palette.divider}`,
                  "& .MuiTableCell-root": {
                    px: 1.25,
                    py: 1.1,
                    borderColor: theme.palette.divider,
                    fontSize: 12,
                  },
                  "& .MuiTableHead-root .MuiTableCell-root": {
                    color: "#FFFFFF",
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  },
                }}
              >
                <TableHead>
                  <TableRow sx={{ backgroundColor: warnaHeader }}>
                    <TableCell sx={{ width: "5%" }}>No</TableCell>
                    <TableCell sx={{ width: "30%" }}>Judul meeting</TableCell>
                    <TableCell align="center" sx={{ width: "10%" }}>
                      Jenis
                    </TableCell>
                    <TableCell align="center" sx={{ width: "17%" }}>
                      Lokasi
                    </TableCell>
                    <TableCell align="center" sx={{ width: "14%" }}>
                      Tanggal
                    </TableCell>
                    <TableCell align="center" sx={{ width: "10%" }}>
                      Peserta
                    </TableCell>
                    <TableCell align="center" sx={{ width: "14%" }}>
                      Notulen
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {daftarHalaman.length ? (
                    daftarHalaman.map((meeting, index) => (
                      <TableRow key={meeting.id} hover>
                        <TableCell>
                          {(halamanAktif - 1) * MEETING_PER_HALAMAN + index + 1}
                        </TableCell>
                        <TableCell
                          sx={{
                            minWidth: 0,
                            color: theme.palette.text.primary,
                            fontWeight: 600,
                            overflowWrap: "anywhere",
                          }}
                        >
                          {meeting.judul || "-"}
                        </TableCell>
                        <TableCell align="center">
                          {meeting.jenisMeeting === "online"
                            ? "Online"
                            : "Offline"}
                        </TableCell>
                        <TableCell
                          align="center"
                          sx={{ overflowWrap: "anywhere" }}
                        >
                          {meeting.lokasi || "-"}
                        </TableCell>
                        <TableCell align="center">
                          {meeting.tanggalLengkap || "-"}
                        </TableCell>
                        <TableCell align="center">{meeting.peserta}</TableCell>
                        <TableCell align="center">
                          <StatusNotulen
                            status={statusNotulenByMeeting.get(
                              Number(meeting.id),
                            )}
                            theme={theme}
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        align="center"
                        sx={{
                          py: 3,
                          color: theme.palette.text.secondary,
                        }}
                      >
                        Belum ada meeting selesai pada tahun ini.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <Box
              component="ul"
              aria-label={`Daftar meeting selesai tahun ${tahunAktif}`}
              sx={{
                display: { xs: "block", lg: "none" },
                p: 0,
                m: 0,
              }}
            >
              {daftarHalaman.length ? (
                daftarHalaman.map((meeting, index) => (
                  <MeetingMobile
                    key={meeting.id}
                    meeting={meeting}
                    nomor={
                      (halamanAktif - 1) * MEETING_PER_HALAMAN + index + 1
                    }
                    statusNotulen={statusNotulenByMeeting.get(
                      Number(meeting.id),
                    )}
                    theme={theme}
                  />
                ))
              ) : (
                <Box
                  component="li"
                  role="status"
                  sx={{
                    listStyle: "none",
                    px: 2,
                    py: 3,
                    color: theme.palette.text.secondary,
                    fontSize: 12,
                    textAlign: "center",
                  }}
                >
                  Belum ada meeting selesai pada tahun ini.
                </Box>
              )}
            </Box>

            {meetingSelesai.length > 0 && (
              <Box
                component="nav"
                aria-label="Navigasi halaman laporan meeting"
                sx={{
                  px: { xs: 1.25, sm: 2.25 },
                  pb: 1.25,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  flexWrap: "wrap",
                  gap: 0.5,
                }}
              >
                <Button
                  size="small"
                  disabled={halamanAktif === 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  sx={{
                    minHeight: { xs: 44, sm: 40 },
                    color: theme.palette.text.secondary,
                  }}
                >
                  Sebelumnya
                </Button>
                <Button
                  size="small"
                  aria-current="page"
                  disabled
                  variant="contained"
                  sx={{
                    minWidth: 36,
                    minHeight: { xs: 44, sm: 36 },
                    px: 1,
                    color: "#FFFFFF",
                    backgroundColor: theme.palette.primary.main,
                    "&.Mui-disabled": {
                      color: "#FFFFFF",
                      backgroundColor: theme.palette.primary.main,
                    },
                  }}
                >
                  {halamanAktif}
                </Button>
                <Button
                  size="small"
                  disabled={halamanAktif === jumlahHalaman}
                  onClick={() =>
                    setPage((current) => Math.min(jumlahHalaman, current + 1))
                  }
                  sx={{
                    minHeight: { xs: 44, sm: 40 },
                    color: theme.palette.text.secondary,
                  }}
                >
                  Berikutnya
                </Button>
              </Box>
            )}
          </Card>

          <Card
            component="section"
            aria-labelledby="rekap-bulanan-title"
            elevation={0}
            sx={{
              minWidth: 0,
              overflow: "hidden",
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 2,
              backgroundColor: theme.palette.background.paper,
            }}
          >
            <Box
              sx={{
                px: { xs: 1.75, sm: 2.25 },
                pt: 1.75,
                pb: 1.25,
              }}
            >
              <Typography
                id="rekap-bulanan-title"
                component="h2"
                sx={{
                  color: theme.palette.text.primary,
                  fontSize: 14,
                  fontWeight: 700,
                }}
              >
                Rekapitulasi meeting per bulan
              </Typography>
            </Box>

            <TableContainer
              sx={{
                display: { xs: "none", lg: "block" },
                px: 2.25,
                pb: 2,
              }}
            >
              <Table
                size="small"
                aria-label={`Rekapitulasi meeting per bulan tahun ${tahunAktif}`}
                sx={{
                  minWidth: 720,
                  border: `1px solid ${theme.palette.divider}`,
                  "& .MuiTableCell-root": {
                    px: 1.25,
                    py: 1.1,
                    borderColor: theme.palette.divider,
                    fontSize: 12,
                  },
                  "& .MuiTableHead-root .MuiTableCell-root": {
                    color: "#FFFFFF",
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  },
                }}
              >
                <TableHead>
                  <TableRow sx={{ backgroundColor: warnaHeader }}>
                    <TableCell sx={{ width: 48 }}>No</TableCell>
                    <TableCell>Bulan</TableCell>
                    <TableCell align="center">Total</TableCell>
                    <TableCell align="center">Selesai</TableCell>
                    <TableCell align="center">Dijadwalkan</TableCell>
                    <TableCell align="center">
                      Tindak lanjut selesai
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rekapTahunan.length ? (
                    rekapTahunan.map((bulan, index) => (
                      <TableRow key={bulan.key} hover>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>{bulan.label}</TableCell>
                        <TableCell align="center">{bulan.total}</TableCell>
                        <TableCell align="center">{bulan.selesai}</TableCell>
                        <TableCell align="center">
                          {bulan.dijadwalkan}
                        </TableCell>
                        <TableCell align="center">
                          {bulan.tindakLanjutSelesai} dari{" "}
                          {bulan.tindakLanjutTotal}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        align="center"
                        sx={{
                          py: 3,
                          color: theme.palette.text.secondary,
                        }}
                      >
                        Belum ada meeting untuk direkap pada tahun ini.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <Box
              component="ul"
              aria-label={`Rekapitulasi bulanan tahun ${tahunAktif}`}
              sx={{
                display: { xs: "block", lg: "none" },
                p: 0,
                m: 0,
              }}
            >
              {rekapTahunan.length ? (
                rekapTahunan.map((bulan, index) => (
                  <RekapMobile
                    key={bulan.key}
                    bulan={bulan}
                    nomor={index + 1}
                    theme={theme}
                  />
                ))
              ) : (
                <Box
                  component="li"
                  role="status"
                  sx={{
                    listStyle: "none",
                    px: 2,
                    py: 3,
                    color: theme.palette.text.secondary,
                    fontSize: 12,
                    textAlign: "center",
                  }}
                >
                  Belum ada meeting untuk direkap pada tahun ini.
                </Box>
              )}
            </Box>
          </Card>
        </Box>
      )}
    </Box>
  );
}

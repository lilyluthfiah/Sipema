import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import SearchIcon from "@mui/icons-material/Search";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import InputAdornment from "@mui/material/InputAdornment";
import Snackbar from "@mui/material/Snackbar";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { ambilMeetings } from "../../api/meetingApi";
import { detailMeetingPath } from "../../router/rute";

const STATUS_TABS = [
  { label: "Semua", value: "" },
  { label: "Dijadwalkan", value: "terjadwal" },
  { label: "Berlangsung", value: "berlangsung" },
  { label: "Selesai", value: "selesai" },
  { label: "Dibatalkan", value: "dibatalkan" },
];

const STATUS_STYLE = {
  light: {
    terjadwal: { backgroundColor: "#F5EBCB", color: "#6C561D" },
    berlangsung: { backgroundColor: "#E1EBF7", color: "#35577C" },
    selesai: { backgroundColor: "#E2F1E8", color: "#2D684C" },
    dibatalkan: { backgroundColor: "#F5E2DF", color: "#8A4038" },
  },
  dark: {
    terjadwal: { backgroundColor: "#4A3B1A", color: "#F5D98D" },
    berlangsung: { backgroundColor: "#193C55", color: "#B8DDF4" },
    selesai: { backgroundColor: "#1B4333", color: "#A9E4BD" },
    dibatalkan: { backgroundColor: "#4B2929", color: "#FFC1B8" },
  },
};

function StatusMeeting({ meeting, dark }) {
  return (
    <Chip
      size="small"
      label={meeting.status}
      sx={{
        ...STATUS_STYLE[dark ? "dark" : "light"][meeting.statusApi],
        minHeight: 24,
        px: 0.5,
        fontWeight: 650,
        whiteSpace: "nowrap",
      }}
    />
  );
}

function TombolDetail({ onClick, dark }) {
  return (
    <Button
      variant="outlined"
      onClick={onClick}
      sx={{
        minWidth: 72,
        minHeight: 44,
        borderColor: dark ? "#4B6278" : "#D5DDE6",
        color: dark ? "#F7FAFC" : "#102A43",
        "&:hover": {
          borderColor: dark ? "#D9B760" : "#B98A2E",
          backgroundColor: dark ? "#153750" : "#FBF8EF",
        },
      }}
    >
      Detail
    </Button>
  );
}

export default function MonitoringMeetingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const dark = theme.palette.mode === "dark";
  const colors = {
    text: theme.palette.text.primary,
    muted: theme.palette.text.secondary,
    border: theme.palette.divider,
    paper: theme.palette.background.paper,
    tableHeader: dark ? "#0D2233" : "#F7F9FB",
    rowBorder: dark ? "#213A50" : "#EDF1F4",
    gold: theme.palette.primary.main,
    error: theme.palette.error.main,
    accentText: dark ? "#E6CB81" : "#8A6721",
  };
  const [meetings, setMeetings] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notification, setNotification] = useState(
    () => location.state?.meetingNotification || "",
  );
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const message = location.state?.meetingNotification;
    if (!message) return;
    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    const controller = new AbortController();
    ambilMeetings({}, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setMeetings(data);
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Data meeting tidak dapat dimuat.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [reloadKey]);

  const statusCounts = useMemo(() => {
    const counts = {
      "": meetings.length,
      terjadwal: 0,
      berlangsung: 0,
      selesai: 0,
      dibatalkan: 0,
    };
    meetings.forEach((meeting) => {
      if (Object.hasOwn(counts, meeting.statusApi) && meeting.statusApi) {
        counts[meeting.statusApi] += 1;
      }
    });
    return counts;
  }, [meetings]);

  const filteredMeetings = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    return meetings.filter((meeting) => {
      const matchesStatus =
        !statusFilter || meeting.statusApi === statusFilter;
      const matchesSearch =
        !query || meeting.judul.toLocaleLowerCase("id-ID").includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [meetings, search, statusFilter]);

  const bukaDetail = (id) => navigate(detailMeetingPath(id));

  return (
    <Box sx={{ width: "100%", minWidth: 0, maxWidth: 1400, mx: "auto" }}>
      <Box component="header" sx={{ mb: 2.25 }}>
        <Typography
          component="h1"
          sx={{
            m: 0,
            color: colors.text,
            fontSize: { xs: 22, md: 24 },
            fontWeight: 800,
            lineHeight: 1.25,
          }}
        >
          Monitoring meeting
        </Typography>
        <Typography sx={{ mt: 0.5, color: colors.muted, fontSize: 12 }}>
          Pantau seluruh meeting dan perkembangannya.
        </Typography>
      </Box>

      <Card
        component="section"
        aria-label="Daftar monitoring meeting"
        elevation={0}
        sx={{
          minWidth: 0,
          overflow: "hidden",
          border: `1px solid ${colors.border}`,
          borderRadius: 2,
          backgroundColor: colors.paper,
        }}
      >
        <Tabs
          value={statusFilter}
          onChange={(_, value) => setStatusFilter(value)}
          variant="scrollable"
          scrollButtons="auto"
          aria-label="Filter status meeting"
          sx={{
            minHeight: 48,
            px: { xs: 1, md: 1.5 },
            borderBottom: `1px solid ${colors.border}`,
            "& .MuiTab-root": {
              minHeight: 48,
              px: { xs: 1.25, md: 1.5 },
              color: colors.muted,
              fontSize: 11,
              fontWeight: 600,
              textTransform: "none",
            },
            "& .Mui-selected": { color: colors.text },
            "& .MuiTabs-indicator": {
              height: 2,
              backgroundColor: colors.gold,
            },
          }}
        >
          {STATUS_TABS.map((tab) => (
            <Tab
              key={tab.value || "semua"}
              value={tab.value}
              label={`${tab.label} ${statusCounts[tab.value]}`}
            />
          ))}
        </Tabs>

        <Box
          sx={{
            px: { xs: 1.5, md: 2 },
            py: 1.25,
            borderBottom: `1px solid ${colors.border}`,
          }}
        >
          <TextField
            id="meeting-search"
            size="small"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari judul meeting"
            aria-label="Cari judul meeting"
            sx={{
              width: { xs: "100%", sm: 310 },
              "& .MuiOutlinedInput-root": {
                minHeight: 40,
                borderRadius: 1.5,
                backgroundColor: colors.paper,
                color: colors.text,
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: colors.muted,
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: colors.gold,
                },
              },
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: colors.border,
              },
              "& .MuiOutlinedInput-input": {
                py: 1,
                fontSize: 11,
              },
              "& .MuiOutlinedInput-input::placeholder": {
                color: colors.muted,
                opacity: 1,
              },
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: colors.muted, fontSize: 18 }} />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Box>

        {loading ? (
          <Typography
            role="status"
            sx={{ py: 5, color: colors.muted, textAlign: "center", fontSize: 12 }}
          >
            Memuat data meeting...
          </Typography>
        ) : error ? (
          <Box sx={{ py: 4, px: 2, textAlign: "center" }}>
            <Typography
              role="alert"
              sx={{ mb: 1, color: colors.error, fontSize: 12 }}
            >
              {error}
            </Typography>
            <Button
              onClick={() => {
                setError("");
                setLoading(true);
                setReloadKey((key) => key + 1);
              }}
              sx={{ minHeight: 44, color: colors.accentText }}
            >
              Coba lagi
            </Button>
          </Box>
        ) : filteredMeetings.length === 0 ? (
          <Typography
            sx={{ py: 5, px: 2, color: colors.muted, textAlign: "center", fontSize: 12 }}
          >
            {search || statusFilter
              ? "Tidak ada meeting yang cocok dengan pencarian atau status."
              : "Belum ada data meeting."}
          </Typography>
        ) : (
          <>
            <TableContainer
              sx={{
                display: { xs: "none", md: "block" },
                width: "100%",
                overflowX: "auto",
              }}
            >
              <Table
                aria-label="Tabel monitoring meeting"
                sx={{
                  minWidth: 900,
                  tableLayout: "fixed",
                  "& thead th": {
                    py: 1.25,
                    px: 1.5,
                    color: colors.muted,
                    backgroundColor: colors.tableHeader,
                    borderBottom: `1px solid ${colors.border}`,
                    fontSize: 10,
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  },
                  "& tbody td": {
                    py: 1.25,
                    px: 1.5,
                    color: colors.text,
                    borderBottom: `1px solid ${colors.rowBorder}`,
                    fontSize: 11,
                  },
                  "& tbody tr:last-child td": { borderBottom: "none" },
                }}
              >
                <colgroup>
                  <col style={{ width: "28%" }} />
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "11%" }} />
                  <col style={{ width: "12%" }} />
                  <col style={{ width: "17%" }} />
                  <col style={{ width: "12%" }} />
                </colgroup>
                <TableHead>
                  <TableRow>
                    <TableCell>Meeting</TableCell>
                    <TableCell>Waktu</TableCell>
                    <TableCell align="center">Jenis</TableCell>
                    <TableCell align="center">Peserta</TableCell>
                    <TableCell align="center">Status</TableCell>
                    <TableCell align="center">Aksi</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredMeetings.map((meeting) => (
                    <TableRow key={meeting.id} hover>
                      <TableCell>
                        <Typography sx={{ color: colors.text, fontSize: 11, fontWeight: 700 }}>
                          {meeting.judul}
                        </Typography>
                        <Typography sx={{ color: colors.muted, fontSize: 10 }}>
                          {meeting.kode}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography sx={{ color: colors.text, fontSize: 11 }}>
                          {meeting.tanggalLengkap}
                        </Typography>
                        <Typography sx={{ color: colors.muted, fontSize: 10 }}>
                          {meeting.waktu}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        {meeting.jenisMeeting === "online" ? "Online" : "Offline"}
                      </TableCell>
                      <TableCell align="center" sx={{ whiteSpace: "nowrap" }}>
                        {meeting.peserta} orang
                      </TableCell>
                      <TableCell align="center">
                        <StatusMeeting meeting={meeting} dark={dark} />
                      </TableCell>
                      <TableCell align="center">
                        <TombolDetail onClick={() => bukaDetail(meeting.id)} dark={dark} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            <Box
              sx={{
                display: { xs: "grid", md: "none" },
                gap: 1,
                p: 1.5,
              }}
            >
              {filteredMeetings.map((meeting) => (
                <Box
                  key={meeting.id}
                  sx={{
                    p: 1.5,
                    display: "grid",
                    gap: 1,
                    border: `1px solid ${colors.border}`,
                    borderRadius: 1.5,
                    backgroundColor: colors.paper,
                  }}
                >
                  <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ color: colors.text, fontSize: 12, fontWeight: 700 }}>
                        {meeting.judul}
                      </Typography>
                      <Typography sx={{ color: colors.muted, fontSize: 10 }}>
                        {meeting.kode}
                      </Typography>
                    </Box>
                    <StatusMeeting meeting={meeting} dark={dark} />
                  </Box>
                  <Typography sx={{ color: colors.muted, fontSize: 11 }}>
                    {meeting.tanggalLengkap} · {meeting.waktu}
                  </Typography>
                  <Typography sx={{ color: colors.muted, fontSize: 11 }}>
                    {meeting.jenisMeeting === "online" ? "Online" : "Offline"} · {meeting.peserta} peserta
                  </Typography>
                  <TombolDetail onClick={() => bukaDetail(meeting.id)} dark={dark} />
                </Box>
              ))}
            </Box>
          </>
        )}
      </Card>

      <Snackbar
        open={Boolean(notification)}
        autoHideDuration={3500}
        message={notification}
        onClose={() => setNotification("")}
      />
    </Box>
  );
}

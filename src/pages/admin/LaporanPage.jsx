import { useEffect, useMemo, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { alpha, useTheme } from "@mui/material/styles";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import Card from "@mui/material/Card";
import CircularProgress from "@mui/material/CircularProgress";
import LinearProgress from "@mui/material/LinearProgress";
import Link from "@mui/material/Link";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { ambilPengguna } from "../../api/usersApi";
import { ambilMeetings } from "../../api/meetingApi";
import { ambilTindakLanjut } from "../../api/followUpApi";
import { rute } from "../../router/rute";

const FORMAT_BULAN = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function kunciBulan(tanggal) {
  const key = String(tanggal || "").slice(0, 7);
  return /^\d{4}-\d{2}$/.test(key) ? key : null;
}

function labelBulan(key) {
  return FORMAT_BULAN.format(new Date(`${key}-01T00:00:00.000Z`));
}

function hitungPersentase(selesai, total) {
  return total ? Math.round((selesai / total) * 100) : null;
}

function susunRekap(meetings, followUps, users) {
  const bulanByKey = new Map();
  const meetingById = new Map();
  const penggunaById = new Map(
    users.map((user) => [Number(user.id), user]),
  );

  meetings.forEach((meeting) => {
    const key = kunciBulan(meeting.tanggalISO);
    if (!key) return;

    meetingById.set(Number(meeting.id), meeting);
    if (!bulanByKey.has(key)) {
      bulanByKey.set(key, {
        key,
        label: labelBulan(key),
        jumlahMeeting: 0,
        meetingSelesai: 0,
        jumlahTindakLanjut: 0,
        tindakLanjutSelesai: 0,
        divisiByKey: new Map(),
      });
    }

    const bulan = bulanByKey.get(key);
    bulan.jumlahMeeting += 1;
    if (meeting.statusApi === "selesai") bulan.meetingSelesai += 1;
  });

  let tanpaMeeting = 0;
  followUps.forEach((item) => {
    const meeting = item.meetingId === null
      ? null
      : meetingById.get(Number(item.meetingId));
    const key = meeting ? kunciBulan(meeting.tanggalISO) : null;
    const bulan = key ? bulanByKey.get(key) : null;

    if (!bulan) {
      tanpaMeeting += 1;
      return;
    }

    bulan.jumlahTindakLanjut += 1;
    if (item.statusApi === "selesai") bulan.tindakLanjutSelesai += 1;

    const pengguna = item.assigneeId === null
      ? null
      : penggunaById.get(Number(item.assigneeId));
    const divisi = pengguna?.divisi?.trim() || "";
    const divisiKey = divisi || "__belum_teralokasi__";
    const namaDivisi = divisi || "Belum teralokasi";
    if (!bulan.divisiByKey.has(divisiKey)) {
      bulan.divisiByKey.set(divisiKey, {
        key: divisiKey,
        nama: namaDivisi,
        total: 0,
        selesai: 0,
      });
    }

    const rekapDivisi = bulan.divisiByKey.get(divisiKey);
    rekapDivisi.total += 1;
    if (item.statusApi === "selesai") rekapDivisi.selesai += 1;
  });

  const bulan = [...bulanByKey.values()].sort((a, b) =>
    b.key.localeCompare(a.key),
  );

  bulan.forEach((item) => {
    item.divisi = [...item.divisiByKey.values()].sort((a, b) => {
      if (a.key === "__belum_teralokasi__") return 1;
      if (b.key === "__belum_teralokasi__") return -1;
      return a.nama.localeCompare(b.nama, "id");
    });
    delete item.divisiByKey;
  });

  return { bulan, tanpaMeeting };
}

function SelBulan({ bulan, dipilih, onPilih, theme }) {
  const warnaPilih = alpha(
    theme.palette.primary.main,
    theme.palette.mode === "dark" ? 0.2 : 0.14,
  );

  return (
    <TableRow
      hover
      selected={dipilih}
      sx={{
        "&.Mui-selected, &.Mui-selected:hover": {
          backgroundColor: warnaPilih,
        },
      }}
    >
      <TableCell>
        <ButtonBase
          type="button"
          aria-pressed={dipilih}
          onClick={onPilih}
          sx={{
            minHeight: 44,
            justifyContent: "flex-start",
            color: theme.palette.text.primary,
            fontSize: 12,
            fontWeight: 700,
            textAlign: "left",
            "&:focus-visible": {
              outline: `2px solid ${theme.palette.primary.main}`,
              outlineOffset: 2,
            },
          }}
        >
          {bulan.label}
        </ButtonBase>
      </TableCell>
      <TableCell align="center">{bulan.jumlahMeeting}</TableCell>
      <TableCell align="center">{bulan.meetingSelesai}</TableCell>
      <TableCell>
        <Kemajuan
          selesai={bulan.tindakLanjutSelesai}
          total={bulan.jumlahTindakLanjut}
          label={`tindak lanjut bulan ${bulan.label}`}
          theme={theme}
        />
      </TableCell>
    </TableRow>
  );
}

function Kemajuan({ selesai, total, label, theme }) {
  const persentase = hitungPersentase(selesai, total);
  if (persentase === null) {
    return (
      <Typography
        component="span"
        sx={{ color: theme.palette.text.secondary, fontSize: 11 }}
      >
        Belum ada
      </Typography>
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: 1,
        minWidth: 92,
      }}
    >
      <LinearProgress
        variant="determinate"
        value={persentase}
        aria-label={`${persentase}% ${label} selesai`}
        sx={{
          width: 44,
          height: 6,
          borderRadius: 3,
          backgroundColor: alpha(theme.palette.primary.main, 0.16),
          "& .MuiLinearProgress-bar": {
            borderRadius: 3,
            backgroundColor: theme.palette.primary.main,
          },
        }}
      />
      <Typography
        component="span"
        sx={{
          minWidth: 32,
          color: theme.palette.text.primary,
          fontSize: 11,
          fontWeight: 700,
          textAlign: "right",
        }}
      >
        {persentase}%
      </Typography>
    </Box>
  );
}

function RekapBulanMobile({ bulan, selectedKey, onPilih, theme }) {
  const dipilih = bulan.key === selectedKey;
  const warnaPilih = alpha(
    theme.palette.primary.main,
    theme.palette.mode === "dark" ? 0.2 : 0.14,
  );

  return (
    <Box component="li" sx={{ listStyle: "none" }}>
      <ButtonBase
        type="button"
        aria-pressed={dipilih}
        onClick={onPilih}
        sx={{
          width: "100%",
          minHeight: 72,
          p: 1.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
          borderBottom: `1px solid ${theme.palette.divider}`,
          backgroundColor: dipilih ? warnaPilih : "transparent",
          textAlign: "left",
          "&:hover": {
            backgroundColor: dipilih
              ? warnaPilih
              : alpha(theme.palette.primary.main, 0.06),
          },
          "&:focus-visible": {
            outline: `2px solid ${theme.palette.primary.main}`,
            outlineOffset: -2,
          },
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              color: theme.palette.text.primary,
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            {bulan.label}
          </Typography>
          <Typography
            sx={{ mt: 0.35, color: theme.palette.text.secondary, fontSize: 11 }}
          >
            {bulan.jumlahMeeting} meeting, {bulan.meetingSelesai} selesai
          </Typography>
        </Box>
        <Box sx={{ flexShrink: 0 }}>
          <Kemajuan
            selesai={bulan.tindakLanjutSelesai}
            total={bulan.jumlahTindakLanjut}
            label={`tindak lanjut bulan ${bulan.label}`}
            theme={theme}
          />
        </Box>
      </ButtonBase>
    </Box>
  );
}

function DivisiMobile({ item, theme }) {
  return (
    <Box
      component="li"
      sx={{
        listStyle: "none",
        px: 1.5,
        py: 1.25,
        borderBottom: `1px solid ${theme.palette.divider}`,
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
        }}
      >
        <Typography
          sx={{
            minWidth: 0,
            color: theme.palette.text.primary,
            fontSize: 12,
            fontWeight: 700,
            overflowWrap: "anywhere",
          }}
        >
          {item.nama}
        </Typography>
        <Kemajuan
          selesai={item.selesai}
          total={item.total}
          label={`tindak lanjut divisi ${item.nama}`}
          theme={theme}
        />
      </Box>
      <Typography
        sx={{ mt: 0.4, color: theme.palette.text.secondary, fontSize: 11 }}
      >
        {item.selesai} selesai dari {item.total}
      </Typography>
    </Box>
  );
}

export default function LaporanPage() {
  const theme = useTheme();
  const [meetings, setMeetings] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      ambilMeetings({}, { signal: controller.signal }),
      ambilTindakLanjut({ signal: controller.signal }),
      ambilPengguna({ signal: controller.signal }),
    ])
      .then(([meetingData, followUpData, userData]) => {
        if (controller.signal.aborted) return;
        setMeetings(meetingData);
        setFollowUps(followUpData);
        setUsers(userData);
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

  const rekap = useMemo(
    () => susunRekap(meetings, followUps, users),
    [meetings, followUps, users],
  );
  const bulanDipilih =
    rekap.bulan.find((item) => item.key === selectedMonth) || rekap.bulan[0];
  const warnaHeader =
    theme.palette.mode === "dark" ? "#0D2233" : "#F7F9FB";
  const batas = theme.palette.divider;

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
          Laporan dan rekapitulasi
        </Typography>
        <Typography
          sx={{ mt: 0.5, color: theme.palette.text.secondary, fontSize: 12 }}
        >
          Ringkasan meeting dan tindak lanjut per bulan. Rincian meeting tersedia di Monitoring meeting.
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
      ) : rekap.bulan.length === 0 ? (
        <Card
          component="section"
          elevation={0}
          sx={{
            p: { xs: 2, sm: 3 },
            border: `1px solid ${batas}`,
            borderRadius: 2,
            backgroundColor: theme.palette.background.paper,
          }}
        >
          <Typography
            component="h2"
            sx={{ color: theme.palette.text.primary, fontWeight: 700 }}
          >
            Belum ada meeting untuk direkap
          </Typography>
          <Typography
            sx={{ mt: 0.5, color: theme.palette.text.secondary, fontSize: 12 }}
          >
            Rekap bulanan akan muncul setelah data meeting tersedia.
          </Typography>
          <Button
            component={RouterLink}
            to={rute.monitoringMeeting}
            variant="outlined"
            color="inherit"
            sx={{
              mt: 1,
              minHeight: 44,
              color: theme.palette.text.primary,
              borderColor: theme.palette.text.primary,
              "&:hover": {
                borderColor: theme.palette.text.primary,
                backgroundColor: alpha(theme.palette.primary.main, 0.08),
              },
            }}
          >
            Buka Monitoring meeting
          </Button>
        </Card>
      ) : (
        <>
          {rekap.tanpaMeeting > 0 && (
            <Box
              role="status"
              sx={{
                mb: 2,
                px: { xs: 1.5, sm: 2 },
                py: 1.5,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 1,
                border: `1px solid ${alpha(theme.palette.warning.main, 0.45)}`,
                borderRadius: 2,
                backgroundColor: alpha(
                  theme.palette.warning.main,
                  theme.palette.mode === "dark" ? 0.16 : 0.2,
                ),
              }}
            >
              <Typography
                sx={{
                  minWidth: 0,
                  color: theme.palette.text.primary,
                  fontSize: 12,
                  lineHeight: 1.5,
                }}
              >
                {rekap.tanpaMeeting} tindak lanjut tidak tertaut ke meeting, jadi tidak masuk rekap bulanan.
              </Typography>
              <Link
                component={RouterLink}
                to={rute.tindakLanjut}
                sx={{
                  minHeight: 44,
                  display: "inline-flex",
                  alignItems: "center",
                  flexShrink: 0,
                  color: theme.palette.text.primary,
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                Buka tindak lanjut
              </Link>
            </Box>
          )}

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "minmax(0, 1fr)", lg: "1.35fr 1fr" },
              alignItems: "start",
              gap: 2,
            }}
          >
            <Card
              component="section"
              aria-labelledby="rekap-bulanan-title"
              elevation={0}
              sx={{
                minWidth: 0,
                overflow: "hidden",
                border: `1px solid ${batas}`,
                borderRadius: 2,
                backgroundColor: theme.palette.background.paper,
              }}
            >
              <Box
                sx={{
                  px: { xs: 1.75, sm: 2.25 },
                  py: 1.75,
                  borderBottom: `1px solid ${batas}`,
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
                  Rekap per bulan
                </Typography>
                <Typography
                  sx={{
                    mt: 0.35,
                    color: theme.palette.text.secondary,
                    fontSize: 11,
                    lineHeight: 1.5,
                  }}
                >
                  Pilih bulan untuk melihat tindak lanjut per divisi.
                </Typography>
              </Box>

              <TableContainer sx={{ display: { xs: "none", md: "block" } }}>
                <Table size="small" aria-label="Rekap meeting dan tindak lanjut per bulan">
                  <TableHead>
                    <TableRow sx={{ backgroundColor: warnaHeader }}>
                      <TableCell sx={{ fontWeight: 700 }}>Bulan</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>
                        Meeting
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>
                        Selesai
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>
                        Tindak lanjut selesai
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rekap.bulan.map((bulan) => (
                      <SelBulan
                        key={bulan.key}
                        bulan={bulan}
                        dipilih={bulan.key === bulanDipilih.key}
                        onPilih={() => setSelectedMonth(bulan.key)}
                        theme={theme}
                      />
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <Box
                component="ul"
                aria-label="Rekap bulanan"
                sx={{
                  display: { xs: "block", md: "none" },
                  p: 0,
                  m: 0,
                }}
              >
                {rekap.bulan.map((bulan) => (
                  <RekapBulanMobile
                    key={bulan.key}
                    bulan={bulan}
                    selectedKey={bulanDipilih.key}
                    onPilih={() => setSelectedMonth(bulan.key)}
                    theme={theme}
                  />
                ))}
              </Box>
            </Card>

            <Card
              component="section"
              aria-labelledby="rekap-divisi-title"
              elevation={0}
              sx={{
                minWidth: 0,
                overflow: "hidden",
                border: `1px solid ${batas}`,
                borderRadius: 2,
                backgroundColor: theme.palette.background.paper,
              }}
            >
              <Box
                sx={{
                  px: { xs: 1.75, sm: 2.25 },
                  py: 1.75,
                  borderBottom: `1px solid ${batas}`,
                }}
              >
                <Typography
                  id="rekap-divisi-title"
                  component="h2"
                  sx={{
                    color: theme.palette.text.primary,
                    fontSize: 14,
                    fontWeight: 700,
                  }}
                >
                  Tindak lanjut per divisi
                </Typography>
                <Typography
                  sx={{
                    mt: 0.35,
                    color: theme.palette.text.secondary,
                    fontSize: 11,
                    lineHeight: 1.5,
                  }}
                >
                  {bulanDipilih.label}, menurut divisi penanggung jawab.
                </Typography>
              </Box>

              {bulanDipilih.divisi.length === 0 ? (
                <Typography
                  role="status"
                  sx={{
                    px: 2.25,
                    py: 2.5,
                    color: theme.palette.text.secondary,
                    fontSize: 12,
                  }}
                >
                  Belum ada tindak lanjut untuk meeting pada bulan ini.
                </Typography>
              ) : (
                <>
                  <TableContainer sx={{ display: { xs: "none", md: "block" } }}>
                    <Table size="small" aria-label={`Tindak lanjut per divisi, ${bulanDipilih.label}`}>
                      <TableHead>
                        <TableRow sx={{ backgroundColor: warnaHeader }}>
                          <TableCell sx={{ fontWeight: 700 }}>Divisi</TableCell>
                          <TableCell align="center" sx={{ fontWeight: 700 }}>
                            Total
                          </TableCell>
                          <TableCell align="center" sx={{ fontWeight: 700 }}>
                            Selesai
                          </TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>
                            %
                          </TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {bulanDipilih.divisi.map((item) => (
                          <TableRow key={item.key} hover>
                            <TableCell
                              sx={{
                                color: theme.palette.text.primary,
                                fontWeight: 650,
                                overflowWrap: "anywhere",
                              }}
                            >
                              {item.nama}
                            </TableCell>
                            <TableCell align="center">{item.total}</TableCell>
                            <TableCell align="center">{item.selesai}</TableCell>
                            <TableCell>
                              <Kemajuan
                                selesai={item.selesai}
                                total={item.total}
                                label={`tindak lanjut divisi ${item.nama}`}
                                theme={theme}
                              />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>

                  <Box
                    component="ul"
                    aria-label={`Tindak lanjut per divisi, ${bulanDipilih.label}`}
                    sx={{
                      display: { xs: "block", md: "none" },
                      p: 0,
                      m: 0,
                    }}
                  >
                    {bulanDipilih.divisi.map((item) => (
                      <DivisiMobile key={item.key} item={item} theme={theme} />
                    ))}
                  </Box>
                </>
              )}
            </Card>
          </Box>
        </>
      )}
    </Box>
  );
}

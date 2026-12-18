import { Fragment, useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Snackbar from "@mui/material/Snackbar";
import Switch from "@mui/material/Switch";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import { ambilHakAkses, simpanHakAkses } from "../../api/permissionsApi";

const GRUP_FITUR = [
  {
    nama: "Jadwal dan peserta",
    fitur: [
      {
        key: "meeting_schedule_manage",
        nama: "Buat dan kelola jadwal meeting",
        keterangan: "Tambah, ubah, batalkan meeting",
      },
      {
        key: "meeting_participants_manage",
        nama: "Kelola peserta meeting",
        keterangan: "Undang dan atur peserta tiap meeting",
      },
      {
        key: "meeting_view",
        nama: "Lihat jadwal dan detail meeting",
        keterangan: "Hanya melihat",
      },
    ],
  },
  {
    nama: "Notulen dan dokumentasi",
    fitur: [
      {
        key: "meeting_notes_manage",
        nama: "Kelola notulen meeting",
        keterangan: "Tulis dan ubah notulen",
      },
      {
        key: "meeting_documentation_manage",
        nama: "Kelola dokumentasi hasil meeting",
        keterangan: "Unggah dan atur berkas hasil meeting",
      },
      {
        key: "meeting_results_view",
        nama: "Lihat notulen dan hasil meeting",
        keterangan: "Hanya melihat",
      },
    ],
  },
  {
    nama: "Tindak lanjut",
    fitur: [
      {
        key: "followup_create_assign",
        nama: "Buat tindak lanjut dan tentukan PIC",
        keterangan: "Dari hasil meeting ke penanggung jawab",
      },
      {
        key: "followup_manage_as_pic",
        nama: "Kelola tindak lanjut sebagai PIC",
        keterangan: "Perbarui status tindak lanjut milik sendiri",
      },
    ],
  },
];

const JUMLAH_FITUR = GRUP_FITUR.reduce(
  (jumlah, grup) => jumlah + grup.fitur.length,
  0,
);

function salinAkses(akses) {
  return {
    sekretaris: { ...akses.sekretaris },
    karyawan: { ...akses.karyawan },
  };
}

function gayaSwitch(theme) {
  const gelap = theme.palette.mode === "dark";
  return {
    width: 36,
    height: 24,
    padding: 0,
    overflow: "visible",
    "& .MuiSwitch-switchBase": {
      padding: "5px",
      transitionDuration: "150ms",
      "&.Mui-checked": {
        transform: "translateX(12px)",
        color: gelap ? "#091827" : "#D9B760",
        "& + .MuiSwitch-track": {
          opacity: 1,
          backgroundColor: "#0D1827",
        },
      },
      "&:not(.Mui-checked)": {
        color: "#FFFFFF",
      },
      "&.Mui-focusVisible .MuiSwitch-thumb": {
        outline: `2px solid ${gelap ? "#D9B760" : "#8A681A"}`,
        outlineOffset: 2,
      },
    },
    "& .MuiSwitch-thumb": {
      width: 14,
      height: 14,
      boxShadow: "none",
    },
    "& .MuiSwitch-track": {
      borderRadius: 12,
      opacity: 1,
      backgroundColor: gelap ? "#647384" : "#C7CDD5",
    },
  };
}

export default function HakAksesPage() {
  const [aksesTersimpan, setAksesTersimpan] = useState(null);
  const [aksesDraft, setAksesDraft] = useState(null);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [sedangMenyimpan, setSedangMenyimpan] = useState(false);
  const [pesanError, setPesanError] = useState("");
  const [notifikasi, setNotifikasi] = useState(null);
  const [kunciMuatUlang, setKunciMuatUlang] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    ambilHakAkses({ signal: controller.signal })
      .then((akses) => {
        if (controller.signal.aborted) return;
        setAksesTersimpan(salinAkses(akses));
        setAksesDraft(salinAkses(akses));
        setPesanError("");
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setPesanError(
            error instanceof Error
              ? error.message
              : "Hak akses tidak dapat dimuat.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setSedangMemuat(false);
      });

    return () => controller.abort();
  }, [kunciMuatUlang]);

  const ubahAkses = (featureKey, role, enabled) => {
    setAksesDraft((current) => ({
      ...current,
      [role]: { ...current[role], [featureKey]: enabled },
    }));
    setPesanError("");
  };

  const batalkan = () => {
    if (!aksesTersimpan) return;
    setAksesDraft(salinAkses(aksesTersimpan));
    setPesanError("");
  };

  const muatUlang = () => {
    setSedangMemuat(true);
    setPesanError("");
    setKunciMuatUlang((key) => key + 1);
  };

  const simpan = async () => {
    if (!aksesDraft || sedangMenyimpan) return;
    setSedangMenyimpan(true);
    setPesanError("");
    setNotifikasi(null);
    try {
      const tersimpan = await simpanHakAkses(aksesDraft);
      setAksesTersimpan(salinAkses(tersimpan));
      setAksesDraft(salinAkses(tersimpan));
      setNotifikasi({
        severity: "success",
        message: "Hak akses tersimpan",
      });
    } catch (error) {
      const detail =
        error instanceof Error ? error.message : "Terjadi kesalahan.";
      setPesanError(`Penyimpanan hak akses gagal: ${detail}`);
      setNotifikasi({
        severity: "error",
        message: `Penyimpanan hak akses gagal: ${detail}`,
      });
    } finally {
      setSedangMenyimpan(false);
    }
  };

  const jumlahAktif = (role) => {
    if (!aksesDraft) return 0;
    return Object.values(aksesDraft[role]).filter(Boolean).length;
  };

  return (
    <Box sx={{ width: "100%", maxWidth: 1400, margin: "0 auto" }}>
      <Box component="header" sx={{ mb: 2.5 }}>
        <Typography
          component="h2"
          sx={{
            color: "text.primary",
            fontSize: { xs: 20, md: 22 },
            fontWeight: 800,
            lineHeight: 1.25,
          }}
        >
          Hak akses
        </Typography>
        <Typography
          sx={{
            mt: 0.5,
            color: "text.secondary",
            fontSize: 11,
            lineHeight: 1.5,
          }}
        >
          Atur fitur yang boleh dipakai tiap peran. Admin selalu punya akses
          penuh.
        </Typography>
      </Box>

      <Box component="section" aria-label="Pengaturan hak akses">
        <TableContainer
          sx={{
            width: "100%",
            overflowX: "auto",
            border: "1px solid",
            borderColor: "divider",
            borderRadius: "10px 10px 0 0",
            backgroundColor: "background.paper",
          }}
        >
          <Table
            size="small"
            aria-label="Hak akses fitur menurut peran"
            sx={{
              width: "100%",
              tableLayout: "fixed",
              "& .kolom-fitur": { width: "70%" },
              "& .kolom-peran": { width: "15%", textAlign: "center" },
              "& th, & td": { borderColor: "divider" },
              "@media (max-width:700px)": {
                "& .kolom-fitur": { width: "56%" },
                "& .kolom-peran": { width: "22%" },
              },
            }}
          >
            <colgroup>
              <col className="kolom-fitur" />
              <col className="kolom-peran" />
              <col className="kolom-peran" />
            </colgroup>
            <TableHead>
              <TableRow
                sx={{
                  height: 50,
                  backgroundColor: "#0D1827",
                  "& th": {
                    borderBottom: 0,
                    color: "#FFFFFF",
                    backgroundColor: "#0D1827",
                  },
                }}
              >
                <TableCell
                  component="th"
                  scope="col"
                  sx={{
                    pl: 2,
                    py: 1,
                    fontSize: 10,
                    fontWeight: 800,
                    textTransform: "uppercase",
                  }}
                >
                  Fitur
                </TableCell>
                {[
                  ["sekretaris", "Sekretaris"],
                  ["karyawan", "Karyawan"],
                ].map(([role, label]) => (
                  <TableCell
                    key={role}
                    component="th"
                    scope="col"
                    align="center"
                    className="kolom-peran"
                    sx={{ px: 0.5, py: 0.75 }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 0.25,
                      }}
                    >
                      <Typography
                        component="span"
                        sx={{
                          color: "#FFFFFF",
                          fontSize: { xs: 10, sm: 11 },
                          fontWeight: 750,
                          lineHeight: 1.25,
                        }}
                      >
                        {label}
                      </Typography>
                      <Typography
                        component="span"
                        sx={{
                          color: "#D9B760",
                          fontSize: 9,
                          lineHeight: 1.25,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {sedangMemuat
                          ? "Memuat..."
                          : `${jumlahAktif(role)} dari ${JUMLAH_FITUR} fitur`}
                      </Typography>
                    </Box>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {sedangMemuat ? (
                <TableRow>
                  <TableCell colSpan={3} sx={{ py: 5, textAlign: "center" }}>
                    <Box
                      role="status"
                      aria-live="polite"
                      sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 1,
                        color: "text.secondary",
                        fontSize: 12,
                      }}
                    >
                      <CircularProgress size={16} />
                      Memuat pengaturan hak akses...
                    </Box>
                  </TableCell>
                </TableRow>
              ) : pesanError && !aksesDraft ? (
                <TableRow>
                  <TableCell colSpan={3} sx={{ py: 3, textAlign: "center" }}>
                    <Typography
                      role="alert"
                      sx={{ mb: 1.5, color: "error.main", fontSize: 12 }}
                    >
                      {pesanError}
                    </Typography>
                    <Button
                      onClick={muatUlang}
                      sx={{
                        minHeight: 44,
                        color: "text.primary",
                        "&:hover": { backgroundColor: "action.hover" },
                      }}
                    >
                      Coba lagi
                    </Button>
                  </TableCell>
                </TableRow>
              ) : (
                GRUP_FITUR.map((grup) => (
                  <Fragment key={grup.nama}>
                    <TableRow
                      sx={{
                        height: 30,
                        "& td": {
                          py: 0.5,
                          px: 2,
                          borderBottom: 0,
                          backgroundColor: (theme) =>
                            theme.palette.mode === "dark"
                              ? "#172E42"
                              : "#F2F5F8",
                          color: (theme) =>
                            theme.palette.mode === "dark"
                              ? "#E3C36A"
                              : "#8A681A",
                          fontSize: 9,
                          fontWeight: 800,
                          letterSpacing: "0.35px",
                          textTransform: "uppercase",
                        },
                      }}
                    >
                      <TableCell colSpan={3}>{grup.nama}</TableCell>
                    </TableRow>
                    {grup.fitur.map((fitur) => (
                      <TableRow
                        key={fitur.key}
                        sx={{
                          minHeight: 42,
                          "&:last-child td, &:last-child th": {
                            borderBottom: 0,
                          },
                        }}
                      >
                        <TableCell
                          component="th"
                          scope="row"
                          className="kolom-fitur"
                          sx={{ py: 0.75, pl: 2, pr: 1 }}
                        >
                          <Typography
                            component="span"
                            sx={{
                              display: "block",
                              color: "text.primary",
                              fontSize: 11,
                              fontWeight: 650,
                              lineHeight: 1.35,
                            }}
                          >
                            {fitur.nama}
                          </Typography>
                          <Typography
                            component="span"
                            sx={{
                              display: "block",
                              mt: 0.15,
                              color: "text.secondary",
                              fontSize: 9,
                              lineHeight: 1.3,
                            }}
                          >
                            {fitur.keterangan}
                          </Typography>
                        </TableCell>
                        {(["sekretaris", "karyawan"]).map((role) => (
                          <TableCell
                            key={`${fitur.key}-${role}`}
                            align="center"
                            className="kolom-peran"
                            sx={{ py: 0.25, px: 0.25 }}
                          >
                            <Box
                              sx={{
                                width: 44,
                                minHeight: 44,
                                margin: "0 auto",
                                display: "grid",
                                placeItems: "center",
                              }}
                            >
                              <Switch
                                size="small"
                                checked={aksesDraft[role][fitur.key]}
                                onChange={(event) =>
                                  ubahAkses(
                                    fitur.key,
                                    role,
                                    event.target.checked,
                                  )
                                }
                                inputProps={{
                                  "aria-label": `${fitur.nama} untuk ${
                                    role === "sekretaris"
                                      ? "Sekretaris"
                                      : "Karyawan"
                                  }`,
                                }}
                                sx={(theme) => gayaSwitch(theme)}
                              />
                            </Box>
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </Fragment>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {pesanError && aksesDraft && (
          <Typography
            role="alert"
            sx={{
              mt: 1.5,
              color: "error.main",
              fontSize: 11,
            }}
          >
            {pesanError}
          </Typography>
        )}

        <Box
          sx={{
            pt: 1.5,
            display: "flex",
            justifyContent: "flex-end",
            gap: 1,
            flexWrap: "wrap",
          }}
        >
          <Button
            variant="outlined"
            onClick={batalkan}
            disabled={!aksesDraft || sedangMemuat || sedangMenyimpan}
            sx={{
              minWidth: 100,
              minHeight: 44,
              borderColor: "divider",
              color: "text.secondary",
              fontSize: 11,
              "&:hover": {
                borderColor: "text.secondary",
                backgroundColor: "action.hover",
              },
            }}
          >
            Batalkan
          </Button>
          <Button
            variant="contained"
            onClick={simpan}
            disabled={!aksesDraft || sedangMemuat || sedangMenyimpan}
            aria-busy={sedangMenyimpan}
            startIcon={
              sedangMenyimpan ? (
                <CircularProgress color="inherit" size={14} />
              ) : null
            }
            sx={{
              minWidth: 150,
              minHeight: 44,
              backgroundColor: "#D9B760",
              color: "#091827",
              fontSize: 11,
              "&:hover": { backgroundColor: "#E1C572" },
            }}
          >
            {sedangMenyimpan ? "Menyimpan..." : "Simpan hak akses"}
          </Button>
        </Box>
      </Box>
      <Snackbar
        open={Boolean(notifikasi)}
        autoHideDuration={3500}
        onClose={(_, reason) => {
          if (reason !== "clickaway") setNotifikasi(null);
        }}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: notifikasi?.severity === "success" ? "center" : "right",
        }}
      >
        {notifikasi && (
          notifikasi.severity === "success" ? (
            <Box
              role="status"
              aria-live="polite"
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                px: 1.75,
                py: 1.25,
                borderRadius: "10px",
                backgroundColor: "#0D1827",
                color: "#F7FAFC",
                boxShadow: "0 8px 20px rgba(13, 24, 39, 0.24)",
                fontSize: 12,
                fontWeight: 700,
                whiteSpace: "nowrap",
              }}
            >
              <CheckCircleRoundedIcon
                aria-hidden="true"
                sx={{ color: "#D9B760", fontSize: 24 }}
              />
              {notifikasi.message}
            </Box>
          ) : (
            <Alert
              onClose={() => setNotifikasi(null)}
              severity="error"
              variant="filled"
              sx={{ width: "100%" }}
            >
              {notifikasi.message}
            </Alert>
          )
        )}
      </Snackbar>
    </Box>
  );
}

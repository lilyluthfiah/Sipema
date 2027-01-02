
import { useEffect, useMemo, useState } from "react";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormHelperText from "@mui/material/FormHelperText";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import Snackbar from "@mui/material/Snackbar";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";

import { animasiMasuk } from "../../theme/animasi";
import {
  ambilPengguna,
  hapusPengguna,
  simpanPengguna,
} from "../../api/usersApi";

/* ========================================
   TOKEN PENDUKUNG
======================================== */

const PALET = {
  navy: "var(--users-navy)",
  onNavy: "var(--users-on-navy)",
  gold: "var(--users-gold)",
  goldDark: "var(--users-gold-dark)",
  goldText: "var(--users-gold-text)",
  goldSoft: "var(--users-gold-soft)",
  goldBorder: "var(--users-gold-border)",
  paper: "var(--users-paper)",
  surfaceAlt: "var(--users-surface-alt)",
  hover: "var(--users-hover)",
  border: "var(--users-border)",
  borderSoft: "var(--users-border-soft)",
  text: "var(--users-text)",
  textMuted: "var(--users-text-muted)",
  textSubtle: "var(--users-text-subtle)",
  danger: "var(--users-danger)",
  dangerSoft: "var(--users-danger-soft)",
  dangerBorder: "var(--users-danger-border)",
};

function warnaUntukMode(mode) {
  if (mode === "dark") {
    return {
      navy: "#F7FAFC",
      onNavy: "#091827",
      gold: "#D9B760",
      goldDark: "#D9B760",
      goldText: "#091827",
      goldSoft: "#253B4F",
      goldBorder: "#6D5B31",
      paper: "#102940",
      surfaceAlt: "#29465F",
      hover: "#153750",
      border: "#29465F",
      borderSoft: "#213A50",
      text: "#F7FAFC",
      textMuted: "#B9C7D6",
      textSubtle: "#9EB1C2",
      danger: "#FFB4AB",
      dangerSoft: "#4A2A2A",
      dangerBorder: "#6D302D",
    };
  }

  return {
    navy: "#091827",
    onNavy: "#FFFFFF",
    gold: "#D9B760",
    goldDark: "#B98A2E",
    goldText: "#091827",
    goldSoft: "#FBF6E8",
    goldBorder: "#E8D8AC",
    paper: "#FFFFFF",
    surfaceAlt: "#E8EDF2",
    hover: "#F8FAFC",
    border: "#DCE5EF",
    borderSoft: "#EEF2F5",
    text: "#102A43",
    textMuted: "#566B80",
    textSubtle: "#718196",
    danger: "#B42318",
    dangerSoft: "#FEF3F2",
    dangerBorder: "#F2C6C4",
  };
}

/* ========================================
   ICON
======================================== */

function IkonCari() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="17"
      height="17"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function IkonTambah() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function IkonHapus() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

/* ========================================
   DATA DAN KONSTANTA
======================================== */

const PERAN_LIST = ["Admin", "Sekretaris", "Karyawan"];
const FILTER_PERAN = ["Semua", ...PERAN_LIST];

const FORM_AWAL = {
  nama: "",
  divisi: "",
  username: "",
  sandi: "",
  peran: "Karyawan",
};

function inisial(nama) {
  return (nama || "").trim().charAt(0).toUpperCase() || "?";
}

/* ========================================
   STYLE
======================================== */

const gayaHeader = (mounted) => ({
  minHeight: "auto",
  marginBottom: "20px",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "20px",
  flexWrap: "wrap",
  "& h1": {
    margin: 0,
    color: PALET.navy,
    fontSize: 23,
    fontWeight: 800,
    letterSpacing: "-0.4px",
    lineHeight: 1.2,
  },
  "& p": {
    margin: "4px 0 0",
    color: PALET.textMuted,
    fontSize: 11,
    lineHeight: 1.6,
  },
  "@media (max-width:700px)": {
    flexDirection: "column",
    alignItems: "flex-start",
    gap: "10px",
    marginBottom: "16px",
  },
  ...(mounted ? animasiMasuk("0ms") : {}),
});

const gayaKartu = (mounted) => ({
  minWidth: 0,
  padding: "16px",
  border: `1px solid ${PALET.border}`,
  borderRadius: "10px",
  backgroundColor: PALET.paper,
  "@media (max-width:700px)": {
    padding: "12px",
  },
  ...(mounted ? animasiMasuk("80ms") : {}),
});

const gayaTombolUtama = {
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
  flexShrink: 0,
  padding: "11px 16px",
  minHeight: 44,
  border: 0,
  borderRadius: "9px",
  backgroundColor: PALET.gold,
  color: PALET.goldText,
  fontSize: 12,
  fontWeight: 700,
  "&:hover": {
    backgroundColor: "#E1C572",
  },
  "&:active": {
    backgroundColor: PALET.goldDark,
  },
  "&:focus-visible": {
    outline: `2px solid ${PALET.navy}`,
    outlineOffset: 2,
  },
};

const gayaTombolBatal = {
  padding: "10px 16px",
  minHeight: 44,
  border: `1px solid ${PALET.border}`,
  borderRadius: "9px",
  backgroundColor: PALET.paper,
  color: PALET.navy,
  fontSize: 12,
  fontWeight: 600,
  "&:hover": {
    backgroundColor: PALET.hover,
    borderColor: PALET.navy,
  },
  "&:active": {
    backgroundColor: PALET.goldSoft,
  },
  "&:focus-visible": {
    outline: `2px solid ${PALET.navy}`,
    outlineOffset: 2,
  },
};

const gayaTombolBahaya = {
  padding: "10px 16px",
  minHeight: 44,
  border: 0,
  borderRadius: "9px",
  backgroundColor: PALET.danger,
  color: "#ffffff",
  fontSize: 12,
  fontWeight: 700,
  "&:hover": {
    backgroundColor: "#8F1D14",
  },
  "&:active": {
    backgroundColor: "#73180F",
  },
};

const gayaCari = {
  width: "100%",
  maxWidth: "none",
  minWidth: 0,
  "& .MuiOutlinedInput-root": {
    minHeight: 40,
    borderRadius: "7px",
    backgroundColor: PALET.paper,
    color: PALET.text,
    "&:hover .MuiOutlinedInput-notchedOutline": {
      borderColor: PALET.textMuted,
    },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: PALET.gold,
    },
  },
  "& .MuiOutlinedInput-notchedOutline": {
    borderColor: PALET.border,
  },
  "& .MuiOutlinedInput-input": {
    padding: "9px 12px",
    fontSize: 12,
  },
  "& .MuiOutlinedInput-input::placeholder": {
    color: PALET.textMuted,
    opacity: 1,
  },
  "& .MuiInputAdornment-root": {
    marginRight: "8px",
    color: PALET.textSubtle,
  },
};

const gayaPeranBadge = (peran) => {
  const gaya = {
    Admin: {
      backgroundColor: PALET.navy,
      borderColor: PALET.navy,
      color: PALET.onNavy,
    },
    Sekretaris: {
      backgroundColor: PALET.goldSoft,
      borderColor: PALET.goldBorder,
      color: PALET.navy,
    },
    Karyawan: {
      backgroundColor: PALET.surfaceAlt,
      borderColor: PALET.border,
      color: PALET.textMuted,
    },
  }[peran];

  return {
    height: "auto",
    padding: "5px 10px",
    border: "1px solid",
    borderRadius: "8px",
    fontSize: 10,
    fontWeight: 700,
    ...gaya,
  };
};

const gayaLabelField = {
  color: PALET.text,
  fontSize: 11,
  fontWeight: 700,
};

const gayaTabel = {
  width: "100%",
  minWidth: 0,
  tableLayout: "fixed",
  borderCollapse: "collapse",
  "& thead th": {
    padding: "12px 12px",
    borderBottom: "none",
    backgroundColor: "#1C2E4D",
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: 750,
    letterSpacing: "0.4px",
    textTransform: "uppercase",
    textAlign: "left",
    whiteSpace: "nowrap",
  },
  "& tbody td": {
    padding: "8px",
    borderBottom: `1px solid ${PALET.borderSoft}`,
    color: PALET.text,
    fontSize: 12,
    verticalAlign: "middle",
  },
  "& tbody tr": {
    transition: "background 150ms ease",
  },
  "& tbody tr:hover": {
    backgroundColor: PALET.hover,
  },
  "& tbody tr:last-child td": {
    borderBottom: 0,
  },
  "& .MuiTableCell-root.kolom-aksi": {
    width: "18%",
    textAlign: "center",
    verticalAlign: "middle",
    paddingLeft: "4px",
    paddingRight: "4px",
  },
  "@media (max-width:700px)": {
    "& th:nth-of-type(1), & td:nth-of-type(1)": {
      width: "40%",
    },
    "& th:nth-of-type(2), & td:nth-of-type(2)": {
      display: "none",
    },
    "& th:nth-of-type(3), & td:nth-of-type(3)": {
      width: "24%",
    },
    "& .MuiTableCell-root.kolom-aksi": {
      width: "36%",
      padding: "4px 2px",
    },
    "& tbody td:first-of-type": {
      paddingLeft: "4px",
    },
  },
};

/* ========================================
   FIELD FORM
======================================== */

function Field({ htmlFor, label, children }) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: "7px",
      }}
    >
      <Typography
        component="label"
        htmlFor={htmlFor}
        sx={gayaLabelField}
      >
        {label}
      </Typography>
      {children}
    </Box>
  );
}

/* ========================================
   TABEL PENGGUNA
======================================== */

function TabelPengguna({
  mounted,
  cari,
  setCari,
  peranFilter,
  setPeranFilter,
  daftarTersaring,
  daftarPengguna,
  onTambah,
  onUbah,
  onHapus,
  formPanel,
  actionsDisabled,
  sedangMemuat,
  errorMemuat,
  onMuatUlang,
}) {
  const labelKosong =
    cari.trim() || peranFilter !== "Semua"
      ? "Pengguna tidak ditemukan"
      : "Belum ada pengguna";

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: formPanel
          ? {
              xs: "minmax(0, 1fr)",
              md: "minmax(0, 1fr) 300px",
            }
          : "minmax(0, 1fr)",
        alignItems: "start",
        gap: "16px",
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Box component="header" sx={gayaHeader(mounted)}>
          <Box sx={{ minWidth: 0 }}>
            <h1>Data pengguna</h1>
            <p>Kelola akun dan akses pengguna SIPEMA.</p>
          </Box>
        </Box>

        <Box
          component="section"
          aria-label="Daftar pengguna"
          sx={{ minWidth: 0, mb: 1.5 }}
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "minmax(0, 1fr)",
                lg: "minmax(0, 1fr) 390px",
              },
              alignItems: "center",
              gap: { xs: 1, lg: 2 },
              borderBottom: `1px solid ${PALET.border}`,
            }}
          >
            <Tabs
              value={peranFilter}
              onChange={(_event, value) => setPeranFilter(value)}
              variant="scrollable"
              scrollButtons="auto"
              aria-label="Filter pengguna berdasarkan peran"
              sx={{
                minWidth: 0,
                minHeight: 44,
                "& .MuiTabs-indicator": {
                  height: 2,
                  backgroundColor: PALET.goldDark,
                },
                "& .MuiTab-root": {
                  minWidth: 0,
                  minHeight: 44,
                  padding: "8px 12px",
                  color: PALET.textMuted,
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: "none",
                  cursor: "pointer",
                },
                "& .MuiTab-root.Mui-selected": {
                  color: PALET.navy,
                  fontWeight: 750,
                },
                "& .MuiTab-root:hover": {
                  backgroundColor: PALET.goldSoft,
                },
                "& .MuiTab-root:active": {
                  backgroundColor: PALET.goldBorder,
                },
                "& .MuiTabs-flexContainer": {
                  gap: "4px",
                },
              }}
            >
              {FILTER_PERAN.map((peran) => {
                const jumlah =
                  peran === "Semua"
                    ? daftarPengguna.length
                    : daftarPengguna.filter(
                        (item) => item.peran === peran,
                      ).length;

                return (
                  <Tab
                    key={peran}
                    value={peran}
                    label={`${peran} (${jumlah})`}
                    id={`pengguna-tab-${peran.toLowerCase()}`}
                    aria-controls="pengguna-tabpanel"
                  />
                );
              })}
            </Tabs>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: { xs: "stretch", sm: "flex-end" },
                gap: 1,
                minWidth: 0,
              }}
            >
              <TextField
                id="pengguna-search"
                size="small"
                value={cari}
                onChange={(event) => setCari(event.target.value)}
                placeholder="Nama atau username"
                aria-label="Nama atau username"
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <IkonCari />
                      </InputAdornment>
                    ),
                  },
                }}
                sx={{
                  ...gayaCari,
                  flex: { xs: "1 1 0", sm: "0 0 230px" },
                  minWidth: 0,
                }}
              />
              <Button
                variant="contained"
                disableElevation
                aria-label="Tambah pengguna"
                startIcon={<IkonTambah />}
                onClick={onTambah}
                disabled={actionsDisabled}
                sx={{
                  ...gayaTombolUtama,
                  minWidth: { xs: 44, sm: "auto" },
                  width: { xs: 44, sm: "auto" },
                  padding: { xs: 0, sm: "11px 16px" },
                  "& .MuiButton-startIcon": {
                    margin: { xs: 0, sm: "0 8px 0 -4px" },
                  },
                }}
              >
                <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
                  Tambah pengguna
                </Box>
              </Button>
            </Box>
          </Box>
        </Box>

        <Box
          sx={{
            ...gayaKartu(mounted),
            padding: 0,
            overflow: "hidden",
            "@media (max-width:700px)": { padding: 0 },
          }}
        >
          <Box
            id="pengguna-tabpanel"
            role="tabpanel"
            aria-labelledby={`pengguna-tab-${peranFilter.toLowerCase()}`}
            sx={{ minWidth: 0 }}
          >
            {sedangMemuat ? (
              <Box
                role="status"
                aria-live="polite"
                sx={{
                  minHeight: 180,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "10px",
                  color: PALET.textMuted,
                  fontSize: 12,
                }}
              >
                <CircularProgress
                  size={18}
                  sx={{ color: PALET.goldDark }}
                />
                Memuat data pengguna...
              </Box>
            ) : errorMemuat ? (
              <Box
                sx={{
                  minHeight: 180,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "12px",
                  textAlign: "center",
                }}
              >
                <Typography
                  role="alert"
                  sx={{
                    color: PALET.danger,
                    fontSize: 12,
                  }}
                >
                  {errorMemuat}
                </Typography>

                <Button
                  variant="outlined"
                  onClick={onMuatUlang}
                  sx={gayaTombolBatal}
                >
                  Coba lagi
                </Button>
              </Box>
            ) : daftarTersaring.length === 0 ? (
              <Box
                sx={{
                  minHeight: 180,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  gap: "6px",
                }}
              >
                <Typography
                  component="h2"
                  sx={{
                    color: PALET.navy,
                    fontSize: 14,
                    fontWeight: 700,
                  }}
                >
                  {labelKosong}
                </Typography>

                <Typography
                  sx={{
                    color: PALET.textMuted,
                    fontSize: 11,
                    lineHeight: 1.6,
                  }}
                >
                  {labelKosong === "Belum ada pengguna"
                    ? "Belum ada akun yang terdaftar."
                    : "Coba ubah kata kunci pencarian atau pilih peran lain."}
                </Typography>
              </Box>
            ) : (
              <TableContainer
                sx={{
                  width: "100%",
                  overflowX: "auto",
                }}
              >
                <Table size="small" sx={gayaTabel}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Pengguna</TableCell>
                      <TableCell className="kolom-divisi">
                        Divisi
                      </TableCell>
                      <TableCell>Peran</TableCell>
                      <TableCell className="kolom-aksi" align="center">
                        Aksi
                      </TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {daftarTersaring.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: "11px",
                              minWidth: 0,
                            }}
                          >
                            <Avatar
                              sx={{
                                width: 32,
                                height: 32,
                                flexShrink: 0,
                                backgroundColor: PALET.surfaceAlt,
                                color: PALET.navy,
                                fontSize: 12,
                                fontWeight: 750,
                              }}
                            >
                              {inisial(item.nama)}
                            </Avatar>

                            <Box sx={{ minWidth: 0 }}>
                              <Typography
                                component="strong"
                                sx={{
                                  display: "block",
                                  color: PALET.text,
                                  fontSize: 12,
                                  fontWeight: 700,
                                  lineHeight: 1.35,
                                  overflowWrap: "anywhere",
                                }}
                              >
                                {item.nama}
                              </Typography>

                              <Typography
                                component="small"
                                sx={{
                                  display: "block",
                                  marginTop: "2px",
                                  color: PALET.textSubtle,
                                  fontSize: 10,
                                  lineHeight: 1.4,
                                  overflowWrap: "anywhere",
                                }}
                              >
                                @{item.username}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>

                        <TableCell className="kolom-divisi">
                          <Typography
                            component="span"
                            sx={{
                              color: PALET.textMuted,
                              fontSize: 11,
                            }}
                          >
                            {item.divisi || "Belum diisi"}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Chip
                            label={item.peran}
                            variant="outlined"
                            sx={gayaPeranBadge(item.peran)}
                          />
                        </TableCell>

                        <TableCell className="kolom-aksi" align="center">
                          <Box
                            sx={{
                              width: "fit-content",
                              margin: "0 auto",
                              display: "flex",
                              alignItems: "center",
                              gap: "2px",
                            }}
                          >
                            <IconButton
                              aria-label={`Ubah ${item.nama}`}
                              title={`Ubah ${item.nama}`}
                              onClick={() => onUbah(item)}
                              disabled={actionsDisabled}
                              sx={{
                                width: 40,
                                height: 40,
                                color: PALET.navy,
                                borderRadius: "7px",
                                flexShrink: 0,
                                "&:hover": {
                                  backgroundColor: PALET.goldSoft,
                                },
                                "&:active": {
                                  backgroundColor: PALET.goldBorder,
                                },
                                "&:focus-visible": {
                                  outline: `2px solid ${PALET.goldDark}`,
                                },
                              }}
                            >
                              <EditOutlinedIcon
                                fontSize="small"
                                aria-hidden="true"
                              />
                            </IconButton>

                            {item.peran !== "Admin" && (
                              <IconButton
                                aria-label={`Hapus ${item.nama}`}
                                title={`Hapus ${item.nama}`}
                                onClick={() => onHapus(item)}
                                disabled={actionsDisabled}
                                sx={{
                                  width: 40,
                                  height: 40,
                                  color: PALET.textSubtle,
                                  borderRadius: "7px",
                                  flexShrink: 0,
                                  "&:hover": {
                                    backgroundColor: PALET.dangerSoft,
                                    color: PALET.danger,
                                  },
                                  "&:active": {
                                    backgroundColor: PALET.dangerBorder,
                                  },
                                  "&:focus-visible": {
                                    outline: `2px solid ${PALET.danger}`,
                                  },
                                }}
                              >
                                <DeleteOutlineOutlinedIcon
                                  fontSize="small"
                                  aria-hidden="true"
                                />
                              </IconButton>
                            )}
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>

        </Box>
      </Box>

      {formPanel}
    </Box>
  );
}

/* ========================================
   FORM PENGGUNA
======================================== */

function FormPengguna({
  mounted,
  form,
  ubahField,
  onSubmit,
  onKembali,
  opsiPeran,
  adminSedangDiedit,
  pesanError,
  idEdit,
  opsiDivisi,
  sedangMenyimpan,
}) {
  const judulForm =
    idEdit === null ? "Tambah pengguna" : "Ubah pengguna";

  return (
    <Box
      component="aside"
      aria-labelledby="judul-form-pengguna"
      sx={{
        ...gayaKartu(mounted),
        borderTop: `3px solid ${PALET.gold}`,
        padding: "16px",
      }}
    >
      <Typography
        id="judul-form-pengguna"
        component="h2"
        sx={{
          margin: "0 0 14px",
          color: PALET.navy,
          fontSize: 15,
          fontWeight: 750,
        }}
      >
        {judulForm}
      </Typography>

      <Box
        component="form"
        onSubmit={onSubmit}
        noValidate
        aria-label={judulForm}
        sx={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: "14px",
        }}
      >
        <Box
          sx={{
            width: "100%",
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr)",
            gap: "12px",
          }}
        >
          <Field htmlFor="pengguna-nama" label="Nama lengkap">
            <TextField
              id="pengguna-nama"
              size="small"
              value={form.nama}
              onChange={ubahField("nama")}
              placeholder="Nama lengkap"
              autoComplete="off"
              fullWidth
              required
            />
          </Field>

          <Field htmlFor="pengguna-divisi" label="Divisi">
            <TextField
              id="pengguna-divisi"
              size="small"
              value={form.divisi}
              onChange={ubahField("divisi")}
              placeholder="Nama divisi"
              autoComplete="off"
              fullWidth
              required
              slotProps={{
                htmlInput: {
                  list: "pengguna-daftar-divisi",
                },
              }}
            />

            <datalist id="pengguna-daftar-divisi">
              {opsiDivisi.map((divisi) => (
                <option key={divisi} value={divisi} />
              ))}
            </datalist>
          </Field>

          <Field htmlFor="pengguna-username" label="Username">
            <TextField
              id="pengguna-username"
              size="small"
              value={form.username}
              onChange={ubahField("username")}
              placeholder="Username"
              autoComplete="off"
              fullWidth
              required
            />
          </Field>

          <Field htmlFor="pengguna-peran" label="Peran">
            <TextField
              id="pengguna-peran"
              select
              size="small"
              value={form.peran}
              onChange={ubahField("peran")}
              fullWidth
              disabled={adminSedangDiedit}
              slotProps={{
                select: {
                  "aria-label": "Peran pengguna",
                },
              }}
            >
              {opsiPeran.map((peran) => (
                <MenuItem key={peran} value={peran}>
                  {peran}
                </MenuItem>
              ))}
            </TextField>

            {adminSedangDiedit && (
              <FormHelperText sx={{ margin: 0 }}>
                Peran Admin tidak dapat diubah.
              </FormHelperText>
            )}
          </Field>

          <Field htmlFor="pengguna-sandi" label="Kata sandi">
            <TextField
              id="pengguna-sandi"
              size="small"
              type="password"
              value={form.sandi}
              onChange={ubahField("sandi")}
              placeholder={
                idEdit === null
                  ? "Isi kata sandi"
                  : "Kosongkan jika tidak diubah"
              }
              autoComplete="new-password"
              fullWidth
              required={idEdit === null}
            />

            <FormHelperText sx={{ margin: 0 }}>
              {idEdit === null
                ? "Wajib diisi untuk pengguna baru."
                : "Biarkan kosong jika tidak ingin mengubah kata sandi."}
            </FormHelperText>
          </Field>
        </Box>

        {pesanError && (
          <Box
            role="alert"
            sx={{
              margin: 0,
              padding: "10px 13px",
              border: `1px solid ${PALET.dangerBorder}`,
              borderRadius: "9px",
              backgroundColor: PALET.dangerSoft,
              color: PALET.danger,
              fontSize: 11,
              fontWeight: 600,
            }}
          >
            {pesanError}
          </Box>
        )}

        <Box
          sx={{
            paddingTop: "12px",
            borderTop: `1px solid ${PALET.border}`,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "8px",
            "@media (max-width:360px)": {
              gridTemplateColumns: "1fr",
            },
          }}
        >
          <Button
            variant="outlined"
            disableElevation
            onClick={onKembali}
            sx={gayaTombolBatal}
            disabled={sedangMenyimpan}
          >
            Batal
          </Button>

          <Button
            variant="contained"
            disableElevation
            type="submit"
            sx={gayaTombolUtama}
            disabled={sedangMenyimpan}
          >
            {sedangMenyimpan ? "Menyimpan..." : "Simpan"}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

/* ========================================
   DIALOG HAPUS PENGGUNA
======================================== */

function DialogHapusPengguna({
  konfirmasiHapus,
  onBatal,
  onKonfirmasi,
  pesanError,
  sedangMenghapus,
}) {
  const { palette } = useTheme();
  const warna = warnaUntukMode(palette.mode);

  return (
    <Dialog
      open={Boolean(konfirmasiHapus)}
      onClose={sedangMenghapus ? undefined : onBatal}
      maxWidth="xs"
      fullWidth
      aria-labelledby="judul-konfirmasi-hapus"
      slotProps={{
        paper: {
          sx: {
            width: "100%",
            maxWidth: 380,
            padding: "22px",
            border: `1px solid ${warna.border}`,
            borderRadius: "10px",
            backgroundColor: warna.paper,
            boxShadow: "0 16px 40px rgba(9, 24, 39, 0.18)",
            textAlign: "center",
          },
        },
      }}
    >
      <Box
        sx={{
          width: 46,
          height: 46,
          margin: "0 auto 14px",
          display: "grid",
          placeItems: "center",
          borderRadius: "10px",
          backgroundColor: warna.dangerSoft,
          color: warna.danger,
        }}
      >
        <IkonHapus />
      </Box>

      <DialogTitle
        id="judul-konfirmasi-hapus"
        sx={{
          padding: 0,
          color: warna.navy,
          fontSize: 16,
          fontWeight: 700,
          lineHeight: 1.4,
        }}
      >
        Hapus pengguna?
      </DialogTitle>

      <DialogContent sx={{ padding: 0 }}>
        <Typography
          component="p"
          sx={{
            margin: "10px 0 14px",
            color: warna.textMuted,
            fontSize: 12,
            lineHeight: 1.6,
          }}
        >
          Data pengguna <strong>{konfirmasiHapus?.nama}</strong> (@
          {konfirmasiHapus?.username}) akan dihapus secara permanen.
        </Typography>

        {pesanError && (
          <Typography
            role="alert"
            sx={{
              mb: 2,
              color: warna.danger,
              fontSize: 11,
            }}
          >
            {pesanError}
          </Typography>
        )}
      </DialogContent>

      <DialogActions
        sx={{
          padding: 0,
          justifyContent: "center",
          gap: "10px",
        }}
      >
        <Button
          variant="outlined"
          disableElevation
          onClick={onBatal}
          sx={{
            ...gayaTombolBatal,
            borderColor: warna.border,
            backgroundColor: warna.paper,
            color: warna.navy,
            "&:hover": {
              backgroundColor: warna.hover,
              borderColor: warna.navy,
            },
            "&:focus-visible": {
              outline: `2px solid ${warna.navy}`,
              outlineOffset: 2,
            },
          }}
          disabled={sedangMenghapus}
        >
          Batal
        </Button>

        <Button
          variant="contained"
          disableElevation
          onClick={onKonfirmasi}
          sx={{
            ...gayaTombolBahaya,
            backgroundColor: warna.danger,
            color: palette.mode === "dark" ? "#091827" : "#FFFFFF",
            "&:hover": {
              backgroundColor:
                palette.mode === "dark" ? "#FF8D82" : "#8F1D14",
            },
            "&:focus-visible": {
              outline: `2px solid ${warna.danger}`,
              outlineOffset: 2,
            },
          }}
          disabled={sedangMenghapus}
        >
          {sedangMenghapus ? "Menghapus..." : "Hapus pengguna"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/* ========================================
   NOTIFIKASI
======================================== */

function NotifikasiPengguna({ notifikasi, onClose }) {
  return (
    <Snackbar
      open={Boolean(notifikasi)}
      autoHideDuration={2600}
      onClose={onClose}
      message={
        <Box
          component="span"
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "9px",
          }}
        >
          <Box
            component="span"
            sx={{
              width: 8,
              height: 8,
              flexShrink: 0,
              borderRadius: "50%",
              backgroundColor: "#B98A2E",
            }}
          />
          {notifikasi}
        </Box>
      }
      anchorOrigin={{
        vertical: "bottom",
        horizontal: "right",
      }}
      sx={{
        "@media (max-width:700px)": {
          right: 12,
          left: 12,
        },
      }}
    />
  );
}

/* ========================================
   HALAMAN PENGGUNA
======================================== */

export default function PenggunaPage() {
  const mounted = true;

  const [daftarPengguna, setDaftarPengguna] = useState([]);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [errorMemuat, setErrorMemuat] = useState("");
  const [muatUlangKunci, setMuatUlangKunci] = useState(0);

  const [formTerbuka, setFormTerbuka] = useState(false);
  const [sedangMenyimpan, setSedangMenyimpan] = useState(false);
  const [sedangMenghapus, setSedangMenghapus] = useState(false);

  const [form, setForm] = useState(FORM_AWAL);
  const [idEdit, setIdEdit] = useState(null);

  const [cari, setCari] = useState("");
  const [peranFilter, setPeranFilter] = useState("Semua");

  const [pesanError, setPesanError] = useState("");
  const [pesanErrorHapus, setPesanErrorHapus] = useState("");

  const [konfirmasiHapus, setKonfirmasiHapus] = useState(null);
  const [notifikasi, setNotifikasi] = useState("");

  /* MEMUAT DATA PENGGUNA */

  useEffect(() => {
    const controller = new AbortController();

    ambilPengguna({ signal: controller.signal })
      .then((users) => {
        if (!controller.signal.aborted) {
          setDaftarPengguna(users);
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setErrorMemuat(
            error instanceof Error
              ? error.message
              : "Daftar pengguna tidak dapat dimuat.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setSedangMemuat(false);
        }
      });

    return () => controller.abort();
  }, [muatUlangKunci]);

  /* NOTIFIKASI */

  useEffect(() => {
    if (!notifikasi) return undefined;

    const timer = setTimeout(() => {
      setNotifikasi("");
    }, 2600);

    return () => clearTimeout(timer);
  }, [notifikasi]);

  /* FILTER PENGGUNA */

  const daftarTersaring = useMemo(() => {
    const kunci = cari.trim().toLowerCase();

    return daftarPengguna.filter((item) => {
      const cocokCari =
        kunci === "" ||
        item.nama.toLowerCase().includes(kunci) ||
        item.username.toLowerCase().includes(kunci);

      const cocokPeran =
        peranFilter === "Semua" || item.peran === peranFilter;

      return cocokCari && cocokPeran;
    });
  }, [daftarPengguna, cari, peranFilter]);

  /* OPSI DIVISI */

  const opsiDivisi = useMemo(
    () =>
      [
        ...new Set(
          daftarPengguna
            .map((item) => item.divisi)
            .filter(Boolean),
        ),
      ].sort((a, b) => a.localeCompare(b, "id")),
    [daftarPengguna],
  );

  /* TAMBAH PENGGUNA */

  const bukaTambah = () => {
    setIdEdit(null);
    setForm(FORM_AWAL);
    setPesanError("");
    setFormTerbuka(true);
  };

  /* UBAH PENGGUNA */

  const bukaUbah = (item) => {
    setIdEdit(item.id);

    setForm({
      nama: item.nama,
      divisi: item.divisi || "",
      username: item.username,
      sandi: "",
      peran: item.peran,
    });

    setPesanError("");
    setFormTerbuka(true);
  };

  /* KEMBALI KE TABEL */

  const kembaliKeTabel = () => {
    setFormTerbuka(false);
    setIdEdit(null);
    setForm(FORM_AWAL);
    setPesanError("");
  };

  /* UBAH FIELD FORM */

  const ubahField = (field) => (event) => {
    const nilai = event.target.value;

    setForm((prev) => ({
      ...prev,
      [field]: nilai,
    }));

    if (pesanError) {
      setPesanError("");
    }
  };

  /* SIMPAN PENGGUNA */

  const handleSimpan = async (event) => {
    event.preventDefault();

    if (sedangMenyimpan) return;

    const nama = form.nama.trim();
    const username = form.username.trim();
    const divisi = form.divisi.trim();

    if (!nama) {
      setPesanError("Nama lengkap wajib diisi.");
      return;
    }

    if (!divisi) {
      setPesanError("Divisi wajib diisi.");
      return;
    }

    if (!username) {
      setPesanError("Username wajib diisi.");
      return;
    }

    if (!form.sandi.trim() && idEdit === null) {
      setPesanError("Kata sandi wajib diisi.");
      return;
    }

    const usernameTerpakai = daftarPengguna.some(
      (item) =>
        item.username.toLowerCase() === username.toLowerCase() &&
        item.id !== idEdit,
    );

    if (usernameTerpakai) {
      setPesanError("Username sudah dipakai pengguna lain.");
      return;
    }

    setSedangMenyimpan(true);
    setPesanError("");

    try {
      const penggunaTersimpan = await simpanPengguna(
        {
          ...form,
          nama,
          username,
          divisi,
        },
        idEdit,
      );

      setDaftarPengguna((prev) => {
        const berikutnya =
          idEdit === null
            ? [...prev, penggunaTersimpan]
            : prev.map((item) =>
                item.id === idEdit
                  ? penggunaTersimpan
                  : item,
              );

        return berikutnya.sort((a, b) => {
          const selisihPeran =
            PERAN_LIST.indexOf(a.peran) -
            PERAN_LIST.indexOf(b.peran);

          return (
            selisihPeran ||
            a.nama.localeCompare(b.nama, "id")
          );
        });
      });

      setNotifikasi(
        idEdit === null
          ? `Pengguna "${nama}" berhasil ditambahkan.`
          : `Data pengguna "${nama}" berhasil diperbarui.`,
      );

      kembaliKeTabel();
    } catch (error) {
      setPesanError(
        error instanceof Error
          ? error.message
          : "Data pengguna tidak dapat disimpan.",
      );
    } finally {
      setSedangMenyimpan(false);
    }
  };

  /* HAPUS PENGGUNA */

  const eksekusiHapus = async () => {
    if (!konfirmasiHapus || sedangMenghapus) return;

    setSedangMenghapus(true);
    setPesanErrorHapus("");

    try {
      await hapusPengguna(konfirmasiHapus.id);

      setDaftarPengguna((prev) =>
        prev.filter(
          (item) => item.id !== konfirmasiHapus.id,
        ),
      );

      setNotifikasi(
        `Pengguna "${konfirmasiHapus.nama}" berhasil dihapus.`,
      );

      setKonfirmasiHapus(null);
    } catch (error) {
      setPesanErrorHapus(
        error instanceof Error
          ? error.message
          : "Pengguna tidak dapat dihapus.",
      );
    } finally {
      setSedangMenghapus(false);
    }
  };

  /* OPSI PERAN */

  const opsiPeran = useMemo(() => {
    if (idEdit !== null && form.peran === "Admin") {
      return ["Admin"];
    }

    return PERAN_LIST.filter(
      (peran) => peran !== "Admin",
    );
  }, [idEdit, form.peran]);

  const adminSedangDiedit =
    idEdit !== null && form.peran === "Admin";

  /* MUAT ULANG */

  const muatUlang = () => {
    setSedangMemuat(true);
    setErrorMemuat("");
    setMuatUlangKunci((value) => value + 1);
  };

  /* PANEL FORM */

  const formPanel = formTerbuka ? (
    <FormPengguna
      mounted={mounted}
      form={form}
      ubahField={ubahField}
      onSubmit={handleSimpan}
      onKembali={kembaliKeTabel}
      opsiPeran={opsiPeran}
      opsiDivisi={opsiDivisi}
      adminSedangDiedit={adminSedangDiedit}
      pesanError={pesanError}
      idEdit={idEdit}
      sedangMenyimpan={sedangMenyimpan}
    />
  ) : null;

  /* TAMPILAN UTAMA */

  return (
    <Box
      sx={(theme) => {
        const colors = warnaUntukMode(theme.palette.mode);

        return {
          width: "100%",

          "--users-navy": colors.navy,
          "--users-on-navy": colors.onNavy,
          "--users-gold": colors.gold,
          "--users-gold-dark": colors.goldDark,
          "--users-gold-text": colors.goldText,
          "--users-gold-soft": colors.goldSoft,
          "--users-gold-border": colors.goldBorder,
          "--users-paper": colors.paper,
          "--users-surface-alt": colors.surfaceAlt,
          "--users-hover": colors.hover,
          "--users-border": colors.border,
          "--users-border-soft": colors.borderSoft,
          "--users-text": colors.text,
          "--users-text-muted": colors.textMuted,
          "--users-text-subtle": colors.textSubtle,
          "--users-danger": colors.danger,
          "--users-danger-soft": colors.dangerSoft,
          "--users-danger-border": colors.dangerBorder,

          "& button:not(:disabled), & [role='tab']:not([aria-disabled='true'])": {
            cursor: "pointer",
          },

          "& button:disabled, & [role='tab'][aria-disabled='true']": {
            cursor: "not-allowed",
          },
        };
      }}
    >
      <TabelPengguna
        mounted={mounted}
        cari={cari}
        setCari={setCari}
        peranFilter={peranFilter}
        setPeranFilter={setPeranFilter}
        daftarTersaring={daftarTersaring}
        daftarPengguna={daftarPengguna}
        onTambah={bukaTambah}
        onUbah={bukaUbah}
        onHapus={(item) => {
          setPesanErrorHapus("");
          setKonfirmasiHapus(item);
        }}
        formPanel={formPanel}
        actionsDisabled={formTerbuka || sedangMenyimpan}
        sedangMemuat={sedangMemuat}
        errorMemuat={errorMemuat}
        onMuatUlang={muatUlang}
      />

      <DialogHapusPengguna
        konfirmasiHapus={konfirmasiHapus}
        onBatal={() => {
          setKonfirmasiHapus(null);
          setPesanErrorHapus("");
        }}
        onKonfirmasi={eksekusiHapus}
        pesanError={pesanErrorHapus}
        sedangMenghapus={sedangMenghapus}
      />

      <NotifikasiPengguna
        notifikasi={notifikasi}
        onClose={() => setNotifikasi("")}
      />
    </Box>
  );
}

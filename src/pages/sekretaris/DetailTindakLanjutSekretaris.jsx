import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import Typography from "@mui/material/Typography";
import { ambilTindakLanjutById } from "../../api/followUpApi";
import {
  ruteSekretaris,
  ubahTindakLanjutSekretarisPath,
} from "../../router/rute";
import PanelBuktiTindakLanjut from "../tindak-lanjut/PanelBuktiTindakLanjut";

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

function warnaStatusChip(status) {
  if (status === "Selesai") return "success";
  if (status === "Proses") return "info";
  return "warning";
}

function BarisDetail({ label, children }) {
  return (
    <Box>
      <Typography sx={{ fontSize: 12, color: "text.secondary", mb: 0.5 }}>
        {label}
      </Typography>
      <Typography sx={{ color: "text.primary", fontSize: 13, fontWeight: 600 }}>
        {children || "-"}
      </Typography>
    </Box>
  );
}

export default function DetailTindakLanjutSekretaris() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [pesanError, setPesanError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setSedangMemuat(true);
    setPesanError("");
    ambilTindakLanjutById(id, { signal: controller.signal })
      .then((item) => {
        if (!controller.signal.aborted) setData(item);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setPesanError(error instanceof Error ? error.message : "Detail tindak lanjut tidak dapat dimuat.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setSedangMemuat(false);
      });
    return () => controller.abort();
  }, [id]);

  if (sedangMemuat) {
    return <Box role="status" sx={{ p: 3, color: "text.secondary" }}>Memuat detail tindak lanjut...</Box>;
  }

  if (!data) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography component="h1" sx={{ fontSize: 20, fontWeight: 700, color: "text.primary" }}>
          {pesanError ? "Tindak lanjut tidak dapat dimuat" : "Tindak lanjut tidak ditemukan"}
        </Typography>
        {pesanError && <Typography role="alert" sx={{ mt: 1, color: "error.main" }}>{pesanError}</Typography>}
        <Button onClick={() => navigate(ruteSekretaris.tindakLanjut)}>
          Kembali ke daftar tindak lanjut
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: "1400px", width: "100%", margin: "0 auto", paddingBottom: 4 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
          mb: 2,
        }}
      >
        <Button
          onClick={() => navigate(ruteSekretaris.tindakLanjut)}
          startIcon={<ArrowBackIcon />}
          sx={{
            textTransform: "none",
            color: "text.secondary",
            fontWeight: 600,
            fontSize: 14,
            padding: 0,
            "&:hover": { backgroundColor: "transparent", color: "primary.main" },
          }}
        >
          Kembali ke daftar tindak lanjut
        </Button>
        {!data.minuteDecisionId && (
          <Button
            onClick={() => navigate(ubahTindakLanjutSekretarisPath(data.id))}
            variant="contained"
            startIcon={<EditOutlinedIcon />}
            sx={{
              minHeight: 44,
              bgcolor: "primary.main",
              color: "primary.contrastText",
            }}
          >
            Ubah tindak lanjut
          </Button>
        )}
      </Box>

      <Box sx={{ mb: 3 }}>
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
          Detail tindak lanjut
        </Typography>
        <Typography sx={{ mt: "8px", color: "text.secondary", fontSize: 13, lineHeight: 1.6 }}>
          {data.kode} · {data.meeting}
        </Typography>
      </Box>

      <Card
        elevation={0}
        sx={{
          borderRadius: "12px",
          padding: 3,
          border: "1px solid",
          borderColor: "divider",
          backgroundColor: "background.paper",
          boxShadow: "0 1px 3px rgba(9, 24, 39, 0.04)",
        }}
      >
        <Box sx={{ display: "grid", gap: 2.5 }}>
          <BarisDetail label="Tindak lanjut">{data.judul}</BarisDetail>
          <BarisDetail label="PIC">{data.pic}</BarisDetail>
          <BarisDetail label="Tenggat">{formatTanggal(data.tenggat)}</BarisDetail>
          <Box>
            <Typography sx={{ fontSize: 12, color: "text.secondary", mb: 0.75 }}>
              Status
            </Typography>
            <Chip
              label={data.status}
              color={warnaStatusChip(data.status)}
              variant={data.status === "Selesai" ? "filled" : "outlined"}
              size="small"
              sx={{
                fontWeight: 600,
                fontSize: 12,
                borderRadius: "16px",
                height: 26,
              }}
            />
          </Box>
          <Box>
            <Typography sx={{ fontSize: 12, color: "text.secondary", mb: 0.75 }}>
              Agenda terkait meeting
            </Typography>
            {data.keputusan?.length ? (
              <Box component="ul" sx={{ m: 0, pl: 2.5, color: "text.primary" }}>
                {data.keputusan.map((keputusan) => (
                  <li key={keputusan}>
                    <Typography sx={{ fontSize: 13, lineHeight: 1.7 }}>
                      {keputusan}
                    </Typography>
                  </li>
                ))}
              </Box>
            ) : (
              <Typography sx={{ color: "text.secondary", fontSize: 13 }}>
                Tidak ada keputusan yang dipilih.
              </Typography>
            )}
          </Box>
        </Box>
      </Card>
      <PanelBuktiTindakLanjut
        followUpId={data.id}
        assigneeId={data.assigneeId}
        evidence={data.evidence}
      />
    </Box>
  );
}

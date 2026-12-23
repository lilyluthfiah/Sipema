import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";
import { ambilTindakLanjutById, ubahStatusTindakLanjut } from "../../api/followUpApi";
import { ruteKaryawan } from "../../router/rute";
import PanelBuktiTindakLanjut from "../tindak-lanjut/PanelBuktiTindakLanjut";

export default function DetailTindakLanjutKaryawan() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [sedangMenyimpan, setSedangMenyimpan] = useState(false);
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

  const ubahStatus = async (status) => {
    setSedangMenyimpan(true);
    setPesanError("");
    try {
      const updated = await ubahStatusTindakLanjut(id, status);
      setData((current) => ({
        ...updated,
        evidence: current?.evidence || [],
      }));
    } catch (error) {
      setPesanError(error instanceof Error ? error.message : "Status tindak lanjut tidak dapat diperbarui.");
    } finally {
      setSedangMenyimpan(false);
    }
  };

  return (
    <Box sx={{ minHeight: 300, display: "grid", placeItems: "center" }}>
      <Box
        sx={{
          maxWidth: 520,
          p: { xs: 2.5, md: 3 },
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 3,
          bgcolor: "background.paper",
          textAlign: "center",
        }}
      >
        {sedangMemuat ? (
          <Box role="status" sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1.5, color: "text.secondary" }}>
            <CircularProgress size={20} />
            Memuat detail tindak lanjut...
          </Box>
        ) : !data ? (
          <>
            <Typography component="h1" sx={{ m: 0, color: "text.primary", fontSize: { xs: 20, md: 22 }, fontWeight: 800 }}>
              Tindak lanjut tidak ditemukan
            </Typography>
            {pesanError && <Typography role="alert" sx={{ mt: 1, color: "error.main", fontSize: 12 }}>{pesanError}</Typography>}
            <Button
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate(ruteKaryawan.tindakLanjut)}
              sx={{ mt: 2, minHeight: 44, color: "primary.main" }}
            >
              Kembali ke tindak lanjut saya
            </Button>
          </>
        ) : (
          <>
            <Typography component="h1" sx={{ m: 0, color: "text.primary", fontSize: { xs: 20, md: 22 }, fontWeight: 800 }}>
              {data.judul}
            </Typography>
            <Typography sx={{ mt: 1, color: "text.secondary", fontSize: 12, lineHeight: 1.7 }}>
              {data.kode} · {data.meeting}
            </Typography>
            <Typography sx={{ mt: 1, color: "text.secondary", fontSize: 12 }}>
              Tenggat: {data.tenggat}
            </Typography>
            <Typography sx={{ mt: 1, color: "text.primary", fontSize: 13, fontWeight: 700 }}>
              Status: {data.status}
            </Typography>
            {pesanError && <Typography role="alert" sx={{ mt: 1, color: "error.main", fontSize: 12 }}>{pesanError}</Typography>}
            <Box sx={{ mt: 2, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 1 }}>
              {[
                ["belum_dimulai", "Belum dimulai"],
                ["proses", "Proses"],
                ["selesai", "Selesai"],
              ].map(([status, label]) => (
                <Button
                  key={status}
                  variant={data.statusApi === status ? "contained" : "outlined"}
                  disabled={sedangMenyimpan || data.statusApi === status}
                  onClick={() => ubahStatus(status)}
                  sx={{ minHeight: 44 }}
                >
                  {label}
                </Button>
              ))}
            </Box>
            <PanelBuktiTindakLanjut
              followUpId={data.id}
              assigneeId={data.assigneeId}
              evidence={data.evidence}
            />
            <Button
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate(ruteKaryawan.tindakLanjut)}
              sx={{ mt: 1, minHeight: 44, color: "primary.main" }}
            >
              Kembali ke tindak lanjut saya
            </Button>
          </>
        )}
      </Box>
    </Box>
  );
}

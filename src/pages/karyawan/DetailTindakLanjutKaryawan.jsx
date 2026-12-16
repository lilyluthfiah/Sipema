import { useNavigate } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { ruteKaryawan } from "../../router/rute";

export default function DetailTindakLanjutKaryawan() {
  const navigate = useNavigate();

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
        <Typography component="h1" sx={{ m: 0, color: "text.primary", fontSize: { xs: 20, md: 22 }, fontWeight: 800 }}>
          Detail tindak lanjut belum tersedia
        </Typography>
        <Typography sx={{ mt: 1, color: "text.secondary", fontSize: 12, lineHeight: 1.7 }}>
          Tugas, PIC, status, deadline, dan bukti belum terhubung ke backend. Pembaruan progres tidak disimpan sementara.
        </Typography>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(ruteKaryawan.tindakLanjut)}
          sx={{ mt: 2, minHeight: 44, color: "primary.main" }}
        >
          Kembali ke tindak lanjut saya
        </Button>
      </Box>
    </Box>
  );
}

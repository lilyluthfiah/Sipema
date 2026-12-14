import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { useLocation, useNavigate } from "react-router-dom";
import { menuNavigasiSekretaris, ruteSekretaris } from "../../router/rute";

export default function HalamanSekretarisPlaceholder() {
  const navigate = useNavigate();
  const location = useLocation();
  const namaHalaman =
    menuNavigasiSekretaris.find((item) => item.path === location.pathname)?.nama ||
    "Halaman Sekretaris";

  return (
    <Box
      sx={{
        minHeight: 390,
        p: { xs: 3, md: 5 },
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 3,
        bgcolor: "background.paper",
      }}
    >
      <Typography component="h1" sx={{ m: 0, color: "text.primary", fontSize: 24, fontWeight: 800 }}>
        {namaHalaman}
      </Typography>
      <Typography sx={{ maxWidth: 440, mt: 1.5, mb: 3, color: "text.secondary", fontSize: 13, lineHeight: 1.7 }}>
        Modul ini belum terhubung dengan backend. Belum ada data permanen yang ditambahkan.
      </Typography>
      <Button
        variant="contained"
        onClick={() => navigate(ruteSekretaris.beranda)}
        sx={{ minHeight: 44, bgcolor: "primary.main", color: "primary.contrastText" }}
      >
        Kembali ke Beranda
      </Button>
    </Box>
  );
}

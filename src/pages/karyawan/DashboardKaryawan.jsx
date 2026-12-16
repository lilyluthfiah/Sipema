import { useEffect, useMemo, useState } from "react";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import MenuIcon from "@mui/icons-material/Menu";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import ChecklistOutlinedIcon from "@mui/icons-material/ChecklistOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import { useAuth } from "../../auth/AuthContext";
import { menuNavigasiKaryawan, rute, ruteKaryawan } from "../../router/rute";
import { ambilMeetings } from "../../api/meetingApi";

const TEMA_KEY = "sipema_tema";

const ikonMenu = {
  [ruteKaryawan.beranda]: <HomeOutlinedIcon />,
  [ruteKaryawan.meeting]: <CalendarMonthOutlinedIcon />,
  [ruteKaryawan.tindakLanjut]: <ChecklistOutlinedIcon />,
};

function buatTema(mode) {
  const gelap = mode === "dark";
  return createTheme({
    palette: {
      mode,
      primary: {
        main: gelap ? "#D9B760" : "#B98A2E",
        contrastText: gelap ? "#091827" : "#FFFFFF",
      },
      background: {
        default: gelap ? "#091827" : "#F4F7FB",
        paper: gelap ? "#102940" : "#FFFFFF",
      },
      text: {
        primary: gelap ? "#F7FAFC" : "#102A43",
        secondary: gelap ? "#B9C7D6" : "#60758A",
      },
      divider: gelap ? "#29465F" : "#DCE5EF",
      error: { main: "#D95757" },
      success: { main: "#2FA66A" },
      warning: { main: "#D9B760" },
    },
    typography: {
      fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
      fontSize: 13,
      button: { textTransform: "none", fontWeight: 700 },
    },
    shape: { borderRadius: 10 },
    components: {
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { borderRadius: 9, minHeight: 44, boxShadow: "none" },
        },
      },
      MuiIconButton: {
        styleOverrides: { root: { borderRadius: 9 } },
      },
    },
  });
}

function judulHalaman(pathname) {
  const item = menuNavigasiKaryawan.find((menu) => pathname === menu.path);
  return item?.nama || "Beranda";
}

function SidebarKaryawan({ onItemClick }) {
  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        px: { xs: 1, md: 2 },
        py: { xs: 2, md: 3 },
        bgcolor: "#091827",
        color: "#FFFFFF",
      }}
    >
      <Box
        component={NavLink}
        to={ruteKaryawan.beranda}
        onClick={onItemClick}
        sx={{
          minHeight: 44,
          px: { xs: 0, md: 1 },
          mb: 3,
          display: "flex",
          alignItems: "center",
          justifyContent: { xs: "center", md: "flex-start" },
          color: "#FFFFFF",
          textDecoration: "none",
          fontSize: { xs: 16, md: 20 },
          fontWeight: 800,
          letterSpacing: "1px",
          "&:focus-visible": { outline: "2px solid #D9B760", outlineOffset: 2 },
        }}
      >
        SIPEMA
      </Box>
      <Typography
        sx={{
          display: { xs: "none", md: "block" },
          px: 1,
          mb: 1,
          color: "#9EB1C2",
          fontSize: 10,
          fontWeight: 800,
          letterSpacing: "1.2px",
        }}
      >
        MENU UTAMA
      </Typography>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}>
        {menuNavigasiKaryawan.map((item) => (
          <IconButton
            component={NavLink}
            to={item.path}
            onClick={onItemClick}
            aria-label={item.nama}
            key={item.path}
            sx={{
              width: "100%",
              height: 46,
              px: { xs: 0, md: 1.25 },
              justifyContent: { xs: "center", md: "flex-start" },
              gap: 1.25,
              borderRadius: "10px",
              color: "#B9C7D6",
              fontSize: 12,
              fontWeight: 600,
              "& .menu-label": { display: { xs: "none", md: "inline" } },
              "& .menu-icon": { width: 22, height: 22, display: "grid", placeItems: "center" },
              "&:hover": { bgcolor: "#102940", color: "#FFFFFF" },
              "&.active": {
                bgcolor: "#D9B760",
                color: "#091827",
                "&:hover": { bgcolor: "#E1C572" },
              },
              "&:focus-visible": { outline: "2px solid #D9B760", outlineOffset: 2 },
            }}
          >
            <Box component="span" className="menu-icon" aria-hidden="true">
              {ikonMenu[item.path]}
            </Box>
            <Typography component="span" className="menu-label" sx={{ fontSize: 12, fontWeight: "inherit" }}>
              {item.nama}
            </Typography>
          </IconButton>
        ))}
      </Box>
    </Box>
  );
}

export default function DashboardKaryawan() {
  const mounted = true;
  const [mode, setMode] = useState(() => {
    const tersimpan = window.localStorage.getItem(TEMA_KEY);
    return tersimpan === "dark" ? "dark" : "light";
  });
  const isMobile = useMediaQuery("(max-width:700px)");
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [menuProfil, setMenuProfil] = useState(null);
  const [meetings, setMeetings] = useState([]);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [pesanError, setPesanError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, pengguna } = useAuth();
  const namaUser = pengguna?.nama || pengguna?.username || "Karyawan";
  const inisialUser = namaUser
    .split(" ")
    .map((bagian) => bagian[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const tema = useMemo(() => buatTema(mode), [mode]);

  const muatMeetings = async () => {
    setSedangMemuat(true);
    setPesanError("");
    try {
      setMeetings(await ambilMeetings());
    } catch (error) {
      setPesanError(error instanceof Error ? error.message : "Data meeting tidak dapat dimuat.");
    } finally {
      setSedangMemuat(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    ambilMeetings({}, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setMeetings(data);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setPesanError(error instanceof Error ? error.message : "Data meeting tidak dapat dimuat.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setSedangMemuat(false);
      });
    return () => controller.abort();
  }, []);

  const gantiTema = () => {
    const berikutnya = mode === "light" ? "dark" : "light";
    setMode(berikutnya);
    window.localStorage.setItem(TEMA_KEY, berikutnya);
  };

  const handleLogout = async () => {
    setMenuProfil(null);
    await logout();
    navigate(rute.login, { replace: true });
  };

  const handleToggleSidebar = () => {
    if (isMobile) {
      setMobileDrawerOpen((prev) => !prev);
    } else {
      setDesktopSidebarOpen((prev) => !prev);
    }
  };

  return (
    <ThemeProvider theme={tema}>
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          bgcolor: "background.default",
          color: "text.primary",
          fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
          fontSize: 13,
        }}
      >
        {!isMobile && (
          <Box
            sx={{
              width: desktopSidebarOpen ? 190 : 0,
              transition: "width 200ms ease",
              overflow: "hidden",
              flexShrink: 0,
              position: "sticky",
              top: 0,
              alignSelf: "flex-start",
              height: "100vh",
            }}
          >
            <Box sx={{ width: 190 }}>
              <SidebarKaryawan />
            </Box>
          </Box>
        )}

        {isMobile && (
          <Drawer
            anchor="left"
            open={mobileDrawerOpen}
            onClose={() => setMobileDrawerOpen(false)}
            slotProps={{ paper: { sx: { width: 190 } } }}
          >
            <SidebarKaryawan onItemClick={() => setMobileDrawerOpen(false)} />
          </Drawer>
        )}

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box
            component="header"
            sx={{
              height: { xs: 65, md: 72 },
              px: { xs: 1.5, md: 2.5 },
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
              bgcolor: "background.paper",
              borderBottom: "1px solid",
              borderColor: "divider",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
              <IconButton
                onClick={handleToggleSidebar}
                aria-label={isMobile ? "Buka menu navigasi" : "Toggle sidebar"}
                aria-expanded={isMobile ? mobileDrawerOpen : desktopSidebarOpen}
                sx={{ width: 44, height: 44, border: "1px solid", borderColor: "divider", color: "text.primary" }}
              >
                <MenuIcon />
              </IconButton>
              <Typography component="h1" sx={{ color: "text.primary", fontSize: { xs: 15, md: 16 }, fontWeight: 800 }}>
                {judulHalaman(location.pathname)}
              </Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <IconButton
                onClick={gantiTema}
                aria-label={mode === "light" ? "Aktifkan mode gelap" : "Aktifkan mode terang"}
                title={mode === "light" ? "Mode gelap" : "Mode terang"}
                sx={{ width: 44, height: 44, border: "1px solid", borderColor: "divider", color: "text.primary" }}
              >
                {mode === "light" ? <DarkModeOutlinedIcon /> : <LightModeOutlinedIcon />}
              </IconButton>
              <IconButton
                onClick={(event) => setMenuProfil(event.currentTarget)}
                aria-label="Buka menu profil"
                aria-haspopup="menu"
                aria-expanded={Boolean(menuProfil)}
                sx={{ minWidth: 44, height: 44, px: 0.5, borderRadius: 2 }}
              >
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: "50%",
                    bgcolor: "primary.main",
                    color: "primary.contrastText",
                    fontSize: 12,
                    fontWeight: 800,
                  }}
                >
                  {inisialUser}
                </Box>
                <Box sx={{ display: { xs: "none", sm: "block", textAlign: "left", ml: 0.75 } }}>
                  <Typography sx={{ color: "text.primary", fontSize: 12, fontWeight: 700, lineHeight: 1.2 }}>
                    {namaUser}
                  </Typography>
                  <Typography sx={{ mt: 0.35, color: "text.secondary", fontSize: 10 }}>
                    Karyawan
                  </Typography>
                </Box>
                <KeyboardArrowDownIcon sx={{ display: { xs: "none", sm: "block" }, color: "text.secondary", fontSize: 17 }} />
              </IconButton>
              <Menu
                anchorEl={menuProfil}
                open={Boolean(menuProfil)}
                onClose={() => setMenuProfil(null)}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
              >
                <MenuItem onClick={handleLogout} sx={{ minHeight: 44, gap: 1 }}>
                  <LogoutOutlinedIcon fontSize="small" />
                  Keluar
                </MenuItem>
              </Menu>
            </Box>
          </Box>
          <Box
            sx={{
              maxWidth: 1400,
              mx: "auto",
              px: { xs: "16px", md: "32px" },
              py: { xs: "20px", md: "28px" },
            }}
          >
            <Outlet context={{ mounted, namaUser, meetings, sedangMemuat, pesanError, muatMeetings }} />
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

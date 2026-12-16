
import { useEffect, useMemo, useState } from "react";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import MenuIcon from "@mui/icons-material/Menu";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import GroupOutlinedIcon from "@mui/icons-material/GroupOutlined";
import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
import ChecklistOutlinedIcon from "@mui/icons-material/ChecklistOutlined";
import AssessmentOutlinedIcon from "@mui/icons-material/AssessmentOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import { useAuth } from "../../auth/AuthContext";
import { ambilMeetings } from "../../api/meetingApi";
import { menuNavigasi, rute } from "../../router/rute";

const TEMA_KEY = "sipema_tema";

function buatTema(mode) {
  const gelap = mode === "dark";
  return createTheme({
    palette: {
      mode,
      primary: {
        main: gelap ? "#D9B760" : "#B98A2E",
        contrastText: "#091827",
      },
      background: {
        default: gelap ? "#091827" : "#F4F7FB",
        paper: gelap ? "#102940" : "#FFFFFF",
      },
      text: {
        primary: gelap ? "#F7FAFC" : "#102A43",
        secondary: gelap ? "#B9C7D6" : "#566B80",
      },
      divider: gelap ? "#29465F" : "#DCE5EF",
      error: { main: gelap ? "#FFB4AB" : "#B42318" },
      success: { main: "#2FA66A" },
      warning: { main: "#D9B760" },
      info: { main: "#5E9BBE" },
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
      MuiMenu: {
        styleOverrides: {
          paper: { border: "1px solid", borderColor: "divider" },
        },
      },
    },
  });
}

const ikonMenu = {
  [rute.beranda]: <HomeOutlinedIcon />,
  [rute.pengguna]: <GroupOutlinedIcon />,
  [rute.hakAkses]: <AdminPanelSettingsOutlinedIcon />,
  [rute.monitoringMeeting]: <CalendarMonthOutlinedIcon />,
  [rute.tindakLanjut]: <ChecklistOutlinedIcon />,
  [rute.laporan]: <AssessmentOutlinedIcon />,
};

function judulHalaman(pathname) {
  const item = menuNavigasi.find(
    (menu) => pathname === menu.path || pathname.startsWith(`${menu.path}/`),
  );
  return item?.nama || "Beranda";
}

function SidebarAdmin({
  meetings,
  sedangMemuat,
  pesanError,
  onRetry,
  onItemClick,
}) {
  const statusCount = {
    terjadwal: meetings.filter((item) => item.statusApi === "terjadwal").length,
    berlangsung: meetings.filter((item) => item.statusApi === "berlangsung").length,
    selesai: meetings.filter((item) => item.statusApi === "selesai").length,
    dibatalkan: meetings.filter((item) => item.statusApi === "dibatalkan").length,
  };

  const statusRows = [
    { label: "Dijadwalkan", count: statusCount.terjadwal, color: "#D9B760" },
    { label: "Berlangsung", count: statusCount.berlangsung, color: "#5E9BBE" },
    { label: "Selesai", count: statusCount.selesai, color: "#2FA66A" },
    { label: "Dibatalkan", count: statusCount.dibatalkan, color: "#D95757" },
  ];

  return (
    <Box
      component="aside"
      aria-label="Navigasi admin"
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
        to={rute.beranda}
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
          "&:focus-visible": {
            outline: "2px solid #D9B760",
            outlineOffset: 2,
          },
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

      <Box
        component="nav"
        aria-label="Menu utama"
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 0.75,
        }}
      >
        {menuNavigasi.map((item) => (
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
              "& .menu-label": {
                display: { xs: "none", md: "inline" },
                whiteSpace: "nowrap",
                textAlign: "left",
                lineHeight: 1.2,
              },
              "& .menu-icon": {
                width: 22,
                height: 22,
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              },
              "&:hover": {
                bgcolor: "#102940",
                color: "#FFFFFF",
              },
              "&.active": {
                bgcolor: "#D9B760",
                color: "#091827",
                "&:hover": {
                  bgcolor: "#E1C572",
                },
              },
              "&:focus-visible": {
                outline: "2px solid #D9B760",
                outlineOffset: 2,
              },
            }}
          >
            <Box component="span" className="menu-icon" aria-hidden="true">
              {ikonMenu[item.path]}
            </Box>

            <Typography
              component="span"
              className="menu-label"
              sx={{
                fontSize: 12,
                fontWeight: "inherit",
                whiteSpace: "nowrap",
                textAlign: "left",
                lineHeight: 1.2,
              }}
            >
              {item.nama}
            </Typography>
          </IconButton>
        ))}
      </Box>

      <Box
        sx={{
          display: { xs: "none", md: "block" },
          mt: "auto",
          pt: 2,
          borderTop: "1px solid #29465F",
        }}
      >
        <Typography
          sx={{
            mb: 1.25,
            px: 1,
            color: "#9EB1C2",
            fontSize: 10,
            fontWeight: 800,
            letterSpacing: "1px",
          }}
        >
          RINGKASAN STATUS
        </Typography>

        {sedangMemuat ? (
          <Typography
            role="status"
            sx={{ px: 1, color: "#B9C7D6", fontSize: 11 }}
          >
            Memuat status...
          </Typography>
        ) : pesanError ? (
          <Box sx={{ px: 1 }}>
            <Typography role="alert" sx={{ color: "#F4B7B7", fontSize: 11 }}>
              Status tidak dapat dimuat.
            </Typography>
            <Button
              onClick={onRetry}
              sx={{ mt: 0.5, minHeight: 44, color: "#D9B760", fontSize: 11 }}
            >
              Coba lagi
            </Button>
          </Box>
        ) : (
          statusRows.map((status) => (
            <Box
              key={status.label}
              sx={{
                height: 32,
                px: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    bgcolor: status.color,
                  }}
                />
                <Typography sx={{ color: "#B9C7D6", fontSize: 11 }}>
                  {status.label}
                </Typography>
              </Box>
              <Typography sx={{ color: "#FFFFFF", fontSize: 11, fontWeight: 800 }}>
                {status.count}
              </Typography>
            </Box>
          ))
        )}
      </Box>
    </Box>
  );
}

export default function DashboardAdmin() {
  const [mode, setMode] = useState(() => {
    const tersimpan = window.localStorage.getItem(TEMA_KEY);
    return tersimpan === "dark" ? "dark" : "light";
  });

  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [menuProfil, setMenuProfil] = useState(null);
  const [meetings, setMeetings] = useState([]);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [pesanError, setPesanError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const isMobile = useMediaQuery("(max-width:700px)");
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const navigate = useNavigate();
  const location = useLocation();
  const { logout, pengguna } = useAuth();

  useEffect(() => {
    const controller = new AbortController();

    ambilMeetings({}, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setMeetings(data);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setPesanError(
            error instanceof Error
              ? error.message
              : "Data meeting tidak dapat dimuat.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setSedangMemuat(false);
      });

    return () => controller.abort();
  }, [reloadKey]);

  const tema = useMemo(() => buatTema(mode), [mode]);

  const namaUser = pengguna?.nama || pengguna?.username || "Admin";

  const inisialUser = namaUser
    .split(" ")
    .map((bagian) => bagian[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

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

  const muatMeetings = () => {
    setSedangMemuat(true);
    setPesanError("");
    setReloadKey((key) => key + 1);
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
              flexShrink: 0,
              height: "100vh",
              position: "sticky",
              top: 0,
              overflow: "hidden",
              transition: reduceMotion ? "none" : "width 200ms ease",
            }}
          >
            <Box sx={{ width: 190 }}>
              <SidebarAdmin
                meetings={meetings}
                sedangMemuat={sedangMemuat}
                pesanError={pesanError}
                onRetry={muatMeetings}
              />
            </Box>
          </Box>
        )}

        {isMobile && (
          <Drawer
            anchor="left"
            open={mobileDrawerOpen}
            onClose={() => setMobileDrawerOpen(false)}
            transitionDuration={reduceMotion ? 0 : undefined}
            slotProps={{ paper: { sx: { width: 190 } } }}
          >
            <SidebarAdmin
              meetings={meetings}
              sedangMemuat={sedangMemuat}
              pesanError={pesanError}
              onRetry={muatMeetings}
              onItemClick={() => setMobileDrawerOpen(false)}
            />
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
                aria-label={
                  isMobile ? "Buka menu navigasi" : "Toggle sidebar"
                }
                aria-expanded={
                  isMobile ? mobileDrawerOpen : desktopSidebarOpen
                }
                sx={{
                  width: 44,
                  height: 44,
                  border: "1px solid",
                  borderColor: "divider",
                  color: "text.primary",
                }}
              >
                <MenuIcon />
              </IconButton>

              <Typography
                component="h1"
                sx={{
                  color: "text.primary",
                  fontSize: { xs: 15, md: 16 },
                  fontWeight: 800,
                }}
              >
                {judulHalaman(location.pathname)}
              </Typography>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <IconButton
                onClick={gantiTema}
                aria-label={
                  mode === "light"
                    ? "Aktifkan mode gelap"
                    : "Aktifkan mode terang"
                }
                title={mode === "light" ? "Mode gelap" : "Mode terang"}
                sx={{
                  width: 44,
                  height: 44,
                  border: "1px solid",
                  borderColor: "divider",
                  color: "text.primary",
                }}
              >
                {mode === "light" ? (
                  <DarkModeOutlinedIcon />
                ) : (
                  <LightModeOutlinedIcon />
                )}
              </IconButton>

              <IconButton
                onClick={(event) => setMenuProfil(event.currentTarget)}
                aria-label="Buka menu profil"
                aria-haspopup="menu"
                aria-expanded={Boolean(menuProfil)}
                sx={{
                  minWidth: 44,
                  height: 44,
                  px: 0.5,
                  borderRadius: 2,
                }}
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

                <Box
                  sx={{
                    display: { xs: "none", sm: "block" },
                    textAlign: "left",
                    ml: 0.75,
                  }}
                >
                  <Typography
                    sx={{
                      color: "text.primary",
                      fontSize: 12,
                      fontWeight: 700,
                      lineHeight: 1.2,
                    }}
                  >
                    {namaUser}
                  </Typography>
                  <Typography
                    sx={{ mt: 0.35, color: "text.secondary", fontSize: 10 }}
                  >
                    Admin
                  </Typography>
                </Box>

                <KeyboardArrowDownIcon
                  sx={{
                    display: { xs: "none", sm: "block" },
                    color: "text.secondary",
                    fontSize: 17,
                  }}
                />
              </IconButton>

              <Menu
                anchorEl={menuProfil}
                open={Boolean(menuProfil)}
                onClose={() => setMenuProfil(null)}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
              >
                <MenuItem
                  onClick={handleLogout}
                  sx={{ minHeight: 44, gap: 1 }}
                >
                  <LogoutOutlinedIcon fontSize="small" />
                  Keluar
                </MenuItem>
              </Menu>
            </Box>
          </Box>

          <Box
            component="main"
            sx={{
              maxWidth: 1400,
              mx: "auto",
              px: { xs: 2, md: 4 },
              py: { xs: 2.5, md: 3.5 },
            }}
          >
            <Outlet
              context={{
                mounted: true,
                meetings,
                sedangMemuat,
                pesanError,
                muatMeetings,
              }}
            />
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

import { useState } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Typography from "@mui/material/Typography";
import MenuIcon from "@mui/icons-material/Menu";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";

export default function DashboardHeader({
  title,
  showTitle = true,
  mode,
  isMobile,
  sidebarExpanded,
  onToggleSidebar,
  onToggleTheme,
  userInitials,
  userName,
  userRole,
  onLogout,
}) {
  const [menuProfil, setMenuProfil] = useState(null);
  const warnaSekunder = mode === "light" ? "#566B80" : "#B9C7D6";

  const handleLogout = async () => {
    setMenuProfil(null);
    await onLogout();
  };

  return (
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
          onClick={onToggleSidebar}
          aria-label={isMobile ? "Buka menu navigasi" : "Toggle sidebar"}
          aria-expanded={sidebarExpanded}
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

        {showTitle && (
          <Typography
            component="h1"
            sx={{
              color: "text.primary",
              fontSize: { xs: 15, md: 16 },
              fontWeight: 800,
            }}
          >
            {title}
          </Typography>
        )}
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <IconButton
          onClick={onToggleTheme}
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
            {userInitials}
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
              {userName}
            </Typography>
            <Typography
              sx={{ mt: 0.35, color: warnaSekunder, fontSize: 10 }}
            >
              {userRole}
            </Typography>
          </Box>

          <KeyboardArrowDownIcon
            sx={{
              display: { xs: "none", sm: "block" },
              color: warnaSekunder,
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
          slotProps={{
            paper: {
              sx: { border: "1px solid", borderColor: "divider" },
            },
          }}
        >
          <MenuItem onClick={handleLogout} sx={{ minHeight: 44, gap: 1 }}>
            <LogoutOutlinedIcon fontSize="small" />
            Keluar
          </MenuItem>
        </Menu>
      </Box>
    </Box>
  );
}

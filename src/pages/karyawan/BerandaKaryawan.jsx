import { useEffect, useMemo, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import ChecklistOutlinedIcon from "@mui/icons-material/ChecklistOutlined";
import { useAuth } from "../../auth/AuthContext";
import { detailMeetingKaryawanPath, ruteKaryawan } from "../../router/rute";
import { ambilTindakLanjut } from "../../api/followUpApi";

const NAMA_HARI = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const NAMA_BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const WARNA_STATUS = {
  terjadwal: "#D9B760",
  berlangsung: "#5E9BBE",
  selesai: "#2FA66A",
  dibatalkan: "#D95757",
};
const MEETINGS_EMPTY = [];

function formatTanggalISO(date) {
  const tahun = date.getFullYear();
  const bulan = String(date.getMonth() + 1).padStart(2, "0");
  const hari = String(date.getDate()).padStart(2, "0");
  return `${tahun}-${bulan}-${hari}`;
}

function mulaiHari(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function sapaanHariIni() {
  const jam = new Date().getHours();
  if (jam < 11) return "Selamat pagi";
  if (jam < 15) return "Selamat siang";
  if (jam < 18) return "Selamat sore";
  return "Selamat malam";
}

function KalenderMeeting({ meetings, onDetail }) {
  const [hariIni] = useState(() => mulaiHari(new Date()));
  const [selectedDate, setSelectedDate] = useState(hariIni);
  const [visibleMonth, setVisibleMonth] = useState(
    new Date(hariIni.getFullYear(), hariIni.getMonth(), 1),
  );

  const kalender = useMemo(() => {
    const firstDay = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
    const gridStart = new Date(firstDay);
    gridStart.setDate(firstDay.getDate() - firstDay.getDay());
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(gridStart);
      date.setDate(gridStart.getDate() + index);
      return date;
    });
  }, [visibleMonth]);

  const selectedISO = formatTanggalISO(selectedDate);
  const meetingsSelected = meetings
    .filter((meeting) => meeting.tanggalISO === selectedISO)
    .sort((a, b) => a.jamMulai.localeCompare(b.jamMulai));

  const pindahBulan = (offset) => {
    setVisibleMonth((previous) =>
      new Date(previous.getFullYear(), previous.getMonth() + offset, 1),
    );
  };

  return (
    <Box component="section" sx={{ minWidth: 0, p: { xs: 1.5, md: 2.5 }, border: "1px solid", borderColor: "divider", borderRadius: 3, bgcolor: "background.paper" }}>
      <Box sx={{ mb: 2, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <CalendarMonthOutlinedIcon sx={{ color: "primary.main" }} />
          <Typography sx={{ color: "text.primary", fontSize: { xs: 15, md: 16 }, fontWeight: 800 }}>
            Kalender Meeting
          </Typography>
        </Box>
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.5 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <IconButton
            onClick={() => pindahBulan(-1)}
            aria-label="Bulan sebelumnya"
            sx={{ width: 44, height: 44, border: "1px solid", borderColor: "divider", color: "text.primary" }}
          >
            <ChevronLeftIcon />
          </IconButton>
          <IconButton
            onClick={() => pindahBulan(1)}
            aria-label="Bulan berikutnya"
            sx={{ width: 44, height: 44, border: "1px solid", borderColor: "divider", color: "text.primary" }}
          >
            <ChevronRightIcon />
          </IconButton>
        </Box>
        <Typography sx={{ color: "text.primary", fontSize: { xs: 13, md: 14 }, fontWeight: 800 }}>
          {NAMA_BULAN[visibleMonth.getMonth()]} {visibleMonth.getFullYear()}
        </Typography>
        <Button
          variant="outlined"
          onClick={() => {
            setSelectedDate(hariIni);
            setVisibleMonth(new Date(hariIni.getFullYear(), hariIni.getMonth(), 1));
          }}
          sx={{ minHeight: 44, borderColor: "divider", color: "text.primary" }}
        >
          Hari Ini
        </Button>
      </Box>
      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: { xs: 0.25, sm: 0.5 } }}>
        {NAMA_HARI.map((nama) => (
          <Typography key={nama} sx={{ py: 1, textAlign: "center", color: "text.secondary", fontSize: 10, fontWeight: 800 }}>
            {nama}
          </Typography>
        ))}
        {kalender.map((date) => {
          const iso = formatTanggalISO(date);
          const meetingsDate = meetings.filter((meeting) => meeting.tanggalISO === iso);
          const outsideMonth = date.getMonth() !== visibleMonth.getMonth();
          const isToday = iso === formatTanggalISO(hariIni);
          const isSelected = iso === selectedISO;
          return (
            <ButtonBase
              key={iso}
              onClick={() => setSelectedDate(date)}
              aria-label={`Pilih tanggal ${date.getDate()} ${NAMA_BULAN[date.getMonth()]}`}
              sx={{
                minWidth: 0,
                minHeight: { xs: 44, sm: 52 },
                p: 0.5,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 0.5,
                border: "1px solid",
                borderColor: isSelected ? "primary.main" : "transparent",
                borderRadius: 1.5,
                bgcolor: isSelected ? "primary.main" : outsideMonth ? "action.hover" : "transparent",
                color: isSelected ? "primary.contrastText" : outsideMonth ? "text.secondary" : "text.primary",
                opacity: outsideMonth ? 0.55 : 1,
                "&:hover": { bgcolor: isSelected ? "primary.main" : "action.hover" },
                "&:focus-visible": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: 2 },
              }}
            >
              <Typography sx={{ fontSize: { xs: 11, sm: 12 }, fontWeight: isToday || isSelected ? 800 : 600 }}>
                {date.getDate()}
              </Typography>
              {meetingsDate.length > 0 && (
                <Box sx={{ height: 6, display: "flex", alignItems: "center", justifyContent: "center", gap: "2px" }}>
                  {meetingsDate.slice(0, 3).map((meeting) => (
                    <Box
                      key={meeting.id}
                      aria-hidden="true"
                      sx={{ width: 5, height: 5, borderRadius: "50%", bgcolor: isSelected ? "#091827" : WARNA_STATUS[meeting.statusApi] || "#60758A" }}
                    />
                  ))}
                </Box>
              )}
            </ButtonBase>
          );
        })}
      </Box>
      <Box sx={{ mt: 2, pt: 2, borderTop: "1px solid", borderColor: "divider" }}>
        <Typography sx={{ mb: 1, color: "text.primary", fontSize: 13, fontWeight: 800 }}>
          {selectedDate.getDate()} {NAMA_BULAN[selectedDate.getMonth()]} {selectedDate.getFullYear()}
        </Typography>
        {meetingsSelected.length === 0 ? (
          <Typography sx={{ py: 1.5, color: "text.secondary", fontSize: 12 }}>
            Tidak ada meeting pada tanggal ini.
          </Typography>
        ) : (
          <Box sx={{ display: "grid", gap: 1 }}>
            {meetingsSelected.map((meeting) => (
              <Box key={meeting.id} sx={{ p: 1.25, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, border: "1px solid", borderColor: "divider", borderRadius: 2 }}>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ color: "text.primary", fontSize: 12, fontWeight: 700, lineHeight: 1.4 }}>
                    {meeting.judul}
                  </Typography>
                  <Typography sx={{ mt: 0.35, color: "text.secondary", fontSize: 10 }}>
                    {meeting.waktu} {meeting.lokasi ? `- ${meeting.lokasi}` : ""}
                  </Typography>
                </Box>
                <Button variant="outlined" onClick={() => onDetail(meeting.id)} sx={{ minHeight: 44, flexShrink: 0, borderColor: "divider", color: "text.primary" }}>
                  Detail
                </Button>
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
}

function Panel({ title, action, onAction, children }) {
  return (
    <Box component="section" sx={{ minWidth: 0, p: { xs: 1.5, md: 2.5 }, border: "1px solid", borderColor: "divider", borderRadius: 3, bgcolor: "background.paper" }}>
      <Box sx={{ mb: 1.5, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
        <Typography sx={{ color: "text.primary", fontSize: 15, fontWeight: 800 }}>{title}</Typography>
        {action && (
          <Button variant="text" onClick={onAction} sx={{ minHeight: 44, color: "primary.main" }}>
            {action}
          </Button>
        )}
      </Box>
      {children}
    </Box>
  );
}

export default function BerandaKaryawan() {
  const navigate = useNavigate();
  const { pengguna } = useAuth();
  const outletContext = useOutletContext();
  const meetings = outletContext?.meetings || MEETINGS_EMPTY;
  const sedangMemuat = outletContext?.sedangMemuat;
  const pesanError = outletContext?.pesanError;
  const muatMeetings = outletContext?.muatMeetings;
  const [todayISO] = useState(() => formatTanggalISO(new Date()));
  const [tindakLanjut, setTindakLanjut] = useState([]);
  const [tindakLanjutLoading, setTindakLanjutLoading] = useState(true);
  const [tindakLanjutError, setTindakLanjutError] = useState("");
  const [reloadTindakLanjut, setReloadTindakLanjut] = useState(0);
  const namaUser = pengguna?.nama || pengguna?.username || "Karyawan";

  useEffect(() => {
    const controller = new AbortController();
    setTindakLanjutLoading(true);
    setTindakLanjutError("");
    ambilTindakLanjut({ signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setTindakLanjut(data);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setTindakLanjutError(error instanceof Error ? error.message : "Data tindak lanjut tidak dapat dimuat.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setTindakLanjutLoading(false);
      });
    return () => controller.abort();
  }, [reloadTindakLanjut]);

  const tindakLanjutBelumSelesai = tindakLanjut.filter(
    (item) => item.statusApi !== "selesai",
  );
  const tindakLanjutSelesai = tindakLanjut.filter(
    (item) => item.statusApi === "selesai",
  );
  const meetingMendatang = useMemo(
    () =>
      meetings
        .filter((meeting) =>
          meeting.tanggalISO >= todayISO &&
          meeting.statusApi !== "dibatalkan" &&
          meeting.statusApi !== "selesai",
        )
        .sort((a, b) => `${a.tanggalISO}${a.jamMulai}`.localeCompare(`${b.tanggalISO}${b.jamMulai}`))
        .slice(0, 5),
    [meetings, todayISO],
  );
  const riwayatMeeting = useMemo(
    () =>
      meetings
        .filter((meeting) => meeting.statusApi === "selesai")
        .sort((a, b) => `${b.tanggalISO}${b.jamMulai}`.localeCompare(`${a.tanggalISO}${a.jamMulai}`))
        .slice(0, 5),
    [meetings],
  );

  const statistik = [
    {
      judul: "Meeting Mendatang",
      nilai: meetingMendatang.length,
      keterangan: "Meeting yang Anda ikuti",
      icon: <ScheduleOutlinedIcon />,
      tujuan: ruteKaryawan.meeting,
    },
    {
      judul: "Tindak Lanjut Belum Selesai",
      nilai: tindakLanjutBelumSelesai.length,
      keterangan: "Tugas yang belum berstatus selesai",
      icon: <ChecklistOutlinedIcon />,
      tujuan: ruteKaryawan.tindakLanjut,
      loading: tindakLanjutLoading,
      error: tindakLanjutError,
    },
    {
      judul: "Tindak Lanjut Selesai",
      nilai: tindakLanjutSelesai.length,
      keterangan: "Tugas berstatus selesai",
      icon: <ChecklistOutlinedIcon />,
      tujuan: ruteKaryawan.tindakLanjut,
      loading: tindakLanjutLoading,
      error: tindakLanjutError,
    },
  ];

  return (
    <>
      <Box sx={{ mb: 3 }}>
        <Typography component="h2" sx={{ m: 0, color: "text.primary", fontSize: { xs: 22, md: 27 }, fontWeight: 800, letterSpacing: "-0.5px" }}>
          {sapaanHariIni()}, {namaUser}
        </Typography>
        <Typography sx={{ mt: 0.75, color: "text.secondary", fontSize: 13, lineHeight: 1.6 }}>
          Meeting yang Anda ikuti dan tindak lanjut yang menjadi tanggung jawab Anda.
        </Typography>
      </Box>

      {pesanError && (
        <Box role="alert" sx={{ mb: 3, p: 2, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, border: "1px solid", borderColor: "error.main", borderRadius: 2, bgcolor: "background.paper" }}>
          <Typography sx={{ color: "error.main", fontSize: 12 }}>{pesanError}</Typography>
          <Button variant="outlined" onClick={muatMeetings} sx={{ minHeight: 44, flexShrink: 0 }}>
            Coba lagi
          </Button>
        </Box>
      )}
      {tindakLanjutError && (
        <Box role="alert" sx={{ mb: 3, p: 2, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, border: "1px solid", borderColor: "error.main", borderRadius: 2, bgcolor: "background.paper" }}>
          <Typography sx={{ color: "error.main", fontSize: 12 }}>{tindakLanjutError}</Typography>
          <Button variant="outlined" onClick={() => setReloadTindakLanjut((nilai) => nilai + 1)} sx={{ minHeight: 44, flexShrink: 0 }}>
            Coba lagi
          </Button>
        </Box>
      )}

      <Box sx={{ mb: 3, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", lg: "repeat(3, minmax(0, 1fr))" }, gap: 2 }}>
        {statistik.map((item) => (
          <ButtonBase
            key={item.judul}
            onClick={() => navigate(item.tujuan)}
            sx={{
              minWidth: 0,
              minHeight: 112,
              p: 2,
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: 1,
              textAlign: "left",
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2.5,
              bgcolor: "background.paper",
              "&:hover": { borderColor: "primary.main" },
              "&:focus-visible": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: 2 },
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ color: "text.primary", fontSize: 24, fontWeight: 800, lineHeight: 1 }}>
                {sedangMemuat || item.loading || item.error ? "-" : item.nilai}
              </Typography>
              <Typography sx={{ mt: 1, color: "text.primary", fontSize: 12, fontWeight: 700 }}>{item.judul}</Typography>
              <Typography sx={{ mt: 0.5, color: "text.secondary", fontSize: 10 }}>{item.keterangan}</Typography>
            </Box>
            <Box sx={{ width: 40, height: 40, flexShrink: 0, display: "grid", placeItems: "center", borderRadius: 2, bgcolor: "primary.main", color: "primary.contrastText" }}>
              {item.icon}
            </Box>
          </ButtonBase>
        ))}
      </Box>

      {sedangMemuat ? (
        <Box role="status" sx={{ minHeight: 240, display: "grid", placeItems: "center", color: "text.secondary" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <CircularProgress size={20} />
            <Typography sx={{ fontSize: 12 }}>Memuat data meeting...</Typography>
          </Box>
        </Box>
      ) : (
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1.45fr) minmax(300px, 0.75fr)" }, alignItems: "stretch", gap: 2 }}>
          <KalenderMeeting meetings={meetings} onDetail={(id) => navigate(detailMeetingKaryawanPath(id))} />
          <Panel title="Meeting Mendatang" action="Lihat Semua" onAction={() => navigate(ruteKaryawan.meeting)}>
            {meetingMendatang.length === 0 ? (
              <Typography sx={{ py: 3, textAlign: "center", color: "text.secondary", fontSize: 12 }}>
                Belum ada meeting mendatang yang dijadwalkan untuk Anda.
              </Typography>
            ) : (
              <Box sx={{ display: "grid", gap: 1 }}>
                {meetingMendatang.map((meeting) => (
                  <Box key={meeting.id} sx={{ p: 1.25, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, border: "1px solid", borderColor: "divider", borderRadius: 2 }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ color: "text.primary", fontSize: 12, fontWeight: 700, lineHeight: 1.4 }}>{meeting.judul}</Typography>
                      <Typography sx={{ mt: 0.35, color: "text.secondary", fontSize: 10 }}>
                        {meeting.tanggalLengkap} · {meeting.waktu} · {meeting.lokasi}
                      </Typography>
                    </Box>
                    <Button variant="outlined" onClick={() => navigate(detailMeetingKaryawanPath(meeting.id))} sx={{ minHeight: 44, flexShrink: 0, borderColor: "divider", color: "text.primary" }}>
                      Detail
                    </Button>
                  </Box>
                ))}
              </Box>
            )}
          </Panel>
          <Panel title="Tindak Lanjut Saya" action="Lihat Semua" onAction={() => navigate(ruteKaryawan.tindakLanjut)}>
            {tindakLanjutLoading ? (
              <Typography role="status" sx={{ py: 3, textAlign: "center", color: "text.secondary", fontSize: 12 }}>
                Memuat tindak lanjut...
              </Typography>
            ) : tindakLanjutError ? (
              <Typography role="alert" sx={{ py: 3, textAlign: "center", color: "error.main", fontSize: 12 }}>
                Data tindak lanjut tidak dapat dimuat.
              </Typography>
            ) : tindakLanjut.length === 0 ? (
              <Typography sx={{ py: 3, textAlign: "center", color: "text.secondary", fontSize: 12 }}>
                Belum ada tindak lanjut yang ditugaskan kepada Anda.
              </Typography>
            ) : (
              <Box sx={{ display: "grid", gap: 1 }}>
                {tindakLanjut.slice(0, 5).map((item) => (
                  <Box key={item.id} sx={{ p: 1.25, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, border: "1px solid", borderColor: "divider", borderRadius: 2 }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ color: "text.primary", fontSize: 12, fontWeight: 700, lineHeight: 1.4 }}>{item.judul}</Typography>
                      <Typography sx={{ mt: 0.35, color: "text.secondary", fontSize: 10 }}>
                        {item.tenggat} · {item.status}
                      </Typography>
                    </Box>
                    <Button variant="outlined" onClick={() => navigate(`${ruteKaryawan.tindakLanjut}/${item.id}`)} sx={{ minHeight: 44, flexShrink: 0, borderColor: "divider", color: "text.primary" }}>
                      Detail
                    </Button>
                  </Box>
                ))}
              </Box>
            )}
          </Panel>
          <Panel title="Riwayat Meeting" action="Lihat Semua" onAction={() => navigate(ruteKaryawan.meeting)}>
            {riwayatMeeting.length === 0 ? (
              <Typography sx={{ py: 3, textAlign: "center", color: "text.secondary", fontSize: 12 }}>
                Belum ada riwayat meeting yang tersedia.
              </Typography>
            ) : (
              <Box sx={{ display: "grid", gap: 1 }}>
                {riwayatMeeting.map((meeting) => (
                  <Box key={meeting.id} sx={{ p: 1.25, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, border: "1px solid", borderColor: "divider", borderRadius: 2 }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ color: "text.primary", fontSize: 12, fontWeight: 700, lineHeight: 1.4 }}>{meeting.judul}</Typography>
                      <Typography sx={{ mt: 0.35, color: "text.secondary", fontSize: 10 }}>
                        {meeting.tanggalLengkap} · {meeting.waktu} · Selesai
                      </Typography>
                    </Box>
                    <Button variant="outlined" onClick={() => navigate(detailMeetingKaryawanPath(meeting.id))} sx={{ minHeight: 44, flexShrink: 0, borderColor: "divider", color: "text.primary" }}>
                      Detail
                    </Button>
                  </Box>
                ))}
              </Box>
            )}
          </Panel>
        </Box>
      )}
    </>
  );
}

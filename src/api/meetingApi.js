import { requestApi } from "./apiRequest";

const STATUS_TAMPIL = {
  terjadwal: "Dijadwalkan",
  berlangsung: "Berlangsung",
  selesai: "Selesai",
  dibatalkan: "Dibatalkan",
};

function formatTanggal(value, options) {
  if (!value) return "";
  const date = new Date(`${value.slice(0, 10)}T00:00:00.000Z`);
  return new Intl.DateTimeFormat("id-ID", {
    ...options,
    timeZone: "UTC",
  }).format(date);
}

export function meetingDariApi(meeting) {
  const agenda =
    typeof meeting.agenda === "string"
      ? meeting.agenda.split(/\r?\n/).map((item) => item.trim()).filter(Boolean)
      : [];
  const participants = Array.isArray(meeting.participants)
    ? meeting.participants
    : [];
  const startTime = String(meeting.startTime || "").slice(0, 5);
  const endTime = String(meeting.endTime || "").slice(0, 5);
  const status = STATUS_TAMPIL[meeting.status] || meeting.status;
  const dateLabel = formatTanggal(meeting.meetingDate, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return {
    ...meeting,
    id: Number(meeting.id),
    judul: meeting.title,
    kode: `M-${String(meeting.id).padStart(3, "0")}`,
    tanggalISO: String(meeting.meetingDate || "").slice(0, 10),
    tanggal: formatTanggal(meeting.meetingDate, { day: "numeric" }),
    bulan: formatTanggal(meeting.meetingDate, { month: "short" }),
    tanggalLengkap: dateLabel,
    tanggalLong: formatTanggal(meeting.meetingDate, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    jamMulai: startTime,
    jamSelesai: endTime,
    waktu: `${startTime}–${endTime}`,
    jamLengkap: `${startTime}–${endTime} WIB`,
    lokasi: meeting.type === "online" ? meeting.meetingLink : meeting.location,
    location: meeting.location,
    jenisMeeting: meeting.type,
    linkMeeting: meeting.meetingLink,
    agenda,
    daftarPeserta: participants.map((participant) => participant.name),
    daftarPesertaIds: participants.map((participant) => Number(participant.id)),
    peserta: participants.length,
    status,
    statusApi: meeting.status,
    dibuatOleh: meeting.createdBy?.name || "",
    catatan: meeting.notes || "",
    notulen: { pembahasan: "", keputusan: "" },
    tindakLanjut: [],
    dokumentasi: [],
  };
}

export async function ambilMeetings(filters = {}, options = {}) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, String(value));
    }
  }
  const queryString = query.toString();
  const suffix = queryString ? `?${queryString}` : "";
  const data = await requestApi(`/api/meetings${suffix}`, options);
  return data.meetings.map(meetingDariApi);
}

export async function ambilMeeting(id, options = {}) {
  const data = await requestApi(
    `/api/meetings/${encodeURIComponent(id)}`,
    options,
  );
  return meetingDariApi(data.meeting);
}

export async function simpanMeeting(input, id, options = {}) {
  const payload = {
    title: input.judul,
    meetingDate: input.tanggalISO,
    startTime: input.jamMulai,
    endTime: input.jamSelesai,
    type: input.jenisMeeting,
    location: input.jenisMeeting === "offline" ? input.lokasi : null,
    meetingLink: input.jenisMeeting === "online" ? input.linkMeeting : null,
    agenda: Array.isArray(input.agenda)
      ? input.agenda.join("\n")
      : input.agenda,
    participantIds: input.daftarPesertaIds,
    notes: input.catatan,
  };
  const data = await requestApi(
    id
      ? `/api/meetings/${encodeURIComponent(id)}`
      : "/api/meetings",
    {
      ...options,
      method: id ? "PUT" : "POST",
      body: JSON.stringify(payload),
    },
  );
  return data.meeting ? meetingDariApi(data.meeting) : null;
}

export async function batalkanMeeting(id, reason, options = {}) {
  const data = await requestApi(
    `/api/meetings/${encodeURIComponent(id)}/cancel`,
    {
      ...options,
      method: "POST",
      body: JSON.stringify({ reason }),
    },
  );
  return data.meeting ? meetingDariApi(data.meeting) : null;
}

export async function hapusMeeting(id, options = {}) {
  await requestApi(`/api/meetings/${encodeURIComponent(id)}`, {
    ...options,
    method: "DELETE",
  });
}

export async function ambilKaryawan(options = {}) {
  const data = await requestApi("/api/employees", options);
  return data.employees.map((employee) => ({
    id: Number(employee.id),
    nama: employee.name,
    username: employee.username,
  }));
}

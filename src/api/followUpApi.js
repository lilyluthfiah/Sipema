import { requestApi } from "./apiRequest";

const STATUS_TAMPIL = {
  belum_dimulai: "Belum dimulai",
  proses: "Proses",
  selesai: "Selesai",
};

function tindakLanjutDariApi(followUp) {
  if (!Array.isArray(followUp.decisions)) {
    throw new Error("Daftar agenda tindak lanjut dari server tidak valid.");
  }
  return {
    id: Number(followUp.id),
    kode: `TL-${String(followUp.id).padStart(3, "0")}`,
    meetingId: followUp.meetingId === null ? null : Number(followUp.meetingId),
    kodeMeeting: followUp.meetingId === null
      ? ""
      : `M-${String(followUp.meetingId).padStart(3, "0")}`,
    judulMeeting: followUp.meetingTitle || "",
    meeting: followUp.meetingTitle
      ? `M-${String(followUp.meetingId).padStart(3, "0")} ${followUp.meetingTitle}`
      : "Meeting tidak tersedia",
    judul: followUp.title,
    assigneeId: followUp.assigneeId === null ? null : Number(followUp.assigneeId),
    pic: followUp.assigneeName || "Belum ditentukan",
    tenggat: String(followUp.dueDate).slice(0, 10),
    dibuatOleh: followUp.createdByName || "",
    dibuatTanggal: String(followUp.createdAt || "").slice(0, 10),
    status: STATUS_TAMPIL[followUp.status] || followUp.status,
    statusApi: followUp.status,
    keputusan: followUp.decisions,
  };
}

export async function ambilTindakLanjut(options = {}) {
  const data = await requestApi("/api/follow-ups", options);
  return data.followUps.map(tindakLanjutDariApi);
}

export async function ambilTindakLanjutById(id, options = {}) {
  const data = await requestApi(
    `/api/follow-ups/${encodeURIComponent(id)}`,
    options,
  );
  return tindakLanjutDariApi(data.followUp);
}

export async function simpanTindakLanjut(input, id, options = {}) {
  const payload = {
    meetingId: Number(input.meetingId),
    title: input.judul,
    assigneeId: Number(input.assigneeId),
    dueDate: input.tenggat,
    decisions: input.keputusan,
  };
  const data = await requestApi(
    id
      ? `/api/follow-ups/${encodeURIComponent(id)}`
      : "/api/follow-ups",
    {
      ...options,
      method: id ? "PUT" : "POST",
      body: JSON.stringify(payload),
    },
  );
  return data.followUp ? tindakLanjutDariApi(data.followUp) : data;
}

export async function ubahStatusTindakLanjut(id, status, options = {}) {
  const data = await requestApi(
    `/api/follow-ups/${encodeURIComponent(id)}`,
    {
      ...options,
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
  );
  return tindakLanjutDariApi(data.followUp);
}

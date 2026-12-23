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
    minuteDecisionId: followUp.minuteDecisionId === null ||
      followUp.minuteDecisionId === undefined
      ? null
      : Number(followUp.minuteDecisionId),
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
    evidence: Array.isArray(followUp.evidence) ? followUp.evidence : [],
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

export function ambilPICNotulen(options = {}) {
  return requestApi("/api/follow-ups/assignees", options).then((data) =>
    data.assignees.map((assignee) => ({
      id: Number(assignee.id),
      nama: assignee.name,
      username: assignee.username,
      peran: assignee.role,
    })),
  );
}

export function buatTindakLanjutDariKeputusan(input, options = {}) {
  return requestApi("/api/follow-ups/from-minute-decision", {
    ...options,
    method: "POST",
    body: JSON.stringify({
      decisionId: Number(input.decisionId),
      title: input.title,
      assigneeId: Number(input.assigneeId),
      dueDate: input.dueDate,
    }),
  });
}

export function ambilBuktiTindakLanjut(id, options = {}) {
  return requestApi(
    `/api/follow-ups/${encodeURIComponent(id)}/evidence`,
    options,
  ).then((data) => data.evidence);
}

export async function uploadBuktiTindakLanjut(id, file, options = {}) {
  const form = new FormData();
  form.append("file", file);
  const response = await fetch(
    `/api/follow-ups/${encodeURIComponent(id)}/evidence`,
    {
      credentials: "include",
      method: "POST",
      body: form,
      signal: options.signal,
    },
  );
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.success) {
    throw new Error(
      typeof payload?.message === "string"
        ? payload.message
        : "Bukti tindak lanjut tidak dapat diunggah.",
    );
  }
  return payload.data.evidence;
}

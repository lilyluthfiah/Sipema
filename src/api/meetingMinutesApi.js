import { requestApi } from "./apiRequest";

export function ambilDaftarNotulen(options = {}) {
  return requestApi("/api/meeting-minutes", options).then((data) =>
    data.minutes.map((item) => ({
      ...item,
      minuteId: item.minuteId === null ? null : Number(item.minuteId),
      meeting: {
        ...item.meeting,
        id: Number(item.meeting.id),
        code: `M-${String(item.meeting.id).padStart(3, "0")}`,
      },
    })),
  );
}

export function ambilNotulenById(id, options = {}) {
  return requestApi(
    `/api/meeting-minutes/${encodeURIComponent(id)}`,
    options,
  ).then((data) => data.minute);
}

export function buatDraftNotulen(input, options = {}) {
  return requestApi("/api/meeting-minutes", {
    ...options,
    method: "POST",
    body: JSON.stringify(input),
  }).then((data) => data.minute);
}

export function simpanDraftNotulen(id, input, options = {}) {
  return requestApi(`/api/meeting-minutes/${encodeURIComponent(id)}`, {
    ...options,
    method: "PUT",
    body: JSON.stringify(input),
  }).then((data) => data.minute);
}

export function finalisasiNotulen(id, input, options = {}) {
  return requestApi(
    `/api/meeting-minutes/${encodeURIComponent(id)}/finalize`,
    {
      ...options,
      method: "POST",
      body: JSON.stringify(input),
    },
  ).then((data) => data.minute);
}

export function hapusDraftNotulen(id, options = {}) {
  return requestApi(`/api/meeting-minutes/${encodeURIComponent(id)}`, {
    ...options,
    method: "DELETE",
  });
}

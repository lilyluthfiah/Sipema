import { requestApi } from "./apiRequest";

export function ambilPengguna(options = {}) {
  return requestApi("/api/users", options).then((data) => data.users);
}

export function simpanPengguna(input, id, options = {}) {
  const payload = {
    nama: input.nama,
    username: input.username,
    divisi: input.divisi,
    peran: input.peran,
    password: input.sandi,
  };
  return requestApi(id ? `/api/users/${encodeURIComponent(id)}` : "/api/users", {
    ...options,
    method: id ? "PUT" : "POST",
    body: JSON.stringify(payload),
  }).then((data) => data.user);
}

export function hapusPengguna(id, options = {}) {
  return requestApi(`/api/users/${encodeURIComponent(id)}`, {
    ...options,
    method: "DELETE",
  });
}

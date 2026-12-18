import { requestApi } from "./apiRequest";

export function ambilHakAkses(options = {}) {
  return requestApi("/api/admin/permissions", options).then(
    (data) => data.permissions,
  );
}

export function simpanHakAkses(permissions, options = {}) {
  return requestApi("/api/admin/permissions", {
    ...options,
    method: "PUT",
    body: JSON.stringify({ permissions }),
  }).then((data) => data.permissions);
}

import { requestApi } from "./apiRequest";

export async function ambilStatistikAdmin(bulan, options = {}) {
  const query = new URLSearchParams({ month: bulan });
  return requestApi(`/api/admin/dashboard-stats?${query}`, options);
}

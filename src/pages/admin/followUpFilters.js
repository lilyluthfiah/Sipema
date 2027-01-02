export function getFollowUpPeriods(items) {
  return [
    ...new Set(
      items
        .map((item) => item.tenggat?.slice(0, 7))
        .filter((period) => /^\d{4}-\d{2}$/.test(period || "")),
    ),
  ].sort((a, b) => b.localeCompare(a));
}

export function filterFollowUpList(
  items,
  { query = "", status = "semua", period = "semua" } = {},
) {
  const normalizedQuery = query.trim().toLocaleLowerCase("id-ID");

  return items.filter((item) => {
    if (status !== "semua" && item.statusApi !== status) return false;
    if (period !== "semua" && item.tenggat?.slice(0, 7) !== period) {
      return false;
    }
    if (!normalizedQuery) return true;

    return [item.judul, item.pic, item.meeting, item.kode]
      .filter(Boolean)
      .some((value) =>
        value.toLocaleLowerCase("id-ID").includes(normalizedQuery),
      );
  });
}

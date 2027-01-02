const FORMAT_BULAN = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function kunciBulan(tanggal) {
  const key = String(tanggal || "").slice(0, 7);
  return /^\d{4}-\d{2}$/.test(key) ? key : null;
}

function labelBulan(key) {
  return FORMAT_BULAN.format(new Date(`${key}-01T00:00:00.000Z`));
}

export function daftarTahunLaporan(meetings) {
  return [...new Set(
    meetings
      .map((meeting) => String(meeting.tanggalISO || "").slice(0, 4))
      .filter((year) => /^\d{4}$/.test(year)),
  )].sort((a, b) => b.localeCompare(a));
}

export function daftarMeetingSelesai(meetings, year) {
  return meetings
    .filter(
      (meeting) =>
        meeting.statusApi === "selesai" &&
        kunciBulan(meeting.tanggalISO)?.startsWith(`${year}-`),
    )
    .sort(
      (a, b) =>
        b.tanggalISO.localeCompare(a.tanggalISO) || Number(b.id) - Number(a.id),
    );
}

export function susunRekapBulanan(meetings, followUps) {
  const bulanByKey = new Map();
  const meetingById = new Map(
    meetings.map((meeting) => [Number(meeting.id), meeting]),
  );

  meetings.forEach((meeting) => {
    const key = kunciBulan(meeting.tanggalISO);
    if (!key) return;

    if (!bulanByKey.has(key)) {
      bulanByKey.set(key, {
        key,
        label: labelBulan(key),
        total: 0,
        selesai: 0,
        dijadwalkan: 0,
        tindakLanjutTotal: 0,
        tindakLanjutSelesai: 0,
      });
    }

    const bulan = bulanByKey.get(key);
    bulan.total += 1;
    if (meeting.statusApi === "selesai") bulan.selesai += 1;
    if (meeting.statusApi === "terjadwal") bulan.dijadwalkan += 1;
  });

  followUps.forEach((item) => {
    const meeting = item.meetingId === null
      ? null
      : meetingById.get(Number(item.meetingId));
    const key = meeting ? kunciBulan(meeting.tanggalISO) : null;
    const bulan = key ? bulanByKey.get(key) : null;
    if (!bulan) return;

    bulan.tindakLanjutTotal += 1;
    if (item.statusApi === "selesai") bulan.tindakLanjutSelesai += 1;
  });

  return [...bulanByKey.values()].sort((a, b) => b.key.localeCompare(a.key));
}

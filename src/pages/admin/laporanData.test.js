import assert from "node:assert/strict";
import test from "node:test";
import {
  daftarMeetingSelesai,
  daftarTahunLaporan,
  susunRekapBulanan,
} from "./laporanData.js";

const meetings = [
  { id: 1, tanggalISO: "2026-12-23", statusApi: "selesai" },
  { id: 2, tanggalISO: "2026-12-24", statusApi: "selesai" },
  { id: 3, tanggalISO: "2026-12-25", statusApi: "terjadwal" },
  { id: 4, tanggalISO: "2025-11-01", statusApi: "berlangsung" },
];

test("lists available report years newest first", () => {
  assert.deepEqual(daftarTahunLaporan(meetings), ["2026", "2025"]);
});

test("filters completed meetings by year and sorts newest first", () => {
  assert.deepEqual(
    daftarMeetingSelesai(meetings, "2026").map((meeting) => meeting.id),
    [2, 1],
  );
});

test("summarizes meetings and linked follow-ups by month", () => {
  const rekap = susunRekapBulanan(meetings, [
    { meetingId: 1, statusApi: "selesai" },
    { meetingId: 2, statusApi: "proses" },
    { meetingId: 3, statusApi: "selesai" },
    { meetingId: 999, statusApi: "selesai" },
  ]);

  assert.deepEqual(rekap[0], {
    key: "2026-12",
    label: "Desember 2026",
    total: 3,
    selesai: 2,
    dijadwalkan: 1,
    tindakLanjutTotal: 3,
    tindakLanjutSelesai: 2,
  });
  assert.deepEqual(
    [rekap[1].key, rekap[1].total, rekap[1].selesai, rekap[1].dijadwalkan],
    ["2025-11", 1, 0, 0],
  );
});

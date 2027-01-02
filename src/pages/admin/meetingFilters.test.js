import assert from "node:assert/strict";
import test from "node:test";
import {
  daftarPeriodeMeeting,
  filterMeetingList,
  filterParticipantList,
} from "./meetingFilters.js";

const meetings = [
  {
    id: 1,
    judul: "Evaluasi Kinerja",
    statusApi: "selesai",
    tanggalISO: "2027-01-03",
  },
  {
    id: 2,
    judul: "Rapat Pengembangan",
    statusApi: "terjadwal",
    tanggalISO: "2027-01-05",
  },
  {
    id: 3,
    judul: "Evaluasi Infrastruktur",
    statusApi: "selesai",
    tanggalISO: "2026-12-28",
  },
];

test("lists available periods newest first", () => {
  assert.deepEqual(daftarPeriodeMeeting(meetings), ["2027-01", "2026-12"]);
});

test("combines status, period, and case-insensitive title filters", () => {
  const filtered = filterMeetingList(meetings, {
    status: "selesai",
    period: "2027-01",
    search: "KINERJA",
  });

  assert.deepEqual(filtered.map((meeting) => meeting.id), [1]);
});

test("searches participants by name or account", () => {
  const participants = [
    { id: 1, name: "Rina Wijaya", username: "rina" },
    { id: 2, name: "Andi Pratama", username: "andi.p" },
  ];

  assert.deepEqual(
    filterParticipantList(participants, "@ANDI.P").map(({ id }) => id),
    [2],
  );
});

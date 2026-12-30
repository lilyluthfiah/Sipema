import assert from "node:assert/strict";
import test from "node:test";
import { meetingDariApi } from "./meetingApi.js";

const meeting = (status) => ({
  id: 1,
  title: "Rapat evaluasi",
  meetingDate: "2026-12-30",
  startTime: "09:00",
  endTime: "10:00",
  type: "offline",
  location: "Ruang rapat",
  status,
  participants: [],
});

test("maps legacy cancelled meetings to the scheduled status", () => {
  const result = meetingDariApi(meeting("dibatalkan"));

  assert.equal(result.statusApi, "terjadwal");
  assert.equal(result.status, "Dijadwalkan");
});

test("exposes only the three supported meeting statuses", () => {
  assert.deepEqual(
    ["terjadwal", "berlangsung", "selesai"].map((status) =>
      meetingDariApi(meeting(status)).status,
    ),
    ["Dijadwalkan", "Berlangsung", "Selesai"],
  );
});

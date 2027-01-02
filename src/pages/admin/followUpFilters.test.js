import assert from "node:assert/strict";
import test from "node:test";
import { filterFollowUpList, getFollowUpPeriods } from "./followUpFilters.js";

const items = [
  {
    id: 1,
    kode: "TL-001",
    judul: "Susun API",
    pic: "Andi",
    meeting: "M-001 Evaluasi",
    statusApi: "proses",
    tenggat: "2027-01-10",
  },
  {
    id: 2,
    kode: "TL-002",
    judul: "Revisi anggaran",
    pic: "Siti",
    meeting: "M-002 Rapat",
    statusApi: "selesai",
    tenggat: "2027-01-12",
  },
  {
    id: 3,
    kode: "TL-003",
    judul: "Perbarui SOP",
    pic: "Rina",
    meeting: "M-003 Tindak lanjut",
    statusApi: "proses",
    tenggat: "2026-12-15",
  },
];

test("filters follow-ups by status, due month, and case-insensitive search", () => {
  assert.deepEqual(
    filterFollowUpList(items, {
      status: "proses",
      period: "2027-01",
      query: "EVALUASI",
    }).map((item) => item.id),
    [1],
  );
});

test("lists unique due months newest first", () => {
  assert.deepEqual(getFollowUpPeriods(items), ["2027-01", "2026-12"]);
});

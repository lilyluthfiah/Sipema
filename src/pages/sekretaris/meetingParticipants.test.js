import assert from "node:assert/strict";
import test from "node:test";
import {
  filterKaryawanByNama,
  pilihSemuaPeserta,
  ubahPilihanPeserta,
} from "./meetingParticipants.js";

test("filters employee names without case sensitivity or surrounding spaces", () => {
  const employees = [
    { id: 1, nama: "Ayu Lestari" },
    { id: 2, nama: "Budi Santoso" },
  ];

  assert.deepEqual(filterKaryawanByNama(employees, "  AYU "), [employees[0]]);
});

test("adds each checked employee once and removes unchecked employees", () => {
  assert.deepEqual(ubahPilihanPeserta([1], 2, true), [1, 2]);
  assert.deepEqual(ubahPilihanPeserta([1, 2], 2, true), [1, 2]);
  assert.deepEqual(ubahPilihanPeserta([1, 2], 1, false), [2]);
});

test("selects all visible employees without duplicating existing selections", () => {
  assert.deepEqual(pilihSemuaPeserta([1, 2], [2, 3]), [1, 2, 3]);
});

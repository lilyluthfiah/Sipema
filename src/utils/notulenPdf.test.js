import assert from "node:assert/strict";
import test from "node:test";
import { buatDokumenNotulenPDF } from "./notulenPdf.js";

const meetingDetails = [
  ["Kode meeting", "M-001"],
  ["Judul meeting", "Evaluasi program"],
  ["Tanggal", "Rabu, 30 Desember 2026"],
  ["Waktu", "09.00–10.00"],
  ["Lokasi", "Ruang rapat"],
  ["Agenda", "Evaluasi capaian"],
  ["Peserta", "Ayu, Bima"],
];

function createMinute(discussion = "Ringkasan pembahasan.") {
  return {
    status: "finalized",
    meeting: { code: "M-001", title: "Evaluasi program" },
    discussion,
    decisions: [{
      text: "Lanjutkan evaluasi.",
      followUp: { title: "Kirim laporan", assigneeName: "Ayu" },
    }],
  };
}

test("PDF export rejects drafts", () => {
  assert.throws(
    () => buatDokumenNotulenPDF({
      minute: { ...createMinute(), status: "draft" },
      meetingDetails,
      namaPengunduh: "Ayu",
    }),
    /notulen final/,
  );
});

test("PDF includes meeting content and a WIB watermark on every page", () => {
  const pdf = buatDokumenNotulenPDF({
    minute: createMinute("Pembahasan penting. ".repeat(500)),
    meetingDetails,
    namaPengunduh: "Ayu",
    waktuUnduh: new Date("2026-12-30T07:00:00.000Z"),
  });

  assert.ok(pdf.getNumberOfPages() > 1);
  const output = pdf.output();
  assert.match(output, /^%PDF-/);
  assert.match(output, /\/ca 0\.55/);
  const pages = pdf.internal.pages.slice(1).map((page) => page.join("")).join("");
  for (let page = 1; page <= pdf.getNumberOfPages(); page += 1) {
    assert.match(pdf.internal.pages[page].join(""), /Diunduh oleh: Ayu/);
  }
  [
    "M-001",
    "Evaluasi program",
    "30 Desember 2026",
    "Ruang rapat",
    "Evaluasi capaian",
    "Ayu, Bima",
    "Pembahasan penting.",
    "Lanjutkan evaluasi.",
    "Kirim laporan",
  ].forEach((content) => assert.ok(pages.includes(content), `Missing PDF content: ${content}`));
  assert.match(pages, /30 Des 2026, 14\.00\.00 WIB/);
});

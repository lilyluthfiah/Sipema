import { GState, jsPDF } from "jspdf";

const MARGIN = 16;
const BOTTOM_MARGIN = 21;
const NAVY = [13, 31, 49];
const GOLD = [190, 151, 74];
const BODY = [43, 55, 68];

export function buatDokumenNotulenPDF({
  minute,
  meetingDetails,
  namaPengunduh,
  waktuUnduh = new Date(),
}) {
  if (minute?.status !== "finalized") {
    throw new Error("Hanya notulen final yang dapat diunduh.");
  }

  const nama = namaPengunduh?.trim();
  if (!nama) {
    throw new Error("Nama pengguna tidak tersedia untuk watermark PDF.");
  }

  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const maxContentY = pageHeight - BOTTOM_MARGIN;
  let y = MARGIN;

  const ensureSpace = (height) => {
    if (y + height > maxContentY) {
      pdf.addPage();
      y = MARGIN;
    }
  };

  const writeText = (value, { size = 10, style = "normal", color = BODY, gap = 2, indent = 0 } = {}) => {
    pdf.setFont("helvetica", style);
    pdf.setFontSize(size);
    pdf.setTextColor(...color);
    const lines = pdf.splitTextToSize(String(value || "-"), pageWidth - (MARGIN * 2) - indent);
    const lineHeight = size * 0.48;
    lines.forEach((line) => {
      ensureSpace(lineHeight);
      pdf.text(line, MARGIN + indent, y);
      y += lineHeight;
    });
    y += gap;
  };

  const writeSection = (title) => {
    ensureSpace(24);
    y += 2;
    pdf.setDrawColor(...GOLD);
    pdf.setLineWidth(0.6);
    pdf.line(MARGIN, y, pageWidth - MARGIN, y);
    y += 5;
    writeText(title, { size: 12, style: "bold", color: NAVY, gap: 2 });
  };

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(19);
  pdf.setTextColor(...NAVY);
  pdf.text("Notulen Meeting", MARGIN, y);
  y += 10;
  writeText(`${minute.meeting.code} | ${minute.meeting.title}`, { size: 10, color: BODY, gap: 1 });
  writeText("Status: Final", { size: 9, style: "bold", color: NAVY, gap: 2 });

  writeSection("Informasi meeting");
  meetingDetails.forEach(([label, value]) => {
    const labelWidth = 35;
    const valueLines = pdf.splitTextToSize(
      String(value || "-"),
      pageWidth - (MARGIN * 2) - labelWidth,
    );
    valueLines.forEach((line, index) => {
      ensureSpace(4.8);
      if (index === 0) {
        pdf.setFont("helvetica", "bold");
        pdf.setTextColor(...NAVY);
        pdf.setFontSize(9);
        pdf.text(String(label), MARGIN, y);
      }
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(...BODY);
      pdf.setFontSize(9);
      pdf.text(line, MARGIN + labelWidth, y);
      y += 4.8;
    });
    y += 2;
  });

  writeSection("Hasil pembahasan");
  writeText(minute.discussion || "Belum ada hasil pembahasan.", { size: 10, gap: 3 });

  writeSection("Keputusan meeting");
  if (minute.decisions.length) {
    minute.decisions.forEach((decision, index) => {
      ensureSpace(16);
      writeText(`Keputusan ${index + 1}`, { size: 9, style: "bold", color: NAVY, gap: 1 });
      writeText(decision.text, { size: 10, gap: 1, indent: 4 });
      if (decision.followUp) {
        writeText(
          `Tindak lanjut: ${decision.followUp.title} · ${decision.followUp.assigneeName || "Belum ada PIC"}`,
          { size: 9, color: BODY, gap: 3, indent: 4 },
        );
      }
    });
  } else {
    writeText("Belum ada keputusan meeting.", { size: 10, gap: 2 });
  }

  const waktu = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "medium",
    timeZone: "Asia/Jakarta",
  }).format(waktuUnduh);
  const watermark = `Diunduh oleh: ${nama} | ${waktu} WIB`;
  const watermarkLines = pdf.splitTextToSize(watermark, pageWidth - (MARGIN * 2));

  for (let page = 1; page <= pdf.getNumberOfPages(); page += 1) {
    pdf.setPage(page);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(110, 110, 110);
    pdf.setGState(new GState({ opacity: 0.55 }));
    pdf.text(watermarkLines, MARGIN, pageHeight - 8 - ((watermarkLines.length - 1) * 3.5));
    pdf.setGState(new GState({ opacity: 1 }));
  }

  return pdf;
}

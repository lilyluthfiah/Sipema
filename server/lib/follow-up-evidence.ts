export const MAX_EVIDENCE_BYTES = 10 * 1024 * 1024;

const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

export class EvidenceInputError extends Error {}

export function validateEvidenceUpload(
  rawFileName: string,
  declaredMimeType: string,
  content: Buffer,
) {
  if (content.length === 0 || content.length > MAX_EVIDENCE_BYTES) {
    throw new EvidenceInputError("Ukuran file bukti harus antara 1 byte dan 10 MB.");
  }

  const fileName = rawFileName
    .replace(/\\/g, "/")
    .split("/")
    .pop()
    ?.replace(/[\u0000-\u001f\u007f]/g, "")
    .trim();
  if (!fileName || fileName.length > 255) {
    throw new EvidenceInputError("Nama file bukti tidak valid.");
  }

  const extension = fileName.split(".").pop()?.toLowerCase();
  const signature = content.subarray(0, 8);
  const isPdf = content.subarray(0, 5).toString("ascii") === "%PDF-";
  const isJpeg =
    signature[0] === 0xff &&
    signature[1] === 0xd8 &&
    signature[2] === 0xff;
  const isPng = signature.equals(PNG_SIGNATURE);

  const mimeType =
    extension === "pdf" && isPdf
      ? "application/pdf"
      : (extension === "jpg" || extension === "jpeg") && isJpeg
        ? "image/jpeg"
        : extension === "png" && isPng
          ? "image/png"
          : null;
  if (!mimeType || (declaredMimeType && declaredMimeType !== mimeType)) {
    throw new EvidenceInputError(
      "Bukti harus berupa PDF, JPG/JPEG, atau PNG yang valid.",
    );
  }

  return { fileName, mimeType };
}

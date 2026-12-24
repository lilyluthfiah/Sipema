export class MeetingCancellationInputError extends Error {}

export function parseMeetingCancellationReason(value: unknown): string {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value) ||
    !("reason" in value) ||
    typeof value.reason !== "string"
  ) {
    throw new MeetingCancellationInputError(
      "Alasan pembatalan wajib diisi.",
    );
  }

  const reason = value.reason.trim();
  if (!reason) {
    throw new MeetingCancellationInputError(
      "Alasan pembatalan wajib diisi.",
    );
  }
  if (reason.length > 2000) {
    throw new MeetingCancellationInputError(
      "Alasan pembatalan maksimal 2000 karakter.",
    );
  }
  return reason;
}

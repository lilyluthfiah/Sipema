import assert from "node:assert/strict";
import test from "node:test";
import {
  MAX_EVIDENCE_BYTES,
  EvidenceInputError,
  validateEvidenceUpload,
} from "../../lib/follow-up-evidence.ts";

test("accepts valid PDF, JPEG, and PNG files", () => {
  assert.equal(
    validateEvidenceUpload(
      "report.pdf",
      "application/pdf",
      Buffer.from("%PDF-1.7 sample"),
    ).mimeType,
    "application/pdf",
  );
  assert.equal(
    validateEvidenceUpload(
      "photo.jpg",
      "image/jpeg",
      Buffer.from([0xff, 0xd8, 0xff, 0x00]),
    ).mimeType,
    "image/jpeg",
  );
  assert.equal(
    validateEvidenceUpload(
      "capture.png",
      "image/png",
      Buffer.concat([
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        Buffer.from([0x00]),
      ]),
    ).mimeType,
    "image/png",
  );
});

test("rejects mismatched file types, unsafe filenames, empty files, and oversized files", () => {
  assert.throws(
    () =>
      validateEvidenceUpload(
        "report.pdf",
        "application/pdf",
        Buffer.from("not a PDF"),
      ),
    EvidenceInputError,
  );
  assert.throws(
    () =>
      validateEvidenceUpload(
        "photo.jpg",
        "image/png",
        Buffer.from([0xff, 0xd8, 0xff]),
      ),
    EvidenceInputError,
  );
  assert.equal(
    validateEvidenceUpload(
      "..\\private\\proof.pdf",
      "application/pdf",
      Buffer.from("%PDF-1.7 sample"),
    ).fileName,
    "proof.pdf",
  );
  assert.throws(
    () => validateEvidenceUpload("empty.pdf", "application/pdf", Buffer.alloc(0)),
    EvidenceInputError,
  );
  assert.throws(
    () =>
      validateEvidenceUpload(
        "large.pdf",
        "application/pdf",
        Buffer.alloc(MAX_EVIDENCE_BYTES + 1),
      ),
    EvidenceInputError,
  );
});

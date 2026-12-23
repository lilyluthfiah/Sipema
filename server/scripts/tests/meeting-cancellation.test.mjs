import assert from "node:assert/strict";
import test from "node:test";
import {
  MeetingCancellationInputError,
  parseMeetingCancellationReason,
} from "../../lib/meeting-cancellation.ts";

test("trims and accepts a non-empty cancellation reason", () => {
  assert.equal(
    parseMeetingCancellationReason({ reason: "  Jadwal berubah  " }),
    "Jadwal berubah",
  );
});

test("rejects missing, blank, and oversized cancellation reasons", () => {
  assert.throws(
    () => parseMeetingCancellationReason({}),
    MeetingCancellationInputError,
  );
  assert.throws(
    () => parseMeetingCancellationReason({ reason: "   " }),
    MeetingCancellationInputError,
  );
  assert.throws(
    () => parseMeetingCancellationReason({ reason: "x".repeat(2001) }),
    MeetingCancellationInputError,
  );
});

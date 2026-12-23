import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import pool from "@/lib/db";
import type { AuthenticatedUser } from "@/lib/meeting-auth";
import { getMeetingById, listMeetings } from "@/lib/meetings";

export type MeetingMinuteStatus = "draft" | "finalized" | "not_created";

export interface MeetingMinuteContent {
  discussion: string;
  decisions: string[];
}

interface MinuteRow extends RowDataPacket {
  id: number;
  meetingId: number;
  discussion: string;
  status: Exclude<MeetingMinuteStatus, "not_created">;
  createdById: number;
  createdByName: string;
  createdAt: string;
  finalizedById: number | null;
  finalizedByName: string | null;
  finalizedAt: string | null;
}

interface DecisionRow extends RowDataPacket {
  id: number;
  position: number;
  decision: string;
  followUpId: number | null;
  followUpTitle: string | null;
  followUpStatus: string | null;
  followUpDueDate: string | null;
  assigneeName: string | null;
}

export class MeetingMinuteInputError extends Error {}
export class MeetingMinuteConflictError extends Error {}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseMeetingMinuteId(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id <= 4_294_967_295 ? id : null;
}

export function parseMeetingMinuteContent(value: unknown): MeetingMinuteContent {
  if (!isRecord(value)) {
    throw new MeetingMinuteInputError("Data notulen harus berupa objek JSON.");
  }

  const discussion =
    typeof value.discussion === "string" ? value.discussion.trim() : "";
  if (discussion.length > 100_000) {
    throw new MeetingMinuteInputError(
      "Hasil pembahasan maksimal 100.000 karakter.",
    );
  }

  const rawDecisions = value.decisions ?? [];
  if (
    !Array.isArray(rawDecisions) ||
    rawDecisions.length > 50 ||
    rawDecisions.some(
      (decision) =>
        typeof decision !== "string" || decision.trim().length > 2_000,
    )
  ) {
    throw new MeetingMinuteInputError(
      "Keputusan harus berupa maksimal 50 teks, masing-masing maksimal 2.000 karakter.",
    );
  }

  return {
    discussion,
    decisions: rawDecisions.map((decision: string) => decision.trim()).filter(Boolean),
  };
}

export function parseCreateMeetingMinuteInput(value: unknown) {
  if (!isRecord(value)) {
    throw new MeetingMinuteInputError("Data notulen harus berupa objek JSON.");
  }
  const meetingId =
    typeof value.meetingId === "number" &&
    Number.isSafeInteger(value.meetingId) &&
    value.meetingId > 0 &&
    value.meetingId <= 4_294_967_295
      ? value.meetingId
      : null;
  if (meetingId === null) {
    throw new MeetingMinuteInputError("ID meeting tidak valid.");
  }
  return { meetingId, ...parseMeetingMinuteContent(value) };
}

async function insertDecisions(
  connection: Awaited<ReturnType<typeof pool.getConnection>>,
  minuteId: number,
  decisions: string[],
): Promise<void> {
  if (!decisions.length) return;
  const values = decisions.flatMap((decision, position) => [
    minuteId,
    position + 1,
    decision,
  ]);
  const placeholders = decisions.map(() => "(?, ?, ?)").join(", ");
  await connection.execute(
    `INSERT INTO meeting_minute_decisions
      (minute_id, position, decision)
     VALUES ${placeholders}`,
    values,
  );
}

async function replaceDecisions(
  connection: Awaited<ReturnType<typeof pool.getConnection>>,
  minuteId: number,
  decisions: string[],
) {
  await connection.execute(
    "DELETE FROM meeting_minute_decisions WHERE minute_id = ?",
    [minuteId],
  );
  await insertDecisions(connection, minuteId, decisions);
}

export async function listMeetingMinutes(user: AuthenticatedUser) {
  const meetings = await listMeetings(
    {
      search: "",
      status: "selesai",
      date: null,
      month: null,
      year: null,
      type: null,
    },
    user,
  );
  if (!meetings.length) return [];

  const ids = meetings.map((meeting) => meeting.id);
  const placeholders = ids.map(() => "?").join(", ");
  const [minuteRows] = await pool.execute<MinuteRow[]>(
    `SELECT mm.id, mm.meeting_id AS meetingId, mm.discussion, mm.status,
       mm.created_by AS createdById, creator.nama AS createdByName,
       DATE_FORMAT(mm.created_at, '%Y-%m-%d %H:%i:%s') AS createdAt,
       mm.finalized_by AS finalizedById, finalizer.nama AS finalizedByName,
       DATE_FORMAT(mm.finalized_at, '%Y-%m-%d %H:%i:%s') AS finalizedAt
     FROM meeting_minutes mm
     INNER JOIN users creator ON creator.id = mm.created_by
     LEFT JOIN users finalizer ON finalizer.id = mm.finalized_by
     WHERE mm.meeting_id IN (${placeholders})`,
    ids,
  );
  const minutesByMeeting = new Map(
    minuteRows.map((minute) => [minute.meetingId, minute]),
  );

  return meetings
    .filter((meeting) => {
      const minute = minutesByMeeting.get(meeting.id);
      return user.role === "Sekretaris" || minute?.status === "finalized";
    })
    .map((meeting) => {
      const minute = minutesByMeeting.get(meeting.id);
      return {
        minuteId: minute?.id ?? null,
        status: minute?.status ?? "not_created",
        createdAt: minute?.createdAt ?? null,
        finalizedAt: minute?.finalizedAt ?? null,
        meeting: {
          id: meeting.id,
          code: `M-${String(meeting.id).padStart(3, "0")}`,
          title: meeting.title,
          meetingDate: meeting.meetingDate,
          startTime: meeting.startTime,
          endTime: meeting.endTime,
          type: meeting.type,
          location: meeting.type === "online"
            ? meeting.meetingLink
            : meeting.location,
          agenda: meeting.agenda,
          participants: meeting.participants,
        },
      };
    });
}

export async function getMeetingMinuteById(
  id: number,
  user: AuthenticatedUser,
) {
  const [rows] = await pool.execute<MinuteRow[]>(
    `SELECT mm.id, mm.meeting_id AS meetingId, mm.discussion, mm.status,
       mm.created_by AS createdById, creator.nama AS createdByName,
       DATE_FORMAT(mm.created_at, '%Y-%m-%d %H:%i:%s') AS createdAt,
       mm.finalized_by AS finalizedById, finalizer.nama AS finalizedByName,
       DATE_FORMAT(mm.finalized_at, '%Y-%m-%d %H:%i:%s') AS finalizedAt
     FROM meeting_minutes mm
     INNER JOIN users creator ON creator.id = mm.created_by
     LEFT JOIN users finalizer ON finalizer.id = mm.finalized_by
     WHERE mm.id = ? LIMIT 1`,
    [id],
  );
  const minute = rows[0];
  if (
    !minute ||
    (user.role !== "Sekretaris" && minute.status !== "finalized")
  ) {
    return null;
  }

  const meeting = await getMeetingById(minute.meetingId, user);
  if (!meeting) return null;

  const [decisionRows] = await pool.execute<DecisionRow[]>(
    `SELECT d.id, d.position, d.decision,
       f.id AS followUpId, f.title AS followUpTitle, f.status AS followUpStatus,
       DATE_FORMAT(f.due_date, '%Y-%m-%d') AS followUpDueDate,
       assignee.nama AS assigneeName
     FROM meeting_minute_decisions d
     LEFT JOIN follow_ups f ON f.minute_decision_id = d.id
     LEFT JOIN users assignee ON assignee.id = f.assignee_id
     WHERE d.minute_id = ?
     ORDER BY d.position, d.id`,
    [id],
  );

  return {
    id: minute.id,
    status: minute.status,
    discussion: minute.discussion,
    createdAt: minute.createdAt,
    createdBy: { id: minute.createdById, name: minute.createdByName },
    finalizedAt: minute.finalizedAt,
    finalizedBy: minute.finalizedById === null
      ? null
      : { id: minute.finalizedById, name: minute.finalizedByName },
    meeting: {
      id: meeting.id,
      code: `M-${String(meeting.id).padStart(3, "0")}`,
      title: meeting.title,
      meetingDate: meeting.meetingDate,
      startTime: meeting.startTime,
      endTime: meeting.endTime,
      type: meeting.type,
      location: meeting.type === "online"
        ? meeting.meetingLink
        : meeting.location,
      agenda: meeting.agenda,
      participants: meeting.participants,
    },
    decisions: decisionRows.map((decision) => ({
      id: decision.id,
      position: decision.position,
      text: decision.decision,
      followUp: decision.followUpId === null
        ? null
        : {
            id: decision.followUpId,
            title: decision.followUpTitle,
            status: decision.followUpStatus,
            dueDate: decision.followUpDueDate,
            assigneeName: decision.assigneeName,
          },
    })),
  };
}

export async function createMeetingMinute(
  meetingId: number,
  content: MeetingMinuteContent,
  createdBy: number,
) {
  const connection = await pool.getConnection();
  let inTransaction = false;
  try {
    await connection.beginTransaction();
    inTransaction = true;
    const [meetings] = await connection.execute<RowDataPacket[]>(
      "SELECT status FROM meetings WHERE id = ? FOR UPDATE",
      [meetingId],
    );
    if (!meetings.length) {
      throw new MeetingMinuteInputError("Meeting tidak ditemukan.");
    }
    if (meetings[0].status !== "selesai") {
      throw new MeetingMinuteConflictError(
        "Notulen hanya dapat dibuat untuk meeting yang sudah selesai.",
      );
    }
    const [existing] = await connection.execute<RowDataPacket[]>(
      "SELECT id FROM meeting_minutes WHERE meeting_id = ? LIMIT 1 FOR UPDATE",
      [meetingId],
    );
    if (existing.length) {
      throw new MeetingMinuteConflictError(
        "Notulen untuk meeting ini sudah dibuat.",
      );
    }
    const [result] = await connection.execute<ResultSetHeader>(
      `INSERT INTO meeting_minutes (meeting_id, discussion, created_by)
       VALUES (?, ?, ?)`,
      [meetingId, content.discussion, createdBy],
    );
    await insertDecisions(connection, result.insertId, content.decisions);
    await connection.commit();
    inTransaction = false;
    return result.insertId;
  } catch (error) {
    if (inTransaction) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Meeting minute create rollback error:", rollbackError);
      }
    }
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ER_DUP_ENTRY"
    ) {
      throw new MeetingMinuteConflictError(
        "Notulen untuk meeting ini sudah dibuat.",
      );
    }
    throw error;
  } finally {
    connection.release();
  }
}

export async function updateMeetingMinuteDraft(
  id: number,
  content: MeetingMinuteContent,
) {
  const connection = await pool.getConnection();
  let inTransaction = false;
  try {
    await connection.beginTransaction();
    inTransaction = true;
    const [rows] = await connection.execute<RowDataPacket[]>(
      "SELECT status FROM meeting_minutes WHERE id = ? FOR UPDATE",
      [id],
    );
    if (!rows.length) {
      await connection.rollback();
      inTransaction = false;
      return false;
    }
    if (rows[0].status !== "draft") {
      throw new MeetingMinuteConflictError(
        "Notulen yang sudah difinalisasi tidak dapat diubah.",
      );
    }
    await connection.execute(
      "UPDATE meeting_minutes SET discussion = ? WHERE id = ?",
      [content.discussion, id],
    );
    await replaceDecisions(connection, id, content.decisions);
    await connection.commit();
    inTransaction = false;
    return true;
  } catch (error) {
    if (inTransaction) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Meeting minute update rollback error:", rollbackError);
      }
    }
    throw error;
  } finally {
    connection.release();
  }
}

export async function deleteMeetingMinuteDraft(id: number) {
  const connection = await pool.getConnection();
  let inTransaction = false;
  try {
    await connection.beginTransaction();
    inTransaction = true;
    const [rows] = await connection.execute<RowDataPacket[]>(
      "SELECT status FROM meeting_minutes WHERE id = ? FOR UPDATE",
      [id],
    );
    if (!rows.length) {
      await connection.rollback();
      inTransaction = false;
      return false;
    }
    if (rows[0].status !== "draft") {
      throw new MeetingMinuteConflictError(
        "Notulen yang sudah difinalisasi tidak dapat dihapus.",
      );
    }
    await connection.execute("DELETE FROM meeting_minutes WHERE id = ?", [id]);
    await connection.commit();
    inTransaction = false;
    return true;
  } catch (error) {
    if (inTransaction) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Meeting minute delete rollback error:", rollbackError);
      }
    }
    throw error;
  } finally {
    connection.release();
  }
}

export async function finalizeMeetingMinute(
  id: number,
  content: MeetingMinuteContent,
  finalizedBy: number,
) {
  if (!content.discussion) {
    throw new MeetingMinuteInputError(
      "Hasil pembahasan wajib diisi sebelum finalisasi.",
    );
  }

  const connection = await pool.getConnection();
  let inTransaction = false;
  try {
    await connection.beginTransaction();
    inTransaction = true;
    const [rows] = await connection.execute<RowDataPacket[]>(
      `SELECT mm.status, mm.meeting_id AS meetingId, m.status AS meetingStatus
       FROM meeting_minutes mm
       INNER JOIN meetings m ON m.id = mm.meeting_id
       WHERE mm.id = ? FOR UPDATE`,
      [id],
    );
    if (!rows.length) {
      await connection.rollback();
      inTransaction = false;
      return false;
    }
    if (rows[0].status !== "draft") {
      throw new MeetingMinuteConflictError(
        "Notulen ini sudah difinalisasi.",
      );
    }
    if (rows[0].meetingStatus !== "selesai") {
      throw new MeetingMinuteConflictError(
        "Notulen hanya dapat difinalisasi setelah meeting selesai.",
      );
    }
    await connection.execute(
      `UPDATE meeting_minutes
       SET discussion = ?, status = 'finalized',
           finalized_by = ?, finalized_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [content.discussion, finalizedBy, id],
    );
    await replaceDecisions(connection, id, content.decisions);
    await connection.commit();
    inTransaction = false;
    return true;
  } catch (error) {
    if (inTransaction) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Meeting minute finalize rollback error:", rollbackError);
      }
    }
    throw error;
  } finally {
    connection.release();
  }
}

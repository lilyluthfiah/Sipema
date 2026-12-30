import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import pool from "@/lib/db";
import type { AuthenticatedUser } from "@/lib/meeting-auth";

export type MeetingStatus =
  | "terjadwal"
  | "berlangsung"
  | "selesai";
export type MeetingType = "offline" | "online";

export interface MeetingInput {
  title: string;
  meetingDate: string;
  startTime: string;
  endTime: string;
  type: MeetingType;
  location: string | null;
  meetingLink: string | null;
  agenda: string | null;
  participantIds: number[];
  notes: string | null;
}

export interface MeetingFilters {
  search: string;
  status: MeetingStatus | null;
  date: string | null;
  month: number | null;
  year: number | null;
  type: MeetingType | null;
}

export interface MeetingParticipant {
  id: number;
  name: string;
  username: string;
}

export interface MeetingRecord extends MeetingInput {
  id: number;
  status: MeetingStatus;
  cancellationReason: string | null;
  cancelledAt: string | null;
  cancelledBy: MeetingParticipant | null;
  canDelete: boolean;
  deleteBlockReason: string | null;
  createdBy: {
    id: number;
    name: string;
    username: string;
  };
  participants: MeetingParticipant[];
}

interface MeetingRow extends RowDataPacket {
  id: number;
  title: string;
  meetingDate: string;
  startTime: string;
  endTime: string;
  type: MeetingType;
  location: string | null;
  meetingLink: string | null;
  agenda: string | null;
  createdById: number;
  createdByName: string;
  createdByUsername: string;
  status: MeetingStatus | "dibatalkan";
  notes: string | null;
  cancellationReason: string | null;
  cancelledAt: string | null;
  cancelledById: number | null;
  cancelledByName: string | null;
  cancelledByUsername: string | null;
  hasMeetingMinutes: number;
  hasFollowUps: number;
}

interface ParticipantRow extends RowDataPacket {
  meetingId: number;
  id: number;
  name: string;
  username: string;
}

export class MeetingInputError extends Error {}
export class MeetingDeleteError extends Error {}

const VALID_STATUSES: MeetingStatus[] = [
  "terjadwal",
  "berlangsung",
  "selesai",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function optionalText(value: unknown, label: string, maxLength: number) {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string") {
    throw new MeetingInputError(`${label} tidak valid.`);
  }
  const result = value.trim();
  if (result.length > maxLength) {
    throw new MeetingInputError(`${label} maksimal ${maxLength} karakter.`);
  }
  return result || null;
}

export function isValidMeetingDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function parseMeetingTime(value: unknown, label: string): string {
  if (typeof value !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    throw new MeetingInputError(`${label} wajib diisi dengan format HH:mm.`);
  }
  return value;
}

export function parseMeetingInput(value: unknown): MeetingInput {
  if (!isRecord(value)) {
    throw new MeetingInputError("Data meeting harus berupa objek JSON.");
  }

  const title =
    typeof value.title === "string" ? value.title.trim() : "";
  if (!title) throw new MeetingInputError("Judul meeting wajib diisi.");
  if (title.length > 200) {
    throw new MeetingInputError("Judul meeting maksimal 200 karakter.");
  }

  if (!isValidMeetingDate(value.meetingDate)) {
    throw new MeetingInputError("Tanggal meeting wajib diisi dengan benar.");
  }
  const startTime = parseMeetingTime(value.startTime, "Waktu mulai");
  const endTime = parseMeetingTime(value.endTime, "Waktu selesai");
  if (endTime <= startTime) {
    throw new MeetingInputError("Waktu selesai harus setelah waktu mulai.");
  }

  if (value.type !== "offline" && value.type !== "online") {
    throw new MeetingInputError("Jenis meeting harus offline atau online.");
  }
  const location = optionalText(value.location, "Lokasi meeting", 255);
  const meetingLink = optionalText(value.meetingLink, "Link meeting", 2048);
  if (value.type === "offline" && !location) {
    throw new MeetingInputError("Lokasi wajib diisi untuk meeting offline.");
  }
  if (value.type === "online") {
    if (!meetingLink) {
      throw new MeetingInputError("Link wajib diisi untuk meeting online.");
    }
    let url: URL;
    try {
      url = new URL(meetingLink);
    } catch {
      throw new MeetingInputError("Link meeting harus berupa URL yang valid.");
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new MeetingInputError("Link meeting harus menggunakan HTTP atau HTTPS.");
    }
  }

  const rawParticipantIds = value.participantIds ?? [];
  if (
    !Array.isArray(rawParticipantIds) ||
    rawParticipantIds.some(
      (id) => !Number.isSafeInteger(id) || Number(id) <= 0,
    )
  ) {
    throw new MeetingInputError("Daftar peserta meeting tidak valid.");
  }
  const participantIds = rawParticipantIds as number[];
  if (new Set(participantIds).size !== participantIds.length) {
    throw new MeetingInputError("Peserta meeting tidak boleh duplikat.");
  }

  return {
    title,
    meetingDate: value.meetingDate,
    startTime,
    endTime,
    type: value.type,
    location: value.type === "offline" ? location : null,
    meetingLink: value.type === "online" ? meetingLink : null,
    agenda: optionalText(value.agenda, "Agenda", 10000),
    participantIds,
    notes: optionalText(value.notes, "Catatan", 10000),
  };
}

export function parseMeetingFilters(
  searchParams: URLSearchParams,
): MeetingFilters {
  const search = (searchParams.get("search") ?? "").trim();
  if (search.length > 200) {
    throw new MeetingInputError("Pencarian maksimal 200 karakter.");
  }

  const rawStatus = searchParams.get("status");
  if (
    rawStatus &&
    !VALID_STATUSES.includes(rawStatus as MeetingStatus)
  ) {
    throw new MeetingInputError("Filter status meeting tidak valid.");
  }

  const rawDate = searchParams.get("date");
  if (rawDate && !isValidMeetingDate(rawDate)) {
    throw new MeetingInputError("Filter tanggal meeting tidak valid.");
  }

  const rawMonth = searchParams.get("month");
  const month = rawMonth === null ? null : Number(rawMonth);
  if (month !== null && (!Number.isInteger(month) || month < 1 || month > 12)) {
    throw new MeetingInputError("Filter bulan harus bernilai 1 sampai 12.");
  }

  const rawYear = searchParams.get("year");
  const year = rawYear === null ? null : Number(rawYear);
  if (
    year !== null &&
    (!Number.isInteger(year) || year < 1000 || year > 9999)
  ) {
    throw new MeetingInputError("Filter tahun tidak valid.");
  }

  const rawType = searchParams.get("type");
  if (rawType && rawType !== "offline" && rawType !== "online") {
    throw new MeetingInputError("Filter jenis meeting tidak valid.");
  }

  return {
    search,
    status: rawStatus ? (rawStatus as MeetingStatus) : null,
    date: rawDate,
    month,
    year,
    type: rawType ? (rawType as MeetingType) : null,
  };
}

function selectMeetingsSql() {
  return `SELECT m.id, m.title,
            DATE_FORMAT(m.meeting_date, '%Y-%m-%d') AS meetingDate,
            TIME_FORMAT(m.start_time, '%H:%i') AS startTime,
            TIME_FORMAT(m.end_time, '%H:%i') AS endTime,
            m.meeting_type AS type, m.location, m.meeting_link AS meetingLink,
            m.agenda, m.created_by AS createdById,
            creator.nama AS createdByName, creator.username AS createdByUsername,
            m.status, m.notes,
            m.cancellation_reason AS cancellationReason,
            DATE_FORMAT(m.cancelled_at, '%Y-%m-%dT%H:%i:%sZ') AS cancelledAt,
            canceller.id AS cancelledById,
            canceller.nama AS cancelledByName,
            canceller.username AS cancelledByUsername,
            EXISTS (
              SELECT 1 FROM meeting_minutes mm WHERE mm.meeting_id = m.id
            ) AS hasMeetingMinutes,
            EXISTS (
              SELECT 1 FROM follow_ups f WHERE f.meeting_id = m.id
            ) AS hasFollowUps
          FROM meetings m
          INNER JOIN users creator ON creator.id = m.created_by
          LEFT JOIN users canceller ON canceller.id = m.cancelled_by`;
}

async function attachParticipants(rows: MeetingRow[]): Promise<MeetingRecord[]> {
  if (!rows.length) return [];
  const placeholders = rows.map(() => "?").join(", ");
  const [participantRows] = await pool.execute<ParticipantRow[]>(
    `SELECT mp.meeting_id AS meetingId, u.id, u.nama AS name, u.username
     FROM meeting_participants mp
     INNER JOIN users u ON u.id = mp.user_id
     WHERE mp.meeting_id IN (${placeholders})
     ORDER BY u.nama`,
    rows.map((row) => row.id),
  );
  const participantsByMeeting = new Map<number, MeetingParticipant[]>();
  for (const participant of participantRows) {
    const participants = participantsByMeeting.get(participant.meetingId) ?? [];
    participants.push({
      id: participant.id,
      name: participant.name,
      username: participant.username,
    });
    participantsByMeeting.set(participant.meetingId, participants);
  }

  return rows.map((row) => {
    const status = row.status === "dibatalkan" ? "terjadwal" : row.status;
    return {
      id: row.id,
      title: row.title,
      meetingDate: row.meetingDate,
      startTime: row.startTime,
      endTime: row.endTime,
      type: row.type,
      location: row.location,
      meetingLink: row.meetingLink,
      agenda: row.agenda,
      createdBy: {
        id: row.createdById,
        name: row.createdByName,
        username: row.createdByUsername,
      },
      status,
      notes: row.notes,
      cancellationReason: row.cancellationReason,
      cancelledAt: row.cancelledAt,
      cancelledBy: row.cancelledById === null
        ? null
        : {
            id: row.cancelledById,
            name: row.cancelledByName ?? "",
            username: row.cancelledByUsername ?? "",
          },
      canDelete:
        status === "terjadwal" &&
        !row.hasMeetingMinutes &&
        !row.hasFollowUps,
      deleteBlockReason: row.hasMeetingMinutes
        ? row.hasFollowUps
          ? "Meeting memiliki notulen dan tindak lanjut."
          : "Meeting memiliki notulen."
        : row.hasFollowUps
          ? "Meeting memiliki tindak lanjut."
          : null,
      participantIds: (participantsByMeeting.get(row.id) ?? []).map(
        (participant) => participant.id,
      ),
      participants: participantsByMeeting.get(row.id) ?? [],
    };
  });
}

export async function listMeetings(
  filters: MeetingFilters,
  user: AuthenticatedUser,
): Promise<MeetingRecord[]> {
  const where: string[] = [];
  const values: (string | number)[] = [];
  if (user.role === "Karyawan") {
    where.push(
      "EXISTS (SELECT 1 FROM meeting_participants mp WHERE mp.meeting_id = m.id AND mp.user_id = ?)",
    );
    values.push(user.id);
  }
  if (filters.search) {
    where.push("m.title LIKE ?");
    values.push(`%${filters.search}%`);
  }
  if (filters.status) {
    where.push("m.status = ?");
    values.push(filters.status);
  }
  if (filters.date) {
    where.push("m.meeting_date = ?");
    values.push(filters.date);
  }
  if (filters.month) {
    where.push("MONTH(m.meeting_date) = ?");
    values.push(filters.month);
  }
  if (filters.year) {
    where.push("YEAR(m.meeting_date) = ?");
    values.push(filters.year);
  }
  if (filters.type) {
    where.push("m.meeting_type = ?");
    values.push(filters.type);
  }

  const sql = `${selectMeetingsSql()}
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    ORDER BY m.meeting_date DESC, m.start_time DESC, m.id DESC`;
  const [rows] = await pool.execute<MeetingRow[]>(sql, values);
  return attachParticipants(rows);
}

export async function getMeetingById(
  id: number,
  user: AuthenticatedUser,
): Promise<MeetingRecord | null> {
  const accessFilter =
    user.role === "Karyawan"
      ? "AND EXISTS (SELECT 1 FROM meeting_participants mp WHERE mp.meeting_id = m.id AND mp.user_id = ?)"
      : "";
  const values = user.role === "Karyawan" ? [id, user.id] : [id];
  const [rows] = await pool.execute<MeetingRow[]>(
    `${selectMeetingsSql()} WHERE m.id = ? ${accessFilter} LIMIT 1`,
    values,
  );
  const meetings = await attachParticipants(rows);
  return meetings[0] ?? null;
}

async function validateParticipantIds(
  connection: Awaited<ReturnType<typeof pool.getConnection>>,
  participantIds: number[],
) {
  if (!participantIds.length) return;
  const placeholders = participantIds.map(() => "?").join(", ");
  const [rows] = await connection.execute<RowDataPacket[]>(
    `SELECT u.id
     FROM users u
     INNER JOIN roles r ON r.id = u.role_id
     WHERE u.status = 'aktif'
       AND r.nama_role = 'Karyawan'
       AND u.id IN (${placeholders})`,
    participantIds,
  );
  if (rows.length !== participantIds.length) {
    throw new MeetingInputError(
      "Semua peserta harus merupakan karyawan aktif yang terdaftar.",
    );
  }
}

function participantInsertStatement(meetingId: number, participantIds: number[]) {
  const placeholders = participantIds.map(() => "(?, ?)").join(", ");
  const values = participantIds.flatMap((userId) => [meetingId, userId]);
  return {
    sql: `INSERT INTO meeting_participants (meeting_id, user_id) VALUES ${placeholders}`,
    values,
  };
}

export async function createMeeting(
  input: MeetingInput,
  createdBy: number,
): Promise<number> {
  const connection = await pool.getConnection();
  let inTransaction = false;
  try {
    await connection.beginTransaction();
    inTransaction = true;
    await validateParticipantIds(connection, input.participantIds);
    const [result] = await connection.execute<ResultSetHeader>(
      `INSERT INTO meetings
       (title, meeting_date, start_time, end_time, meeting_type, location,
        meeting_link, agenda, created_by, status, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'terjadwal', ?)`,
      [
        input.title,
        input.meetingDate,
        input.startTime,
        input.endTime,
        input.type,
        input.location,
        input.meetingLink,
        input.agenda,
        createdBy,
        input.notes,
      ],
    );
    if (input.participantIds.length) {
      const statement = participantInsertStatement(
        result.insertId,
        input.participantIds,
      );
      await connection.execute(statement.sql, statement.values);
    }
    await connection.commit();
    inTransaction = false;
    return result.insertId;
  } catch (error) {
    if (inTransaction) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Meeting create rollback error:", rollbackError);
      }
    }
    throw error;
  } finally {
    connection.release();
  }
}

export async function updateMeeting(
  id: number,
  input: MeetingInput,
  onlyScheduled = false,
): Promise<boolean> {
  const connection = await pool.getConnection();
  let inTransaction = false;
  try {
    await connection.beginTransaction();
    inTransaction = true;
    const [existing] = await connection.execute<RowDataPacket[]>(
      `SELECT id, status,
              TIMESTAMP(meeting_date, start_time) >
                DATE_ADD(UTC_TIMESTAMP(), INTERVAL 7 HOUR) AS isFuture
       FROM meetings WHERE id = ? FOR UPDATE`,
      [id],
    );
    if (!existing.length) {
      await connection.rollback();
      inTransaction = false;
      return false;
    }
    if (
      onlyScheduled &&
      (existing[0].status !== "terjadwal" || existing[0].isFuture !== 1)
    ) {
      throw new MeetingStateError(
        "Hanya meeting terjadwalkan yang dapat diubah Sekretaris.",
      );
    }
    await validateParticipantIds(connection, input.participantIds);
    await connection.execute(
      `UPDATE meetings
       SET title = ?, meeting_date = ?, start_time = ?, end_time = ?,
           meeting_type = ?, location = ?, meeting_link = ?, agenda = ?,
           notes = ?
       WHERE id = ?`,
      [
        input.title,
        input.meetingDate,
        input.startTime,
        input.endTime,
        input.type,
        input.location,
        input.meetingLink,
        input.agenda,
        input.notes,
        id,
      ],
    );
    await connection.execute(
      "DELETE FROM meeting_participants WHERE meeting_id = ?",
      [id],
    );
    if (input.participantIds.length) {
      const statement = participantInsertStatement(id, input.participantIds);
      await connection.execute(statement.sql, statement.values);
    }
    await connection.commit();
    inTransaction = false;
    return true;
  } catch (error) {
    if (inTransaction) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Meeting update rollback error:", rollbackError);
      }
    }
    throw error;
  } finally {
    connection.release();
  }
}

export class MeetingStateError extends Error {}

export async function deleteMeeting(id: number): Promise<boolean> {
  const connection = await pool.getConnection();
  let inTransaction = false;
  try {
    await connection.beginTransaction();
    inTransaction = true;
    const [meetings] = await connection.execute<RowDataPacket[]>(
      `SELECT status
       FROM meetings
       WHERE id = ?
       FOR UPDATE`,
      [id],
    );
    if (!meetings.length) {
      await connection.rollback();
      inTransaction = false;
      return false;
    }
    const status =
      meetings[0].status === "dibatalkan"
        ? "terjadwal"
        : meetings[0].status;
    if (status !== "terjadwal") {
      throw new MeetingDeleteError(
        "Hanya meeting berstatus Dijadwalkan yang dapat dihapus.",
      );
    }

    const [minutes] = await connection.execute<RowDataPacket[]>(
      "SELECT id FROM meeting_minutes WHERE meeting_id = ? LIMIT 1 FOR UPDATE",
      [id],
    );
    const [followUps] = await connection.execute<RowDataPacket[]>(
      "SELECT id FROM follow_ups WHERE meeting_id = ? LIMIT 1 FOR UPDATE",
      [id],
    );
    if (minutes.length || followUps.length) {
      const relatedData = [
        minutes.length ? "notulen" : "",
        followUps.length ? "tindak lanjut" : "",
      ]
        .filter(Boolean)
        .join(" dan ");
      throw new MeetingDeleteError(
        `Meeting tidak dapat dihapus karena memiliki ${relatedData}.`,
      );
    }

    const [result] = await connection.execute<ResultSetHeader>(
      "DELETE FROM meetings WHERE id = ?",
      [id],
    );
    await connection.commit();
    inTransaction = false;
    return result.affectedRows > 0;
  } catch (error) {
    if (inTransaction) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Meeting delete rollback error:", rollbackError);
      }
    }
    throw error;
  } finally {
    connection.release();
  }
}

export function parseMeetingId(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id <= 4_294_967_295 ? id : null;
}

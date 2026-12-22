import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import pool from "@/lib/db";
import type { AuthenticatedUser } from "@/lib/meeting-auth";
import { isValidMeetingDate } from "@/lib/meetings";

export type FollowUpStatus = "belum_dimulai" | "proses" | "selesai";

export interface FollowUpInput {
  meetingId: number;
  title: string;
  assigneeId: number;
  dueDate: string;
  decisions: string[];
}

interface FollowUpRow extends RowDataPacket {
  id: number;
  meetingId: number | null;
  meetingTitle: string | null;
  title: string;
  assigneeId: number | null;
  assigneeName: string | null;
  assigneeUsername: string | null;
  dueDate: string;
  createdAt: string;
  status: FollowUpStatus;
  decisions: string[] | string | null;
  createdById: number | null;
  createdByName: string | null;
}

export class FollowUpInputError extends Error {}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item: unknown) => typeof item === "string");
}

function parseId(value: unknown, label: string) {
  if (!Number.isSafeInteger(value) || Number(value) <= 0) {
    throw new FollowUpInputError(`${label} tidak valid.`);
  }
  return Number(value);
}

export function parseFollowUpId(value: string) {
  if (!/^[1-9]\d*$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

export function parseFollowUpInput(value: unknown): FollowUpInput {
  if (!isRecord(value)) {
    throw new FollowUpInputError("Data tindak lanjut harus berupa objek JSON.");
  }

  const title = typeof value.title === "string" ? value.title.trim() : "";
  if (!title) throw new FollowUpInputError("Tindak lanjut wajib diisi.");
  if (title.length > 500) {
    throw new FollowUpInputError("Tindak lanjut maksimal 500 karakter.");
  }
  if (!isValidMeetingDate(value.dueDate)) {
    throw new FollowUpInputError("Tenggat wajib diisi dengan tanggal yang valid.");
  }

  const decisions = value.decisions ?? [];
  if (
    !isStringArray(decisions) ||
    decisions.length > 20 ||
    decisions.some((item) => item.trim().length > 500)
  ) {
    throw new FollowUpInputError("Daftar keputusan tidak valid.");
  }

  return {
    meetingId: parseId(value.meetingId, "Meeting"),
    assigneeId: parseId(value.assigneeId, "PIC"),
    title,
    dueDate: value.dueDate,
    decisions: decisions.map((item) => item.trim()).filter(Boolean),
  };
}

export function parseFollowUpStatus(value: unknown): FollowUpStatus {
  if (
    value !== "belum_dimulai" &&
    value !== "proses" &&
    value !== "selesai"
  ) {
    throw new FollowUpInputError("Status tindak lanjut tidak valid.");
  }
  return value;
}

function followUpSelect() {
  return `SELECT f.id, f.meeting_id AS meetingId, m.title AS meetingTitle,
            f.title, f.assignee_id AS assigneeId, assignee.nama AS assigneeName,
            assignee.username AS assigneeUsername,
            DATE_FORMAT(f.due_date, '%Y-%m-%d') AS dueDate,
            DATE_FORMAT(f.created_at, '%Y-%m-%d') AS createdAt,
            f.status, f.decisions, f.created_by AS createdById,
            creator.nama AS createdByName
          FROM follow_ups f
          LEFT JOIN meetings m ON m.id = f.meeting_id
          LEFT JOIN users assignee ON assignee.id = f.assignee_id
          LEFT JOIN users creator ON creator.id = f.created_by`;
}

function normalizeFollowUp(row: FollowUpRow) {
  let decisions: unknown = row.decisions;
  if (typeof decisions === "string") decisions = JSON.parse(decisions);
  if (decisions === null) decisions = [];
  if (
    !isStringArray(decisions)
  ) {
    throw new Error("Daftar agenda tindak lanjut di database tidak valid.");
  }
  return { ...row, decisions };
}

export async function listFollowUps(user: AuthenticatedUser) {
  const assignedOnly = user.role === "Karyawan";
  const [rows] = await pool.execute<FollowUpRow[]>(
    `${followUpSelect()}
     ${assignedOnly ? "WHERE f.assignee_id = ?" : ""}
     ORDER BY f.due_date, f.id`,
    assignedOnly ? [user.id] : [],
  );
  return rows.map(normalizeFollowUp);
}

export async function getFollowUpById(
  id: number,
  user: AuthenticatedUser,
) {
  const assignedOnly = user.role === "Karyawan";
  const [rows] = await pool.execute<FollowUpRow[]>(
    `${followUpSelect()}
     WHERE f.id = ? ${assignedOnly ? "AND f.assignee_id = ?" : ""}
     LIMIT 1`,
    assignedOnly ? [id, user.id] : [id],
  );
  return rows[0] ? normalizeFollowUp(rows[0]) : null;
}

async function validateReferences(input: FollowUpInput) {
  const [meetings] = await pool.execute<RowDataPacket[]>(
    "SELECT id FROM meetings WHERE id = ? LIMIT 1",
    [input.meetingId],
  );
  if (meetings.length === 0) {
    throw new FollowUpInputError("Meeting yang dipilih tidak ditemukan.");
  }

  const [assignees] = await pool.execute<RowDataPacket[]>(
    `SELECT u.id
     FROM users u
     INNER JOIN roles r ON r.id = u.role_id
     WHERE u.id = ? AND u.status = 'aktif' AND r.nama_role = 'Karyawan'
     LIMIT 1`,
    [input.assigneeId],
  );
  if (assignees.length === 0) {
    throw new FollowUpInputError("PIC harus merupakan karyawan aktif.");
  }
}

export async function createFollowUp(
  input: FollowUpInput,
  createdBy: number,
) {
  await validateReferences(input);
  const [result] = await pool.execute<ResultSetHeader>(
    `INSERT INTO follow_ups
      (meeting_id, title, assignee_id, due_date, decisions, created_by)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      input.meetingId,
      input.title,
      input.assigneeId,
      input.dueDate,
      JSON.stringify(input.decisions),
      createdBy,
    ],
  );
  return result.insertId;
}

export async function updateFollowUp(id: number, input: FollowUpInput) {
  await validateReferences(input);
  const [result] = await pool.execute<ResultSetHeader>(
    `UPDATE follow_ups
     SET meeting_id = ?, title = ?, assignee_id = ?, due_date = ?, decisions = ?
     WHERE id = ?`,
    [
      input.meetingId,
      input.title,
      input.assigneeId,
      input.dueDate,
      JSON.stringify(input.decisions),
      id,
    ],
  );
  if (result.affectedRows > 0) return true;
  const [rows] = await pool.execute<RowDataPacket[]>(
    "SELECT id FROM follow_ups WHERE id = ? LIMIT 1",
    [id],
  );
  return rows.length > 0;
}

export async function updateFollowUpStatus(
  id: number,
  assigneeId: number,
  status: FollowUpStatus,
) {
  const [result] = await pool.execute<ResultSetHeader>(
    `UPDATE follow_ups SET status = ? WHERE id = ? AND assignee_id = ?`,
    [status, id, assigneeId],
  );
  if (result.affectedRows > 0) return true;
  const [rows] = await pool.execute<RowDataPacket[]>(
    "SELECT id FROM follow_ups WHERE id = ? AND assignee_id = ? LIMIT 1",
    [id, assigneeId],
  );
  return rows.length > 0;
}

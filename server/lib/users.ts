import bcrypt from "bcryptjs";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import pool from "@/lib/db";
import type { UserRole } from "@/types";

export interface UserInput {
  nama: string;
  username: string;
  divisi: string;
  peran: UserRole;
  password: string;
}

export interface ManagedUser {
  id: number;
  nama: string;
  username: string;
  divisi: string | null;
  peran: UserRole;
}

interface UserRow extends RowDataPacket, ManagedUser {}

interface RoleRow extends RowDataPacket {
  id: number;
  nama_role: UserRole;
}

export class UserInputError extends Error {}
export class UserConflictError extends Error {}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseUserId(value: string) {
  if (!/^[1-9]\d*$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

export function parseUserInput(value: unknown, passwordRequired: boolean): UserInput {
  if (!isRecord(value)) {
    throw new UserInputError("Data pengguna harus berupa objek JSON.");
  }

  const nama = typeof value.nama === "string" ? value.nama.trim() : "";
  const username = typeof value.username === "string" ? value.username.trim() : "";
  const divisi = typeof value.divisi === "string" ? value.divisi.trim() : "";
  const peran = value.peran;
  const password = typeof value.password === "string" ? value.password : "";

  if (!nama || nama.length > 100) {
    throw new UserInputError("Nama lengkap wajib diisi dan maksimal 100 karakter.");
  }
  if (!username || username.length > 50) {
    throw new UserInputError("Username wajib diisi dan maksimal 50 karakter.");
  }
  if (!divisi || divisi.length > 100) {
    throw new UserInputError("Divisi wajib diisi dan maksimal 100 karakter.");
  }
  if (peran !== "Admin" && peran !== "Sekretaris" && peran !== "Karyawan") {
    throw new UserInputError("Peran pengguna tidak valid.");
  }
  if (passwordRequired && !password.trim()) {
    throw new UserInputError("Kata sandi wajib diisi untuk pengguna baru.");
  }
  if (password.trim() && Buffer.byteLength(password, "utf8") > 72) {
    throw new UserInputError("Kata sandi maksimal 72 byte.");
  }

  return { nama, username, divisi, peran, password };
}

const userSelect = `SELECT u.id, u.nama, u.username, u.divisi, r.nama_role AS peran
                    FROM users u
                    INNER JOIN roles r ON r.id = u.role_id`;

export async function listUsers(): Promise<ManagedUser[]> {
  const [rows] = await pool.execute<UserRow[]>(
    `${userSelect} ORDER BY r.id, u.nama, u.id`,
  );
  return rows;
}

export async function getUserById(id: number): Promise<ManagedUser | null> {
  const [rows] = await pool.execute<UserRow[]>(
    `${userSelect} WHERE u.id = ? LIMIT 1`,
    [id],
  );
  return rows[0] ?? null;
}

async function getRoleId(role: UserRole) {
  const [rows] = await pool.execute<RoleRow[]>(
    "SELECT id, nama_role FROM roles WHERE nama_role = ? LIMIT 1",
    [role],
  );
  if (!rows[0]) throw new UserInputError("Peran pengguna tidak tersedia.");
  return rows[0].id;
}

async function ensureUsernameAvailable(username: string, exceptId?: number) {
  const [rows] = await pool.execute<RowDataPacket[]>(
    `SELECT id FROM users
     WHERE username = ? ${exceptId === undefined ? "" : "AND id <> ?"}
     LIMIT 1`,
    exceptId === undefined ? [username] : [username, exceptId],
  );
  if (rows.length > 0) {
    throw new UserConflictError("Username sudah dipakai pengguna lain.");
  }
}

export async function createUser(input: UserInput): Promise<ManagedUser> {
  if (input.peran === "Admin") {
    throw new UserInputError("Akun Admin tidak dapat dibuat dari formulir ini.");
  }
  await ensureUsernameAvailable(input.username);
  const roleId = await getRoleId(input.peran);
  const passwordHash = await bcrypt.hash(input.password, 10);
  const [result] = await pool.execute<ResultSetHeader>(
    `INSERT INTO users (role_id, nama, username, divisi, password_hash, status)
     VALUES (?, ?, ?, ?, ?, 'aktif')`,
    [roleId, input.nama, input.username, input.divisi, passwordHash],
  );
  const user = await getUserById(result.insertId);
  if (!user) throw new Error("Pengguna berhasil dibuat tetapi tidak dapat dimuat.");
  return user;
}

export async function updateUser(
  id: number,
  input: UserInput,
): Promise<ManagedUser | null> {
  const existing = await getUserById(id);
  if (!existing) return null;
  if (
    (existing.peran === "Admin" && input.peran !== "Admin") ||
    (existing.peran !== "Admin" && input.peran === "Admin")
  ) {
    throw new UserInputError("Peran Admin tidak dapat diubah atau diberikan.");
  }

  await ensureUsernameAvailable(input.username, id);
  const roleId = await getRoleId(input.peran);
  if (input.password.trim()) {
    const passwordHash = await bcrypt.hash(input.password, 10);
    await pool.execute(
      `UPDATE users
       SET role_id = ?, nama = ?, username = ?, divisi = ?, password_hash = ?
       WHERE id = ?`,
      [roleId, input.nama, input.username, input.divisi, passwordHash, id],
    );
  } else {
    await pool.execute(
      `UPDATE users
       SET role_id = ?, nama = ?, username = ?, divisi = ?
       WHERE id = ?`,
      [roleId, input.nama, input.username, input.divisi, id],
    );
  }
  return getUserById(id);
}

export async function deleteUser(id: number) {
  const user = await getUserById(id);
  if (!user) return false;
  if (user.peran === "Admin") {
    throw new UserConflictError("Akun Admin tidak dapat dihapus.");
  }

  try {
    const [result] = await pool.execute<ResultSetHeader>(
      "DELETE FROM users WHERE id = ?",
      [id],
    );
    return result.affectedRows > 0;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error.code === "ER_ROW_IS_REFERENCED_2" ||
        error.code === "ER_ROW_IS_REFERENCED")
    ) {
      throw new UserConflictError(
        "Pengguna yang membuat meeting tidak dapat dihapus.",
      );
    }
    throw error;
  }
}

export function isDuplicateUserError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "ER_DUP_ENTRY"
  );
}

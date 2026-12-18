import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import pool from "@/lib/db";

export const ROLE_PERMISSION_FEATURES = [
  "meeting_schedule_manage",
  "meeting_participants_manage",
  "meeting_view",
  "meeting_notes_manage",
  "meeting_documentation_manage",
  "meeting_results_view",
  "followup_create_assign",
  "followup_manage_as_pic",
] as const;

type FeatureKey = (typeof ROLE_PERMISSION_FEATURES)[number];
type ManagedRole = "sekretaris" | "karyawan";
export type RolePermissionSettings = Record<
  ManagedRole,
  Record<FeatureKey, boolean>
>;

interface PermissionRow extends RowDataPacket {
  nama_role: "Sekretaris" | "Karyawan";
  feature_key: string;
  enabled: number | boolean;
}

interface RoleRow extends RowDataPacket {
  id: number;
  nama_role: "Sekretaris" | "Karyawan";
}

export class RolePermissionInputError extends Error {}
export class RolePermissionSetupError extends Error {}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseRolePermissionSettings(value: unknown): RolePermissionSettings {
  if (!isRecord(value) || !isRecord(value.permissions)) {
    throw new RolePermissionInputError("Data hak akses tidak valid.");
  }

  const permissions: RolePermissionSettings = {
    sekretaris: {} as Record<FeatureKey, boolean>,
    karyawan: {} as Record<FeatureKey, boolean>,
  };

  for (const role of ["sekretaris", "karyawan"] as const) {
    const rolePermissions = value.permissions[role];
    if (!isRecord(rolePermissions)) {
      throw new RolePermissionInputError("Data hak akses peran tidak valid.");
    }

    const receivedKeys = Object.keys(rolePermissions).sort();
    const expectedKeys = [...ROLE_PERMISSION_FEATURES].sort();
    if (
      receivedKeys.length !== expectedKeys.length ||
      receivedKeys.some((key, index) => key !== expectedKeys[index])
    ) {
      throw new RolePermissionInputError("Daftar fitur hak akses tidak lengkap.");
    }

    for (const feature of ROLE_PERMISSION_FEATURES) {
      const enabled = rolePermissions[feature];
      if (typeof enabled !== "boolean") {
        throw new RolePermissionInputError("Nilai hak akses harus berupa boolean.");
      }
      permissions[role][feature] = enabled;
    }
  }

  return permissions;
}

export async function listRolePermissionSettings(): Promise<RolePermissionSettings> {
  const [rows] = await pool.execute<PermissionRow[]>(
    `SELECT r.nama_role, p.feature_key, p.enabled
     FROM role_feature_permissions p
     INNER JOIN roles r ON r.id = p.role_id
     WHERE r.nama_role IN ('Sekretaris', 'Karyawan')
     ORDER BY r.nama_role, p.feature_key`,
  );

  const permissions: RolePermissionSettings = {
    sekretaris: {} as Record<FeatureKey, boolean>,
    karyawan: {} as Record<FeatureKey, boolean>,
  };

  for (const row of rows) {
    const role = row.nama_role === "Sekretaris" ? "sekretaris" : "karyawan";
    if (
      (ROLE_PERMISSION_FEATURES as readonly string[]).includes(row.feature_key)
    ) {
      permissions[role][row.feature_key as FeatureKey] = Boolean(row.enabled);
    }
  }

  for (const role of ["sekretaris", "karyawan"] as const) {
    if (
      ROLE_PERMISSION_FEATURES.some(
        (feature) => typeof permissions[role][feature] !== "boolean",
      )
    ) {
      throw new RolePermissionSetupError(
        "Data hak akses belum lengkap. Terapkan migrasi role-permissions.sql.",
      );
    }
  }

  return permissions;
}

export async function saveRolePermissionSettings(
  permissions: RolePermissionSettings,
): Promise<RolePermissionSettings> {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [roles] = await connection.execute<RoleRow[]>(
      `SELECT id, nama_role
       FROM roles
       WHERE nama_role IN ('Sekretaris', 'Karyawan')`,
    );
    const roleIds = new Map(
      roles.map((role) => [
        role.nama_role === "Sekretaris" ? "sekretaris" : "karyawan",
        role.id,
      ]),
    );

    for (const role of ["sekretaris", "karyawan"] as const) {
      const roleId = roleIds.get(role);
      if (roleId === undefined) {
        throw new RolePermissionSetupError(
          "Peran Sekretaris dan Karyawan belum tersedia di database.",
        );
      }

      for (const feature of ROLE_PERMISSION_FEATURES) {
        await connection.execute<ResultSetHeader>(
          `INSERT INTO role_feature_permissions (role_id, feature_key, enabled)
           VALUES (?, ?, ?)
           ON DUPLICATE KEY UPDATE enabled = VALUES(enabled)`,
          [roleId, feature, Number(permissions[role][feature])],
        );
      }
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  return listRolePermissionSettings();
}

import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/meeting-auth";
import {
  listRolePermissionSettings,
  parseRolePermissionSettings,
  RolePermissionInputError,
  RolePermissionSetupError,
  saveRolePermissionSettings,
} from "@/lib/role-permissions";

function unauthorized() {
  return NextResponse.json(
    { success: false, message: "Silakan login untuk melanjutkan." },
    { status: 401 },
  );
}

function forbidden() {
  return NextResponse.json(
    { success: false, message: "Hanya Admin yang dapat mengatur hak akses." },
    { status: 403 },
  );
}

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();
    if (user.role !== "Admin") return forbidden();

    return NextResponse.json({
      success: true,
      data: { permissions: await listRolePermissionSettings() },
    });
  } catch (error) {
    if (error instanceof RolePermissionSetupError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 503 },
      );
    }
    console.error("GET /api/admin/permissions error:", error);
    return NextResponse.json(
      { success: false, message: "Hak akses tidak dapat dimuat." },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();
    if (user.role !== "Admin") return forbidden();

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Body request harus berupa JSON yang valid." },
        { status: 400 },
      );
    }

    const permissions = parseRolePermissionSettings(body);
    const savedPermissions = await saveRolePermissionSettings(permissions);
    return NextResponse.json({
      success: true,
      message: "Hak akses berhasil disimpan.",
      data: { permissions: savedPermissions },
    });
  } catch (error) {
    if (error instanceof RolePermissionInputError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }
    if (error instanceof RolePermissionSetupError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 503 },
      );
    }
    console.error("PUT /api/admin/permissions error:", error);
    return NextResponse.json(
      { success: false, message: "Hak akses tidak dapat disimpan." },
      { status: 500 },
    );
  }
}

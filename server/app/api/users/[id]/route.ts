import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/meeting-auth";
import {
  deleteUser,
  isDuplicateUserError,
  parseUserId,
  parseUserInput,
  updateUser,
  UserConflictError,
  UserInputError,
} from "@/lib/users";

type RouteContext = { params: Promise<{ id: string }> };

function unauthorized() {
  return NextResponse.json(
    { success: false, message: "Silakan login untuk melanjutkan." },
    { status: 401 },
  );
}

function forbidden() {
  return NextResponse.json(
    { success: false, message: "Hanya Admin yang dapat mengelola pengguna." },
    { status: 403 },
  );
}

async function getId(context: RouteContext) {
  return parseUserId((await context.params).id);
}

export async function PUT(request: Request, context: RouteContext) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();
    if (user.role !== "Admin") return forbidden();

    const id = await getId(context);
    if (id === null) {
      return NextResponse.json(
        { success: false, message: "ID pengguna tidak valid." },
        { status: 400 },
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Body request harus berupa JSON yang valid." },
        { status: 400 },
      );
    }

    const input = parseUserInput(body, false);
    const updatedUser = await updateUser(id, input);
    if (!updatedUser) {
      return NextResponse.json(
        { success: false, message: "Pengguna tidak ditemukan." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Data pengguna berhasil diperbarui.",
      data: { user: updatedUser },
    });
  } catch (error) {
    if (error instanceof UserInputError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }
    if (error instanceof UserConflictError || isDuplicateUserError(error)) {
      return NextResponse.json(
        {
          success: false,
          message:
            error instanceof Error
              ? error.message
              : "Username sudah dipakai pengguna lain.",
        },
        { status: 409 },
      );
    }
    console.error("PUT /api/users/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Data pengguna tidak dapat diperbarui." },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();
    if (user.role !== "Admin") return forbidden();

    const id = await getId(context);
    if (id === null) {
      return NextResponse.json(
        { success: false, message: "ID pengguna tidak valid." },
        { status: 400 },
      );
    }

    if (!(await deleteUser(id))) {
      return NextResponse.json(
        { success: false, message: "Pengguna tidak ditemukan." },
        { status: 404 },
      );
    }
    return NextResponse.json({
      success: true,
      message: "Pengguna berhasil dihapus.",
    });
  } catch (error) {
    if (error instanceof UserConflictError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 409 },
      );
    }
    console.error("DELETE /api/users/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Pengguna tidak dapat dihapus." },
      { status: 500 },
    );
  }
}

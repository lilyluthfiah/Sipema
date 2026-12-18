import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/meeting-auth";
import {
  createUser,
  isDuplicateUserError,
  listUsers,
  parseUserInput,
  UserConflictError,
  UserInputError,
} from "@/lib/users";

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

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();
    if (user.role !== "Admin") return forbidden();

    return NextResponse.json({
      success: true,
      data: { users: await listUsers() },
    });
  } catch (error) {
    console.error("GET /api/users error:", error);
    return NextResponse.json(
      { success: false, message: "Daftar pengguna tidak dapat dimuat." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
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

    const input = parseUserInput(body, true);
    const createdUser = await createUser(input);
    return NextResponse.json(
      {
        success: true,
        message: "Pengguna berhasil ditambahkan.",
        data: { user: createdUser },
      },
      { status: 201 },
    );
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
    console.error("POST /api/users error:", error);
    return NextResponse.json(
      { success: false, message: "Pengguna tidak dapat ditambahkan." },
      { status: 500 },
    );
  }
}

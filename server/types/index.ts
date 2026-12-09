export type UserRole = "Admin" | "Sekretaris" | "Karyawan";

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
}

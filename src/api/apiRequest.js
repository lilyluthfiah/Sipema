export async function requestApi(path, options = {}) {
  const response = await fetch(path, {
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
    ...options,
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.success) {
    throw new Error(
      typeof payload?.message === "string"
        ? payload.message
        : "Permintaan ke server gagal.",
    );
  }
  return payload.data;
}

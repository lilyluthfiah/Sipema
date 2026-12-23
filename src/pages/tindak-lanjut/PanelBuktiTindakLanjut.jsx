import { useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { uploadBuktiTindakLanjut } from "../../api/followUpApi";
import { useAuth } from "../../auth/AuthContext";

function formatWaktu(value) {
  if (!value) return "";
  const date = new Date(`${value.replace(" ", "T")}Z`);
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function ukuranFile(bytes) {
  if (bytes < 1024 * 1024) return `${Math.ceil(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function PanelBuktiTindakLanjut({
  followUpId,
  assigneeId,
  evidence = [],
}) {
  const { pengguna } = useAuth();
  const isPic =
    ["Karyawan", "Admin"].includes(pengguna?.peran) &&
    pengguna?.id != null &&
    assigneeId != null &&
    Number(pengguna?.id) === Number(assigneeId);
  const [items, setItems] = useState(evidence);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => setItems(evidence), [evidence]);

  const upload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    if (file.size > 10 * 1024 * 1024) {
      setError("Ukuran file bukti maksimal 10 MB.");
      return;
    }
    setUploading(true);
    try {
      const saved = await uploadBuktiTindakLanjut(followUpId, file);
      setItems((current) => [saved, ...current]);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Bukti tidak dapat diunggah.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Box
      component="section"
      aria-label="Bukti penyelesaian"
      sx={{
        mt: 2,
        p: { xs: 1.5, sm: 2 },
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
        bgcolor: "background.paper",
      }}
    >
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
        <Box>
          <Typography component="h3" sx={{ color: "text.primary", fontSize: 15, fontWeight: 750 }}>
            Bukti penyelesaian
          </Typography>
          <Typography sx={{ mt: 0.35, color: "text.secondary", fontSize: 12 }}>
            PDF, JPG, JPEG, atau PNG · maksimal 10 MB
          </Typography>
        </Box>
        {isPic && (
          <>
            <Button
              variant="outlined"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              sx={{ minHeight: 44 }}
            >
              {uploading ? "Mengunggah..." : "Unggah bukti"}
            </Button>
            <input
              ref={fileInputRef}
              hidden
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              aria-label="Pilih file bukti penyelesaian"
              onChange={(event) => void upload(event)}
            />
          </>
        )}
      </Box>
      {error && (
        <Typography role="alert" sx={{ mt: 1.25, color: "error.main", fontSize: 12 }}>
          {error}
        </Typography>
      )}
      {items.length ? (
        <Box sx={{ mt: 1.5, display: "grid", gap: 1 }}>
          {items.map((item) => (
            <Box
              key={item.id}
              sx={{
                py: 1,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 1,
                borderTop: "1px solid",
                borderColor: "divider",
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ color: "text.primary", fontSize: 13, fontWeight: 650, overflowWrap: "anywhere" }}>
                  {item.fileName}
                </Typography>
                <Typography sx={{ mt: 0.25, color: "text.secondary", fontSize: 11 }}>
                  {ukuranFile(Number(item.fileSize) || 0)}
                  {item.uploaderName ? ` · ${item.uploaderName}` : ""}
                  {item.createdAt ? ` · ${formatWaktu(item.createdAt)}` : ""}
                </Typography>
              </Box>
              <Button
                component="a"
                href={`/api/follow-ups/${encodeURIComponent(followUpId)}/evidence/${encodeURIComponent(item.id)}`}
                target="_blank"
                rel="noreferrer"
                variant="text"
                sx={{ minHeight: 44, flexShrink: 0 }}
              >
                Unduh
              </Button>
            </Box>
          ))}
        </Box>
      ) : (
        <Typography sx={{ mt: 1.5, color: "text.secondary", fontSize: 12 }}>
          Belum ada bukti yang diunggah.
        </Typography>
      )}
    </Box>
  );
}

#!/data/data/com.termux/files/usr/bin/bash
set -Eeuo pipefail

SESSION_NAME="musik-render"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PY_FILE="$SCRIPT_DIR/render_musik.py"
DEFAULT_REPO="bulanramadhan/musik"
DEFAULT_BRANCH="setup/remotion-foundation"
DEFAULT_DRIVE="/content/drive/MyDrive/Musik/Lari dari Kenangan"
TMP_DIR="$(mktemp -d "${TMPDIR:-$PREFIX/tmp}/musik-render.XXXXXX")"
trap 'rm -rf "$TMP_DIR"' EXIT
CONFIG="$TMP_DIR/config.json"
BOOTSTRAP="$TMP_DIR/bootstrap.py"
POLL="$TMP_DIR/poll.py"

run_visible() {
  if command -v script >/dev/null 2>&1; then
    local cmd; printf -v cmd '%q ' "$@"
    script -q -e -c "$cmd" /dev/null
  else "$@"; fi
}

for cmd in colab python; do
  command -v "$cmd" >/dev/null 2>&1 || { echo "[ERROR] $cmd tidak ditemukan di Termux."; exit 1; }
done
[[ -f "$PY_FILE" ]] || { echo "[ERROR] $PY_FILE tidak ditemukan."; exit 1; }

echo "=== REMOTION MUSIC VIDEO / GOOGLE COLAB ==="
read -r -p "Repository [$DEFAULT_REPO]: " REPO; REPO="${REPO:-$DEFAULT_REPO}"
read -r -p "Branch [$DEFAULT_BRANCH]: " BRANCH; BRANCH="${BRANCH:-$DEFAULT_BRANCH}"
echo "GitHub token (kosong jika repository public):"
read -r -s -p "Token: " GH_TOKEN; echo
read -r -p "Google Drive output [$DEFAULT_DRIVE]: " DRIVE; DRIVE="${DRIVE:-$DEFAULT_DRIVE}"
echo "Mode render: 1) CPU (recommended)  2) GPU (if supported)"
read -r -p "Pilih [1]: " MODE; MODE="${MODE:-1}"
[[ "$MODE" == "2" ]] && RENDER_MODE="gpu" || RENDER_MODE="cpu"
read -r -p "Concurrency [1]: " CONCURRENCY; CONCURRENCY="${CONCURRENCY:-1}"
read -r -p "Chunk frames [120]: " CHUNK; CHUNK="${CHUNK:-120}"

python - "$CONFIG" "$REPO" "$BRANCH" "$GH_TOKEN" "$DRIVE" "$RENDER_MODE" "$CONCURRENCY" "$CHUNK" <<'PYCONF'
import json, sys
keys = ("repository","branch","github_token","drive_output","render_mode","concurrency","chunk_frames")
values = [*sys.argv[2:6], int(sys.argv[7]), int(sys.argv[8])]
# render_mode is the sixth argument, keep it as text
values = [*sys.argv[2:7], int(sys.argv[7]), int(sys.argv[8])]
with open(sys.argv[1], "w", encoding="utf-8") as f:
    json.dump(dict(zip(keys, values)), f)
PYCONF
unset GH_TOKEN

if ! colab status -s "$SESSION_NAME"; then
  echo "[INFO] Membuat sesi Colab..."
  run_visible colab new -s "$SESSION_NAME"
fi
echo "[INFO] Mount Google Drive..."
run_visible colab drivemount -s "$SESSION_NAME"

python - "$CONFIG" "$PY_FILE" "$BOOTSTRAP" "$POLL" <<'PYWRAP'
import json, sys
from pathlib import Path
config, source, bootstrap, poll = map(Path, sys.argv[1:5])
settings = json.loads(config.read_text(encoding="utf-8"))
worker_source = source.read_text(encoding="utf-8")
bootstrap_code = """import json, os, subprocess, sys
from pathlib import Path
settings = SETTINGS
drive = Path(settings["drive_output"])
drive.mkdir(parents=True, exist_ok=True)
status = drive / "render-status.json"
pid_file = drive / "render-worker.pid"
worker = Path("/content/musik-render-worker.py")
worker.write_text(WORKER_SOURCE, encoding="utf-8")
Path("/content/musik-render-config.json").write_text(json.dumps(settings), encoding="utf-8")
if status.exists():
    try:
        old = json.loads(status.read_text()).get("pid")
        if old and Path(f"/proc/{old}").exists():
            print(f"[INFO] Worker render sudah berjalan (PID {old}); tidak membuat proses duplikat.")
            raise SystemExit(0)
    except (ValueError, OSError):
        pass
log = drive / "render.log"
with log.open("a", encoding="utf-8") as output:
    proc = subprocess.Popen([sys.executable, str(worker)], cwd="/content",
        stdin=subprocess.DEVNULL, stdout=output, stderr=subprocess.STDOUT,
        start_new_session=True, close_fds=True)
pid_file.write_text(str(proc.pid), encoding="utf-8")
status.write_text(json.dumps({"state":"running","pid":proc.pid,"message":"Worker berjalan di background"}), encoding="utf-8")
print(f"[OK] Worker berjalan di background. PID={proc.pid}")
print(f"[LOG] {log}")
""".replace("SETTINGS", repr(settings)).replace("WORKER_SOURCE", repr(worker_source))
bootstrap.write_text(bootstrap_code, encoding="utf-8")
poll_code = """import json
from pathlib import Path
drive = Path(DRIVE_PATH)
status = drive / "render-status.json"
if status.exists():
    print("[STATUS]", status.read_text(encoding="utf-8"))
else:
    print("[STATUS] Status file belum tersedia.")
log = drive / "render.log"
if log.exists():
    lines = log.read_text(encoding="utf-8", errors="replace").splitlines()
    print("\\n".join(lines[-18:]))
""".replace("DRIVE_PATH", repr(settings["drive_output"]))
poll.write_text(poll_code, encoding="utf-8")
print("[OK] Background launcher dan status monitor disiapkan.")
PYWRAP

echo "[INFO] Mengirim worker ke Colab (hanya proses singkat)..."
run_visible colab exec -s "$SESSION_NAME" -f "$BOOTSTRAP" --timeout 120
echo "[INFO] Memantau status render. Log lengkap ada di Google Drive/render.log."
while true; do
  sleep 15
  if ! run_visible colab exec -s "$SESSION_NAME" -f "$POLL" --timeout 120; then
    echo "[WARN] Koneksi pemantauan terputus. Worker tetap berjalan di Colab; mencoba sambung lagi..."
    sleep 10
    continue
  fi
  # Status is persisted on Drive; a completed/failed worker writes a terminal state.
  STATUS_OUTPUT="$(colab exec -s "$SESSION_NAME" -f "$POLL" --timeout 120 2>&1 || true)"
  if printf '%s' "$STATUS_OUTPUT" | grep -q '"state": "completed"'; then
    echo "[OK] Render selesai."
    break
  elif printf '%s' "$STATUS_OUTPUT" | grep -q '"state": "failed"'; then
    echo "[ERROR] Render gagal. Baca render.log dan render-status.json di Google Drive."
    exit 1
  fi
done

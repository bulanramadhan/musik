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
WRAPPER="$TMP_DIR/render_wrapper.py"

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
# Conservative defaults reduce Colab runtime memory pressure and improve recovery.
read -r -p "Concurrency [1]: " CONCURRENCY; CONCURRENCY="${CONCURRENCY:-1}"
read -r -p "Chunk frames [120]: " CHUNK; CHUNK="${CHUNK:-120}"

python - "$CONFIG" "$REPO" "$BRANCH" "$GH_TOKEN" "$DRIVE" "$RENDER_MODE" "$CONCURRENCY" "$CHUNK" <<'PYCONF'
import json, sys
keys = ("repository","branch","github_token","drive_output","render_mode","concurrency","chunk_frames")
values = [*sys.argv[2:6], sys.argv[6], int(sys.argv[7]), int(sys.argv[8])]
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

python - "$CONFIG" "$PY_FILE" "$WRAPPER" <<'PYWRAP'
import json, sys
from pathlib import Path
config, source, output = map(Path, sys.argv[1:4])
settings = json.loads(config.read_text(encoding="utf-8"))
code = "COLAB_RENDER_CONFIG = " + repr(settings) + "\n\n" + source.read_text(encoding="utf-8")
output.write_text(code, encoding="utf-8")
print("[OK] Remote Python wrapper prepared.")
PYWRAP

echo "[INFO] Menjalankan render di Colab..."
run_visible colab exec -s "$SESSION_NAME" -f "$WRAPPER" --timeout 0
echo "[OK] Perintah render selesai. Periksa folder Google Drive yang dipilih."

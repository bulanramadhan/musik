#!/usr/bin/env python3
"""Colab-side Remotion renderer. Configuration is injected by render_musik.sh."""
from __future__ import annotations
import json, os, shutil, subprocess, sys, time
from pathlib import Path

CONFIG_PATH = Path("/content/musik-render-config.json")
CONFIG = json.loads(CONFIG_PATH.read_text(encoding="utf-8")) if CONFIG_PATH.is_file() else {}
try:
    Path(__file__).unlink(missing_ok=True)
except (NameError, OSError):
    pass

REPO = CONFIG.get("repository", "bulanramadhan/musik")
BRANCH = CONFIG.get("branch", "setup/remotion-foundation")
TOKEN = CONFIG.get("github_token", "")
PROJECT = Path("/content/musik")
DRIVE = Path(CONFIG.get("drive_output", "/content/drive/MyDrive/Musik/Lari dari Kenangan"))
CHECKPOINTS = DRIVE / "render-checkpoints"
WORK = Path("/content/render-work")
MASTER = "lari-dari-kenangan-master.mp4"
DELIVERY = "lari-dari-kenangan-1080p.mp4"

LOG_FILE = DRIVE / "render.log"
STATUS_FILE = DRIVE / "render-status.json"

def write_status(state: str, message: str):
    DRIVE.mkdir(parents=True, exist_ok=True)
    try:
        pid = int((DRIVE / "render-worker.pid").read_text(encoding="utf-8").strip())
    except (OSError, ValueError):
        pid = os.getpid()
    STATUS_FILE.write_text(json.dumps({"state": state, "pid": pid, "message": message, "updated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}, ensure_ascii=False), encoding="utf-8")

def run(args, *, cwd=None, env=None):
    command = " ".join(map(str, args))
    print("\n$", command, flush=True)
    LOG_FILE.parent.mkdir(parents=True, exist_ok=True)
    with LOG_FILE.open("a", encoding="utf-8") as log:
        log.write(f"\\n$ {command}\\n")
        log.flush()
        process = subprocess.Popen(
            args, cwd=cwd, env=env, stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT, text=True, bufsize=1,
        )
        assert process.stdout is not None
        for line in process.stdout:
            print(line, end="", flush=True)
            log.write(line)
            log.flush()
        code = process.wait()
    if code:
        print(f"\\n[ERROR] Command gagal (exit {code}): {command}", flush=True)
        print(f"[LOG] Log lengkap tersimpan di: {LOG_FILE}", flush=True)
        try:
            tail = LOG_FILE.read_text(encoding="utf-8", errors="replace").splitlines()[-100:]
            print("\\n".join(tail), flush=True)
        except OSError:
            pass
        raise subprocess.CalledProcessError(code, args)

def main():
    global TOKEN
    start = time.time()
    if not Path("/content").is_dir() or not Path("/content/drive/MyDrive").is_dir():
        raise RuntimeError("Colab/Google Drive belum siap. Jalankan colab drivemount terlebih dahulu.")
    for name in ("git", "node", "npm", "ffmpeg", "ffprobe"):
        if not shutil.which(name):
            raise RuntimeError(f"Executable tidak ditemukan: {name}")
    node = subprocess.check_output(["node", "--version"], text=True).strip().lstrip("v")
    if tuple(map(int, node.split(".")[:2])) < (20, 18):
        raise RuntimeError(f"Node {node} terdeteksi; diperlukan Node >=20.18.0")

    # Remotion's Chromium binaries require OS libraries that are not present in every
    # fresh Colab runtime (notably libatk-1.0.so.0). Install them before launching Chrome.
    apt = shutil.which("apt-get")
    if not apt:
        raise RuntimeError("apt-get tidak tersedia; tidak dapat memasang dependensi sistem Chromium.")
    run([apt, "update", "-qq"])
    run([
        apt, "install", "-y", "-qq",
        "libatk1.0-0", "libatk-bridge2.0-0", "libatspi2.0-0",
        "libnss3", "libx11-xcb1", "libxcomposite1", "libxdamage1",
        "libxfixes3", "libxrandr2", "libgbm1", "libasound2t64",
        "libgtk-3-0", "libxshmfence1", "libdrm2", "libxkbcommon0",
        "libpango-1.0-0", "libcairo2",
    ])

    DRIVE.mkdir(parents=True, exist_ok=True)
    CHECKPOINTS.mkdir(parents=True, exist_ok=True)
    WORK.mkdir(parents=True, exist_ok=True)

    env = os.environ.copy()
    if TOKEN:
        askpass = Path("/content/.musik-git-askpass")
        askpass.write_text('#!/bin/sh\ncase "$1" in *Username*) echo x-access-token;; *) echo "$MUSIK_GH_TOKEN";; esac\n')
        askpass.chmod(0o700)
        env.update({"GIT_ASKPASS": str(askpass), "GIT_TERMINAL_PROMPT": "0", "MUSIK_GH_TOKEN": TOKEN})
    url = f"https://github.com/{REPO}.git"
    if (PROJECT / ".git").exists():
        run(["git", "fetch", "--prune", "origin"], cwd=PROJECT, env=env)
        run(["git", "checkout", BRANCH], cwd=PROJECT, env=env)
        run(["git", "reset", "--hard", f"origin/{BRANCH}"], cwd=PROJECT, env=env)
    else:
        if PROJECT.exists():
            shutil.rmtree(PROJECT)
        run(["git", "clone", "--depth", "1", "--branch", BRANCH, url, str(PROJECT)], env=env)
    if TOKEN:
        Path("/content/.musik-git-askpass").unlink(missing_ok=True)
    env.pop("MUSIK_GH_TOKEN", None)
    env.pop("GIT_ASKPASS", None)
    TOKEN = None

    lock = PROJECT / "package-lock.json"
    run(["npm", "ci" if lock.is_file() else "install", "--no-audit", "--no-fund"], cwd=PROJECT)
    requirements = PROJECT / "requirements-audio.txt"
    run([sys.executable, "-m", "pip", "install", "-r", str(requirements)] if requirements.is_file()
        else [sys.executable, "-m", "pip", "install", "librosa", "numpy"], cwd=PROJECT)
    run(["npm", "run", "typecheck"], cwd=PROJECT)
    run(["npm", "run", "test:utils"], cwd=PROJECT)

    audio = PROJECT / "public/assets/audio/AUD-20260728-WA0005.mp3"
    if not audio.is_file():
        raise FileNotFoundError(f"Audio project tidak ditemukan: {audio}")
    if not (PROJECT / "src/data/lyric-cues.json").is_file():
        raise FileNotFoundError("src/data/lyric-cues.json tidak ditemukan.")

    out = PROJECT / "out"
    out.mkdir(exist_ok=True)
    env = os.environ.copy()
    env.update({
        "RENDER_MODE": CONFIG.get("render_mode", "cpu"),
        "RENDER_CONCURRENCY": str(CONFIG.get("concurrency", 2)),
        "RENDER_CHUNK_FRAMES": str(CONFIG.get("chunk_frames", 300)),
        "RENDER_CHUNK_DIR": str(CHECKPOINTS),
        "RENDER_WORK_DIR": str(WORK),
        "RENDER_OUTPUT": str(out / MASTER),
        "RENDER_CRF": str(CONFIG.get("crf", 18)),
    })
    # Project's render:master script regenerates audio analysis before rendering.
    run(["npm", "run", "render:master"], cwd=PROJECT, env=env)
    master = out / MASTER
    if not master.is_file():
        raise RuntimeError("Master 4K tidak dihasilkan.")
    delivery = out / DELIVERY
    run(["ffmpeg", "-y", "-i", str(master), "-vf", "scale=1080:1920:flags=lanczos",
         "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-c:a", "copy",
         "-movflags", "+faststart", str(delivery)], cwd=PROJECT)

    for media in (master, delivery):
        info = json.loads(subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration,size",
             "-of", "json", str(media)], text=True))["format"]
        duration, size = float(info["duration"]), int(info["size"])
        if not 170 <= duration <= 180 or size < 1024:
            raise RuntimeError(f"Verifikasi gagal: {media.name} ({duration:.2f}s, {size} bytes)")
        shutil.copy2(media, DRIVE / media.name)
        print(f"[OK] {media.name}: {duration:.2f}s, {size / 1048576:.1f} MB")
    print(f"\nRENDER SELESAI. Output: {DRIVE}")
    print(f"Waktu: {(time.time()-start)/60:.1f} menit. Checkpoint: {CHECKPOINTS}")
    write_status("completed", "Master 4K dan delivery 1080p berhasil diverifikasi.")

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("Dihentikan pengguna; checkpoint render dipertahankan.")
        write_status("failed", "Worker dihentikan oleh pengguna; checkpoint dipertahankan.")
        raise
    except Exception as exc:
        print(f"RENDER ERROR: {exc}", file=sys.stderr, flush=True)
        write_status("failed", f"{type(exc).__name__}: {exc}")
        raise

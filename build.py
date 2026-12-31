"""Build the public site from the checked-in pages and pinned game releases."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from tempfile import TemporaryDirectory
import hashlib
import json
import shutil
import subprocess
import sys

BASE = "https://github.com/ChristianRPGGamers/ChristianRPGGamers/releases/download/beta-2026-12/"
OUT = Path("dist")
PART = 12 * 1024 * 1024
RELEASES = json.loads(Path("releases.json").read_text())


def publish(key):
    release = RELEASES[key]
    name = release["file"]
    with TemporaryDirectory() as tmp:
        if len(sys.argv) == 2:
            source = Path(sys.argv[1]) / name
        else:
            source = Path(tmp) / name
            subprocess.run(["curl", "-fsSL", "--retry", "4", "--max-time", "300",
                            "-o", source, BASE + name], check=True)
        with source.open("rb") as handle:
            digest = hashlib.file_digest(handle, "sha256").hexdigest()
        if digest != release["sha256"] or source.stat().st_size != release["size"]:
            raise ValueError("Release checksum mismatch for " + name)
        if release["size"] < 50_000_000:
            shutil.copyfile(source, OUT / (key + "-play.html"))
        else:
            # Keep individual assets small. The player joins the original bytes.
            with source.open("rb") as handle:
                for i, data in enumerate(iter(lambda: handle.read(PART), b"")):
                    (OUT / f"{key}-{digest[:12]}-{i}.bin").write_bytes(data)
        print("Verified", name, flush=True)


if __name__ == "__main__":
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()
    for ext in ("html", "js", "css", "webp", "jpg"):
        for path in Path(".").glob("*." + ext):
            shutil.copyfile(path, OUT / path.name)
    with ThreadPoolExecutor(3) as pool:
        list(pool.map(publish, RELEASES))

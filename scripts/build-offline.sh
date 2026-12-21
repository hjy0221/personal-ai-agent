#!/bin/bash
set -euo pipefail

if [ "$#" -ne 2 ]; then
    printf 'Usage: bash scripts/build-offline.sh /path/to/Ollama.app /path/to/ollama-models\n' >&2
    exit 2
fi

ollama_app="$(cd "$1" && pwd)"
model_store="$(cd "$2" && pwd)"
project_dir="$(cd "$(dirname "$0")/.." && pwd)"
staging="$project_dir/src-tauri/offline-runtime"
runner="$ollama_app/Contents/Resources/ollama"
manifest_path=manifests/registry.ollama.ai/library/qwen3/4b-instruct

mkdir -p "$staging/models/blobs" "$staging/models/$(dirname "$manifest_path")"
if [ ! -x "$runner" ]; then
    printf 'Ollama.app has no executable at Contents/Resources/ollama\n' >&2
    exit 1
fi
# GGUF uses llama.cpp. Ollama's separate MLX engines and quantizer are unused.
mkdir -p "$staging/ollama"
rsync -a --delete --delete-excluded \
    --exclude 'mlx_metal_v*' --exclude 'llama-quantize' \
    "$ollama_app/Contents/Resources/" "$staging/ollama/"
python3 - "$model_store" "$staging/models" "$manifest_path" <<'PY'
import hashlib
import json
import shutil
import sys
from pathlib import Path

source, target, manifest = map(Path, sys.argv[1:])
manifest_bytes = (source / manifest).read_bytes()
metadata = json.loads(manifest_bytes)
entries = [metadata["config"], *metadata["layers"]]
expected_blobs = set()
for entry in entries:
    algorithm, expected = entry["digest"].split(":", 1)
    if algorithm != "sha256" or len(expected) != 64 or any(c not in "0123456789abcdef" for c in expected):
        raise ValueError("Invalid Ollama digest")
    blob = Path("blobs") / f"sha256-{expected}"
    expected_blobs.add(blob.name)
    with (source / blob).open("rb") as stream:
        hasher = hashlib.sha256()
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            hasher.update(chunk)
        if hasher.hexdigest() != expected:
            raise ValueError(f"Model blob checksum failed: {blob}")
    shutil.copyfile(source / blob, target / blob)
for stale_blob in (target / "blobs").glob("sha256-*"):
    if stale_blob.name not in expected_blobs:
        stale_blob.unlink()
(target / manifest).write_bytes(manifest_bytes)
for entry in metadata["layers"]:
    if entry["mediaType"] == "application/vnd.ollama.image.license":
        filename = "sha256-" + entry["digest"].split(":", 1)[1]
        shutil.copyfile(target / "blobs" / filename, target / "QWEN3_LICENSE")

PY

/usr/bin/curl --fail --silent --show-error --location \
    https://raw.githubusercontent.com/ollama/ollama/v0.40.25/LICENSE \
    --output "$staging/ollama/OLLAMA_LICENSE"
cd "$project_dir"
pnpm tauri build --target aarch64-apple-darwin --config src-tauri/tauri.offline.conf.json

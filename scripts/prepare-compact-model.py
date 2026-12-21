"""Prepare the pinned Q3_K_S edition without modifying the input Ollama store."""
import argparse
import hashlib
import json
import shutil
from pathlib import Path

MANIFEST = Path("manifests/registry.ollama.ai/library/qwen3/4b-instruct")
GGUF_SHA256 = "0ce20058cc0ed6b6c9213bb383589327e458c12ffce0842fc96867042d669c75"
GGUF_SIZE = 1886997600


def hash_file(path):
    digest = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def blob_path(store, digest):
    algorithm, value = digest.split(":", 1)
    if algorithm != "sha256" or len(value) != 64 or any(c not in "0123456789abcdef" for c in value):
        raise ValueError("Invalid manifest digest")
    return store / "blobs" / f"sha256-{value}"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("reference_store", type=Path)
    parser.add_argument("gguf", type=Path)
    parser.add_argument("output_store", type=Path)
    args = parser.parse_args()

    if args.reference_store.resolve() == args.output_store.resolve():
        parser.error("Choose a separate output store")
    if args.gguf.stat().st_size != GGUF_SIZE or hash_file(args.gguf) != GGUF_SHA256:
        parser.error("The GGUF does not match the published Q3_K_S file")

    metadata = json.loads((args.reference_store / MANIFEST).read_bytes())
    config = json.loads(blob_path(args.reference_store, metadata["config"]["digest"]).read_bytes())
    if config["model_family"] != "qwen3" or config["model_type"] != "4.0B":
        parser.error("Expected the qwen3:4b-instruct reference manifest")

    (args.output_store / "blobs").mkdir(parents=True, exist_ok=True)
    layers = []
    for layer in metadata["layers"]:
        kind = layer["mediaType"]
        if kind == "application/vnd.ollama.image.model":
            digest = f"sha256:{GGUF_SHA256}"
            shutil.copyfile(args.gguf, blob_path(args.output_store, digest))
            layers.append(dict(layer, digest=digest, size=GGUF_SIZE))
        elif kind.startswith("application/vnd.ollama.image."):
            digest = layer["digest"]
            shutil.copyfile(blob_path(args.reference_store, digest), blob_path(args.output_store, digest))
            layers.append(layer)

    config["file_type"] = "Q3_K_S"
    config["rootfs"]["diff_ids"] = [layer["digest"] for layer in layers]
    config_bytes = json.dumps(config, separators=(",", ":")).encode()
    config_digest = f"sha256:{hashlib.sha256(config_bytes).hexdigest()}"
    blob_path(args.output_store, config_digest).write_bytes(config_bytes)
    metadata["config"].update(digest=config_digest, size=len(config_bytes))
    metadata["layers"] = layers
    manifest = args.output_store / MANIFEST
    manifest.parent.mkdir(parents=True, exist_ok=True)
    manifest.write_text(json.dumps(metadata, separators=(",", ":")), encoding="utf-8")


if __name__ == "__main__":
    main()

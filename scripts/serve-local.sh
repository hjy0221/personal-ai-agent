#!/bin/bash
set -eu

project_dir="$(cd "$(dirname "$0")/.." && pwd)"
local_install="$project_dir/../../work/ollama"
bundled_cli="$local_install/Ollama.app/Contents/Resources/ollama"

export OLLAMA_HOST=127.0.0.1:11434
export OLLAMA_NO_CLOUD=1

if [ -x "$bundled_cli" ]; then
    export OLLAMA_MODELS="$local_install/models"
    exec "$bundled_cli" serve
fi
exec ollama serve

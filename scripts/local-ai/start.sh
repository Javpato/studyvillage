#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
root=$PWD
export HOME="$root" OLLAMA_MODELS="$root/models" OLLAMA_HOST=127.0.0.1:11434 OLLAMA_NO_CLOUD=1
export OLLAMA_NUM_PARALLEL=1 OLLAMA_MAX_LOADED_MODELS=1 OLLAMA_CONTEXT_LENGTH=4096
mkdir -p logs models
if curl -fsS --max-time 2 http://127.0.0.1:11434/api/version >/dev/null 2>&1; then
  echo 'An Ollama server is already running. Leaving it unchanged.' >&2
  exit 1
fi
nohup "$root/ollama/bin/ollama" serve > logs/server.log 2>&1 </dev/null &
pid=$!
for i in {1..30}; do
  sleep 1
  kill -0 "$pid" || break
  if curl -fsS http://127.0.0.1:11434/api/version; then
    echo "$pid" > logs/server.pid
    exit 0
  fi
done
kill "$pid" 2>/dev/null || true
tail logs/server.log
exit 1

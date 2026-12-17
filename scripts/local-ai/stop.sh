#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
[[ -f logs/server.pid ]] || exit 0
pid=$(cat logs/server.pid)
if [[ "$pid" =~ ^[0-9]+$ && "$(readlink "/proc/$pid/exe")" == "$PWD/ollama/bin/ollama" ]]; then
  kill -TERM "$pid"
  for i in {1..30}; do
    [[ "$(readlink "/proc/$pid/exe" || true)" != "$PWD/ollama/bin/ollama" ]] && break
    sleep 1
  done
  [[ "$(readlink "/proc/$pid/exe" || true)" != "$PWD/ollama/bin/ollama" ]] || exit 1
fi
rm -f logs/server.pid

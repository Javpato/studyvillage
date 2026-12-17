# Optional Study Village inference on Linux

Run `./start.sh` in this folder to start a local-only Ollama server. Run
`HOME="$PWD" ./ollama/bin/ollama list` to see installed models. Select one
in Study Village's desktop AI settings and verify the features you need.
The server uses port 11434. No service starts at login.

Run `./stop.sh` before deleting the dedicated StudyVillage-AI folder.
This removes the private runtime and models when you delete the folder.
It leaves your notebooks and other Ollama installations alone.

#!/usr/bin/env bash
# Genera imagenes con Codex (plan ChatGPT). Uso: source gen.sh; gen salida "prompt" ref1 [ref2]
G=~/.codex/generated_images
ESTILO="Detailed 16-bit pixel art with crisp square pixels, visible pixel texture, soft dithered shading, dark navy outline, matte surfaces, no glossy highlights. 16:9."

gen() {
  local salida="$1" prompt="$2"; shift 2
  [ -f "$salida.png" ] && { echo "$salida ya existe"; return 0; }
  local refs=() r
  for r in "$@"; do refs+=(-i "$r"); done
  local marca; marca=$(mktemp)
  codex exec --skip-git-repo-check -s workspace-write "${refs[@]}" -- "Use your built-in image generation tool to create one image from the attached reference(s). Do not run any shell commands and do not copy or save files. $prompt $ESTILO" </dev/null >"$salida.log" 2>&1
  local nueva; nueva=$(find "$G" -name '*.png' -newer "$marca" | head -1)
  rm -f "$marca"
  if [ -n "$nueva" ]; then cp "$nueva" "$salida.png"; rm -f "$salida.log"; echo "$salida ok"
  else echo "$salida FALLO"; tail -n 6 "$salida.log"; return 1; fi
}

#!/usr/bin/env python3
"""Met à jour audio/manifest.json d'après les fichiers présents dans audio/voix/.

Usage : python3 tools/audio_manifest.py
Les noms de fichiers attendus sont affichés dans l'espace parents de l'application.
"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
VOIX = ROOT / "audio" / "voix"
EXTS = {".mp3", ".m4a", ".aac", ".wav", ".ogg", ".webm"}

files = sorted(p.name for p in VOIX.iterdir() if p.suffix.lower() in EXTS) if VOIX.exists() else []
(ROOT / "audio" / "manifest.json").write_text(json.dumps(files, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(f"{len(files)} enregistrement(s) dans audio/manifest.json")

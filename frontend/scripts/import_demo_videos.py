"""Convert local clips and attach them to a property in the demo catalog."""

import argparse
import json
import re
import shutil
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("slug")
    parser.add_argument("folder", type=Path)
    parser.add_argument("--ffmpeg", default=shutil.which("ffmpeg"))
    args = parser.parse_args()
    if not args.ffmpeg:
        parser.error("Instalá FFmpeg o indicá su ubicación con --ffmpeg.")
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", args.slug):
        parser.error("El identificador de la propiedad no es válido.")

    target = Path(__file__).resolve().parents[1] / "public" / "demo-local"
    catalog = target / "propiedades.json"
    properties = json.loads(catalog.read_text(encoding="utf-8"))
    property_data = next(
        (item for item in properties if item["slug"] == args.slug), None
    )
    if property_data is None:
        parser.error("La propiedad no existe en el catálogo de la demo.")
    clips = sorted(
        path.resolve()
        for path in args.folder.iterdir()
        if path.is_file() and path.suffix.lower() in {".mp4", ".mov", ".webm", ".m4v"}
    )
    if not clips:
        parser.error("La carpeta no contiene videos compatibles.")

    with TemporaryDirectory(dir=target) as temporary:
        staging = Path(temporary)
        videos = []
        for index, clip in enumerate(clips, 1):
            name = f"{args.slug}-video-{index}.mp4"
            output = staging / name
            subprocess.run(
                [
                    args.ffmpeg,
                    "-nostdin",
                    "-hide_banner",
                    "-loglevel",
                    "error",
                    "-i",
                    str(clip),
                    "-map",
                    "0:v:0",
                    "-map",
                    "0:a:0?",
                    "-map_metadata",
                    "-1",
                    "-map_chapters",
                    "-1",
                    "-c:v",
                    "libx264",
                    "-crf",
                    "30",
                    "-preset",
                    "slow",
                    "-vf",
                    "scale=min(960\\,iw):min(960\\,ih):force_original_aspect_ratio=decrease:force_divisible_by=2",
                    "-pix_fmt",
                    "yuv420p",
                    "-c:a",
                    "aac",
                    "-b:a",
                    "96k",
                    "-movflags",
                    "+faststart",
                    str(output),
                ],
                check=True,
            )
            print(
                f"{clip.name}: {clip.stat().st_size:,} -> {output.stat().st_size:,} bytes"
            )
            videos.append({"url": f"/demo-local/{name}"})

        property_data["videos"] = videos
        staged_catalog = staging / catalog.name
        staged_catalog.write_text(
            json.dumps(properties, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        for video in videos:
            name = Path(video["url"]).name
            (staging / name).replace(target / name)
        catalog.write_bytes(staged_catalog.read_bytes())


if __name__ == "__main__":
    main()

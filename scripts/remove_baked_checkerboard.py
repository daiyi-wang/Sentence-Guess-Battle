"""Remove the baked light-gray checkerboard from the game's PNG assets.

The operation is deliberately conservative: only bright, nearly-neutral pixels
connected to an image edge are treated as background. Enclosed white artwork
(eyes, robot bodies, speech bubbles, highlights, and button text) is retained.
"""

from __future__ import annotations

import argparse
from collections import deque
from pathlib import Path

from PIL import Image, ImageFilter


DEFAULT_TARGETS = [
    "images/logo/sentence-guess-battle-logo.png",
    "images/players/player-1-avatar.png",
    "images/players/player-2-avatar.png",
    "images/buttons/guess-letter-button.png",
    "images/buttons/challenge-sentence-button.png",
    "images/buttons/confirm-button.png",
    "images/buttons/try-again-button.png",
    "images/feedback/feedback-neutral.png",
    "images/feedback/feedback-success.png",
    "images/feedback/feedback-warning.png",
    "images/layout/sentence-display-frame.png",
    "images/players/player-1-panel.png",
    "images/players/player-2-panel.png",
    "images/results/trophy.png",
    "images/results/winner.png",
    "images/results/tie.png",
    "images/results/game-over.png",
    *[f"images/robots/player-{player}-mistake-{stage}.png" for player in (1, 2) for stage in range(1, 7)],
]


def is_background_candidate(pixel: tuple[int, int, int, int], *, strict: bool = False) -> bool:
    red, green, blue, _ = pixel
    if strict:
        return min(red, green, blue) >= 222 and max(red, green, blue) - min(red, green, blue) <= 18
    # The generated checkerboard also contains pale blue/orange cast-shadow
    # pixels close to the artwork. They are safe to remove only when connected
    # to the outer edge; colored outlines keep enclosed white artwork isolated.
    return min(red, green, blue) >= 188 and max(red, green, blue) - min(red, green, blue) <= 72


def extract(input_path: Path, output_path: Path) -> None:
    image = Image.open(input_path).convert("RGBA")
    width, height = image.size
    pixels = image.load()
    strict_border = "images/feedback/" in input_path.as_posix().replace("\\", "/")
    background = bytearray(width * height)
    queue: deque[tuple[int, int]] = deque()

    def seed(x: int, y: int) -> None:
        index = y * width + x
        if not background[index] and is_background_candidate(pixels[x, y], strict=strict_border):
            background[index] = 1
            queue.append((x, y))

    for x in range(width):
        seed(x, 0)
        seed(x, height - 1)
    for y in range(height):
        seed(0, y)
        seed(width - 1, y)

    while queue:
        x, y = queue.popleft()
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if nx < 0 or nx >= width or ny < 0 or ny >= height:
                continue
            index = ny * width + nx
            if not background[index] and is_background_candidate(pixels[nx, ny], strict=strict_border):
                background[index] = 1
                queue.append((nx, ny))

    # Remove small disconnected pale components left by colored cast shadows
    # on the baked checkerboard. Real decorative pieces contain saturated or
    # dark pixels and are therefore retained even when they are small.
    visited = bytearray(width * height)
    component_limit = max(200, int(width * height * 0.003))
    for start in range(width * height):
        if background[start] or visited[start]:
            continue
        visited[start] = 1
        component = [start]
        pending = deque([start])
        strong_pixels = 0
        while pending:
            index = pending.popleft()
            x, y = index % width, index // width
            red, green, blue, _ = pixels[x, y]
            if min(red, green, blue) < 170 or max(red, green, blue) - min(red, green, blue) > 90:
                strong_pixels += 1
            for nx, ny in (
                (x - 1, y - 1), (x, y - 1), (x + 1, y - 1),
                (x - 1, y),                     (x + 1, y),
                (x - 1, y + 1), (x, y + 1), (x + 1, y + 1),
            ):
                if nx < 0 or nx >= width or ny < 0 or ny >= height:
                    continue
                neighbor = ny * width + nx
                if not background[neighbor] and not visited[neighbor]:
                    visited[neighbor] = 1
                    component.append(neighbor)
                    pending.append(neighbor)
        if len(component) < component_limit and strong_pixels / len(component) < 0.03:
            for index in component:
                background[index] = 1

    mask = Image.new("L", image.size, 255)
    mask.putdata([0 if value else 255 for value in background])
    mask = mask.filter(ImageFilter.GaussianBlur(0.45))
    image.putalpha(mask)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    image.save(output_path, optimize=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, default=Path.cwd())
    parser.add_argument("--out-dir", type=Path, required=True)
    parser.add_argument("paths", nargs="*")
    args = parser.parse_args()

    targets = args.paths or DEFAULT_TARGETS
    for relative in targets:
        source = args.root / relative
        destination = args.out_dir / relative
        extract(source, destination)
        print(f"{relative} -> {destination}")


if __name__ == "__main__":
    main()

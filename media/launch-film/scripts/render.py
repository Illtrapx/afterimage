"""Ten-second AFTERIMAGE film.

Premise: a sealed ciphertext travels through a match and opens as a verified receipt.
The tracked object is one evidence slip. Its redaction bar is the signature: it stays
down while the move is private, then lifts when the result is verified and a stamp lands.

Beats at 60 fps, landing frames counted from zero:
  0.00–0.43   close on the bar, pull back as the slip enters
  0.43–1.95   two headline lines rise through clipped masks
  1.95–3.20   the same slip arcs into the center; eight pips fill
  3.20–4.42   the seal control compresses, rebounds, and settles (impact at 3.80, frame 228)
  4.42–5.65   hold, still sealed
  5.65–7.23   the bar lifts and the stamp lands (frame 339) on Battle #2
  7.23–8.19   Battle #5 enters beside it and its bar lifts
  8.19–10.00  the mark and wordmark assemble, then hold

Easings: smoothstep for travel, quartic ease-out for entrances, and the light overshoot
1 + 2.32*(u-1)^3 + 1.32*(u-1)^2 for the carrier and the stamp.
"""
import argparse
import json
import math
import shutil
import subprocess
import sys
import tempfile
import wave
from contextlib import contextmanager
from functools import lru_cache
from pathlib import Path

import numpy as np
import skia as sk
import sculpture

ROOT = Path(__file__).resolve().parents[1]
INK, BONE, RED, MUTED, QUIET = "0E0D0C", "E8E2D6", "E5482D", "8F877B", "5C564C"
DURATION = 10
PRESS, STAMP, SECOND, LOGO = 3.80, 5.65, 7.23, 8.19
SETTINGS = json.loads((ROOT / "project.json").read_text(encoding="utf-8"))

def clamp(t, a, b):
    return max(0.0, min(1.0, (t - a) / (b - a)))

def smooth(t, a, b):
    u = clamp(t, a, b)
    return u * u * (3 - 2 * u)

def enter(t, a, b):
    u = clamp(t, a, b)
    return 1 - (1 - u) ** 4

def spring(t, a, b):
    q = clamp(t, a, b) - 1
    return 1 + 2.32 * q ** 3 + 1.32 * q ** 2

def blend(x, y, k):
    return x + (y - x) * k

def paint(color, alpha=1, stroke=0, blur=0):
    argb = (round(255 * min(1, max(0, alpha))) << 24) | int(color, 16)
    pen = sk.Paint(AntiAlias=True, Color=argb)
    if stroke:
        pen.setStyle(sk.Paint.kStroke_Style)
        pen.setStrokeWidth(stroke)
        pen.setStrokeCap(sk.Paint.kRound_Cap)
        pen.setStrokeJoin(sk.Paint.kRound_Join)
    if blur:
        pen.setMaskFilter(sk.MaskFilter.MakeBlur(sk.BlurStyle.kNormal_BlurStyle, blur))
    return pen

def box(c, x, y, w, h, color, alpha=1, stroke=0, blur=0):
    if w <= 0.5 or h <= 0.5 or alpha <= 0:
        return
    c.drawRect(sk.Rect.MakeXYWH(x - w / 2, y - h / 2, w, h), paint(color, alpha, stroke, blur))

@contextmanager
def move(c, x, y, scale=1, angle=0):
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    s = max(0.0001, scale)
    c.scale(s, s)
    try:
        yield
    finally:
        c.restore()

@lru_cache(None)
def typeface(kind):
    files = {
        "display": "BarlowCondensed-ExtraBold.ttf",
        "bold": "BarlowCondensed-Bold.ttf",
        "body": "InstrumentSans.ttf",
        "mono": "IBMPlexMono-Medium.ttf",
    }
    face = sk.Typeface.MakeFromFile(str(ROOT / "fonts" / files[kind]))
    if face is None:
        raise RuntimeError("Missing font " + files[kind])
    return face

@lru_cache(1024)
def typeset(label, size, kind):
    font = sk.Font(typeface(kind), size)
    font.setHinting(sk.FontHinting.kNone)
    font.setSubpixel(True)
    font.setEdging(sk.Font.Edging.kAntiAlias)
    glyphs = font.textToGlyphs(label)
    if 0 in glyphs:
        raise ValueError("Missing glyph in " + repr(label))
    track = {"display": -0.02, "bold": -0.01, "body": -0.012, "mono": 0.01}[kind] * size
    x, pts = 0, []
    for width in font.getWidths(glyphs):
        pts.append(sk.Point(x, 0))
        x += width + track
    return sk.TextBlob.MakeFromPosText(label, pts, font), x - track

def label(c, txt, x, y, size, limit, color=INK, align=0.5, kind="display", k=1):
    if k <= 0.001 or not txt:
        return
    blob, width = typeset(txt, size, kind)
    scale = min(1, limit / width)
    with move(c, x, y, scale):
        c.save()
        c.clipRect(sk.Rect.MakeLTRB(-width - 8, -size * 1.05, width + 8, size * 0.38))
        c.drawTextBlob(blob, -width * align, (1 - k) * 1.15 * size, paint(color))
        c.restore()

def press(t, at):
    """4 frames of compression, 3 of rebound, 6 of settle at 60 fps."""
    if t < at:
        return 1
    d = t - at
    if d < 4 / 60:
        return 1 - 0.065 * (d / (4 / 60))
    if d < 7 / 60:
        return 0.935 + 0.085 * ((d - 4 / 60) / (3 / 60))
    if d < 13 / 60:
        u = (d - 7 / 60) / (6 / 60)
        return 1.02 - 0.02 * (u * u * (3 - 2 * u))
    return 1

def card_pose(t, tall):
    if tall:
        home, seat, side = (540, 1040), (540, 1120), (540, 980)
    else:
        home, seat, side = (1288, 545), (960, 520), (610, 500)
    k = enter(t, 0.18, 1.05)
    x, y = home[0], blend(home[1] + 520, home[1], k)
    u = smooth(t, 1.95, 3.18)
    x, y = blend(x, seat[0], u), blend(y, seat[1], u) - (90 * math.sin(math.pi * u))
    u2 = smooth(t, 7.05, 7.62)
    x, y = blend(x, side[0], u2), blend(y, side[1], u2)
    u3 = enter(t, 8.02, 8.55)
    y = blend(y, -420, u3)
    return x, y, 1, 0

def second_pose(t, tall):
    u = enter(t, SECOND, SECOND + 0.46)
    if tall:
        x, y = blend(540, 540, u), blend(2100, 1460, u)
    else:
        x, y = blend(2300, 1360, u), blend(560, 530, u)
    leave = enter(t, 8.02, 8.55)
    y = blend(y, -380, leave)
    return x, y, 0.82

@lru_cache(None)
def particles(seed):
    rng = np.random.default_rng(seed)
    return rng.random((8, 5)).tolist()

def slip(c, t, reveal, name, battle, block, show_button, compact=False, bar=1):
    w, h = (520, 300) if compact else (640, 360)
    lift = 8 + 10 * (1 - min(1, reveal + 0.2))
    box(c, 0, 16 + lift, w - 8, h - 8, INK, 0.55, blur=26)
    box(c, 0, 0, w, h, BONE)
    box(c, -w / 2 + 36, -h / 2 + 32, 28, 4, RED)
    label(c, "SEALED MOVE", -w / 2 + 58, -h / 2 + 40, 18, 280, QUIET, 0, "mono")
    show = bar > 0.5 or reveal > 0.02
    if show:
        hidden = name if reveal >= 0.04 else "euint8  ·  sealed"
        kind = "display" if reveal >= 0.04 else "mono"
        size = (64 if compact else 76) if reveal >= 0.04 else 22
        label(c, hidden, 0, -18, size, w - 120, INK, 0.5, kind)
    full = w - 120
    left = -full / 2
    width = 0 if reveal > 0.92 or not show else full * (1 - reveal)
    if width > 8:
        # The right edge stays put, so the name uncovers from the left.
        right = left + full
        box(c, right - width / 2, -42 if not compact else -36, width, 72 if not compact else 62, RED)
    text_k = enter(reveal, 0.08, 0.72) if reveal else 0
    label(c, battle, -w / 2 + 36, 78, 28 if compact else 32, w * 0.55, INK, 0, "bold", text_k)
    label(c, block, -w / 2 + 36, 118, 20 if compact else 22, w * 0.6, QUIET, 0, "mono", text_k)
    if show_button:
        s = press(t, PRESS)
        with move(c, w / 2 - 150, 118, s):
            box(c, 0, 0, 196, 52, INK)
            label(c, "Seal move", 0, 10, 28, 160, BONE, 0.5, "bold")

def stamp(c, t, x, y):
    k = spring(t, STAMP - 0.22, STAMP + 0.16)
    if k <= 0:
        return
    impact = press(t, STAMP)
    with move(c, x, y, k * impact, -8):
        box(c, 0, 0, 214, 62, RED, k, stroke=3)
        label(c, SETTINGS["stamp"], 0, 12, 36, 180, RED, 0.5, "display", k)

def pips(c, x, y, t):
    for i in range(8):
        start = 2.02 + i * (4 / 60)
        k = spring(t, start, start + 0.22)
        if k <= 0:
            box(c, x + (i - 3.5) * 26, y, 16, 7, "3A342E")
            continue
        color = RED if i == 7 else BONE
        with move(c, x + (i - 3.5) * 26, y, max(0.001, k)):
            box(c, 0, 0, 16, 7, color)

def headlines(c, t, tall):
    d = SETTINGS
    x = 80 if not tall else 540
    y = 250 if not tall else 220
    align = 0 if not tall else 0.5
    limit = 760 if not tall else 920
    size = 78 if not tall else 84
    leave = enter(t, 1.95, 2.40)
    for i, line in enumerate((d["line_a"], d["line_b"])):
        k = enter(t, 0.46 + i * 0.09, 1.20 + i * 0.08) * (1 - leave)
        label(c, line, x, y + i * 92, size, limit, BONE, align, "display", k)

def draw_slip_group(c, t, x, y, scale, reveal, name, battle, block, button, compact, stamp_on, bar=1):
    with move(c, x, y, scale):
        slip(c, t, reveal, name, battle, block, button, compact, bar)
        if stamp_on:
            stamp(c, t, 168 if not compact else 120, 108)

def scene(t, w, h):
    surface = sk.Surface(w, h)
    c = surface.getCanvas()
    tall = h > w
    W, H = (1080, 1920) if tall else (1920, 1080)
    c.scale(w / W, h / H)
    c.clear(int("FF" + INK, 16))
    accent = tuple(int(SETTINGS["accent"][i : i + 2], 16) for i in (0, 2, 4))
    headlines(c, t, tall)
    cx, cy, _, _ = card_pose(t, tall)
    reveal = enter(t, STAMP - 0.04, STAMP + 0.42)
    button = enter(t, 2.70, 3.05) * (1 - enter(t, 4.55, 4.95))
    # The 3D bar is parented to the slip once both share a pose.
    lock = 1.28
    local_y = -42
    bar_k = 1 if t >= lock else 0
    fade = 1 - smooth(t, lock, lock + 0.16)
    if t > 0.12 and cy < H + 200:
        draw_slip_group(
            c, t, cx, cy, 1, reveal,
            SETTINGS["winner"], SETTINGS["battle"], SETTINGS["block"],
            button > 0.02, False, True, bar_k,
        )
    if t < lock + 0.16:
        u = smooth(t, 0.28, lock)
        bx = blend(W / 2, cx, u)
        by = blend(H / 2 - 10, cy + local_y, u) - 90 * math.sin(math.pi * u)
        length = blend(720, 520, u)
        thick = blend(58, 72, u)
        roll = blend(0.9, 0.08, u)
        yaw = blend(0.42, 0.02, u)
        if fade > 0:
            with move(c, bx, by):
                c.saveLayer(None, paint("FFFFFF", fade))
                sculpture.draw(c, length, thick, accent, roll, yaw)
                c.restore()
    if 1.9 < t < 8.1:
        pips(c, cx, cy + 230, t)
    if t > SECOND - 0.05:
        sx, sy, sc = second_pose(t, tall)
        opened = enter(t, 7.48, 7.95)
        draw_slip_group(
            c, t, sx, sy, sc, opened,
            SETTINGS["winner_b"], SETTINGS["battle_b"], SETTINGS["block_b"],
            False, True, False,
        )
        if opened > 0.2:
            k = spring(t, 7.55, 7.92)
            with move(c, sx + 130, sy + 78, k * sc, -8):
                box(c, 0, 0, 180, 52, RED, min(1, k), stroke=3)
                label(c, SETTINGS["stamp"], 0, 10, 30, 150, RED, 0.5, "display", min(1, k))
    if t > STAMP:
        for i, (along, speed, spread, spin, size) in enumerate(particles(SETTINGS["seed"])):
            dt = t - STAMP - 0.04 * (i % 3)
            if dt <= 0 or dt > 0.85:
                continue
            vx = 90 + speed * 280
            vy = -160 - spread * 220
            px = cx + 168 + vx * dt
            py = cy + 108 + vy * dt + 0.5 * 900 * dt * dt
            if px < cx + 20:
                continue
            with move(c, px, py, 0.4 + size, spin * 40 + dt * 90):
                box(c, 0, 0, 7, 14, BONE, max(0, 1 - dt / 0.8))
    if t > LOGO - 0.2:
        cover = enter(t, 8.15, 8.62)
        c.drawRect(sk.Rect.MakeWH(W, H), paint(INK, cover))
        _, word_w = typeset(SETTINGS["brand"], 92, "display")
        mark_s, gap = 28, 18
        left = -(mark_s + gap + word_w) / 2
        mark = spring(t, 8.28, 8.72)
        with move(c, W / 2, H / 2 - 8):
            with move(c, left + mark_s / 2, -26, mark):
                box(c, 0, 0, mark_s, mark_s, RED)
            label(c, SETTINGS["brand"], left + mark_s + gap, 8, 92, 900, BONE, 0, "display", enter(t, 8.42, 8.92))
            label(c, SETTINGS["endline"], left + mark_s + gap, 62, 28, 900, MUTED, 0, "body", enter(t, 8.62, 9.12))
    return surface

def effects(path):
    sr = 48000
    rng = np.random.default_rng(SETTINGS["seed"])
    samples = np.zeros((DURATION * sr, 2))

    def hit(when, pan, level, length, body):
        n = round(length * sr)
        tt = np.arange(n) / sr
        voice = sum(
            np.sin(2 * np.pi * body * k * tt) * np.exp(-tt * (6 + k * 0.9) / length)
            for k in (1, 1.41, 2.2, 3.7)
        ) / 3
        voice += 0.07 * rng.normal(size=n) * np.exp(-tt * 40 / length)
        voice *= 1 - np.exp(-tt * 9000)
        start = round(sr * when)
        end = min(len(samples), start + n)
        samples[start:end] += level * voice[: end - start, None] * np.sqrt([1 - pan, 1 + pan])

    hit(0.08, 0.0, 0.42, 0.16, 120)
    hit(0.52, -0.25, 0.22, 0.045, 640)
    hit(0.64, 0.2, 0.18, 0.04, 520)
    hit(1.28, 0.05, 0.36, 0.09, 180)
    for i in range(8):
        hit(2.02 + i * (4 / 60), -0.35 + i * 0.09, 0.09, 0.03, 700)
    hit(PRESS, 0.25, 0.62, 0.07, 410)
    hit(STAMP, 0.0, 0.8, 0.22, 96)
    for i, (along, speed, spread, spin, size) in enumerate(particles(SETTINGS["seed"])):
        hit(STAMP + 0.03 + 0.04 * (i % 3), 0.35, 0.05 + 0.04 * size, 0.05, 900 + speed * 400)
    hit(7.40, 0.4, 0.34, 0.08, 170)
    hit(7.62, 0.45, 0.28, 0.06, 240)
    hit(8.40, 0.0, 0.5, 0.18, 108)
    with wave.open(str(path), "wb") as track:
        track.setparams((2, 2, sr, 0, "NONE", "not compressed"))
        track.writeframes((np.tanh(samples * 1.4) * 24000).astype("<i2").tobytes())

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--layout", choices=["wide", "tall"], default="wide")
    parser.add_argument("--size", type=int, choices=[360, 540, 720, 1080, 2160], default=1080)
    parser.add_argument("--fps", type=int, choices=[24, 30, 60], default=60)
    parser.add_argument("--config", type=Path)
    parser.add_argument("--still", type=float)
    parser.add_argument("--mute", action="store_true")
    args = parser.parse_args()
    if args.config:
        data = json.loads(args.config.read_text(encoding="utf-8-sig"))
        unknown = set(data) - set(SETTINGS)
        if unknown:
            parser.error("Unknown config key: " + ", ".join(sorted(unknown)))
        SETTINGS.update(data)
    if len(SETTINGS["accent"]) != 6:
        parser.error("Accent must be six hex digits.")
    w, h = args.size * 16 // 9, args.size
    if args.layout == "tall":
        w, h = h, w
    output = args.out.resolve()
    if output.exists():
        parser.error("Output exists. Choose a new name.")
    output.parent.mkdir(exist_ok=True, parents=True)
    if args.still is not None:
        if not 0 <= args.still < DURATION or output.suffix.lower() != ".png":
            parser.error("Use 0 <= still < 10 and a PNG path.")
        scene(args.still, w, h).makeImageSnapshot().save(str(output), sk.kPNG)
        return
    if output.suffix.lower() != ".mp4" or not shutil.which("ffmpeg"):
        parser.error("Use an MP4 path with FFmpeg on PATH.")
    with tempfile.TemporaryDirectory(dir=output.parent) as tmp:
        tmp = Path(tmp)
        cmd = [
            "ffmpeg", "-y", "-v", "error", "-nostdin", "-f", "rawvideo", "-pix_fmt", "rgba",
            "-s", f"{w}x{h}", "-r", str(args.fps), "-i", "pipe:0",
        ]
        if not args.mute:
            effects(tmp / "fx.wav")
            cmd += ["-i", str(tmp / "fx.wav"), "-c:a", "aac", "-b:a", "192k"]
        cmd += [
            "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,"
            "setparams=range=limited:color_primaries=bt709:color_trc=bt709:colorspace=bt709",
            "-colorspace", "bt709", "-color_trc", "bt709", "-color_primaries", "bt709",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-movflags", "+faststart",
            str(tmp / "video.mp4"),
        ]
        with subprocess.Popen(cmd, stdin=subprocess.PIPE) as encoder:
            for i in range(DURATION * args.fps):
                frame = scene(i / args.fps, w, h).toarray(colorType=sk.ColorType.kRGBA_8888_ColorType)
                encoder.stdin.write(frame.tobytes())
                if i % args.fps == 0:
                    print(f"{i // args.fps}/{DURATION} s", flush=True)
            encoder.stdin.close()
            encoder.wait()
        if encoder.returncode:
            sys.exit(encoder.returncode)
        (tmp / "video.mp4").replace(output)
    print(output.name)

if __name__ == "__main__":
    main()

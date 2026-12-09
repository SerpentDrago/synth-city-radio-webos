import io
import json
import math
import os
import shutil
import struct
import tarfile
import time
import zipfile
import zlib

ROOT = os.path.dirname(os.path.abspath(__file__))
SHARED_DIR = os.path.join(ROOT, "shared")
BUILD_DIR = os.path.join(ROOT, "build")
DIST_DIR = os.path.join(ROOT, "dist")


def write_png(path: str, width: int, height: int, rgba_bytes: bytes) -> None:
    def chunk(tag: bytes, data: bytes) -> bytes:
        return (
            struct.pack(">I", len(data))
            + tag
            + data
            + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    raw = bytearray()
    stride = width * 4
    for y in range(height):
        raw.append(0)
        raw.extend(rgba_bytes[y * stride : (y + 1) * stride])

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    idat = zlib.compress(bytes(raw), 9)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")
    with open(path, "wb") as f:
        f.write(png)


def generate_icon(path: str, size: int, is_screensaver: bool = False) -> None:
    buf = bytearray(size * size * 4)
    cx = size / 2.0
    cy = size / 2.0
    radius = size * 0.34

    for y in range(size):
        for x in range(size):
            dx = x - cx
            dy = y - cy
            dist = math.hypot(dx, dy)

            # Deep void background (#030711) with subtle radial glow
            glow = max(0.0, 1.0 - dist / (size * 0.65))
            r = 3 + glow * (30 if is_screensaver else 18)
            g = 7 + glow * 26
            b = 17 + glow * 48

            # Synthwave sun circle
            if dist <= radius:
                t = (y - (cy - radius)) / (2.0 * radius)
                t = max(0.0, min(1.0, t))
                # Cyan (#18d6ff) -> Violet (#8c4fff) -> Pink (#ff3ea5)
                if t < 0.5:
                    k = t * 2.0
                    sr = 24 + (140 - 24) * k
                    sg = 214 + (79 - 214) * k
                    sb = 255
                else:
                    k = (t - 0.5) * 2.0
                    sr = 140 + (255 - 140) * k
                    sg = 79 + (62 - 79) * k
                    sb = 255 + (165 - 255) * k

                # Horizontal scanline cutouts on lower half of sun
                cut = False
                if t > 0.52:
                    band = (t - 0.52) * 8.0
                    if (band % 1.0) > 0.62:
                        cut = True

                edge = max(0.0, min(1.0, radius - dist))
                if not cut:
                    r = r * (1 - edge) + sr * edge
                    g = g * (1 - edge) + sg * edge
                    b = b * (1 - edge) + sb * edge

            # Subtle outer ring
            ring_dist = abs(dist - size * 0.42)
            if ring_dist < 1.2:
                alpha = 0.55 * (1.0 - ring_dist / 1.2)
                r = r * (1 - alpha) + 24 * alpha
                g = g * (1 - alpha) + 214 * alpha
                b = b * (1 - alpha) + 255 * alpha

            idx = (y * size + x) * 4
            buf[idx] = int(max(0, min(255, r)))
            buf[idx + 1] = int(max(0, min(255, g)))
            buf[idx + 2] = int(max(0, min(255, b)))
            buf[idx + 3] = 255

    write_png(path, size, size, bytes(buf))


def generate_splash(path: str, width: int = 1920, height: int = 1080) -> None:
    # Fast scanline-level dark synthwave gradient splash
    buf = bytearray(width * height * 4)
    cx = width / 2.0
    cy = height / 2.0
    for y in range(height):
        dy = (y - cy) / cy
        row_glow = max(0.0, 1.0 - abs(dy)) ** 2
        r = int(3 + row_glow * 14)
        g = int(7 + row_glow * 24)
        b = int(17 + row_glow * 42)
        pixel = bytes([r, g, b, 255])
        row = pixel * width
        buf[y * width * 4 : (y + 1) * width * 4] = row
    write_png(path, width, height, bytes(buf))


def ar_member(name: str, data: bytes, mtime: int) -> bytes:
    header = (
        f"{name:<16}"
        f"{mtime:<12}"
        f"{0:<6}"
        f"{0:<6}"
        f"{100644:<8}"
        f"{len(data):<10}"
        "`\n"
    ).encode("ascii")
    out = header + data
    if len(data) % 2 == 1:
        out += b"\n"
    return out


def make_tar_gz(entries: list[tuple[str, bytes, int]]) -> bytes:
    bio = io.BytesIO()
    with tarfile.open(fileobj=bio, mode="w:gz", format=tarfile.GNU_FORMAT) as tf:
        for arcname, content, mode in entries:
            ti = tarfile.TarInfo(name=arcname)
            ti.size = len(content)
            ti.mode = mode
            ti.uid = 0
            ti.gid = 0
            ti.uname = "root"
            ti.gname = "root"
            ti.mtime = int(time.time())
            tf.addfile(ti, io.BytesIO(content))
    return bio.getvalue()


def package_ipk(source_dir: str, out_ipk: str) -> None:
    with open(os.path.join(source_dir, "appinfo.json"), "r", encoding="utf-8") as f:
        appinfo = json.load(f)

    app_id = appinfo["id"]
    version = appinfo["version"]
    desc = appinfo.get("appDescription", appinfo.get("title", app_id))

    data_entries: list[tuple[str, bytes, int]] = []
    total_size = 0

    for dirpath, _, filenames in os.walk(source_dir):
        for fn in sorted(filenames):
            full = os.path.join(dirpath, fn)
            rel = os.path.relpath(full, source_dir).replace("\\", "/")
            with open(full, "rb") as f:
                content = f.read()
            total_size += len(content)
            data_entries.append((f"./usr/palm/applications/{app_id}/{rel}", content, 0o644))

    pkg_info = json.dumps({"id": app_id, "version": version, "app": app_id}, indent=2).encode("utf-8")
    data_entries.append((f"./usr/palm/packages/{app_id}/packageinfo.json", pkg_info, 0o644))
    data_tar_gz = make_tar_gz(data_entries)

    control_txt = (
        f"Package: {app_id}\n"
        f"Version: {version}\n"
        "Section: misc\n"
        "Priority: optional\n"
        "Architecture: all\n"
        f"Installed-Size: {total_size}\n"
        f"Maintainer: {appinfo.get('vendor', 'Synth City Radio')}\n"
        f"Description: {desc}\n"
        "webOS-Package-Format-Version: 2\n"
        "webOS-Packager-Version: 1.0.0\n"
    ).encode("utf-8")
    control_tar_gz = make_tar_gz([("./control", control_txt, 0o644)])

    mtime = int(time.time())
    ipk_bytes = (
        b"!<arch>\n"
        + ar_member("debian-binary", b"2.0\n", mtime)
        + ar_member("control.tar.gz", control_tar_gz, mtime)
        + ar_member("data.tar.gz", data_tar_gz, mtime)
    )

    os.makedirs(os.path.dirname(out_ipk), exist_ok=True)
    with open(out_ipk, "wb") as f:
        f.write(ipk_bytes)
    print(f"Built {out_ipk} ({len(ipk_bytes):,} bytes)")


def prepare_target(name: str, is_screensaver: bool) -> str:
    src = os.path.join(ROOT, name)
    dst = os.path.join(BUILD_DIR, name)
    if os.path.exists(dst):
        shutil.rmtree(dst)
    shutil.copytree(src, dst)
    shutil.copy2(os.path.join(SHARED_DIR, "city-views.css"), os.path.join(dst, "city-views.css"))
    shutil.copy2(os.path.join(SHARED_DIR, "city-views.js"), os.path.join(dst, "city-views.js"))

    generate_icon(os.path.join(dst, "icon.png"), 80, is_screensaver=is_screensaver)
    generate_icon(os.path.join(dst, "largeIcon.png"), 130, is_screensaver=is_screensaver)
    if not is_screensaver:
        generate_splash(os.path.join(dst, "splash.png"))
    return dst


def package_qml_zip(source_dir: str, out_zip: str) -> None:
    os.makedirs(os.path.dirname(out_zip), exist_ok=True)
    with zipfile.ZipFile(out_zip, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for fn in sorted(os.listdir(source_dir)):
            full = os.path.join(source_dir, fn)
            if os.path.isfile(full):
                zf.write(full, arcname=f"synth-city-radio/{fn}")
    print(f"Built {out_zip} ({os.path.getsize(out_zip):,} bytes)")


def main() -> None:
    app_dir = prepare_target("app", is_screensaver=False)
    ss_dir = prepare_target("screensaver", is_screensaver=True)

    package_ipk(app_dir, os.path.join(DIST_DIR, "com.synthcityradio.app_1.0.0_all.ipk"))
    package_ipk(ss_dir, os.path.join(DIST_DIR, "com.synthcityradio.screensaver_1.0.0_all.ipk"))
    package_qml_zip(
        os.path.join(ROOT, "qml-screensaver"),
        os.path.join(DIST_DIR, "synth-city-radio-qml-screensaver.zip"),
    )


if __name__ == "__main__":
    main()

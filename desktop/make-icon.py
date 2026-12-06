"""Рисует иконку ASD VPN (треугольник-A в круге) и сохраняет build/icon.ico и build/icon.png.
Без сторонних библиотек: растеризация с 4x4 сглаживанием, PNG через zlib, ICO с PNG внутри."""
import os, struct, zlib

BG = (0x1A, 0x14, 0x30)
PURPLE = (0x7C, 0x5C, 0xFF)
WHITE = (0xFF, 0xFF, 0xFF)


def inside_tri(x, y, a, b, c):
    def s(p, q, r):
        return (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1])
    d1, d2, d3 = s((x, y), a, b), s((x, y), b, c), s((x, y), c, a)
    neg = d1 < 0 or d2 < 0 or d3 < 0
    pos = d1 > 0 or d2 > 0 or d3 > 0
    return not (neg and pos)


def inside_rrect(x, y, r):
    # квадрат 0..108 со скруглением r
    cx = min(max(x, r), 108 - r)
    cy = min(max(y, r), 108 - r)
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r


def color_at(x, y):
    """Цвет точки в координатах 0..108 или None (прозрачно)."""
    if not inside_rrect(x, y, 24):
        return None
    if inside_tri(x, y, (54, 52), (61, 66), (47, 66)):
        return PURPLE
    if inside_tri(x, y, (54, 34), (72, 68), (36, 68)):
        return WHITE
    if (x - 54) ** 2 + (y - 54) ** 2 <= 32 * 32:
        return PURPLE
    return BG


def render(size, ss=4):
    rows = []
    k = 108 / size
    for py in range(size):
        row = bytearray()
        for px in range(size):
            r = g = b = a = 0
            for sy in range(ss):
                for sx in range(ss):
                    c = color_at((px + (sx + .5) / ss) * k, (py + (sy + .5) / ss) * k)
                    if c:
                        r += c[0]; g += c[1]; b += c[2]; a += 1
            n = ss * ss
            row += bytes((r // a, g // a, b // a, a * 255 // n) if a else (0, 0, 0, 0))
        rows.append(bytes(row))
    return rows


def png(rows, size):
    raw = b''.join(b'\x00' + r for r in rows)
    def chunk(t, d):
        return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0)) + \
        chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')


here = os.path.dirname(os.path.abspath(__file__))
out = os.path.join(here, 'build')
os.makedirs(out, exist_ok=True)
sizes = [16, 24, 32, 48, 64, 128, 256]
images = [png(render(s), s) for s in sizes]
with open(os.path.join(out, 'icon.png'), 'wb') as f:
    f.write(images[-1])
head = struct.pack('<HHH', 0, 1, len(sizes))
offset = 6 + 16 * len(sizes)
entries, data = b'', b''
for s, im in zip(sizes, images):
    entries += struct.pack('<BBBBHHII', s % 256, s % 256, 0, 0, 1, 32, len(im), offset + len(data))
    data += im
with open(os.path.join(out, 'icon.ico'), 'wb') as f:
    f.write(head + entries + data)
print('icon.ico', len(head + entries + data), 'bytes')

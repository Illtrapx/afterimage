"""A thin redaction bar, drawn as a lit capsule so the highlight can travel."""
import numpy as np
import skia

def _capsule(length=1.0, radius=0.085, rings=36, sides=28):
    theta = np.linspace(0, 2 * np.pi, sides, endpoint=False)
    xs = np.linspace(-length, length, rings)
    x, t = np.meshgrid(xs, theta, indexing="ij")
    y = radius * np.cos(t)
    z = radius * np.sin(t)
    body = np.stack([x, y, z], axis=-1).reshape(-1, 3)
    normals = np.stack([np.zeros_like(x), np.cos(t), np.sin(t)], axis=-1).reshape(-1, 3)
    idx = np.arange(rings * sides).reshape(rings, sides)
    a = idx[:-1, :].ravel()
    b = np.roll(idx[:-1, :], -1, axis=1).ravel()
    c = idx[1:, :].ravel()
    d = np.roll(idx[1:, :], -1, axis=1).ravel()
    faces = [np.column_stack([a, b, d]), np.column_stack([a, d, c])]
    # Separate cap vertices so their normals can face the camera without flipping the body.
    for sign in (-1.0, 1.0):
        base = len(body)
        angles = np.linspace(0, 2 * np.pi, sides, endpoint=False)
        ring = np.stack(
            [np.full(sides, sign * length), radius * np.cos(angles), radius * np.sin(angles)],
            axis=1,
        )
        center = base + sides
        body = np.vstack([body, ring, [[sign * length, 0, 0]]])
        outward = np.array([sign, 0, 0.35])
        outward = outward / np.linalg.norm(outward)
        normals = np.vstack([normals, np.tile(outward, (sides + 1, 1))])
        order = np.arange(base, base + sides)
        nxt = np.roll(order, -1 if sign > 0 else 1)
        faces.append(np.column_stack([np.full(sides, center), order, nxt]))
    return body, normals, np.vstack(faces)

VERTS, NORMALS, FACES = _capsule()

def _rotation(ax, ay, az):
    cx, cy, cz = np.cos([ax, ay, az])
    sx, sy, sz = np.sin([ax, ay, az])
    rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
    ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return rz @ ry @ rx

def draw(canvas, length_px, thick_px, accent, roll, yaw):
    """Orthographic capsule. `length_px` is the full width, `thick_px` the full height."""
    rot = _rotation(roll, yaw, 0)
    points = VERTS @ rot.T
    normals = NORMALS @ rot.T
    rx, ry, rz = (2 * normals[:, 2:3] * normals - np.array([0, 0, 1])).T
    band = ry + 0.18 * rx
    light = 0.22 + 0.2 * (1 - ry)
    light += 0.85 * np.exp(-((band + 0.35) / 0.16) ** 4)
    light += 0.55 * np.exp(-((rx - 0.72) / 0.11) ** 4)
    rgb = light[:, None] * (np.array(accent) / 255)
    rgb += 0.08
    rgb *= 0.78 + 0.22 * np.clip(points[:, 2:3] + 0.2, 0, 1)
    red, green, blue = np.uint32(np.clip(rgb * 255, 0, 255)).T
    colors = (0xFF000000 | (red << 16) | (green << 8) | blue).tolist()
    front = FACES[normals[FACES, 2].mean(1) > 0]
    order = np.argsort(points[front, 2].mean(1))
    scale_x = length_px / 2.0
    scale_y = thick_px / 0.17
    positions = [skia.Point(x * scale_x, y * scale_y) for x, y in points[:, :2].tolist()]
    mesh = skia.Vertices.MakeCopy(
        skia.Vertices.kTriangles_VertexMode,
        positions,
        None,
        colors,
        front[order].ravel().tolist(),
    )
    canvas.drawVertices(mesh, skia.Paint(AntiAlias=True, Color=skia.ColorWHITE), skia.BlendMode.kDst)

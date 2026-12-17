"""Original seamless PBR tiles. Offline only. Run with numpy, scipy and Pillow."""
from pathlib import Path
from PIL import Image
import numpy as np
from scipy.ndimage import map_coordinates

size = 768
rng = np.random.default_rng(1501)
v, u = np.mgrid[:size, :size] / size


def noise(w, h=None, x=u, y=v):
    field = rng.normal(size=(h or w, w))
    return map_coordinates(field, (y * len(field), x * w), mode='grid-wrap', order=3)


def fractal(x=u, y=v):
    return sum(noise(4 << n, None, x, y) * .62**n for n in range(8))


def tile(name, colour, height, roughness):
    # R holds relief, G holds perceptual roughness. Data maps use no colour conversion.
    rgb = np.stack([colour] * 3, axis=-1)
    rg = np.stack((128 + height, roughness, 128 + height), axis=-1)
    for label, pixels in [(name, rgb), (name + '-rg', rg)]:
        image = Image.fromarray(np.uint8(np.clip(pixels, 0, 255)))
        image.save(Path(__file__).with_name(label + '.webp'), quality=64 if 'rg' in label else 59)


dust = noise(size)
cloud = fractal()
pores = np.maximum(0, noise(350, 600) - 1.2) * 51
tile('lime', 227 + cloud * 8 + dust * 8 - pores, cloud * 5 + dust * 14 - pores, 213 + cloud * 15)
fold = fractal(u + cloud * .065, v + cloud * .041)
veins = np.exp(-abs(fold + cloud * .5) * 17)
tile('breccia', 222 + fold * 11 - veins * 73 + dust * 4, fold * 6 - veins * 17, 147 + fold * 21 - veins * 56)
grain = u + noise(9, 3) * .018 + noise(28, 7) * .002
fibres = noise(491, 9, grain) + .5 * noise(756, 51, grain)
heart = noise(24, 4, grain)
tile('walnut', 185 + heart * 22 + fibres * 17 + noise(78, 5, grain) * 18, fibres * 19, 169 + fibres * 23)
warp = noise(430, 10) + noise(10, 430)
tile('weave', 227 + warp * 10 + dust * 8, warp * 30, 236 + warp * 10)

"""Offline compositor. Keep the photograph, layout and all outputs outside the checkout."""
import argparse
import gzip
import json
import struct
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps
from scipy.ndimage import gaussian_filter as blur, sobel, map_coordinates


def segment(photo, layout, output):
    rgb = np.asarray(photo, dtype=np.float32)
    y, x = np.indices(rgb.shape[:2], dtype='f')
    light = rgb @ np.array([.2126, .7152, .0722], dtype='f')
    def region(key, feather):
        layer = Image.new('L', photo.size)
        ImageDraw.Draw(layer).polygon(list(map(tuple, layout[key])), 255)
        return blur(np.array(layer, dtype='f') / 255, feather)
    mask = region('border', 2.2)
    if 'hairLimits' in layout:
        # Use the dark strand contrast against the brighter background to refine the silhouette.
        hair = region('hairLimits', 5)
        strands = np.clip((143 - blur(light, .6)) / 60, 0, 1)
        mask *= 1 - hair * (1 - strands)
        mask = np.maximum(mask, region('flyaways', 10) * np.clip((139 - light) / 65, 0, 1))
    left, top, right, bottom = layout['crop']
    def fade(value):
        v = np.clip(value, 0, 1)
        return v*v*(3-2*v)
    u, v = (x-left)/(right-left), (y-top)/(bottom-top)
    mask *= fade((1-v - .47*(u-.56)**2)/.185) * fade((1-u)/.13) * fade(u/.09)
    mask *= fade((v - .39*(u-.52)**2 + .005)/.072)
    clean = blur(light, 1.12)
    lo, hi = layout['tone']
    tone = np.clip((clean + .38*(clean-blur(clean, 7)) + .20*(clean-blur(clean, 23))-lo)/(hi-lo), 0, 1)
    edge = np.hypot(sobel(clean, 0), sobel(clean, 1)) / 8
    contrast = np.sqrt(np.maximum(0, blur(clean**2, 5) - blur(clean, 5)**2))
    detail = np.clip(.48*blur(edge, 3)/10 + .35*contrast/25, 0, 1)
    for cx, cy, rx, ry in layout['details']:
        detail += np.exp(-((x-cx)/rx)**2-((y-cy)/ry)**2)
    # Separately identify red/pink fabric or lips and the cooler reflective material.
    hue = blur(np.clip((rgb[:,:,0]-rgb[:,:,1] - 1.18*(rgb[:,:,1]-rgb[:,:,2])-10)/52, 0, 1), 1.5)
    detail = np.clip(detail, 0, 1)
    maps = [mask, tone, edge / 25, detail, hue]
    for name, layer in zip(('mask', 'tone', 'edges', 'detail', 'color'), maps):
        Image.fromarray(np.uint8(np.clip(layer,0,1)*255)).crop(layout['crop']).save(output/(name+'.png'))
    subject = Image.new('RGB', photo.size, '#100609')
    subject.paste(photo, mask=Image.fromarray(np.uint8(mask.clip(0,1)*255)))
    subject.crop(layout['crop']).save(output/'check.png')
    return [m[top:bottom,left:right] for m in maps]


def typeset(maps, layout, target, args):
    mask, tone, _, detail, hue = maps
    h, w = mask.shape
    font = ImageFont.truetype(args.font, 128)
    x0, y0, x1, y1 = font.getbbox(args.phrase)
    ratio = (x1-x0)/(y1-y0) * .88
    # Make room for two-by-two subdivision of high-detail cells. Each leaf
    # holds one complete phrase with a measured safety margin on all sides.
    pitch = np.sqrt(np.count_nonzero(mask > .15) / (.54*target*ratio))
    width = ratio * pitch
    j, i = np.mgrid[:int(h/pitch), :int((w-width/2)/width)]
    x, y = (i+.5+.5*(j%2))*width, (j+.5)*pitch
    def sample(layer, x, y):
        return map_coordinates(layer, [y,x], order=1, mode='nearest')
    include = sample(mask,x,y) > .1
    x,y = x[include], y[include]
    rank = sample(detail,x,y) + .11 * sample(mask,x,y)
    n = int(np.clip((target-len(x))//3, 0, len(x)))
    children, parents = np.split(np.argsort(-rank), [n])
    def divide(a, span, offsets):
        return np.r_[a[parents], (a[children,None]+span*np.array(offsets)/4).ravel()]
    x = divide(x,width,[-1,1,-1,1])
    y = divide(y,pitch,[-1,-1,1,1])
    small = np.arange(len(x)) >= len(parents)
    dx = np.where(small,width/2,width)
    opacity = sample(mask,x,y).clip(0,1)
    valid = opacity > .08
    # Three ink samples per complete line preserve glints smaller than a phrase.
    stops = []
    for pos in (-1/3,0,1/3):
        px = x + dx*pos
        t = (sample(tone,px-dx/11,y)+sample(tone,px+dx/11,y))*.5
        stops.append(np.rint(255*t.clip(0,1)).astype('u1'))
    red = np.rint(sample(hue,x,y)*31).astype('u1')
    style = (small.astype('u1') << 7) | red
    alpha = np.rint(opacity*255).astype('u1')
    order = np.lexsort((x,y))
    order = order[valid[order]]
    def coord(z):
        return np.rint(z*16).astype('<u2')
    fx,fy = np.array(layout['focus'])-layout['crop'][:2]
    header = struct.pack('<4sI6f', b'INK1',len(order),w,h,width,pitch,fx,fy)
    body = b''.join(col[order].tobytes() for col in (coord(x),coord(y),style,*stops,alpha))
    data = gzip.compress(header+body, compresslevel=9, mtime=0)
    (args.output/f'{target}.ink.gz').write_bytes(data)
    print(target, len(order), 'phrases,',len(data),'bytes, minimum pitch',round(pitch/2,3))
    # Estimate tone reconstruction error along the sampled regions, before glyph filtering.
    local = np.zeros_like(mask)
    for offset, stop in zip((-1/3,0,1/3),stops):
        px = x+dx*offset
        for t in (False,True):
            select = (small == t) & valid
            xs = px[select]; ys = y[select]
            rx = width/(12 if t else 6)
            ry = pitch/(4 if t else 2)
            xa,xb,ya,yb = (np.ceil(z).astype(int) for z in (xs-rx,xs+rx,ys-ry,ys+ry))
            values = (stop[select]/255)*opacity[select]
            for xp,yp,sign in [(xa,ya,1),(xa,yb,-1),(xb,ya,-1),(xb,yb,1)]:
                np.add.at(local, (yp.clip(0,h-1),xp.clip(0,w-1)), values*sign)
    local = local.cumsum(0).cumsum(1)
    error = blur(local-tone*mask,1.7)
    print('detail RMSE',round(float(np.mean(error[detail>.7]**2)**.5),5))


def main():
    cli = argparse.ArgumentParser()
    cli.add_argument('source', type=Path)
    cli.add_argument('layout', type=Path)
    cli.add_argument('output', type=Path)
    cli.add_argument('--font')
    cli.add_argument('--phrase')
    cli.add_argument('--targets', type=int, nargs='+')
    args = cli.parse_args()
    if Path(__file__).resolve().parents[2] in [args.output.resolve(), *args.output.resolve().parents]:
        cli.error('Choose a private output directory outside the repository.')
    args.output.mkdir(parents=True, exist_ok=True)
    layout = json.loads(args.layout.read_text())
    photo = ImageOps.exif_transpose(Image.open(args.source)).convert('RGB')
    maps = segment(photo, layout, args.output)
    if args.targets:
        for target in args.targets:
            typeset(maps, layout, target, args)


if __name__ == '__main__':
    main()

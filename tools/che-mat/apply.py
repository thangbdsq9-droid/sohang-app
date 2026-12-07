"""Che mặt người trong ảnh (pixel hoá), bỏ hẳn ảnh chân dung/selfie của môi giới.
Dùng: python3 -I apply.py <faces.json> <thư_mục_ảnh> <data_vào.json> <data_ra.json> [ngưỡng=0.75]"""
import json, sys, hashlib, io, base64
from PIL import Image, ImageOps, ImageFilter
faces, folder, src, dst = sys.argv[1:5]; th = float(sys.argv[5]) if len(sys.argv) > 5 else 0.75
F = {}
drop = blur = 0; cache = {}
for fp in faces.split(","): F.update(json.load(open(fp)))
d = json.load(open(src)); drop = blur = 0; cache = {}
def info(u):
    k = hashlib.md5(u.encode()).hexdigest() + ".jpg"; r = F.get(k)
    if not r: return k, None, []
    big = [f for f in r["faces"] if f[4] >= 0.6 and f[2] * f[3] / (r["w"] * r["h"]) > 0.03]
    return k, r, big + [f for f in r["faces"] if f[4] >= th and f not in big]
def blurred(k, fs):
    global blur
    if k in cache: return cache[k]
    im = ImageOps.exif_transpose(Image.open(f"{folder}/{k}")).convert("RGB")
    for x, y, w, h, _ in fs:
        m = 0.35; x0, y0 = max(0, int(x - w * m)), max(0, int(y - h * m)); x1, y1 = min(im.width, int(x + w * (1 + m))), min(im.height, int(y + h * (1 + m)))
        reg = im.crop((x0, y0, x1, y1)); bw, bh = 6, max(1, round(6 * (y1 - y0) / max(1, x1 - x0)))
        im.paste(reg.resize((bw, bh), Image.BILINEAR).resize(reg.size, Image.NEAREST).filter(ImageFilter.GaussianBlur(max(4, (x1 - x0) // 25))), (x0, y0))
    im.thumbnail((1280, 1280)); b = io.BytesIO(); im.save(b, "JPEG", quality=80)
    blur += 1; cache[k] = "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode(); return cache[k]
for l in d["listings"]:
    ph, selfies = [], []
    for p in l.get("photos", []):
        k, r, fs = info(p["url"])
        if not fs: ph.append({"url": p["url"], "path": None}); continue
        if r and any(f[2] * f[3] / (r["w"] * r["h"]) > 0.03 for f in fs): selfies.append((k, fs)); drop += 1; continue
        ph.append({"url": blurred(k, fs), "path": None})
    if not ph and selfies: drop -= 1; ph.append({"url": blurred(*selfies[0]), "path": None})
    l["photos"] = ph
json.dump(d, open(dst, "w"), ensure_ascii=False); print("bỏ", drop, "ảnh chân dung · che mặt", blur, "ảnh")

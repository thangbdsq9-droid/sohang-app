import json, sys, hashlib, os, urllib.request
from concurrent.futures import ThreadPoolExecutor
d = json.load(open(sys.argv[1])); out = sys.argv[2]; HOST = sys.argv[3] if len(sys.argv) > 3 else "cdn.chotot.com"
urls = sorted({p["url"] for l in d["listings"] for p in l.get("photos", []) if HOST in p["url"]})
def get(u):
    f = os.path.join(out, hashlib.md5(u.encode()).hexdigest() + ".jpg")
    if os.path.exists(f): return 1
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=30); open(f, "wb").write(r.read()); return 1
    except Exception as e: return 0
with ThreadPoolExecutor(12) as ex: ok = sum(ex.map(get, urls))
print(len(urls), "ok", ok)

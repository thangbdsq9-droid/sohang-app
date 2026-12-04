"""Lấy tin bán nhà/đất mới đăng trên Chợ Tốt ở 5 phường Quận 9 cũ, xuất file để nhập vào app Sổ Hàng.
Dùng: python3 -I tools/chotot_moi.py <file_ra.json> [số_ngày=3]
File ra chứa tin công khai của người đăng: không đưa vào git."""
import json, re, sys, time, urllib.request
WARDS = {9257: "Phước Long A", 9256: "Phước Long B", 9261: "Phước Bình", 9262: "Phú Hữu (cũ)", 9260: "Long Trường"}
DIRS = ["Đông Nam", "Đông Bắc", "Tây Nam", "Tây Bắc", "Đông", "Tây", "Nam", "Bắc"]
out, days = sys.argv[1], float(sys.argv[2]) if len(sys.argv) > 2 else 3
since = (time.time() - days * 86400) * 1000
def get(u):
    req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"})
    return json.load(urllib.request.urlopen(req, timeout=30))
def fmt(x):
    if x in (None, ""): return ""
    x = float(x); return str(int(x)) if x == int(x) else str(round(x, 2))
docs = {}
for wid, ward in WARDS.items():
    for cg in (1020, 1040):
        for o in range(0, 200, 50):
            d = get(f"https://gateway.chotot.com/v1/public/ad-listing?region_v2=13000&area_v2=13119&ward={wid}&cg={cg}&limit=50&o={o}&st=s,k")
            ads = d.get("ads", [])
            for a in ads:
                if str(a.get("ward")) != str(wid) or int(a.get("list_time", 0)) < since: continue
                body = a.get("body") or ""; low = body.lower()
                cmp = {i["label"]: i["value"] for i in a.get("feature_params", {}).get("compare", {}).get("items", [])}
                typ = "Đất nền" if a.get("category") == 1040 else "Nhà phố"
                legal = "Sổ hồng riêng" if re.search(r"sổ hồng|\bshr\b|sổ riêng", low) else "Sổ đỏ" if "sổ đỏ" in low else "Vi bằng" if "vi bằng" in low else "Sổ chung" if ("sổ chung" in low or "chung sổ" in low) else "Khác"
                chars = " ".join(str(v) for v in cmp.values()).lower()
                alley = "Mặt tiền" if ("mặt tiền" in chars or "mặt phố" in chars) else "Hẻm xe hơi" if ("xe hơi" in chars or re.search(r"hẻm xe hơi|hxh|ô tô vào|oto vào|xe hơi vào|ô tô tới", low)) else "Chưa rõ"
                dr = cmp.get("Hướng cửa chính", "").replace("Hướng ", "").strip()
                ph = re.findall(r"(?<!\d)0[35789]\d{8}(?!\d)", re.sub(r"[ .]", "", body))
                street = re.sub(r"^Đường\s+", "", a.get("street_name") or "").strip()
                imgs = a.get("images") or ([a["image"]] if a.get("image") else [])
                notes = [a.get("subject", "").strip()]
                if cmp.get("Giấy tờ pháp lý"): notes.append("Pháp lý trên Chợ Tốt: " + cmp["Giấy tờ pháp lý"])
                notes.append("Người đăng: " + ("Môi giới" if a.get("company_ad") else "Cá nhân") + (" · " + a["account_name"].strip() if a.get("account_name") else ""))
                notes.append("Đăng lúc: " + time.strftime("%d/%m/%Y %H:%M", time.gmtime(int(a["list_time"]) / 1000 + 7 * 3600)))
                notes.append("Mô tả: " + re.sub(r"\s+", " ", body)[:500])
                lat, lng = a.get("latitude"), a.get("longitude")
                docs["ct" + str(a["list_id"])] = {"id": "ct" + str(a["list_id"]), "addr": (street + ", " + ward) if street else ward, "street": street, "ward": ward, "type": typ,
                    "area": fmt(a.get("size")), "w": fmt(a.get("width")), "l": fmt(a.get("length")), "floors": fmt(a.get("floors")) if typ == "Nhà phố" else "",
                    "dir": dr if dr in DIRS else "", "alley": alley, "legal": legal, "ask": fmt(a["price"] / 1e9) if a.get("price") else "", "deal": "", "status": "Đang bán", "src": "Chợ Tốt",
                    "link": f"https://www.chotot.com/{a['list_id']}.htm", "owner": (a.get("account_name") or "").strip(), "phone": ph[0] if ph else "",
                    "ownerType": "Môi giới" if a.get("company_ad") else "Chưa rõ", "lat": lat, "lng": lng, "approx": True,
                    "photos": [{"url": u, "path": None} for u in imgs[:10] if str(u).startswith("https://")],
                    "notes": "\n".join(notes), "amen": "", "fb": "", "rate": {}, "rateNote": "", "surveyDate": "", "logs": []}
            if len(ads) < 50 or (ads and int(ads[-1].get("list_time", 0)) < since): break
            time.sleep(0.7)
json.dump({"listings": list(docs.values()), "spots": [], "contacts": []}, open(out, "w"), ensure_ascii=False)
from collections import Counter
print(len(docs), "tin mới trong", days, "ngày", dict(Counter(d["ward"] for d in docs.values())))

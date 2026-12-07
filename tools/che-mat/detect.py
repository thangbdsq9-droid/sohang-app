import cv2, os, sys, json
mdl, folder, out = sys.argv[1], sys.argv[2], sys.argv[3]
det = cv2.FaceDetectorYN.create(mdl, "", (320, 320), 0.6, 0.3, 5000)
res = {}
for fn in sorted(os.listdir(folder)):
    img = cv2.imread(os.path.join(folder, fn))
    if img is None: continue
    h, w = img.shape[:2]; s = 640 / max(h, w); sm = cv2.resize(img, (int(w * s), int(h * s))) if s < 1 else img; s = min(s, 1)
    det.setInputSize((sm.shape[1], sm.shape[0])); _, faces = det.detect(sm)
    if faces is None: continue
    fs = [[float(x) / s for x in f[:4]] + [float(f[-1])] for f in faces if f[-1] >= 0.6 and f[2] / s >= 14]
    if fs: res[fn] = {"w": w, "h": h, "faces": fs, "maxArea": max(f[2] * f[3] for f in fs) / (w * h)}
json.dump(res, open(out, "w")); print(len(res), "ảnh có mặt người");
for k, v in sorted(res.items(), key=lambda x: -x[1]["maxArea"])[:40]: print(k[:10], len(v["faces"]), round(v["maxArea"] * 100, 2), [round(f[4], 2) for f in v["faces"]])

import { createStore, IDB_URLS, idbBlob } from "./store.js";
import { OPHO, HH2 } from "./qh-opho.js";

/* ---------- Danh mục ---------- */
const WARDS = ["Phước Long A", "Phước Long B", "Phước Bình", "Phú Hữu (cũ)", "Long Trường", "Khác"];
const TYPES = ["Nhà phố", "Đất nền", "Căn hộ", "Khác"];
const ALLEYS = ["Mặt tiền", "Hẻm xe hơi", "Hẻm 3–5m", "Hẻm xe máy", "Chưa rõ"];
const LEGAL = ["Sổ hồng riêng", "Sổ đỏ", "Sổ chung", "Vi bằng", "Đang làm sổ", "Khác"];
const STATUS = ["Đang bán", "Đã cọc", "Đã bán", "Ngưng"];
const STC = ["#b3203f", "#d08700", "#1f7a4d", "#8c8285"];
const APP_VER = "16/12/2026 i";
const SRC = ["Khảo sát", "Chợ Tốt", "Đại Thế Kỷ", "Zalo", "Batdongsan", "Facebook", "Giới thiệu", "Khác"];
const OWNER = ["Chính chủ", "Môi giới", "Chuyên gia", "Chưa rõ"];
const DIRS = ["", "Đông", "Tây", "Nam", "Bắc", "Đông Nam", "Đông Bắc", "Tây Nam", "Tây Bắc"];
const SPOTK = ["Khu vực", "Tuyến đường", "Tiện ích", "Dự án", "Quy hoạch", "Khác"];
/* Mốc hạ tầng và dự án lớn. Toạ độ GẦN ĐÚNG (sai số vài trăm mét), dùng để ước khoảng cách khi tư vấn.
   Ranh giới, lộ giới chính xác phải tra GIS Sở QH-KT. Anh có thể thêm mốc riêng: Điểm khảo sát loại "Dự án" hoặc "Quy hoạch". */
const MOC = [
  ...[["Thảo Điền", 10.8027, 106.7333], ["An Phú", 10.8020, 106.7432], ["Rạch Chiếc", 10.8085, 106.7553], ["Phước Long", 10.8213, 106.7588], ["Bình Thái", 10.8327, 106.7637], ["Thủ Đức", 10.8461, 106.7713], ["Khu Công nghệ cao", 10.8590, 106.7888], ["Đại học Quốc gia", 10.8667, 106.8013], ["Bến xe Suối Tiên", 10.8790, 106.8148]]
    .map(([n, lat, lng]) => ({ g: "metro", name: "Ga Metro " + n, lat, lng, note: "Metro số 1 Bến Thành – Suối Tiên, chạy từ 12/2024" })),
  { g: "vd2", name: "Vành đai 2 – nút Xa lộ Hà Nội (khu Rạch Chiếc)", lat: 10.8100, lng: 106.7585, note: "Đoạn Thủ Đức đang thi công, nối Phạm Văn Đồng – Xa lộ Hà Nội – Mai Chí Thọ" },
  { g: "vd3", name: "Vành đai 3 – cầu Nhơn Trạch (Phú Hữu)", lat: 10.7870, lng: 106.8290, note: "Đoạn qua TP Thủ Đức, theo kế hoạch thông xe 2026" },
  { g: "vd3", name: "Vành đai 3 – nút cao tốc Long Thành (Long Trường)", lat: 10.8060, lng: 106.8270, note: "Giao cắt cao tốc TP.HCM – Long Thành – Dầu Giây" },
  { g: "vd3", name: "Vành đai 3 – nút Tân Vạn", lat: 10.8950, lng: 106.8160, note: "Giao Quốc lộ 1, Xa lộ Hà Nội" },
  { g: "ct", name: "Cao tốc Long Thành – nút An Phú (đầu tuyến)", lat: 10.7920, lng: 106.7495, note: "Cao tốc TP.HCM – Long Thành – Dầu Giây, đang mở rộng" },
  { g: "da", name: "The Global City (Masterise)", lat: 10.7935, lng: 106.7715, note: "Khu đô thị 117 ha, Đỗ Xuân Hợp – An Phú" },
  { g: "da", name: "Vinhomes Grand Park", lat: 10.8415, lng: 106.8355, note: "Đại đô thị 271 ha, Long Thạnh Mỹ – Long Bình, có Vincom Mega Mall" },
  { g: "da", name: "Lakeview City", lat: 10.7925, lng: 106.7625, note: "Khu nhà phố Novaland, Song Hành – An Phú" },
  { g: "da", name: "Khu Công nghệ cao TP.HCM (SHTP)", lat: 10.8445, lng: 106.7990, note: "Hàng chục nghìn kỹ sư, chuyên gia: nguồn khách thuê, mua lớn" },
  { g: "da", name: "Làng Đại học Quốc gia", lat: 10.8760, lng: 106.8010, note: "Hàng chục nghìn sinh viên: nhu cầu thuê phòng" },
  { g: "da", name: "Bến xe Miền Đông mới", lat: 10.8795, lng: 106.8160, note: "" },
  { g: "da", name: "Vincom Plaza Lê Văn Việt", lat: 10.8453, lng: 106.7795, note: "" },
  { g: "da", name: "Khu đô thị mới Thủ Thiêm", lat: 10.7720, lng: 106.7220, note: "Trung tâm tài chính mới" }];
const MOCG = { metro: ["Metro", "#7b2cbf", "M"], vd2: ["Vành đai 2", "#e8590c", "2"], vd3: ["Vành đai 3", "#e8590c", "3"], ct: ["Cao tốc", "#c92a2a", "CT"], da: ["Dự án, tiện ích lớn", "#2b8a3e", "★"] };
const mocAll = () => [...MOC, ...S.filter(s => s.lat != null && (s.kind === "Dự án" || s.kind === "Quy hoạch")).map(s => ({ g: s.kind === "Quy hoạch" ? "qh" : "da", name: s.name, lat: +s.lat, lng: +s.lng, note: s.rateNote || "" }))];
const kmS = m => "~" + (m / 1000).toFixed(1).replace(".", ",") + " km";
function nearMoc(l) {
  if (l.lat == null) return [];
  const p = { lat: +l.lat, lng: +l.lng }, best = {};
  for (const m of mocAll()) { const d = dist(p, m), k = m.g === "da" ? "da" : m.g; (best[k] = best[k] || []).push({ ...m, d }); }
  const out = [];
  for (const k of ["metro", "vd2", "vd3", "ct", "qh"]) if (best[k]) out.push(best[k].sort((a, b) => a.d - b.d)[0]);
  if (best.da) out.push(...best.da.sort((a, b) => a.d - b.d).slice(0, 3));
  return out;
}
function mocBlock(l) {
  const n = nearMoc(l); if (!n.length) return "";
  return `<h3>Gần hạ tầng, dự án lớn</h3><div class="scroll"><table>${n.map(m => `<tr><th>${esc((MOCG[m.g] || ["Quy hoạch"])[0])}</th><td style="white-space:normal">${esc(m.name)} <b>${kmS(m.d)}</b>${m.note ? `<div class="meta">${esc(m.note)}</div>` : ""}</td></tr>`).join("")}</table></div><p class="note">Khoảng cách đường chim bay, vị trí mốc gần đúng. Lộ giới, ranh quy hoạch chính xác anh bấm <b>Tra quy hoạch</b>.</p>`;
}
const mocLine = l => { const n = nearMoc(l).filter(m => m.d < 5000).sort((a, b) => a.d - b.d).slice(0, 3); return n.length ? "Gần: " + n.map(m => `${m.name.replace(/ \(.*\)$/, "")} ${kmS(m.d)}`).join(" · ") : ""; };
const ROLES = ["Chính chủ", "Đầu chủ", "Chuyên gia", "Môi giới"];
const STAGES = ["Mới", "Đang tư vấn", "Đã dẫn xem", "Thương lượng", "Đặt cọc", "Chốt", "Ngưng"];
const CSRC = ["Giới thiệu", "Facebook", "Zalo", "Chợ Tốt", "Đi đường", "Khác"];
const LOGK = ["Khảo sát", "Dẫn khách xem", "Gọi điện", "Gặp mặt", "Thương lượng", "Ghi chú"];
const CRIT = [["vt", "Vị trí"], ["hem", "Hẻm / đường vào"], ["pl", "Pháp lý"], ["ht", "Hiện trạng nhà, đất"], ["ti", "Tiện ích xung quanh"], ["tn", "Tiềm năng tăng giá"]];
const SCRIT = [["ht", "Hạ tầng, đường xá"], ["an", "An ninh, dân cư"], ["ti", "Tiện ích"], ["ng", "Không ngập nước"], ["tk", "Thanh khoản"], ["tn", "Tiềm năng tăng giá"]];
const CENTER = { lat: 10.812, lng: 106.79 };

/* ---------- Tiện ích ---------- */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = v => { const n = parseFloat(String(v ?? "").replace(",", ".")); return isFinite(n) ? n : null; };
const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/\s+/g, " ").trim();
const phoneN = s => String(s || "").replace(/\D/g, "").replace(/^84/, "0");
const okUrl = u => /^https:\/\//.test(u || "");
const ty = v => v == null ? "—" : (v >= 1 ? (+v.toFixed(2)).toLocaleString("vi-VN") + " tỷ" : Math.round(v * 1000) + " tr");
const median = a => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : null; };
const quant = (a, p) => { const s = [...a].sort((x, y) => x - y); if (!s.length) return null; const i = (s.length - 1) * p, l = Math.floor(i); return s[l] + (s[Math.min(l + 1, s.length - 1)] - s[l]) * (i - l); };
const avgRate = r => { const v = Object.values(r || {}).filter(x => x > 0); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
const today = () => new Date().toISOString().slice(0, 10);
const fmtD = s => { const m = String(s || "").match(/^(\d{4})-(\d\d)-(\d\d)/); return m ? `${m[3]}/${m[2]}/${m[1]}` : String(s || ""); };
const priceOf = l => num(l.deal) ?? num(l.ask);
const unit = l => { const p = priceOf(l), a = num(l.area); return p && a ? p * 1000 / a : null; };
const opts = (list, v) => list.map(o => `<option ${o === v ? "selected" : ""} value="${esc(o)}">${esc(o || "—")}</option>`).join("");
const uid = () => Math.random().toString(36).slice(2, 10);
const photoUrl = p => typeof p === "string" ? p : !p ? "" : (p.path && IDB_URLS.has(p.path)) ? IDB_URLS.get(p.path) : p.url || "";
function parseLoc(s) {
  s = String(s || "");
  const m = s.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || s.match(/[?&](?:q|query|ll|destination)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i) || s.match(/(-?\d{1,2}\.\d{3,})\s*,\s*(-?\d{2,3}\.\d{3,})/);
  return m ? { lat: +m[1], lng: +m[2] } : null;
}
const gmaps = o => o.lat != null ? `https://www.google.com/maps/search/?api=1&query=${o.lat},${o.lng}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([o.addr || o.name, o.ward, "Thủ Đức, TP.HCM"].filter(Boolean).join(", "))}`;
const streetView = o => `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${o.lat},${o.lng}`;
const directions = o => o.lat != null ? `https://www.google.com/maps/dir/?api=1&destination=${o.lat},${o.lng}` : gmaps(o);
function toast(t, ms = 2600) { const el = $("#toast"); el.textContent = t; el.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => el.hidden = true, ms); }
const onErr = e => toast("Chưa lưu được: " + (e && e.code || "lỗi kết nối"), 4000);

/* ---------- Trạng thái ---------- */
const cfg = window.SOHANG_CONFIG || {};
let store, user = null;
let L = [], S = [], C = [];
let view = "map", sheet = null, draft = null;
let F = { text: "", ward: "Tất cả", status: "Đang bán", type: "Tất cả", sort: "Mới nhất", price: "Tất cả", src: "Tất cả", dir: "", feats: [], poster: "Tất cả", tang: 0, san: 0 };
const PRICES = ["Tất cả", "Dưới 5 tỷ", "5–10 tỷ", "Trên 10 tỷ"];
const SRCF = ["Tất cả", "Đại Thế Kỷ", "Chợ Tốt", "Facebook", "Khảo sát", "Khác"];
const FEATS = ["Hẻm xe hơi tới nhà", "Mặt tiền kinh doanh", "Ô tô vào nhà", "Thang máy", "Nội thất đẹp", "Dòng tiền (cho thuê)", "Nở hậu", "Sân thượng", "Gần Vinhomes"];
/* Đặc điểm: lấy cái anh đã tick + tự nhận ra từ mô tả tin */
function featsOf(l) {
  const f = new Set(l.feats || []), n = norm([l.notes, l.amen, l.addr, l.rateNote].join(" "));
  if (l.alley === "Hẻm xe hơi" || l.alley === "Mặt tiền" || /hxh|hem xe hoi|o ?to toi nha|xe hoi toi nha/.test(n)) f.add("Hẻm xe hơi tới nhà");
  if (l.alley === "Mặt tiền" || /mat tien kinh doanh|\bmtkd\b|kinh doanh duoc|mat tien duong/.test(n)) f.add("Mặt tiền kinh doanh");
  if (/(o ?to|xe hoi|xe 7 cho|xe 4 cho)\s*(vao|ngu|do|dau)\s*(trong |tan )?nha|gara|garage/.test(n)) f.add("Ô tô vào nhà");
  if (/thang may/.test(n)) f.add("Thang máy");
  if (/noi that (dep|cao cap|xin|day du|full|go)|full noi that|tang (lai )?(toan bo |full )?noi that/.test(n)) f.add("Nội thất đẹp");
  if (num(l.thue) || /dong tien|dang cho thue|cho thue \d|thu nhap|hop dong thue|dang thue/.test(n)) f.add("Dòng tiền (cho thuê)");
  if (/no hau/.test(n)) f.add("Nở hậu");
  if (/san thuong/.test(n)) f.add("Sân thượng");
  if (/vinhome/.test(n)) f.add("Gần Vinhomes");
  return f;
}
const srcGroup = l => ["Đại Thế Kỷ", "Chợ Tốt", "Facebook", "Khảo sát"].includes(l.src) ? l.src : "Khác";
function priceIn(l, b) { if (b === "Tất cả") return true; const p = priceOf(l); if (!p) return false; return b === "Dưới 5 tỷ" ? p < 5 : b === "5–10 tỷ" ? p >= 5 && p <= 10 : p > 10; }
const yieldOf = l => { const t = num(l.thue), p = priceOf(l); return t && p ? t * 12 / (p * 1000) * 100 : null; };
/* Đoán người đăng là chủ nhà hay môi giới.
   Căn cứ: số căn cùng SĐT / cùng tên người đăng trong kho (chủ nhà thường chỉ đăng 1 căn), vai trò trong Danh bạ,
   Chợ Tốt ghi "Môi giới"/"Cá nhân", từ ngữ trong tin và tên tài khoản. */
let _pc = null, _pcKey = "";
function posterCounts() {
  const key = L.length + ":" + (L[0] && L[0].id);
  if (_pc && _pcKey === key) return _pc;
  const ph = new Map(), nm = new Map();
  for (const l of L) { const p = phoneN(l.phone); if (p.length > 8) ph.set(p, (ph.get(p) || 0) + 1); const n = norm(l.owner); if (n.length > 3) nm.set(n, (nm.get(n) || 0) + 1); }
  _pcKey = key; return (_pc = { ph, nm });
}
function posterOf(l) {
  const { ph, nm } = posterCounts(), p = phoneN(l.phone), on = norm(l.owner), n = norm(l.notes), why = []; let sc = 0;
  const cnt = p.length > 8 ? ph.get(p) || 1 : on.length > 3 ? nm.get(on) || 1 : 0, by = p.length > 8 ? "SĐT này" : "Người đăng này";
  if (cnt >= 3) { sc += 3; why.push(`${by} đăng ${cnt} căn trong kho`); } else if (cnt === 2) { sc += 1; why.push(`${by} đăng 2 căn`); } else if (cnt === 1) { sc -= 1; why.push(`${by} chỉ đăng 1 căn`); }
  const ct = p.length > 8 ? C.find(c => phoneN(c.phone) === p) : null;
  if (ct && ["Đầu chủ", "Chuyên gia", "Môi giới"].includes(ct.role)) { sc += 3; why.push(`Danh bạ ghi là ${ct.role.toLowerCase()}`); }
  if (ct && ct.role === "Chính chủ") { sc -= 4; why.push("Danh bạ ghi là chính chủ"); }
  if (l.ownerType === "Chính chủ" && l.src === "Khảo sát") { sc -= 4; why.push("Anh đã xác nhận chính chủ"); }
  else if (["Môi giới", "Chuyên gia"].includes(l.ownerType)) { sc += 2; why.push(`Ghi là ${l.ownerType.toLowerCase()}`); }
  if (/nguoi dang: moi gioi/.test(n)) { sc += 2; why.push("Chợ Tốt đánh dấu môi giới"); } else if (/nguoi dang: ca nhan/.test(n)) { sc -= 1; why.push("Chợ Tốt ghi cá nhân đăng"); }
  if (/\b(bds|bđs|nha dat|dia oc|land|real|house|home|group|invest|sale)\b|bat dong san|dau chu|chuyen gia|leader|\bsep\b/.test(on)) { sc += 2; why.push("Tên tài khoản kiểu môi giới"); }
  if (/hoa hong|phi moi gioi|nhan ky gui|ky gui|xem them can|con nhieu can|nhieu can khac|ho tro vay|ho tro bank|ib em|inbox em|lh em|zalo em/.test(n)) { sc += 1; why.push("Lời lẽ kiểu môi giới"); }
  if (/mien trung gian|khong tiep moi gioi|mien moi gioi|\bmtg\b|chinh chu ban|cc ban|chu nha ban|nha minh ban/.test(n) && cnt <= 1) { sc -= 2; why.push("Tin ghi chính chủ, miễn trung gian"); }
  const label = sc >= 2 ? "Môi giới" : sc <= -2 ? "Có thể chủ nhà" : "Chưa rõ";
  return { label, sc, why, cnt };
}
const POSTERS = ["Tất cả", "Có thể chủ nhà", "Môi giới", "Chưa rõ"];
function passAdv(l) { if (F.poster !== "Tất cả" && posterOf(l).label !== F.poster) return false;
  if (F.tang || F.san) { const b = buildCalc(l); if (!b || (F.tang && !(b.tang >= F.tang)) || (F.san && !(b.san >= F.san))) return false; }
  const fs = F.feats.length ? featsOf(l) : null; return priceIn(l, F.price) && (F.src === "Tất cả" || srcGroup(l) === F.src) && (!F.dir || l.dir === F.dir) && (!fs || F.feats.every(x => fs.has(x))); }
let CF = { stage: "Tất cả", text: "" }, PF = { role: "Tất cả", text: "" };
let layers = { "Nhà phố": true, "Đất nền": true, "Căn hộ": true, "Khác": true, spot: true, moc: true, closed: false };
let mocLayer = null;
let val = { street: "", area: "", ward: WARDS[0], type: TYPES[0], alley: ALLEYS[1] };

/* ---------- Khởi động ---------- */
(async () => {
  store = await createStore(cfg);
  store.onAuth(u => {
    if (u && cfg.allowedEmails && cfg.allowedEmails.length && !cfg.allowedEmails.includes(u.email)) {
      $("#loginMsg").textContent = `Tài khoản ${u.email} không có quyền dùng app này.`; store.logout(); return;
    }
    user = u;
    $("#login").hidden = !!u; $("#app").hidden = !u;
    if (u) start();
  });
  $("#loginBtn").onclick = () => store.login().catch(e => $("#loginMsg").textContent = "Đăng nhập không được: " + (e.code || e.message));
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();

let started = false;
function start() {
  if (started) return; started = true;
  store.subscribe("listings", d => { L = d.sort((a, b) => (b.updated || 0) - (a.updated || 0)); refresh(); }, onErr);
  store.subscribe("spots", d => { S = d.sort((a, b) => String(a.name).localeCompare(String(b.name), "vi")); refresh(); }, onErr);
  store.subscribe("contacts", d => { C = d.sort((a, b) => String(a.name).localeCompare(String(b.name), "vi")); refresh(); }, onErr);
  renderNav(); initMap(); renderLayers();
  if (store.kind === "local") toast("Chế độ thử: dữ liệu chỉ lưu trên máy này", 4000);
  // Nhận tin được "Chia sẻ" từ app khác (Đại Thế Kỷ, Zalo, Facebook) trên Android.
  const q = new URLSearchParams(location.search);
  if (q.has("share")) { const txt = [q.get("title"), q.get("text"), q.get("url")].filter(Boolean).join("\n"); history.replaceState(null, "", location.pathname); setTimeout(() => openParsed(txt), 600); }
}
function refresh() {
  drawMarkers();
  if (view !== "map") renderView();
  if (sheet && sheet.live) renderSheet();
}

/* ---------- Thanh điều hướng ---------- */
const ICON = {
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
  list: '<path d="M4 6h16M4 12h16M4 18h10" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
  cust: '<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4.2-6 8-6s7 2 8 6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/><path d="m16.5 3.5 1 2 2 .3-1.5 1.4.4 2-1.9-1-1.9 1 .4-2L13.5 5.8l2-.3z" fill="currentColor"/>',
  ppl: '<circle cx="9" cy="8" r="3.5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.8c1.6.8 2.6 2.6 3 5.2" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
  tools: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>'
};
function renderNav() {
  $("#nav").innerHTML = [["map", "Bản đồ"], ["list", "Kho hàng"], ["cust", "Khách hàng"], ["ppl", "Danh bạ"], ["tools", "Công cụ"]]
    .map(([k, t]) => `<button data-act="nav" data-v="${k}" class="${view === k ? "on" : ""}"><svg viewBox="0 0 24 24">${ICON[k]}</svg>${t}</button>`).join("");
}
function go(v) {
  view = v; renderNav();
  for (const k of ["map", "list", "cust", "ppl", "tools"]) $("#view-" + k).hidden = k !== v;
  if (v === "map") { if (map) leaf ? setTimeout(() => map.invalidateSize(), 50) : google.maps.event.trigger(map, "resize"); } else renderView();
}
function renderView() {
  const el = $("#view-" + view); const st = el.scrollTop;
  el.innerHTML = `<div>${view === "list" ? viewList() : view === "cust" ? viewCust() : view === "ppl" ? viewPpl() : viewTools()}</div>`;
  el.scrollTop = st;
}

/* ---------- Bản đồ ---------- */
let map, clusterer, meMarker, markers = [], pickCb = null, leaf = false, L_;
const loadJs = src => new Promise((ok, no) => { const e = document.createElement("script"); e.src = src; e.onload = ok; e.onerror = no; document.head.appendChild(e); });
const loadCss = href => { const e = document.createElement("link"); e.rel = "stylesheet"; e.href = href; document.head.appendChild(e); };
/* Bản đồ miễn phí (không cần khóa Google): Leaflet + ảnh vệ tinh Esri + bản đồ OpenStreetMap */
async function initLeaflet() {
  const lf = "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/", mc = "https://cdn.jsdelivr.net/npm/leaflet.markercluster@1.5.3/dist/";
  loadCss(lf + "leaflet.css"); loadCss(mc + "MarkerCluster.css"); loadCss(mc + "MarkerCluster.Default.css");
  try { await loadJs(lf + "leaflet.js"); await loadJs(mc + "leaflet.markercluster.js"); }
  catch (_) { $("#map").innerHTML = `<div class="map-placeholder">Không tải được bản đồ. Kiểm tra mạng.</div>`; return; }
  leaf = true; L_ = window.L;
  map = L_.map($("#map"), { zoomControl: false, attributionControl: true, maxZoom: 20 }).setView([CENTER.lat, CENTER.lng], 14);
  const street = L_.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 20, maxNativeZoom: 19, attribution: "© OpenStreetMap" });
  const sat = L_.layerGroup([
    L_.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 20, maxNativeZoom: 19, attribution: "Ảnh vệ tinh © Esri" }),
    L_.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", { maxZoom: 20, maxNativeZoom: 19 }),
    L_.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}", { maxZoom: 20, maxNativeZoom: 19 })]);
  let base = "street"; try { base = localStorage.sohang_base || "street"; } catch (_) {}
  (base === "sat" ? sat : street).addTo(map);
  L_.control.layers({ "Bản đồ": street, "Vệ tinh": sat }, null, { position: "bottomleft" }).addTo(map);
  map.on("baselayerchange", e => { try { localStorage.sohang_base = e.layer === sat ? "sat" : "street"; } catch (_) {} });
  clusterer = L_.markerClusterGroup({ maxClusterRadius: 45, showCoverageOnHover: false }); map.addLayer(clusterer);
  map.on("click", () => { $("#peek").hidden = true; });
  drawMarkers(true);
}
function initMap() {
  if (!cfg.googleMapsApiKey) { initLeaflet(); return; }
  window.gm_authFailure = () => { $("#map").innerHTML = `<div class="map-placeholder"><div><b>Khóa Google Maps bị từ chối</b><br>Kiểm tra lại khóa, việc bật Maps JavaScript API và giới hạn địa chỉ web của khóa.</div></div>`; };
  window.__mapsReady = () => {
    map = new google.maps.Map($("#map"), {
      center: CENTER, zoom: 14, gestureHandling: "greedy", clickableIcons: false, streetViewControl: false, fullscreenControl: false,
      mapTypeControl: true, mapTypeControlOptions: { position: google.maps.ControlPosition.LEFT_BOTTOM, mapTypeIds: ["roadmap", "hybrid"] },
      zoomControl: false
    });
    if (window.markerClusterer) clusterer = new markerClusterer.MarkerClusterer({ map, markers: [] });
    map.addListener("click", () => { $("#peek").hidden = true; });
    drawMarkers(true);
  };
  const s = document.createElement("script");
  s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(cfg.googleMapsApiKey)}&v=weekly&language=vi&region=VN&callback=__mapsReady`;
  s.async = true; s.onerror = () => $("#map").innerHTML = `<div class="map-placeholder">Không tải được Google Maps. Kiểm tra mạng.</div>`;
  document.head.appendChild(s);
}
const iconCache = {};
function pinIcon(color, square, label) {
  const k = color + square + (label || "");
  if (!iconCache[k]) {
    const shape = square ? `<rect x="3" y="3" width="22" height="22" rx="5" fill="${color}" stroke="#fff" stroke-width="3"/>` : `<circle cx="14" cy="14" r="11" fill="${color}" stroke="#fff" stroke-width="3"/>`;
    const txt = label ? `<text x="14" y="18.5" font-family="Arial" font-size="11" font-weight="700" fill="#fff" text-anchor="middle">${label}</text>` : "";
    const url = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28">${shape}${txt}</svg>`);
    iconCache[k] = leaf ? L_.icon({ iconUrl: url, iconSize: [28, 28], iconAnchor: [14, 14] }) : { url, scaledSize: new google.maps.Size(28, 28), anchor: new google.maps.Point(14, 14) };
  }
  return iconCache[k];
}
function mapItems() {
  const t = norm($("#mapSearch").value);
  const hit = o => !t || norm([o.addr, o.street, o.name, o.owner, o.phone, o.notes, o.ward].join(" ")).includes(t);
  const ls = L.filter(l => l.lat != null && layers[l.type || "Khác"] !== false && (layers.closed || ["Đang bán", "Đã cọc"].includes(l.status)) && passAdv(l) && hit(l));
  const ss = layers.spot ? S.filter(s => s.lat != null && hit(s)) : [];
  return { ls, ss };
}
let fitted = false;
function drawMarkers(fit) {
  if (!map) return;
  if (leaf) return drawLeaf(fit);
  markers.forEach(m => m.setMap(null)); if (clusterer) clusterer.clearMarkers(); markers = [];
  const { ls, ss } = mapItems();
  for (const l of ls) {
    const si = Math.max(0, STATUS.indexOf(l.status)), a = avgRate(l.rate);
    const m = new google.maps.Marker({ position: { lat: +l.lat, lng: +l.lng }, icon: pinIcon(STC[si], false, a ? a.toFixed(0) + "★" : l.type === "Đất nền" ? "Đ" : ""), title: l.addr || "" });
    m.addListener("click", () => peek("l", l.id)); markers.push(m);
  }
  for (const s of ss) {
    const a = avgRate(s.rate);
    const m = new google.maps.Marker({ position: { lat: +s.lat, lng: +s.lng }, icon: pinIcon("#1d1719", true, a ? a.toFixed(0) + "★" : ""), title: s.name || "", zIndex: 5 });
    m.addListener("click", () => peek("s", s.id)); markers.push(m);
  }
  if (clusterer) clusterer.addMarkers(markers); else markers.forEach(m => m.setMap(map));
  if ((fit || !fitted || $("#mapSearch").value) && markers.length) {
    const b = new google.maps.LatLngBounds(); markers.forEach(m => b.extend(m.getPosition()));
    if (markers.length === 1) { map.setCenter(b.getCenter()); map.setZoom(17); } else map.fitBounds(b, 60);
    fitted = true;
  }
}
function drawLeaf(fit) {
  clusterer.clearLayers(); markers = [];
  const dk = L.find(l => /daitheky\.net/i.test(l.link || "")), db = $("#dtkBtn"); if (dk && db) try { db.href = new URL(dk.link).origin + "/"; } catch (_) {}
  const { ls, ss } = mapItems();
  for (const l of ls) {
    const si = Math.max(0, STATUS.indexOf(l.status)), a = avgRate(l.rate);
    const m = L_.marker([+l.lat, +l.lng], { icon: pinIcon(STC[si], false, a ? a.toFixed(0) + "★" : l.type === "Đất nền" ? "Đ" : ""), title: l.addr || "" });
    m.on("click", () => peek("l", l.id)); markers.push(m);
  }
  for (const s of ss) {
    const a = avgRate(s.rate);
    const m = L_.marker([+s.lat, +s.lng], { icon: pinIcon("#1d1719", true, a ? a.toFixed(0) + "★" : ""), title: s.name || "", zIndexOffset: 500 });
    m.on("click", () => peek("s", s.id)); markers.push(m);
  }
  clusterer.addLayers(markers);
  drawMoc();
  if ((fit || !fitted || $("#mapSearch").value) && markers.length) {
    if (markers.length === 1) map.setView(markers[0].getLatLng(), 17); else map.fitBounds(L_.latLngBounds(markers.map(m => m.getLatLng())), { padding: [60, 60] });
    fitted = true;
  }
}
function drawMoc() {
  if (!leaf) return;
  if (!mocLayer) mocLayer = L_.layerGroup();
  mocLayer.clearLayers();
  if (!layers.moc) { map.removeLayer(mocLayer); return; }
  const st = MOC.filter(m => m.g === "metro");
  L_.polyline(st.map(m => [m.lat, m.lng]), { color: "#7b2cbf", weight: 4, opacity: .55 }).bindTooltip("Metro số 1 (đi theo Xa lộ Hà Nội)").addTo(mocLayer);
  for (const m of mocAll()) {
    const [t, c, lb] = MOCG[m.g] || ["Quy hoạch", "#e8590c", "Q"];
    L_.marker([m.lat, m.lng], { icon: pinIcon(c, true, lb), zIndexOffset: 800 }).bindPopup(`<b>${esc(m.name)}</b><br>${esc(t)}${m.note ? "<br>" + esc(m.note) : ""}<br><i>Vị trí gần đúng</i>`).addTo(mocLayer);
  }
  if (!map.hasLayer(mocLayer)) mocLayer.addTo(map);
}
function mapPan(pos, z) { if (leaf) map.setView([pos.lat, pos.lng], Math.max(map.getZoom(), z || 0)); else { map.panTo(pos); if (z && map.getZoom() < z) map.setZoom(z); } }
function renderLayers() {
  const chips = [["Nhà phố", "Nhà phố"], ["Đất nền", "Đất nền"], ["Căn hộ", "Căn hộ"], ["spot", "Điểm khảo sát"], ["moc", "Metro, vành đai, dự án"], ["closed", "Đã bán / ngưng"]];
  $("#mapLayers").innerHTML = chips.map(([k, t]) => `<button class="chip ${layers[k] ? "on" : ""}" data-act="layer" data-v="${k}">${t}</button>`).join("");
}
function peek(kind, id) {
  const o = (kind === "l" ? L : S).find(x => x.id === id); if (!o) return;
  $("#peek").hidden = false;
  $("#peek").innerHTML = (kind === "l" ? lCard(o) : sCard(o)) + "";
}
function locate(cb) {
  if (!navigator.geolocation) { toast("Máy không hỗ trợ định vị"); return; }
  toast("Đang lấy vị trí GPS…", 8000);
  navigator.geolocation.getCurrentPosition(p => {
    const pos = { lat: p.coords.latitude, lng: p.coords.longitude };
    $("#toast").hidden = true;
    if (map && leaf) {
      if (!meMarker) meMarker = L_.circleMarker([pos.lat, pos.lng], { radius: 8, color: "#fff", weight: 3, fillColor: "#1d6fe0", fillOpacity: 1 }).addTo(map);
      meMarker.setLatLng([pos.lat, pos.lng]); mapPan(pos, 18);
    } else if (map) {
      if (!meMarker) meMarker = new google.maps.Marker({ map, zIndex: 999, icon: { path: google.maps.SymbolPath.CIRCLE, scale: 8, fillColor: "#1d6fe0", fillOpacity: 1, strokeColor: "#fff", strokeWeight: 3 } });
      meMarker.setPosition(pos); map.panTo(pos); if (map.getZoom() < 17) map.setZoom(18);
    }
    cb && cb(pos, p.coords.accuracy);
  }, e => toast(e.code === 1 ? "Anh cần cho phép app dùng vị trí (GPS) trong cài đặt trình duyệt." : "Không lấy được GPS, thử lại ngoài trời.", 4500), { enableHighAccuracy: true, timeout: 20000, maximumAge: 10000 });
}
function startPick(cb) {
  pickCb = cb; closeSheet(); go("map"); $("#peek").hidden = true;
  if (!map) { toast("Chưa có bản đồ: anh dùng GPS hoặc dán tọa độ."); return; }
  $("#pickUI").hidden = false; $(".map-fabs").hidden = true;
}
function endPick() { $("#pickUI").hidden = true; $(".map-fabs").hidden = false; pickCb = null; }

/* ---------- Thẻ hiển thị ---------- */
function wardMed(l) { return median(L.filter(x => x.id !== l.id && x.ward === l.ward && x.type === l.type).map(unit).filter(Boolean)); }
function contactBtns(o, col) {
  const p = phoneN(o.phone), cb = p.length > 8 ? C.find(c => phoneN(c.phone) === p) : null;
  const fb = okUrl(o.fb) ? o.fb : (cb && okUrl(cb.fb) ? cb.fb : "");
  let h = "";
  if (p.length > 8) h += `<a class="btn sm" data-act="ext" href="tel:${esc(p)}">Gọi ${esc(p)}</a><a class="btn sm zalo" data-act="ext" href="https://zalo.me/${esc(p)}" target="_blank" rel="noopener">Zalo</a>`;
  else if (col) h += `<button class="btn sm ghost" data-act="linkPhone" data-col="${col}" data-id="${esc(o.id)}">＋ Gắn SĐT / Zalo</button>`;
  if (fb) h += `<a class="btn sm fb" data-act="ext" href="${esc(fb)}" target="_blank" rel="noopener">Facebook</a>`;
  else if (col) h += `<button class="btn sm ghost" data-act="linkFb" data-col="${col}" data-id="${esc(o.id)}">＋ Gắn Facebook</button>`;
  return h;
}
/* Thông tin liên hệ của anh: tự gắn cuối tin gửi khách / bài Facebook */
const ME_DEFAULT = { name: "Em Thắng nhà đất", phone: "0911.79.80.81", fb: "" };
function me() { let m = {}; try { m = JSON.parse(localStorage.sohang_me || "{}") || {}; } catch (_) {} const phone = m.phone || ME_DEFAULT.phone;
  // Dọn tên nếu lỡ dán cả dòng mẫu "Dòng sẽ gắn: 📞 Liên hệ: … - SĐT".
  let name = String(m.name || "").split("\n")[0].replace(/^(\s|📞|dòng sẽ gắn:?|liên hệ:?)+/giu, "").replace(/(\s|📞|dòng sẽ gắn:?|liên hệ:?)+/giu, " ").trim();
  if (phoneN(phone) && phoneN(name).endsWith(phoneN(phone))) name = name.replace(/[\s\-–:]*[\d.\s]{9,}$/, "").trim();
  return { name: name || ME_DEFAULT.name, phone, fb: m.fb || "" }; }
function meLine() { const m = me(), p = phoneN(m.phone); if (!m.name && !p && !m.fb) return ""; return "📞 Liên hệ: " + [m.name, m.phone].filter(Boolean).join(" - ") + (p ? `\nZalo: https://zalo.me/${p}` : "") + (okUrl(m.fb) ? `\nFacebook: ${m.fb}` : ""); }
/* Link cài nhanh dòng liên hệ: …/?ten=…&sdt=…&fb=… (không lưu thông tin cá nhân trong mã nguồn). */
(q => { if (!q.has("ten") && !q.has("sdt")) return; try { const m = me(); localStorage.sohang_me = JSON.stringify({ name: q.get("ten") ?? m.name ?? "", phone: q.get("sdt") ?? m.phone ?? "", fb: q.get("fb") ?? m.fb ?? "" }); } catch (_) {} history.replaceState(null, "", location.pathname); })(new URLSearchParams(location.search));
function lCard(l) {
  const u = unit(l), m = wardMed(l), d = u && m ? (u - m) / m * 100 : null, si = Math.max(0, STATUS.indexOf(l.status)), a = avgRate(l.rate), ph = photoUrl((l.photos || [])[0]);
  return `<div class="card" data-act="openL" data-id="${esc(l.id)}"><div class="card-flex">${ph ? `<img src="${esc(ph)}" alt="" loading="lazy">` : ""}<div style="flex:1">
<div class="top"><div><div class="addr">${esc(l.addr || l.street || "Chưa có địa chỉ")}</div><div class="meta">${esc(l.ward)} · ${esc(l.type)} · ${esc(l.area || "?")} m²${l.w ? ` · ${esc(l.w)}×${esc(l.l || "?")}` : ""}${l.floors ? ` · ${esc(l.floors)} tầng` : ""}</div></div>
<div><div class="price">${esc(ty(priceOf(l)))}</div><div class="ppm">${u ? esc(u.toFixed(1)) + " tr/m²" : ""}</div></div></div>
<span class="tag st${si}">${esc(l.status)}</span><span class="tag">${esc(l.legal)}</span><span class="tag">${esc(l.alley)}</span>${l.dir ? `<span class="tag">${esc(l.dir)}</span>` : ""}${a ? `<span class="tag score">★ ${a.toFixed(1)}</span>` : ""}<span class="tag src">${esc(l.src || "")}</span>${(g => `<span class="tag ${g.label === "Có thể chủ nhà" ? "own" : g.label === "Môi giới" ? "mg" : ""}">${esc(g.label)}</span>`)(posterOf(l))}
${(f => f.length ? `<div>${f.map(x => `<span class="tag feat">${esc(x)}</span>`).join("")}</div>` : "")([...featsOf(l)].filter(x => x !== "Hẻm xe hơi tới nhà" || l.alley !== "Hẻm xe hơi").slice(0, 4))}${(h => h ? `<div class="contact mini">${h}</div>` : "")(contactBtns(l))}${yieldOf(l) ? `<div class="meta st2" style="font-weight:600">Cho thuê ${esc(l.thue)} tr/tháng · lợi suất ${yieldOf(l).toFixed(1)}%/năm</div>` : ""}
${d != null ? `<div class="meta ${d < 0 ? "st2" : "st0"}" style="font-weight:600">${d < 0 ? "Rẻ hơn" : "Cao hơn"} ${Math.abs(d).toFixed(0)}% so với trung bình ${esc(l.type.toLowerCase())} ${esc(l.ward)}</div>` : ""}
</div></div></div>`;
}
function sCard(s) {
  const a = avgRate(s.rate), ph = photoUrl((s.photos || [])[0]);
  return `<div class="card" data-act="openS" data-id="${esc(s.id)}"><div class="card-flex">${ph ? `<img src="${esc(ph)}" alt="" loading="lazy">` : ""}<div style="flex:1"><div class="top"><div><div class="addr">${esc(s.name || "Điểm khảo sát")}</div><div class="meta">${esc(s.kind)} · ${esc(s.ward)} · ${s.surveyDate ? "khảo sát " + esc(fmtD(s.surveyDate)) : "chưa khảo sát"}</div></div><div class="score">${a ? "★ " + a.toFixed(1) : ""}</div></div>
${s.approx ? `<div class="meta st1">Vị trí gần đúng, chỉnh lại khi tới nơi.</div>` : ""}${s.rateNote ? `<div class="meta">${esc(s.rateNote.slice(0, 140))}</div>` : ""}</div></div></div>`;
}
function cCard(c) {
  const m = matches(c).length;
  return `<div class="card" data-act="openC" data-id="${esc(c.id)}"><div class="top"><div><div class="addr">${esc(c.name || "Khách chưa có tên")}</div><div class="meta">${needText(c)}</div></div><span class="tag">${esc(c.stage || "Mới")}</span></div>
<div class="meta">${m ? `<b class="st2">${m} căn phù hợp</b>` : "Chưa có căn phù hợp"}${c.nextDate ? ` · hẹn ${esc(fmtD(c.nextDate))}` : ""}</div></div>`;
}
function pCard(c) {
  const n = ownedBy(c).length;
  return `<div class="card" data-act="openP" data-id="${esc(c.id)}"><div class="addr">${esc(c.name || "Chưa có tên")}</div><div class="meta">${esc(c.role)}${c.area ? " · " + esc(c.area) : ""}${n ? ` · ${n} căn trong kho` : ""}</div>${n >= 3 && c.role === "Chính chủ" ? `<div class="meta st0">Đăng ${n} căn: nhiều khả năng là môi giới</div>` : ""}${c.notes ? `<div class="meta">${esc(c.notes.slice(0, 120))}</div>` : ""}<div class="contact">${contactBtns(c)}</div></div>`;
}
const needText = c => [(c.needType && c.needType !== "Bất kỳ") ? c.needType : "Mọi loại", (c.needWards || []).length ? c.needWards.join(", ") : "mọi phường", (num(c.budgetMin) || num(c.budgetMax)) ? `${num(c.budgetMin) ? ty(num(c.budgetMin)) : "0"} – ${num(c.budgetMax) ? ty(num(c.budgetMax)) : "…"}` : "chưa có ngân sách", num(c.areaMin) ? `từ ${num(c.areaMin)} m²` : "", c.needAlley || "", c.needLegal ? "sổ hồng/sổ đỏ" : "", num(c.floorsMin) ? `≥ ${num(c.floorsMin)} tầng` : "", c.needDir ? "hướng " + c.needDir : "", ...(c.needFeats || [])].filter(Boolean).map(esc).join(" · ");
const ownedBy = c => { const p = phoneN(c.phone); return L.filter(l => l.ownerId === c.id || (p.length > 8 && phoneN(l.phone) === p)); };

/* ---------- Khớp nhu cầu khách ---------- */
function matches(c) {
  const lo = num(c.budgetMin), hi = num(c.budgetMax), am = num(c.areaMin), seen = new Set(c.sent || []);
  return L.filter(l => {
    if (l.status !== "Đang bán") return false;
    if ((c.needWards || []).length && !c.needWards.includes(l.ward)) return false;
    if (c.needType && c.needType !== "Bất kỳ" && l.type !== c.needType) return false;
    const p = priceOf(l);
    if ((lo || hi) && !p) return false;
    if (lo && p < lo * 0.9) return false;
    if (hi && p > hi * 1.1) return false;
    if (am && !(num(l.area) >= am)) return false;
    if (c.needAlley === "Mặt tiền" && l.alley !== "Mặt tiền") return false;
    if (c.needAlley === "Hẻm xe hơi" && !["Mặt tiền", "Hẻm xe hơi"].includes(l.alley) && !featsOf(l).has("Hẻm xe hơi tới nhà")) return false;
    if (c.needLegal && !["Sổ hồng riêng", "Sổ đỏ"].includes(l.legal)) return false;
    if (num(c.floorsMin) && num(l.floors) && num(l.floors) < num(c.floorsMin)) return false;
    if ((c.needFeats || []).some(f => !featsOf(l).has(f))) return false;
    return true;
  }).map(l => ({ l, s: avgRate(l.rate) * 2 + (unit(l) && wardMed(l) ? (wardMed(l) - unit(l)) / wardMed(l) * 10 : 0) - (seen.has(l.id) ? 1 : 0) + (c.needDir && l.dir === c.needDir ? 1 : 0) + (num(c.floorsMin) && !num(l.floors) ? -0.5 : 0) }))
    .sort((a, b) => b.s - a.s).map(x => x.l);
}
function shareText(l) {
  return [`${l.type} ${l.area || "?"} m²${l.w ? ` (${l.w} × ${l.l || "?"})` : ""}${l.floors ? `, ${l.floors} tầng` : ""}`, `${l.addr || l.street || ""}, ${l.ward}`, `Giá: ${ty(num(l.ask))}`, `Pháp lý: ${l.legal}`, l.alley && l.alley !== "Chưa rõ" ? `Đường vào: ${l.alley}` : "", l.dir ? `Hướng: ${l.dir}` : "", (f => f.length ? "Đặc điểm: " + f.join(", ") : "")([...featsOf(l)]), l.pn ? `${l.pn} phòng ngủ${l.wc ? ", " + l.wc + " WC" : ""}` : "", num(l.thue) ? `Đang cho thuê ${l.thue} tr/tháng${yieldOf(l) ? ` (lợi suất ${yieldOf(l).toFixed(1)}%/năm)` : ""}` : "", l.amen ? `Tiện ích: ${l.amen}` : "", (c => c && c.tang ? `Xây được (ước tính): ${c.tang} tầng, sàn trệt ${c.foot.toFixed(0)} m², tổng sàn ≈ ${c.san.toFixed(0)} m²` : "")(buildCalc(l)), mocLine(l), l.lat != null ? `Vị trí: https://maps.google.com/?q=${l.lat},${l.lng}` : "", meLine()].filter(Boolean).join("\n");
}
async function share(text) {
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(text); toast("Đã chép nội dung, dán vào Zalo để gửi khách"); } catch (_) { toast("Không chép được, anh bấm giữ để copy"); }
}

/* ---------- Trang Kho hàng ---------- */
function listFiltered() {
  const t = norm(F.text);
  let r = L.filter(l => (F.ward === "Tất cả" || l.ward === F.ward) && (F.status === "Tất cả" || l.status === F.status) && (F.type === "Tất cả" || l.type === F.type) && passAdv(l) && (!t || norm([l.addr, l.street, l.owner, l.phone, l.notes, l.amen].join(" ")).includes(t)));
  const by = { "Mới nhất": (a, b) => (b.updated || 0) - (a.updated || 0), "Giá thấp": (a, b) => (priceOf(a) ?? 1e9) - (priceOf(b) ?? 1e9), "Giá/m² thấp": (a, b) => (unit(a) ?? 1e9) - (unit(b) ?? 1e9), "Điểm cao": (a, b) => avgRate(b.rate) - avgRate(a.rate), "Lợi suất thuê cao": (a, b) => (yieldOf(b) ?? -1) - (yieldOf(a) ?? -1), "Rẻ so với khu vực": (a, b) => rel(a) - rel(b) };
  return r.sort(by[F.sort]);
}
const rel = l => { const u = unit(l), m = wardMed(l); return u && m ? (u - m) / m : 9; };
const chipRow = (list, cur, act) => `<div class="chips">${list.map(w => `<button class="chip ${cur === w ? "on" : ""}" data-act="${act}" data-v="${esc(w)}">${esc(w)}</button>`).join("")}</div>`;
function viewList() {
  const R = listFiltered();
  return `<div class="top" style="align-items:center"><h2>Kho hàng (${R.length})</h2><span style="display:flex;gap:6px;flex:0 0 auto"><button class="btn sm ghost" data-act="route">🛵 Lộ trình</button><button class="btn sm" data-act="newL">+ Thêm căn</button></span></div>
<details class="paste"><summary>Dán tin từ Đại Thế Kỷ / Zalo / Facebook</summary><textarea id="pasteBox" placeholder="Bấm giữ vào tin đăng → Sao chép → dán vào đây"></textarea><div class="row"><button class="btn sm" data-act="parsePaste">Tự điền thông tin</button><button class="btn sm ghost" data-act="pasteClip">Dán từ bộ nhớ</button></div></details>
<input data-filter="text" value="${esc(F.text)}" placeholder="Tìm địa chỉ, đường, đầu chủ, SĐT…">
<label>Giá</label>${chipRow(PRICES, F.price, "fPrice")}
<label>Nguồn</label>${chipRow(SRCF, F.src, "fSrc")}
<label>Người đăng</label>${chipRow(POSTERS, F.poster, "fPoster")}
<label>Phường</label>${chipRow(["Tất cả", ...WARDS], F.ward, "fWard")}
<details class="paste" ${F.feats.length || F.dir || F.tang || F.san || F.type !== "Tất cả" || F.status !== "Đang bán" ? "open" : ""}><summary>Lọc thêm: loại, hướng, hẻm xe hơi, thang máy, nội thất, dòng tiền…${F.feats.length ? ` (${F.feats.length})` : ""}</summary>
<label>Loại</label>${chipRow(["Tất cả", ...TYPES], F.type, "fType")}
<label>Trạng thái</label>${chipRow(["Tất cả", ...STATUS], F.status, "fStatus")}
<label>Hướng nhà</label>${chipRow(["Tất cả", ...DIRS.slice(1)], F.dir || "Tất cả", "fDir")}
<label>Xây được (theo mục “Xây được gì”)</label><div class="chips">${[3, 4, 5, 6].map(n => `<button class="chip ${F.tang === n ? "on" : ""}" data-act="fTang" data-v="${n}">≥ ${n} tầng</button>`).join("")}</div><div class="chips">${[150, 250, 400, 600].map(n => `<button class="chip ${F.san === n ? "on" : ""}" data-act="fSan" data-v="${n}">sàn ≥ ${n} m²</button>`).join("")}</div>
<label>Đặc điểm (chọn nhiều)</label><div class="chips">${FEATS.map(x => `<button class="chip ${F.feats.includes(x) ? "on" : ""}" data-act="fFeat" data-v="${esc(x)}">${esc(x)}</button>`).join("")}</div>
<p class="note">Đặc điểm lấy theo ô anh đã tick khi sửa căn, và app tự nhận ra từ mô tả tin (VD có chữ “thang máy”, “đang cho thuê”).</p>
${F.feats.length || F.dir || F.tang || F.san || F.price !== "Tất cả" || F.src !== "Tất cả" ? `<button class="btn sm ghost" data-act="fReset">Bỏ hết bộ lọc</button>` : ""}</details>
<div class="row"><span class="note">Sắp xếp</span><select data-filter="sort" style="width:auto">${opts(["Mới nhất", "Giá thấp", "Giá/m² thấp", "Điểm cao", "Rẻ so với khu vực", "Lợi suất thuê cao"], F.sort)}</select></div>
${!L.length ? `<div class="empty"><b>Kho hàng đang trống</b>Bấm “+ Thêm căn”, hoặc vào Công cụ → Nhập dữ liệu.</div>` : R.length ? R.slice(0, 300).map(lCard).join("") : `<div class="empty"><b>Không có căn nào khớp bộ lọc</b></div>`}`;
}

/* ---------- Tìm nhanh theo lời khách ----------
   Anh gõ hoặc dán câu khách nhắn ("cần nhà PLB 5-7 tỷ hẻm xe hơi, 60m2, 3 tầng, sổ hồng") → app hiểu nhu cầu và lọc kho ngay. */
function needParse(raw) {
  const t = " " + norm(raw).replace(/,(?=\d)/g, ".") + " ", o = { needWards: [], needFeats: [] };
  const W = [["Phước Long A", /phuoc long a|\bpla\b/], ["Phước Long B", /phuoc long b|\bplb\b/], ["Phước Bình", /phuoc binh/], ["Phú Hữu (cũ)", /phu huu/], ["Long Trường", /long truong/]];
  for (const [w, re] of W) if (re.test(t)) o.needWards.push(w);
  o.needType = /can ho|chung cu/.test(t) ? "Căn hộ" : /\bdat\b|dat nen|lo dat|\bnen\b|\bdat tho cu/.test(t) && !/\bnha\b/.test(t) ? "Đất nền" : /\bnha\b/.test(t) ? "Nhà phố" : "Bất kỳ";
  const n = x => +x, ty_ = (v, u) => u && /tr|trieu/.test(u) ? n(v) / 1000 : n(v);
  let m;
  if ((m = t.match(/(\d+(?:\.\d+)?)\s*(ty|tr|trieu)?\s*(?:-|den|toi|~|–)\s*(\d+(?:\.\d+)?)\s*(ty|tr|trieu)/))) { o.budgetMin = ty_(m[1], m[2] || m[4]); o.budgetMax = ty_(m[3], m[4]); }
  else if ((m = t.match(/(?:duoi|toi da|khong qua|max|<)\s*(\d+(?:\.\d+)?)\s*(ty|tr|trieu)/))) o.budgetMax = ty_(m[1], m[2]);
  else if ((m = t.match(/(?:tren|tu|it nhat|>)\s*(\d+(?:\.\d+)?)\s*(ty|tr|trieu)/))) o.budgetMin = ty_(m[1], m[2]);
  else if ((m = t.match(/(\d+(?:\.\d+)?)\s*ty\s*(\d)?\b/))) { const v = n(m[1]) + (m[2] ? n(m[2]) / 10 : 0); o.budgetMin = +(v * 0.85).toFixed(2); o.budgetMax = +(v * 1.1).toFixed(2); }
  if ((m = t.match(/(\d+(?:\.\d+)?)\s*(?:m2|m²|met vuong|\bm\b)/))) o.areaMin = Math.round(n(m[1]) * 0.9);
  else if ((m = t.match(/(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)/))) o.areaMin = Math.round(n(m[1]) * n(m[2]) * 0.9);
  if (/mat tien|\bmt\b|mat pho/.test(t)) o.needAlley = "Mặt tiền"; else if (/hem xe hoi|\bhxh\b|o ?to|xe hoi/.test(t)) o.needAlley = "Hẻm xe hơi";
  if (/so hong|so rieng|\bshr\b|so do|phap ly (ro|chuan|sach)/.test(t)) o.needLegal = true;
  if ((m = t.match(/(\d)\s*(tang|lau)/))) o.floorsMin = n(m[1]) + (m[2] === "lau" ? 1 : 0);
  for (const d of DIRS.slice(1).sort((a, b) => b.length - a.length)) if (new RegExp("huong " + norm(d) + "\\b").test(t)) { o.needDir = d; break; }
  if (/thang may/.test(t)) o.needFeats.push("Thang máy");
  if (/cho thue|dong tien/.test(t)) o.needFeats.push("Dòng tiền (cho thuê)");
  if (/kinh doanh/.test(t)) o.needFeats.push("Mặt tiền kinh doanh");
  return o;
}
const needChips = o => [o.needType !== "Bất kỳ" ? o.needType : "", ...(o.needWards.length ? o.needWards : ["Mọi phường"]), o.budgetMin || o.budgetMax ? (o.budgetMin ? ty(o.budgetMin) : "0") + " – " + (o.budgetMax ? ty(o.budgetMax) : "…") : "", o.areaMin ? "≥ " + o.areaMin + " m²" : "", o.needAlley || "", o.needLegal ? "Sổ hồng / sổ đỏ" : "", o.floorsMin ? "≥ " + o.floorsMin + " tầng" : "", o.needDir ? "Hướng " + o.needDir : "", ...o.needFeats].filter(Boolean);
let QS = { text: "", pick: [] };
function qsRelax(o, have) {
  const steps = [["needLegal", "pháp lý"], ["floorsMin", "số tầng"], ["needFeats", "đặc điểm"], ["areaMin", "diện tích"], ["needDir", "hướng"], ["needAlley", "loại hẻm"]];
  let c = { ...o, sent: [] }; const drop = [];
  for (const [k, t] of steps) { if (!c[k] || (Array.isArray(c[k]) && !c[k].length)) continue; c = { ...c, [k]: Array.isArray(c[k]) ? [] : "" }; drop.push(t); const R = matches(c).filter(l => !have.has(l.id)); if (R.length >= 3) return { R, drop }; }
  if (o.budgetMin || o.budgetMax) { c = { ...c, budgetMin: o.budgetMin ? o.budgetMin * 0.85 : "", budgetMax: o.budgetMax ? o.budgetMax * 1.15 : "" }; drop.push("nới giá ±15%"); }
  return { R: matches(c).filter(l => !have.has(l.id)), drop };
}
function viewQS() {
  const o = needParse(QS.text), M = QS.text.trim() ? matches({ ...o, sent: [] }) : [], pick = new Set(QS.pick);
  const RX = QS.text.trim() && M.length < 3 ? qsRelax(o, new Set(M.map(l => l.id))) : null;
  const card = l => `${lCard(l)}<label class="row" style="margin:-4px 0 12px;gap:6px"><input type="checkbox" data-act="qsPick" data-id="${esc(l.id)}" ${pick.has(l.id) ? "checked" : ""} style="width:auto">Chọn gửi khách</label>`;
  return `<h2>⚡ Tìm nhanh cho khách</h2><p class="note">Gõ hoặc dán tin khách nhắn, ví dụ: <i>“cần nhà Phước Long B 5–7 tỷ, hẻm xe hơi, 60m2, 3 tầng, sổ hồng”</i>.</p>
<textarea id="qsBox" placeholder="Nhu cầu của khách…">${esc(QS.text)}</textarea><div class="row"><button class="btn sm" data-act="qsRun">Tìm</button><button class="btn sm ghost" data-act="qsClip">Dán từ bộ nhớ</button></div>
${QS.text.trim() ? `<div class="note">App hiểu là:</div><div>${needChips(o).map(x => `<span class="tag">${esc(x)}</span>`).join("")}</div>
<h3>${M.length} căn phù hợp</h3>${M.length ? `<p class="note">Rẻ so với khu vực và điểm khảo sát cao ở trên. Tick các căn muốn gửi, rồi bấm “Gửi các căn đã chọn”.</p>
<div class="row"><button class="btn sm" data-act="qsSend">Gửi ${pick.size ? pick.size + " căn đã chọn" : "5 căn đầu"} qua Zalo</button><button class="btn sm ghost" data-act="qsSave">Lưu thành khách mới</button></div>
${M.slice(0, 40).map(card).join("")}` : `<div class="empty"><b>Chưa có căn khớp hết điều kiện</b></div><button class="btn sm ghost" data-act="qsSave">Lưu thành khách mới để app báo khi có căn</button>`}
${RX && RX.R.length ? `<h3>Gần khớp (${RX.R.length})</h3><p class="note">Bỏ bớt: <b>${esc(RX.drop.join(", "))}</b>. Gửi khách để tham khảo thêm.</p>${M.length ? "" : `<div class="row"><button class="btn sm" data-act="qsSend">Gửi ${pick.size ? pick.size + " căn đã chọn" : "5 căn đầu"} qua Zalo</button></div>`}${RX.R.slice(0, 20).map(card).join("")}` : ""}` : ""}`;
}
function listText(ls, hello) { return (hello ? hello + "\n\n" : "") + ls.map((l, i) => `${i + 1}) ` + shareText(l)).join("\n\n") + "\n\n" + meLine(); }

/* ---------- Căn tương tự ----------
   Cùng loại; điểm theo khoảng cách (có ghim) hoặc cùng đường/phường, chênh giá, chênh diện tích, cùng loại hẻm, pháp lý. */
function similar(l, k = 8) {
  const p = priceOf(l), a = num(l.area), here = l.lat != null ? { lat: +l.lat, lng: +l.lng } : null, st = norm(l.street);
  return L.filter(x => x.id !== l.id && x.status === "Đang bán" && x.type === l.type).map(x => {
    const px = priceOf(x), ax = num(x.area), d = here && x.lat != null ? dist(here, { lat: +x.lat, lng: +x.lng }) : null;
    if (p && px && (px < p * 0.7 || px > p * 1.35)) return null;
    let sc = 0; const why = [];
    if (d != null) { if (d > 3000) return null; sc += 3 * (1 - d / 3000); why.push("cách " + mS(Math.round(d / 10) * 10)); } else if (x.ward !== l.ward) return null;
    if (st && norm(x.street) === st) { sc += 1.5; why.push("cùng đường"); } else if (x.ward === l.ward) { sc += 0.8; if (d == null) why.push("cùng phường"); }
    if (p && px) { const r = (px - p) / p; sc += 2 * (1 - Math.abs(r) / 0.35); why.push(Math.abs(r) < 0.03 ? "giá ngang" : (r < 0 ? "rẻ hơn " : "cao hơn ") + Math.round(Math.abs(r) * 100) + "%"); }
    if (a && ax) { const r = Math.abs(ax - a) / a; if (r > 0.5) return null; sc += 1.5 * (1 - r / 0.5); }
    if (x.alley === l.alley && l.alley !== "Chưa rõ") sc += 0.7;
    if (x.legal === l.legal && l.legal !== "Khác") sc += 0.4;
    return { x, sc, why };
  }).filter(Boolean).sort((a, b) => b.sc - a.sc).slice(0, k);
}
function similarBlock(l) {
  const R = similar(l); if (!R.length) return "";
  return `<details class="more" data-sec="sim"><summary>🔁 Căn tương tự (${R.length}) – khi khách muốn xem thêm</summary>
<p class="note">Cùng loại ${esc(l.type.toLowerCase())}, giá chênh tới ±30%, diện tích gần bằng, ưu tiên gần căn này, cùng đường, cùng loại hẻm.</p>
<button class="btn sm" data-act="simSend" data-id="${esc(l.id)}">Gửi khách căn này + ${Math.min(4, R.length)} căn tương tự</button>
${R.map(({ x, why }) => `${lCard(x)}<div class="meta" style="margin:-6px 0 12px">${esc(why.join(" · "))}</div>`).join("")}</details>`;
}

/* ---------- Lộ trình khảo sát ----------
   Lấy các căn đang lọc trong Kho hàng (có ghim, đang bán). Chọn cụm N căn gần nhau nhất (hoặc gần vị trí anh nhất),
   xếp thứ tự đi bằng "láng giềng gần nhất" rồi tối ưu 2-opt, để quãng đường đi ngắn nhất, không đi vòng lại.
   Khoảng cách đường chim bay × 1,3 ≈ đường đi thực; xe máy ~20 km/h trong hẻm phố. */
let RT = (() => { try { return JSON.parse(localStorage.sohang_route || "null"); } catch (_) { return null; } })() || { n: 8, only: true, gps: true, mins: 15, ids: [], start: null };
const rtSave = () => { try { localStorage.sohang_route = JSON.stringify(RT); } catch (_) {} };
let routeLayer = null;
function rtCands() { return listFiltered().filter(l => l.lat != null && l.status === "Đang bán" && (!RT.only || !l.surveyDate)); }
function rtPlan(cands, start, n) {
  if (!cands.length) return [];
  let pick;
  if (cands.length <= n) pick = cands.slice();
  else if (start) pick = cands.map(l => [l, dist(start, l)]).sort((a, b) => a[1] - b[1]).slice(0, n).map(x => x[0]);
  else { let best = null; for (const c of cands) { const near = cands.map(l => [l, dist(c, l)]).sort((a, b) => a[1] - b[1]).slice(0, n); const sc = near.reduce((a, x) => a + x[1], 0); if (!best || sc < best[0]) best = [sc, near.map(x => x[0])]; } pick = best[1]; }
  const P = pick.map(l => ({ lat: +l.lat, lng: +l.lng, l }));
  let cur = start || P.reduce((a, b) => (a.lat + a.lng < b.lat + b.lng ? a : b)), rest = P.slice(), order = [];
  if (!start) { order.push(cur); rest = rest.filter(x => x !== cur); }
  while (rest.length) { let bi = 0; for (let i = 1; i < rest.length; i++) if (dist(cur, rest[i]) < dist(cur, rest[bi])) bi = i; cur = rest.splice(bi, 1)[0]; order.push(cur); }
  const pts = start ? [start, ...order] : order, len = a => a.slice(1).reduce((s, q, i) => s + dist(a[i], q), 0);
  for (let imp = true, k = 0; imp && k < 50; k++) { imp = false; for (let i = 1; i < pts.length - 1; i++) for (let j = i + 1; j < pts.length; j++) { const t = [...pts.slice(0, i), ...pts.slice(i, j + 1).reverse(), ...pts.slice(j + 1)]; if (len(t) < len(pts) - 1) { pts.splice(0, pts.length, ...t); imp = true; } } }
  return (start ? pts.slice(1) : pts).map(x => x.l);
}
function rtMake(start) {
  RT.start = start || null; RT.ids = rtPlan(rtCands(), RT.start, RT.n).map(l => l.id); rtSave();
  openSheet({ kind: "RT" }); if (!RT.ids.length) toast("Không có căn nào có ghim trong bộ lọc hiện tại");
}
const rtStops = () => RT.ids.map(id => find(L, id)).filter(Boolean);
function rtGmaps(stops) {
  const urls = [], pts = [...(RT.start ? [RT.start] : []), ...stops.map(l => ({ lat: +l.lat, lng: +l.lng }))].filter((q, i, A) => !i || dist(A[i - 1], q) > 15);
  if (pts.length === 1) return [directions(pts[0])];
  for (let i = 0; i < pts.length - 1; i += 9) {
    const seg = pts.slice(i, i + 10), f = q => q.lat.toFixed(6) + "," + q.lng.toFixed(6);
    urls.push(`https://www.google.com/maps/dir/?api=1&origin=${f(seg[0])}&destination=${f(seg[seg.length - 1])}${seg.length > 2 ? "&waypoints=" + seg.slice(1, -1).map(f).join("%7C") : ""}&travelmode=driving`);
  }
  return urls;
}
function viewRoute() {
  const cands = rtCands(), stops = rtStops(), done = stops.filter(l => l.surveyDate === today()).length;
  let km = 0, prev = RT.start; const legs = stops.map(l => { const d = prev ? dist(prev, { lat: +l.lat, lng: +l.lng }) * 1.3 : 0; km += d; prev = { lat: +l.lat, lng: +l.lng }; return d; });
  const mins = Math.round(km / 1000 / 20 * 60 + stops.length * RT.mins), urls = rtGmaps(stops);
  const opt = (k, list, lab) => `<div class="chips">${list.map(([v, t]) => `<button class="chip ${RT[k] === v ? "on" : ""}" data-act="rtOpt" data-k="${k}" data-v="${v}">${t}</button>`).join("")}</div>`;
  return `<h2>🛵 Lộ trình khảo sát</h2><p class="note">Lấy từ <b>${cands.length} căn</b> đang lọc trong Kho hàng (có ghim, đang bán${RT.only ? ", chưa khảo sát" : ""}). Muốn đi một phường, khoảng giá: lọc ở Kho hàng trước rồi bấm lại.</p>
<label>Số căn đi trong buổi</label>${opt("n", [[5, "5"], [8, "8"], [10, "10"], [12, "12"], [15, "15"]])}
<label>Thời gian xem mỗi căn</label>${opt("mins", [[10, "10 phút"], [15, "15 phút"], [20, "20 phút"], [30, "30 phút"]])}
<label>Căn nào</label>${opt("only", [[true, "Chỉ căn chưa khảo sát"], [false, "Tất cả"]])}
<div class="row" style="margin:10px 0"><button class="btn" data-act="rtGps">📍 Bắt đầu từ chỗ tôi đứng</button><button class="btn ghost" data-act="rtGo">Chọn cụm căn gần nhau nhất</button></div>
${stops.length ? `<div class="rt-sum"><div class="rt-big">${stops.length} căn · khoảng ${(km / 1000).toFixed(1).replace(".", ",")} km · ${Math.floor(mins / 60) ? Math.floor(mins / 60) + " giờ " : ""}${mins % 60} phút</div><div class="note">${RT.start ? "Bắt đầu từ vị trí của anh. " : "Bắt đầu từ căn số 1. "}Thứ tự đã xếp để quãng đường ngắn nhất, không đi vòng lại${done ? `. Đã xem ${done}/${stops.length} căn hôm nay` : ""}.</div></div>
${urls.map((u, i) => `<a class="btn" style="width:100%;margin:6px 0" target="_blank" rel="noopener" href="${esc(u)}">🧭 Mở Google Maps chỉ đường${urls.length > 1 ? ` (chặng ${i + 1}/${urls.length})` : " cả lộ trình"}</a>`).join("")}
<div class="row"><button class="btn sm ghost" data-act="rtMap">Xem trên bản đồ</button><button class="btn sm ghost" data-act="rtCopy">Chép lộ trình</button></div>
${stops.map((l, i) => { const ok = l.surveyDate === today(); return `<div class="rt-r${ok ? " ok" : ""}"><span class="rt-n">${ok ? "✓" : i + 1}</span><span style="flex:1;min-width:0"><b>${esc(l.addr || l.street || "Chưa có địa chỉ")}</b><div class="meta">${esc(l.ward)} · ${esc(l.type)} · ${esc(l.area || "?")} m² · <b>${esc(ty(priceOf(l)))}</b>${legs[i] ? ` · cách điểm trước ~${mS(Math.round(legs[i] / 10) * 10)}` : ""}</div>${l.approx ? `<div class="meta st1">Ghim gần đúng (tin rao), tới nơi hỏi lại số nhà.</div>` : ""}<div class="rt-b"><button class="btn sm ghost" data-act="openL" data-id="${esc(l.id)}">Xem căn</button><a class="btn sm ghost" target="_blank" rel="noopener" href="${esc(directions(l))}">Chỉ đường</a>${l.phone ? `<a class="btn sm ghost" href="tel:${esc(phoneN(l.phone))}">Gọi</a>` : ""}<button class="btn sm ${ok ? "ghost" : ""}" data-act="rtDone" data-id="${esc(l.id)}">${ok ? "Bỏ ✓" : "✓ Đã xem"}</button></div></span></div>`; }).join("")}
<p class="note">Khoảng cách, thời gian là ước tính (đường chim bay × 1,3, xe máy ~20 km/h). Google Maps sẽ chỉ đường thực tế; mỗi chặng tối đa 10 điểm.</p>` : `<div class="empty"><b>Chưa có lộ trình</b>Bấm một trong hai nút trên.</div>`}`;
}
function rtDraw() {
  if (!leaf || !map) return;
  if (routeLayer) routeLayer.clearLayers(); else routeLayer = L_.layerGroup().addTo(map);
  const stops = rtStops(); if (!stops.length) return;
  const pts = [...(RT.start ? [[RT.start.lat, RT.start.lng]] : []), ...stops.map(l => [+l.lat, +l.lng])];
  L_.polyline(pts, { color: "#b5193f", weight: 4, opacity: .8, dashArray: "8 6" }).addTo(routeLayer);
  if (RT.start) L_.circleMarker([RT.start.lat, RT.start.lng], { radius: 9, color: "#fff", weight: 3, fillColor: "#1d6fe0", fillOpacity: 1 }).bindTooltip("Điểm xuất phát").addTo(routeLayer);
  stops.forEach((l, i) => L_.marker([+l.lat, +l.lng], { icon: pinIcon(l.surveyDate === today() ? "#2b8a3e" : "#b5193f", true, String(i + 1)), zIndexOffset: 1500 }).on("click", () => peek("l", l.id)).addTo(routeLayer));
  map.fitBounds(L_.latLngBounds(pts), { padding: [50, 50] });
}

/* ---------- Trang Khách hàng ---------- */
const customers = () => C.filter(c => c.role === "Khách hàng");
function viewCust() {
  const all = customers(), t = norm(CF.text);
  const R = all.filter(c => (CF.stage === "Tất cả" || (c.stage || "Mới") === CF.stage) && (!t || norm([c.name, c.phone, c.notes].join(" ")).includes(t)));
  const due = all.filter(c => c.nextDate && c.nextDate <= today() && !["Chốt", "Ngưng"].includes(c.stage));
  return `<div class="top" style="align-items:center"><h2>Khách hàng (${all.length})</h2><button class="btn sm" data-act="newC">+ Thêm khách</button></div>
<button class="btn" style="width:100%;margin:4px 0 12px" data-act="qsOpen">⚡ Tìm nhanh căn theo lời khách</button>
<div class="kpis">${STAGES.slice(0, 6).map(s => `<div class="kpi"><b>${all.filter(c => (c.stage || "Mới") === s).length}</b><span>${s}</span></div>`).join("")}</div>
${due.length ? `<div class="warn"><b>Cần liên hệ hôm nay (${due.length}):</b> ${due.map(c => esc(c.name)).join(", ")}</div>` : ""}
<input data-filter="ctext" value="${esc(CF.text)}" placeholder="Tìm tên, SĐT…">${chipRow(["Tất cả", ...STAGES], CF.stage, "fStage")}
${R.length ? R.map(cCard).join("") : `<div class="empty"><b>${all.length ? "Không có khách nào khớp" : "Chưa có khách hàng"}</b>Lưu nhu cầu của khách (khu vực, loại, ngân sách). App tự tìm căn phù hợp trong kho để anh gửi Zalo.</div>`}`;
}

/* ---------- Trang Danh bạ ---------- */
function viewPpl() {
  const t = norm(PF.text), all = C.filter(c => c.role !== "Khách hàng");
  const R = all.filter(c => (PF.role === "Tất cả" || c.role === PF.role) && (!t || norm([c.name, c.phone, c.area, c.notes].join(" ")).includes(t)));
  const known = new Set(C.map(c => phoneN(c.phone))), seen = new Set(), sug = [];
  for (const l of L) { const p = phoneN(l.phone); if (p.length > 8 && !known.has(p) && !seen.has(p)) { seen.add(p); sug.push(l); } }
  return `<div class="top" style="align-items:center"><h2>Danh bạ (${all.length})</h2><button class="btn sm" data-act="newP">+ Thêm</button></div>
<p class="note">Đầu chủ, chuyên gia, môi giới hợp tác. Mỗi người có nút Gọi, Zalo, Facebook và danh sách căn của họ.</p>
<input data-filter="ptext" value="${esc(PF.text)}" placeholder="Tìm tên, SĐT, khu vực…">${chipRow(["Tất cả", ...ROLES], PF.role, "fRole")}
${R.length ? R.map(pCard).join("") : `<div class="empty"><b>${all.length ? "Không ai khớp" : "Danh bạ trống"}</b>Khi anh lưu căn có số điện thoại đầu chủ, app tự thêm người đó vào danh bạ.</div>`}
${sug.length ? `<h3>Đầu chủ trong kho chưa có trong danh bạ (${sug.length})</h3>${sug.slice(0, 40).map(l => `<div class="card" style="cursor:default"><div class="top" style="align-items:center"><div><div class="addr">${esc(l.owner || "Chưa có tên")}</div><div class="meta">${esc(l.phone)} · ${esc(l.ownerType)} · ${esc(l.ward)}</div></div><button class="btn sm ghost" data-act="pFrom" data-id="${esc(l.id)}">Thêm</button></div></div>`).join("")}` : ""}`;
}

/* ---------- Trang Công cụ ---------- */
let toolTab = "calc", importMsg = "";
function viewTools() {
  const tabs = [["calc", "Tính giá"], ["val", "So sánh giá"], ["fb", "Zalo & Facebook"], ["qh", "Quy hoạch"], ["pl", "Pháp lý"], ["stat", "Thống kê"], ["data", "Dữ liệu"]];
  return `<h2>Công cụ</h2><button class="btn" style="width:100%;margin-bottom:10px" data-act="quickQH">🔎 Tra quy hoạch nhanh (đứng tại lô đất / ảnh sổ)</button><div class="seg">${tabs.map(([k, t]) => `<button class="${toolTab === k ? "on" : ""}" data-act="toolTab" data-v="${k}">${t}</button>`).join("")}</div>
${toolTab === "calc" ? viewCalc() : toolTab === "val" ? viewVal() : toolTab === "fb" ? viewFb() : toolTab === "stat" ? viewStat() : toolTab === "qh" ? viewQHT() : toolTab === "pl" ? viewSoTay() : viewData()}`;
}
/* ---------- Tính giá nhà, đất (phương pháp chi phí) ----------
   Giá = giá trị đất + giá trị nhà còn lại (+ thang máy, nội thất).
   Đơn giá đất gợi ý lấy từ kho (đất nền cùng đường hoặc cùng phường). Đơn giá xây dựng là mức tham khảo, anh sửa theo thực tế. */
const KETCAU = [["Nhà cấp 4", 4], ["Nhà phố BTCT – hoàn thiện cơ bản", 6.5], ["Nhà phố BTCT – hoàn thiện khá", 8], ["Nhà cao cấp / biệt thự", 11]];
let calc = { id: "", dt: "", dgDat: "", san: "", ket: KETCAU[1][0], dgXD: "6.5", namXay: "", thangMay: false, noiThat: "", ask: "", thue: "", ward: WARDS[0], street: "", alley: ALLEYS[1] };
function landUnit(c) {
  const lands = L.filter(i => i.type === "Đất nền" && unit(i));
  const sn = norm(c.street), st = lands.filter(i => sn && norm(i.street) === sn);
  let g = st.length >= 2 ? st : lands.filter(i => i.ward === c.ward && i.alley === c.alley), basis = st.length >= 2 ? "đất nền cùng đường" : "đất nền cùng phường, cùng loại hẻm";
  if (g.length < 2) { g = lands.filter(i => i.ward === c.ward); basis = "đất nền cùng phường"; }
  return g.length ? { md: median(g.map(unit)), lo: quant(g.map(unit), .25), hi: quant(g.map(unit), .75), n: g.length, basis } : null;
}
function calcFromListing(l) {
  const bc = buildCalc(l), fl = num(l.floors);
  calc = { ...calc, id: l.id, dt: l.dtSo || l.area || "", san: l.dtSan || (num(l.area) && fl ? String(Math.round(num(l.area) * (bc ? bc.md / 100 : 0.9) * fl)) : ""), namXay: l.namXay || "",
    thangMay: featsOf(l).has("Thang máy"), noiThat: featsOf(l).has("Nội thất đẹp") ? "200" : "", ask: l.ask || "", thue: l.thue || "", ward: l.ward, street: l.street || "", alley: l.alley, dgDat: "" };
  if (l.type === "Đất nền") calc.san = "";
  const lu = landUnit(calc); if (lu) calc.dgDat = lu.md.toFixed(1);
}
function viewCalc() {
  const c = calc, dt = num(c.dt), dg = num(c.dgDat), san = num(c.san), dx = num(c.dgXD), now = new Date().getFullYear();
  const tuoi = num(c.namXay) ? Math.max(0, now - num(c.namXay)) : null, conLai = tuoi == null ? 80 : Math.max(20, 100 - tuoi * 2);
  const vDat = dt && dg ? dt * dg : 0, vNha = san && dx ? san * dx * conLai / 100 : 0, vTM = c.thangMay ? 450 * conLai / 100 : 0, vNT = num(c.noiThat) || 0;
  const tot = (vDat + vNha + vTM + vNT) / 1000, ask = num(c.ask), lu = landUnit(c), l = c.id ? find(L, c.id) : null;
  const yl = num(c.thue) && (ask || tot) ? num(c.thue) * 12 / ((ask || tot) * 1000) * 100 : null;
  const inp = (k, t, x = "") => `<div><label>${t}</label><input data-calc="${k}" value="${esc(c[k])}" inputmode="decimal" ${x}></div>`;
  return `<p class="note">Tính giá theo chi phí: <b>giá trị đất + giá trị căn nhà còn lại</b> (theo tuổi nhà) + thang máy, nội thất. Dùng song song với “So sánh giá” để tư vấn khách.</p>
${l ? `<div class="note">Đang tính cho: <b>${esc(l.addr || l.street || "")}</b>, ${esc(l.ward)} · <a href="#" data-act="openL" data-id="${esc(l.id)}">mở căn</a></div>` : `<p class="note">Mẹo: mở một căn rồi bấm <b>Tính giá</b> để app điền sẵn.</p>`}
<h3>Đất</h3><div class="g2">${inp("dt", "Diện tích đất (m²)")}${inp("dgDat", "Đơn giá đất (triệu/m²)")}<div><label>Phường</label><select data-calc="ward">${opts(WARDS, c.ward)}</select></div><div><label>Hẻm / mặt tiền</label><select data-calc="alley">${opts(ALLEYS, c.alley)}</select></div></div>
${inp("street", "Tên đường (để gợi ý giá đất)", 'inputmode="text"')}
${lu ? `<div class="note">Gợi ý từ kho: ${esc(lu.basis)} trung vị <b>${lu.md.toFixed(1)} tr/m²</b> (khoảng ${lu.lo.toFixed(0)}–${lu.hi.toFixed(0)}, ${lu.n} căn) <button class="btn sm ghost" data-act="useLand" data-v="${lu.md.toFixed(1)}">Dùng</button></div>` : `<div class="note">Kho chưa có đất nền ở khu này để gợi ý giá đất. Anh nhập theo giá thị trường.</div>`}
<h3>Nhà trên đất</h3><div class="g2">${inp("san", "Tổng diện tích sàn (m²)")}<div><label>Kết cấu</label><select data-calc="ket">${opts(KETCAU.map(k => k[0]), c.ket)}</select></div>${inp("dgXD", "Đơn giá xây mới (triệu/m² sàn)")}${inp("namXay", "Năm xây", 'inputmode="numeric" placeholder="VD 2018"')}${inp("noiThat", "Nội thất để lại (triệu)")}<div><label>&nbsp;</label><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-calc="thangMay" ${c.thangMay ? "checked" : ""}>Có thang máy</label></div></div>
<h3>So với giá chào</h3><div class="g2">${inp("ask", "Giá chào (tỷ)")}${inp("thue", "Đang cho thuê (tr/tháng)")}</div>
<div class="est"><div>Giá trị ước tính</div><div class="big">${tot ? esc(ty(tot)) : "—"}</div>
<div>Đất ${esc(ty(vDat / 1000))}${vNha ? ` + nhà ${esc(ty(vNha / 1000))} (còn ${conLai}%${tuoi != null ? `, ${tuoi} năm tuổi` : ", chưa rõ năm xây"})` : ""}${vTM ? ` + thang máy ${esc(ty(vTM / 1000))}` : ""}${vNT ? ` + nội thất ${esc(ty(vNT / 1000))}` : ""}</div>
${ask && tot ? `<div style="margin-top:6px;font-weight:700" class="${ask > tot * 1.1 ? "st0" : ask < tot * 0.95 ? "st2" : ""}">Giá chào ${esc(ty(ask))}: ${ask > tot ? "cao hơn" : "thấp hơn"} ${Math.abs((ask - tot) / tot * 100).toFixed(0)}% so với giá trị ước tính${ask > tot * 1.1 ? " → còn thương lượng được" : ask < tot * 0.95 ? " → giá tốt, nên chốt nhanh" : " → sát giá trị"}</div>` : ""}
${dt && (ask || tot) ? `<div>Quy ra ${(((ask || tot) * 1000) / dt).toFixed(1)} tr/m² đất (đã gồm nhà)</div>` : ""}
${yl ? `<div>Lợi suất cho thuê ${yl.toFixed(1)}%/năm · hoàn vốn khoảng ${(100 / yl).toFixed(0)} năm</div>` : ""}</div>
<p class="note">Đơn giá xây mới là mức tham khảo (cấp 4 ≈ 4 tr/m², nhà phố BTCT ≈ 6,5–8 tr/m², cao cấp ≈ 11 tr/m²). Nhà khấu hao khoảng 2%/năm, còn tối thiểu 20%. Thang máy tính 450 triệu khi mới. Anh sửa số theo thực tế.</p>`;
}
function fbGroups() { try { return JSON.parse(localStorage.sohang_fb || "[]"); } catch (_) { return []; } }
function setFbGroups(g) { try { localStorage.sohang_fb = JSON.stringify(g); } catch (_) {} }
function fbText(l) {
  const tag = ["#nhadatquan9", "#thuduc", "#" + norm(l.ward).replace(/[^a-z0-9]/g, ""), l.type === "Đất nền" ? "#datnen" : "#nhapho", priceOf(l) ? (priceOf(l) < 5 ? "#duoi5ty" : priceOf(l) <= 10 ? "#5den10ty" : "#tren10ty") : ""].filter(Boolean).join(" ");
  return `🏡 BÁN ${String(l.type).toUpperCase()} ${String(l.ward).replace(" (cũ)", "").toUpperCase()} – ${ty(priceOf(l))}\n` + shareText(l).split("\n").map(x => "✅ " + x).join("\n") + "\n\n" + tag;
}
function viewFb() {
  const g = fbGroups();
  const m = me();
  return `<h3>Zalo, Facebook của anh</h3><p class="note">Lưu một lần. Mỗi khi bấm <b>Gửi khách</b> hay <b>Đăng Facebook</b>, cuối tin tự có dòng liên hệ kèm link Zalo và Facebook của anh để khách bấm vào là nhắn được ngay.</p>
<div class="g2"><div><label>Tên hiển thị</label><input id="meName" value="${esc(m.name || "")}" placeholder="VD: Em Thắng nhà đất"></div><div><label>SĐT / Zalo</label><input id="mePhone" value="${esc(m.phone || "")}" inputmode="tel"></div></div>
<label>Link Facebook của anh</label><input id="meFb" value="${esc(m.fb || "")}" placeholder="https://www.facebook.com/…"><button class="btn" style="margin-top:8px" data-act="meSave">Lưu</button>
${meLine() ? `<p class="note">Dòng sẽ gắn: ${esc(meLine())}</p>` : ""}
<h3>Nhóm Facebook hay đăng</h3><p class="note">Lưu các nhóm Facebook mua bán nhà đất anh hay đăng. Khi mở một căn và bấm <b>Đăng Facebook</b>, app soạn sẵn bài, chép vào bộ nhớ và hiện danh sách nhóm để anh bấm vào dán.</p>
${g.map((x, i) => `<div class="card" style="cursor:default"><div class="top" style="align-items:center"><div><div class="addr">${esc(x.name)}</div><div class="meta">${esc(x.url)}</div></div><div class="row"><a class="btn sm ghost" href="${esc(x.url)}" target="_blank" rel="noopener">Mở</a><button class="btn sm ghost" data-act="fbDel" data-v="${i}">Xoá</button></div></div></div>`).join("") || `<div class="empty"><b>Chưa có nhóm nào</b>Thêm link nhóm Facebook ở dưới.</div>`}
<h3>Thêm nhóm</h3><input id="fbName" placeholder="Tên nhóm, VD: Nhà đất Quận 9 chính chủ"><input id="fbUrl" placeholder="Link nhóm: https://www.facebook.com/groups/…" style="margin-top:8px"><button class="btn" style="margin-top:8px" data-act="fbAdd">Lưu nhóm</button>
<p class="note">Facebook không cho app khác tự đăng bài vào nhóm, nên anh bấm mở nhóm rồi dán bài (giữ ngón tay → Dán) và thêm ảnh từ máy.</p>`;
}
const sharePrep = {};
async function photoBlob(p) {
  if (p.path && p.path.startsWith("idb:")) return idbBlob(p.path);
  const u = photoUrl(p); if (!u) return null;
  const r = await fetch(u, u.startsWith("data:") || u.startsWith("blob:") ? undefined : { mode: "cors" }); return r.ok ? r.blob() : null;
}
function prepShare(l) {
  if (sharePrep[l.id]) return sharePrep[l.id].p;
  const sp = sharePrep[l.id] = { done: false, files: [], miss: 0 };
  sp.p = (async () => {
    for (const [i, p] of (l.photos || []).slice(0, 10).entries()) {
      try { const b = await photoBlob(p); if (b) sp.files.push(new File([b], `can-${i + 1}.jpg`, { type: b.type || "image/jpeg" })); else sp.miss++; } catch (_) { sp.miss++; }
    }
    sp.done = true; const b = $("#shareBtn"), info = $("#shareInfo"), sv = $("#saveBtn");
    if (b && b.dataset.id === l.id) { b.textContent = shareLabel(l); info.innerHTML = shareInfo(l); if (sv) sv.textContent = sp.files.length ? `Lưu ${sp.files.length} ảnh của căn vào máy` : "Lưu ảnh của căn vào máy"; }
  })();
  return sp.p;
}
const shareLabel = l => { const sp = sharePrep[l.id]; return !sp || !sp.done ? "Đang chuẩn bị ảnh…" : sp.files.length ? `Chia sẻ bài + ${sp.files.length} ảnh → Zalo / Facebook…` : "Chia sẻ bài → Zalo / Facebook…"; };
const shareInfo = l => { const sp = sharePrep[l.id]; if (sp && sp.done && !sp.files.length && sp.miss) return `<div class="warn">Ảnh của căn này vẫn nằm trên trang Chợ Tốt / Đại Thế Kỷ nên app chưa gửi kèm được. Cách nhanh: kéo xuống mục <b>Ảnh của căn</b>, <b>giữ ngón tay vào từng ảnh → Lưu vào Ảnh</b>. Hoặc nhập một lần các file <b>anh-tai-san-1</b> đến <b>7</b> em gửi (Công cụ → Dữ liệu → Chọn tệp) để lần sau bấm một nút là có ảnh.</div>`; return sp && sp.done && sp.miss ? (sp.files.length ? `${sp.files.length} ảnh đã sẵn sàng gửi kèm. ` : "") + `${sp.miss} ảnh còn lại đang ở trang gốc nên không gửi kèm được` + (sp.files.length ? "." : `: anh nhập các file <b>anh-tai-san</b> em gửi (Công cụ → Dữ liệu → Nhập), hoặc giữ ngón tay vào ảnh bên dưới → Lưu ảnh.`) : ""; };
function viewFbPost() {
  const l = find(L, sheet.id); if (!l) return null; const g = fbGroups(), txt = fbText(l);
  return `<h2>Đăng Facebook</h2><p class="note">Bài đã được chép vào bộ nhớ. Mở nhóm hoặc trang cá nhân, bấm “Viết gì đó…”, giữ ngón tay → <b>Dán</b>, rồi thêm ảnh.</p>
<div class="note">Dòng liên hệ cuối bài: <b>${esc(meLine().split("\n")[0])}</b> (sửa ở Công cụ → Zalo &amp; Facebook)</div><textarea id="fbTxt" style="min-height:220px">${esc(txt)}</textarea><button class="btn ghost" style="width:100%;margin-top:8px" data-act="copyTxt" data-v="${esc(txt)}">Chép lại bài</button>
<button class="btn" style="width:100%;margin-top:8px" data-act="shareFiles" data-id="${esc(l.id)}" id="shareBtn">${shareLabel(l)}</button><button class="btn ghost" style="width:100%;margin-top:8px" data-act="saveImgs" data-id="${esc(l.id)}" id="saveBtn">Lưu ảnh của căn vào máy</button><div class="note" id="shareInfo">${shareInfo(l)}</div>
<p class="note"><b>Cách chắc chắn nhất để có ảnh:</b> bấm <b>Lưu ảnh của căn vào máy</b> → chọn <b>Lưu hình ảnh</b> (ảnh vào thư viện Ảnh của iPhone) → mở Zalo/Facebook, dán bài rồi bấm biểu tượng ảnh chọn các ảnh vừa lưu.</p>
<p class="note">Bấm nút trên, chọn <b>Zalo</b> (gửi nhóm, bạn bè, hoặc <b>Nhật ký</b> nếu Zalo của anh có mục này) hay <b>Facebook</b>. Bài đã chép sẵn: nếu ô nội dung trống thì giữ ngón tay → <b>Dán</b>.<br>Đăng <b>Nhật ký Zalo</b> cách chắc chắn: mở Zalo → tab <b>Nhật ký</b> → <b>Hôm nay bạn thế nào?</b> → Dán → thêm ảnh từ máy.</p>
<h3>Mở để đăng</h3><div class="row"><a class="btn" href="https://www.facebook.com/" target="_blank" rel="noopener">Trang cá nhân</a>${g.map(x => `<a class="btn ghost" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.name)}</a>`).join("")}</div>
${g.length ? "" : `<p class="note">Lưu link các nhóm hay đăng ở <b>Công cụ → Facebook</b> để lần sau bấm một cái là mở.</p>`}
${(l.photos || []).length ? `<h3 id="fbPhotos">Ảnh của căn</h3>${photosView(l.photos)}<p class="note">Bấm vào ảnh → giữ ngón tay → Lưu ảnh, rồi chọn ảnh khi đăng.</p>` : ""}
<button class="btn ghost" style="width:100%;margin-top:10px" data-act="openL" data-id="${esc(l.id)}">← Quay lại căn</button>`;
}
function viewVal() {
  const a = num(val.area), sn = norm(val.street);
  const pool = L.filter(i => i.type === val.type && unit(i)), same = pool.filter(i => sn && norm(i.street) === sn);
  let comps = same.filter(i => i.alley === val.alley), basis = "cùng đường, cùng loại hẻm";
  if (comps.length < 2) { if (same.length >= 2) { comps = same; basis = "cùng đường"; } else { comps = pool.filter(i => i.ward === val.ward && i.alley === val.alley); basis = "cùng phường, cùng loại hẻm"; if (comps.length < 2) { comps = pool.filter(i => i.ward === val.ward); basis = "cùng phường"; } } }
  const U = comps.map(unit), md = median(U), lo = quant(U, .25), hi = quant(U, .75);
  return `<p class="note">Định giá theo phương pháp so sánh: lấy đơn giá/m² các căn tương tự trong kho (ưu tiên giá chốt), lấy khoảng giữa (25%–75%) để loại căn quá rẻ hoặc quá đắt.</p>
<div class="g2"><div><label>Tên đường</label><input data-val="street" value="${esc(val.street)}"></div><div><label>Diện tích m²</label><input data-val="area" inputmode="decimal" value="${esc(val.area)}"></div>
<div><label>Phường</label><select data-val="ward">${opts(WARDS, val.ward)}</select></div><div><label>Loại</label><select data-val="type">${opts(TYPES, val.type)}</select></div></div>
<label>Hẻm / mặt tiền</label><select data-val="alley">${opts(ALLEYS, val.alley)}</select>
${comps.length ? `<div class="est"><div>${a ? "Khoảng giá gợi ý" : "Đơn giá trung vị"}</div><div class="big">${a ? esc(ty(lo * a / 1000)) + " – " + esc(ty(hi * a / 1000)) : esc(md.toFixed(1)) + " tr/m²"}</div><div>Trung vị ${esc(md.toFixed(1))} tr/m²${a ? " → " + esc(ty(md * a / 1000)) : ""} · ${comps.length} căn ${basis}</div></div>
${comps.length < 4 ? `<div class="warn">Mới có ${comps.length} căn so sánh, chỉ nên tham khảo.</div>` : ""}
<div class="scroll"><table><thead><tr><th>Địa chỉ</th><th>m²</th><th>Giá</th><th>tr/m²</th><th>Hẻm</th></tr></thead><tbody>${comps.slice(0, 40).map(i => `<tr data-act="openL" data-id="${esc(i.id)}" style="cursor:pointer"><td>${esc(String(i.addr || i.street).slice(0, 26))}</td><td>${esc(i.area)}</td><td>${esc(ty(priceOf(i)))}${num(i.deal) ? "" : "*"}</td><td>${esc(unit(i).toFixed(1))}</td><td>${esc(i.alley)}</td></tr>`).join("")}</tbody></table></div><p class="note">* giá chào, chưa phải giá chốt.</p>`
      : `<div class="empty"><b>Chưa đủ hàng để so sánh</b>Cần có căn ${esc(val.type.toLowerCase())} ở ${esc(val.ward)} có giá và diện tích.</div>`}
<p class="note">Kiểm tra thêm: quy hoạch tại <a href="https://thongtinquyhoach.hochiminhcity.gov.vn" target="_blank" rel="noopener">thongtinquyhoach.hochiminhcity.gov.vn</a>, lộ giới hẻm, nở hậu hay tóp hậu.</p>`;
}
function viewStat() {
  const rows = [];
  for (const w of WARDS) for (const t of TYPES) { const g = L.filter(l => l.ward === w && l.type === t && l.status !== "Ngưng"); if (!g.length) continue; const U = g.map(unit).filter(Boolean); rows.push([w, t, g.length, g.filter(l => l.status === "Đang bán").length, median(U), quant(U, .25), quant(U, .75)]); }
  const rated = L.filter(l => avgRate(l.rate)), sp = S.filter(s => s.surveyDate);
  return `<div class="kpis"><div class="kpi"><b>${L.filter(l => l.status === "Đang bán").length}</b><span>căn đang bán</span></div><div class="kpi"><b>${rated.length}</b><span>căn đã khảo sát</span></div><div class="kpi"><b>${sp.length}/${S.length}</b><span>điểm đã khảo sát</span></div><div class="kpi"><b>${customers().length}</b><span>khách hàng</span></div></div>
<h3>Mặt bằng giá theo phường (triệu/m²)</h3><div class="scroll"><table><thead><tr><th>Phường</th><th>Loại</th><th>Số căn</th><th>Đang bán</th><th>Trung vị</th><th>Khoảng giữa</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${r[2]}</td><td>${r[3]}</td><td><b>${r[4] ? r[4].toFixed(1) : "—"}</b></td><td>${r[5] ? r[5].toFixed(0) + "–" + r[6].toFixed(0) : "—"}</td></tr>`).join("")}</tbody></table></div>
<p class="note">Tính từ giá chốt (nếu có) hoặc giá chào của các căn trong kho. Giá chào thường cao hơn giá giao dịch thật.</p>`;
}
function viewData() {
  return `<h3>Nhập dữ liệu</h3><p class="note">Chọn file .json (ví dụ file dữ liệu cũ em gửi). Căn đã có trong app sẽ được bỏ qua, giữ nguyên đánh giá, ảnh, nhật ký của anh.</p>
<input type="file" id="importFile" accept=".json,application/json">
<details class="paste"><summary>Hoặc dán danh sách tin (chữ bắt đầu bằng { … ) từ Claude trên máy tính</summary><textarea id="importText" placeholder='{"listings":[ … ]}'></textarea><div class="row"><button class="btn sm" data-act="importPaste">Nhập danh sách</button><button class="btn sm ghost" data-act="importClip">Dán từ bộ nhớ rồi nhập</button></div></details>
<div class="note" id="importMsg">${esc(importMsg)}</div>
<h3>Tra quy hoạch hàng loạt (qua máy tính)</h3><p class="note">App chỉ lấy <b>${gisList().length} căn có vị trí chuẩn</b> (đã khảo sát, ghim lại, hoặc có toạ độ sổ). Ghim theo tin rao lệch 50–300 m sẽ tra nhầm thửa bên cạnh nên không đưa vào.</p>
<ol class="note" style="padding-left:18px;margin:4px 0"><li>Bấm <b>Xuất danh sách căn cần tra GIS</b> → lưu file, gửi sang máy tính (Zalo My Documents).</li><li>Bấm <b>Chép lệnh cho Claude máy tính</b> → mở phiên Claude <b>Local</b> trên máy tính, dán lệnh, kèm file.</li><li>Claude máy tính tra xong cho file <b>ket-qua-gis.json</b> → gửi về điện thoại → nhập ở ô “Nhập dữ liệu” phía trên.</li></ol>
<div class="row"><button class="btn ghost" data-act="gisExport">Xuất danh sách căn cần tra GIS</button><button class="btn ghost" data-act="gisPrompt">Chép lệnh cho Claude máy tính</button></div>
<h3>Xuất dữ liệu</h3><div class="row"><button class="btn ghost" data-act="exportCsv">Xuất Excel (CSV)</button><button class="btn ghost" data-act="exportKml">Xuất Google My Maps (KML)</button><button class="btn ghost" data-act="exportJson">Sao lưu (JSON)</button></div>
<h3>Cập nhật app</h3><p class="note">Bản đang dùng: <b>${APP_VER}</b>. Bấm nút dưới để tải bản mới nhất (dữ liệu giữ nguyên).</p><button class="btn ghost" data-act="appReload">Cập nhật app ngay</button>
<h3>Tài khoản</h3><p class="note">${esc(user && user.email)}${store.kind === "local" ? " · chưa đồng bộ, chỉ lưu trên máy này" : " · dữ liệu đồng bộ trên mọi máy anh đăng nhập"}</p>
${store.kind !== "local" ? `<button class="btn ghost" data-act="logout">Đăng xuất</button>` : ""}`;
}

/* ---------- Bảng trượt (chi tiết / sửa) ---------- */
function openSheet(s) { sheet = s; $("#sheet").hidden = false; renderSheet(); $(".sheet-in").scrollTop = 0; }
function closeSheet() { if (draft && draft._new) draft._new.forEach(p => store.delPhoto(p.path)); sheet = null; draft = null; $("#sheet").hidden = true; }
function renderSheet() {
  if (!sheet) return;
  const box = $(".sheet-in"), st = box.scrollTop;
  const html = sheet.kind === "L" ? detailL() : sheet.kind === "S" ? detailS() : sheet.kind === "C" ? detailC() : sheet.kind === "P" ? detailP() : sheet.kind === "editL" ? formL() : sheet.kind === "editS" ? formS() : sheet.kind === "editC" ? formC() : sheet.kind === "chooser" ? chooser() : sheet.kind === "QS" ? viewQS() : sheet.kind === "RT" ? viewRoute() : sheet.kind === "QH" ? viewQH() : sheet.kind === "FB" ? viewFbPost() : "";
  if (html == null) { closeSheet(); return; }
  $("#sheetBody").innerHTML = html; box.scrollTop = st;
}
const find = (arr, id) => arr.find(x => x.id === id);
function photosView(ph, hideCol) { return (ph || []).length ? `<div class="photos">${ph.map((p, i) => `<div class="photo"><a data-act="ext" href="${esc(photoUrl(p))}" target="_blank" rel="noopener"><img src="${esc(photoUrl(p))}" alt="" loading="lazy"></a>${hideCol ? `<button type="button" title="Bỏ ảnh này (VD ảnh có mặt người)" aria-label="Bỏ ảnh" data-act="hidePhoto" data-col="${hideCol}" data-i="${i}">✕</button>` : ""}</div>`).join("")}</div>${hideCol ? `<p class="note">Ảnh có mặt môi giới, người lạ: bấm ✕ để bỏ.</p>` : ""}` : ""; }
function photosEdit(ph) {
  return `<div class="photos">${(ph || []).map((p, i) => `<div class="photo"><img src="${esc(photoUrl(p))}" alt="" data-act="coverPhoto" data-i="${i}">${i === 0 ? `<span class="cover">Ảnh bìa</span>` : ""}<button type="button" data-act="delPhoto" data-i="${i}" aria-label="Xoá ảnh">✕</button></div>`).join("")}<label class="addphoto">＋ Thêm ảnh<input type="file" accept="image/*" multiple hidden data-act="addPhotos"></label></div><div class="note" id="photoMsg">Bấm vào ảnh để chọn làm ảnh bìa.</div>`;
}
function starsUI(crit, rate) {
  const a = avgRate(rate);
  return crit.map(([k, t]) => `<div class="crit"><span>${t}</span><div class="stars">${[1, 2, 3, 4, 5].map(n => `<button type="button" aria-label="${t} ${n} sao" data-act="rate" data-v="${k}:${n}" class="${((rate || {})[k] || 0) >= n ? "on" : ""}">★</button>`).join("")}</div></div>`).join("") + `<div class="note" style="margin-top:6px">Trung bình: <span class="score">${a ? "★ " + a.toFixed(1) : "chưa chấm"}</span> · bấm lại sao đang chọn để bỏ</div>`;
}
function logsView(logs, kind) {
  const L2 = [...(logs || [])].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  return `<h3>Nhật ký</h3>
<div class="g2"><div><select id="logKind">${opts(LOGK, kind === "C" ? "Gọi điện" : "Khảo sát")}</select></div><div><input type="date" id="logDate" value="${today()}"></div></div>
${kind === "L" && customers().length ? `<select id="logCust" style="margin-top:8px"><option value="">— Khách đi cùng (nếu dẫn khách) —</option>${customers().map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("")}</select>` : ""}
<textarea id="logNote" placeholder="${kind === "C" ? "Khách phản hồi, nhu cầu thay đổi…" : "Kết quả, nhận xét, giá thương lượng được…"}" style="margin-top:8px;min-height:64px"></textarea>
<button class="btn sm" data-act="addLog" style="margin-top:6px">Thêm vào nhật ký</button>
${L2.map(g => `<div class="log"><b>${esc(fmtD(g.date))} · ${esc(g.kind)}</b>${g.with ? ` · ${esc(g.with)}` : ""}<div>${esc(g.note)}</div></div>`).join("") || `<p class="note">Chưa có nhật ký.</p>`}`;
}
function detailL() {
  const l = find(L, sheet.id); if (!l) return null;
  const u = unit(l), m = wardMed(l), a = avgRate(l.rate), owner = l.ownerId ? find(C, l.ownerId) : null;
  const facts = [["Diện tích", l.area ? l.area + " m²" : ""], ["Kích thước", l.w ? `${l.w} × ${l.l || "?"} m` : ""], ["Số tầng", l.floors], ["Hướng", l.dir], ["Đường vào", l.alley], ["Pháp lý", l.legal], ["Giá chào", num(l.ask) ? ty(num(l.ask)) : ""], ["Giá chốt", num(l.deal) ? ty(num(l.deal)) : ""], ["Đơn giá", u ? u.toFixed(1) + " tr/m²" : ""], ["Trung bình khu vực", m ? m.toFixed(1) + " tr/m²" : ""], ["Tiện ích", l.amen], ["Nguồn", l.src], ["Đặc điểm", [...featsOf(l)].join(", ")], ["Phòng ngủ / WC", l.pn || l.wc ? `${l.pn || "?"} PN · ${l.wc || "?"} WC` : ""], ["Năm xây", l.namXay], ["Đường trước nhà", l.ngang2 ? l.ngang2 + " m" : ""],
    ["Cho thuê", num(l.thue) ? `${l.thue} tr/tháng${yieldOf(l) ? ` (lợi suất ${yieldOf(l).toFixed(1)}%/năm)` : ""}` : ""],
    ["Tờ / thửa", l.soTo || l.soThua ? `Tờ ${l.soTo || "?"}, thửa ${l.soThua || "?"}` : ""], ["DT trên sổ", l.dtSo ? l.dtSo + " m²" : ""], ["Đất ở (thổ cư)", l.dtOdt ? l.dtOdt + " m²" : ""], ["DT sàn XD", l.dtSan ? l.dtSan + " m²" : ""],
    ["Mục đích SD", l.mucDich], ["Thời hạn", l.thoiHan], ["Nguồn gốc", l.nguonGoc], ["Địa chỉ trên sổ", l.soAddr], ["Số seri sổ", l.soSeri], ["Quy hoạch", l.quyHoach], ["Chức năng SDĐ", l.chucNang], ["Lộ giới", l.loGioi ? l.loGioi + " m" : ""]].filter(f => f[1]);
  const fit = customers().filter(c => matches(c).some(x => x.id === l.id));
  return `<span class="tag st${Math.max(0, STATUS.indexOf(l.status))}">${esc(l.status)}</span><h2 style="margin-top:6px">${esc(l.addr || l.street || "Căn chưa có địa chỉ")}</h2><div class="meta">${esc(l.ward)} · ${esc(l.type)}</div>
${photosView(l.photos, "listings")}
<div class="row" style="margin-top:12px"><button class="btn" data-act="editL">Sửa</button><a class="btn ghost" href="${esc(directions(l))}" target="_blank" rel="noopener">Chỉ đường</a>${l.lat != null ? `<a class="btn ghost" href="${esc(streetView(l))}" target="_blank" rel="noopener">Street View</a>` : ""}<button class="btn ghost" data-act="showOnMap" data-id="${esc(l.id)}">Xem trên bản đồ</button><button class="btn ghost" data-act="shareL">Gửi khách</button><button class="btn ghost" data-act="quyHoach">Tra quy hoạch</button><button class="btn ghost" data-act="calcL">Tính giá</button><button class="btn ghost" data-act="fbL">Đăng Facebook</button>${srcLinks(l, "btn ghost")}${okUrl(l.fbPost) ? `<a class="btn ghost" href="${esc(l.fbPost)}" target="_blank" rel="noopener">Bài Facebook</a>` : ""}</div>
<div class="row" style="margin-top:6px;flex-wrap:wrap">${l.status === "Đang bán" || l.status === "Đã cọc" ? `<button class="btn sm ghost" data-act="stSet" data-v="Đã bán">✓ Đã bán</button><button class="btn sm ghost" data-act="stSet" data-v="Ngưng">Chủ ngưng bán</button>${l.status === "Đang bán" ? `<button class="btn sm ghost" data-act="stSet" data-v="Đã cọc">Đã cọc</button>` : ""}` : `<span class="note" style="align-self:center">Trạng thái: <b>${esc(l.status)}</b></span><button class="btn sm ghost" data-act="stSet" data-v="Đang bán">Bán lại</button>`}<button class="btn sm ghost" data-act="delL" style="color:#c0392b">🗑 Xoá hẳn</button></div>
<div class="scroll"><table>${facts.map(f => `<tr><th>${f[0]}</th><td style="white-space:normal">${esc(f[1])}</td></tr>`).join("")}</table></div>
${aroundBlock(l)}
${buildBlock(l)}
${mocBlock(l)}
${plBlock(l)}
${qaBlock(l)}
<h3>Đầu chủ</h3>${(g => `<div class="note"><b class="${g.label === "Có thể chủ nhà" ? "st2" : g.label === "Môi giới" ? "st0" : ""}">Người đăng: ${esc(g.label)}</b> · ${esc(g.why.join("; ") || "chưa đủ dấu hiệu")}</div>`)(posterOf(l))}<div>${esc(l.owner || "Chưa có tên")} ${l.ownerType ? `<span class="tag">${esc(l.ownerType)}</span>` : ""}${owner ? ` <a href="#" data-act="openP" data-id="${esc(owner.id)}">Xem trong danh bạ</a>` : ""}</div><div class="contact">${contactBtns(l, "listings")}${srcLinks(l, "btn sm ghost")}</div>
<h3>Đánh giá khảo sát ${a ? `<span class="score">★ ${a.toFixed(1)}</span>` : ""}</h3>${a ? CRIT.filter(([k]) => l.rate[k]).map(([k, t]) => `<div class="crit"><span>${t}</span><span class="score">${"★".repeat(l.rate[k])}</span></div>`).join("") : `<p class="note">Chưa chấm điểm. Bấm “Sửa” để chấm sau khi đi xem.</p>`}${l.rateNote ? `<p>${esc(l.rateNote)}</p>` : ""}
${similarBlock(l)}
${fit.length ? `<h3>Khách đang tìm căn như này (${fit.length})</h3>${fit.map(c => `<div class="card" data-act="openC" data-id="${esc(c.id)}"><b>${esc(c.name)}</b><div class="meta">${needText(c)}</div></div>`).join("")}` : ""}
${videoBlock(l)}
${l.notes ? `<h3>Ghi chú</h3><p style="white-space:pre-wrap">${esc(l.notes)}</p>` : ""}
${logsView(l.logs, "L")}`;
}
function detailS() {
  const s = find(S, sheet.id); if (!s) return null; const a = avgRate(s.rate);
  const near = s.lat != null ? L.filter(l => l.lat != null && dist(l, s) < 600 && l.status === "Đang bán") : [];
  return `<span class="tag">${esc(s.kind)}</span><h2 style="margin-top:6px">${esc(s.name || "Điểm khảo sát")}</h2><div class="meta">${esc(s.ward)}${s.surveyDate ? " · khảo sát " + esc(fmtD(s.surveyDate)) : ""}</div>
${s.approx ? `<div class="warn">Vị trí gần đúng. Khi tới nơi, bấm Sửa → “Lấy GPS” để cập nhật.</div>` : ""}
${photosView(s.photos, "spots")}
<div class="row" style="margin-top:12px"><button class="btn" data-act="editS">Sửa / đánh giá</button><a class="btn ghost" href="${esc(directions(s))}" target="_blank" rel="noopener">Chỉ đường</a>${s.lat != null ? `<a class="btn ghost" href="${esc(streetView(s))}" target="_blank" rel="noopener">Street View</a>` : ""}<button class="btn ghost" data-act="showOnMap" data-id="${esc(s.id)}">Xem trên bản đồ</button></div>
<h3>Đánh giá ${a ? `<span class="score">★ ${a.toFixed(1)}</span>` : ""}</h3>${a ? SCRIT.filter(([k]) => s.rate[k]).map(([k, t]) => `<div class="crit"><span>${t}</span><span class="score">${"★".repeat(s.rate[k])}</span></div>`).join("") : `<p class="note">Chưa chấm điểm.</p>`}${s.rateNote ? `<p>${esc(s.rateNote)}</p>` : ""}
${near.length ? `<h3>Căn đang bán trong bán kính 600 m (${near.length})</h3>${near.slice(0, 10).map(lCard).join("")}` : ""}
${logsView(s.logs, "S")}`;
}
function dist(a, b) { const R = 6371000, r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lng - a.lng) * r, x = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); }
function detailC() {
  const c = find(C, sheet.id); if (!c) return null; const M = matches(c), sent = new Set(c.sent || []);
  return `<span class="tag">${esc(c.stage || "Mới")}</span><h2 style="margin-top:6px">${esc(c.name || "Khách hàng")}</h2><div class="meta">${needText(c)}</div>
<div class="contact">${contactBtns(c, "contacts")}<button class="btn sm ghost" data-act="editC">Sửa</button></div>
<label>Giai đoạn</label><div class="chips">${STAGES.map(s => `<button class="chip ${(c.stage || "Mới") === s ? "on" : ""}" data-act="setStage" data-v="${esc(s)}">${esc(s)}</button>`).join("")}</div>
<label>Hẹn liên hệ lại</label><input type="date" value="${esc(c.nextDate || "")}" data-act="setNext">
${c.notes ? `<p style="white-space:pre-wrap">${esc(c.notes)}</p>` : ""}
<h3>Căn phù hợp (${M.length})</h3><p class="note">Xếp theo điểm khảo sát và mức rẻ so với khu vực. Căn đã gửi được đánh dấu.</p>
${M.length ? M.slice(0, 30).map(l => `${lCard(l)}<div class="row" style="margin:-4px 0 12px">${sent.has(l.id) ? `<span class="tag st2">Đã gửi</span>` : ""}<button class="btn sm ghost" data-act="sendTo" data-id="${esc(l.id)}">Gửi Zalo</button><button class="btn sm ghost" data-act="viewed" data-id="${esc(l.id)}">Đã dẫn xem</button></div>`).join("") : `<div class="empty"><b>Chưa có căn phù hợp</b>Thử nới ngân sách hoặc thêm phường.</div>`}
${logsView(c.logs, "C")}`;
}
function detailP() {
  const c = find(C, sheet.id); if (!c) return null; const own = ownedBy(c);
  return `<span class="tag">${esc(c.role)}</span><h2 style="margin-top:6px">${esc(c.name || "Chưa có tên")}</h2><div class="meta">${esc(c.area || "")}</div>
<div class="contact">${contactBtns(c, "contacts")}<button class="btn sm ghost" data-act="editC">Sửa</button></div>
${c.notes ? `<p style="white-space:pre-wrap">${esc(c.notes)}</p>` : ""}
<h3>Căn của người này (${own.length})</h3>${own.map(lCard).join("") || `<p class="note">Chưa có căn nào gắn với số điện thoại này.</p>`}
${logsView(c.logs, "C")}`;
}
function chooser() {
  return `<h2>Ghim gì tại đây?</h2><p class="note">${draft && draft.lat != null ? `Tọa độ ${(+draft.lat).toFixed(6)}, ${(+draft.lng).toFixed(6)}` : ""}</p>
<button class="btn" style="width:100%;margin-top:8px" data-act="chooseL">Căn nhà / lô đất đang bán</button>
<button class="btn ghost" style="width:100%;margin-top:10px" data-act="chooseS">Điểm khảo sát (khu vực, tuyến đường, tiện ích)</button>`;
}
const blankL = () => ({ addr: "", street: "", ward: WARDS[0], type: TYPES[0], area: "", w: "", l: "", floors: "", dir: "", alley: ALLEYS[1], legal: LEGAL[0], ask: "", deal: "", status: STATUS[0], src: SRC[0], link: "", owner: "", phone: "", ownerType: OWNER[0], fb: "", lat: null, lng: null, photos: [], notes: "", amen: "", rate: {}, rateNote: "", surveyDate: "", logs: [] });
const blankS = () => ({ name: "", kind: SPOTK[0], ward: WARDS[0], lat: null, lng: null, rate: {}, rateNote: "", surveyDate: "", photos: [], logs: [] });
const blankC = role => ({ name: "", role, phone: "", fb: "", area: "", notes: "", stage: "Mới", source: CSRC[0], needWards: [], needType: "Bất kỳ", budgetMin: "", budgetMax: "", areaMin: "", nextDate: "", logs: [], sent: [] });
const f = (k, label, extra = "") => `<div><label>${label}</label><input data-f="${k}" value="${esc(draft[k])}" ${extra}></div>`;
const sel = (k, label, list) => `<div><label>${label}</label><select data-f="${k}">${opts(list, draft[k])}</select></div>`;
function locBlock() {
  const ctrl = `<div class="row" style="margin-top:6px"><button type="button" class="btn sm ghost" data-act="useGps">Lấy GPS chỗ đang đứng</button><button type="button" class="btn sm ghost" data-act="pickOnMap">Chọn trên bản đồ</button></div>
<input data-act="pasteLoc" placeholder="Hoặc dán link / tọa độ Google Maps" style="margin-top:8px">`;
  return draft.lat != null
    ? `<details class="loc"><summary><span id="locMsg">📍 Đã ghim: ${(+draft.lat).toFixed(6)}, ${(+draft.lng).toFixed(6)}</span> · <u>đổi vị trí</u></summary>${ctrl}</details>`
    : `<label>Vị trí trên bản đồ</label><div class="note" id="locMsg">Chưa ghim vị trí</div>${ctrl}`;
}
function guessWard(d) {
  if (d.lat == null) return null;
  const near = L.filter(x => x.lat != null && x.ward && x.ward !== "Khác").map(x => [dist(x, d), x.ward]).filter(x => x[0] < 1500).sort((a, b) => a[0] - b[0]).slice(0, 7);
  if (!near.length) return null; const c = {}; near.forEach(([, w]) => c[w] = (c[w] || 0) + 1);
  return Object.entries(c).sort((a, b) => b[1] - a[1])[0][0];
}
let openSecs = new Set();
document.addEventListener("toggle", e => { const d = e.target; if (d.dataset && d.dataset.sec) d.open ? openSecs.add(d.dataset.sec) : openSecs.delete(d.dataset.sec); }, true);
const pick = (k, list, cur) => `<div class="chips pick">${list.filter(Boolean).map(v => `<button type="button" class="chip ${cur === v ? "on" : ""}" data-act="pick" data-k="${k}" data-v="${esc(v)}">${esc(v)}</button>`).join("")}</div>`;
const has = (d, ks) => ks.some(k => d[k] && String(d[k]).trim() && d[k] !== "Khác");
function formL() {
  const d = draft, dup = L.filter(x => x.id !== sheet.id && ((phoneN(d.phone).length > 8 && phoneN(x.phone) === phoneN(d.phone) && norm(x.addr) === norm(d.addr)) || (norm(d.addr).length > 8 && norm(x.addr) === norm(d.addr))));
  if (!sheet.id && !d._wardSet) { d._wardSet = true; const w = guessWard(d); if (w) d.ward = w; }
  const fs = new Set(d.feats || []);
  return `<h2>${sheet.id ? "Sửa căn" : "Thêm căn"}</h2>
${dup.length ? `<div class="warn">Có thể trùng: ${dup.map(x => esc(x.addr)).join("; ")}</div>` : ""}
${photosEdit(d.photos)}
${locBlock()}
<div class="g3">${f("ask", "Giá chào (tỷ)", 'inputmode="decimal"')}${f("area", "Diện tích m²", 'inputmode="decimal"')}${f("floors", "Số tầng", 'inputmode="decimal"')}${f("w", "Ngang (m)", 'inputmode="decimal"')}${f("l", "Dài (m)", 'inputmode="decimal"')}${f("phone", "SĐT đầu chủ", 'inputmode="tel"')}</div>
<label>Loại</label>${pick("type", TYPES, d.type)}
<label>Đường vào</label>${pick("alley", ALLEYS, d.alley)}
<label>Pháp lý</label>${pick("legal", LEGAL, d.legal)}
<label>Hướng</label>${pick("dir", DIRS, d.dir)}
<label>Đặc điểm</label><div class="chips pick">${FEATS.map(x => `<button type="button" class="chip ${fs.has(x) ? "on" : ""}" data-act="pickFeat" data-v="${esc(x)}">${esc(x)}</button>`).join("")}</div>
<div class="g2">${f("addr", "Địa chỉ", 'placeholder="Số nhà, hẻm, đường"')}${sel("ward", "Phường", WARDS)}</div>
<label>Người bán</label>${pick("ownerType", OWNER, d.ownerType)}
<label>Chấm điểm khảo sát</label><div id="starBox">${starsUI(CRIT, d.rate)}</div>
<label>Ghi chú</label><textarea data-f="notes" placeholder="Hiện trạng, điểm cộng, điểm trừ, khả năng thương lượng…">${esc(d.notes)}</textarea>
<div class="row" style="margin:14px 0 6px"><button class="btn" data-act="saveL">Lưu</button><button class="btn ghost" data-act="cancelEdit">Huỷ</button></div>

<p class="note" style="margin-top:14px">Các mục dưới không bắt buộc, bấm vào để mở khi cần.</p>
<details class="more" data-sec="chitiet" ${openSecs.has("chitiet") || has(d, ["deal", "pn", "wc", "namXay", "thue", "amen", "owner", "fb", "link", "fbPost", "street"]) ? "open" : ""}><summary>Thêm chi tiết: giá chốt, phòng ngủ, cho thuê, đầu chủ, link…</summary>
<div class="g3">${f("deal", "Giá chốt (tỷ)", 'inputmode="decimal"')}${f("pn", "Phòng ngủ", 'inputmode="numeric"')}${f("wc", "WC", 'inputmode="numeric"')}${f("namXay", "Năm xây", 'inputmode="numeric"')}${f("thue", "Cho thuê (tr/tháng)", 'inputmode="decimal"')}${f("ngang2", "Đường trước nhà (m)", 'inputmode="decimal"')}</div>
<div class="g2">${sel("status", "Trạng thái", STATUS)}${sel("src", "Nguồn", SRC)}${f("street", "Tên đường (để định giá)")}${f("owner", "Tên đầu chủ")}</div>
${f("amen", "Tiện ích xung quanh", 'placeholder="Gần chợ, trường, Vinhomes…"')}
<div class="g2">${f("fb", "Facebook đầu chủ")}${f("link", "Link tin gốc")}</div>${f("fbPost", "Link bài Facebook")}
</details>
<details class="more" data-sec="so" ${openSecs.has("so") || has(d, ["soTo", "soThua", "dtSo", "dtOdt", "mucDich"]) ? "open" : ""}><summary>Thông tin sổ: tờ, thửa, thổ cư… (dán chữ từ sổ)</summary>
<p class="note">Chụp trang sổ có phần “Thửa đất”. iPhone: mở ảnh, giữ ngón tay vào chữ → <b>Chọn tất cả → Sao chép</b>. Android: <b>Google Ống kính → Văn bản → Sao chép</b>. Dán vào ô dưới. App không lưu tên, CCCD của chủ sổ.</p><label class="btn" style="width:100%;margin:6px 0 8px;text-align:center">📷 Chụp / chọn ảnh sổ, app tự đọc<input type="file" accept="image/*" multiple hidden data-act="ocrSo"></label><p class="note">Chụp thẳng, đủ sáng các trang có <b>Thửa đất</b> và <b>sơ đồ, bảng toạ độ</b> (chọn nhiều ảnh cùng lúc được). App đọc chữ ngay trên máy, ảnh sổ không lưu và không gửi đi đâu. Có bảng toạ độ thì app tự ghim đúng vị trí thửa đất để tra GIS.</p><textarea id="soBox" placeholder="Hoặc dán chữ trên sổ vào đây"></textarea><div class="row"><button type="button" class="btn sm" data-act="parseSo">Tự điền thông tin sổ</button><button type="button" class="btn sm ghost" data-act="soClip">Dán từ bộ nhớ</button></div><div class="note" id="soMsg"></div>
<div class="g3">${f("soTo", "Tờ số", 'inputmode="numeric"')}${f("soThua", "Thửa số", 'inputmode="numeric"')}${f("dtSo", "DT trên sổ m²", 'inputmode="decimal"')}${f("dtOdt", "Thổ cư m²", 'inputmode="decimal"')}${f("dtSan", "DT sàn m²", 'inputmode="decimal"')}${f("soSeri", "Seri sổ")}</div>
${f("soAddr", "Địa chỉ trên sổ")}${f("mucDich", "Mục đích sử dụng")}<div class="g2">${f("thoiHan", "Thời hạn")}${f("nguonGoc", "Nguồn gốc")}</div>
</details>
${plForm(d)}
<details class="more" data-sec="qh" ${openSecs.has("qh") || has(d, ["quyHoach", "chucNang", "oPho", "loGioi", "tangGIS", "mdGIS", "hsdGIS"]) ? "open" : ""}><summary>Quy hoạch & chỉ tiêu xây dựng (từ trang GIS)</summary>
${f("quyHoach", "Kết quả tra quy hoạch", 'placeholder="VD: Đất ở hiện hữu, lộ giới 12m…"')}
<div class="g3">${sel("chucNang", "Chức năng SDĐ", CHUCNANG)}${f("oPho", "Ô phố (VD 8.1.OH.5)")}${f("loGioi", "Lộ giới (m)", 'inputmode="decimal"')}${f("luiTruoc", "Lùi trước (m)", 'inputmode="decimal"')}${f("tangGIS", "Tầng cao tối đa", 'inputmode="numeric"')}${f("mdGIS", "Mật độ tối đa %", 'inputmode="decimal"')}${f("hsdGIS", "Hệ số SDĐ", 'inputmode="decimal"')}${f("chieuCao", "Chiều cao tối đa (m)", 'inputmode="decimal"')}${f("luiSau", "Lùi sau (m)", 'inputmode="decimal"')}${f("dtXD", "DT xây dựng (m²)", 'inputmode="decimal"')}${f("tangTT", "Số tầng xây được", 'inputmode="numeric"')}${f("sanTT", "Tổng DT sàn (m²)", 'inputmode="decimal"')}</div>
</details>
<details class="more" data-sec="nx" ${openSecs.has("nx") || has(d, ["surveyDate", "rateNote"]) ? "open" : ""}><summary>Nhận xét khảo sát chi tiết</summary>
<label>Ngày khảo sát</label><input type="date" data-f="surveyDate" value="${esc(d.surveyDate)}">
<label>Nhận xét</label><textarea data-f="rateNote" placeholder="Thực tế so với tin, điểm cộng, điểm trừ…">${esc(d.rateNote)}</textarea>
</details>
<div class="row" style="margin-top:16px"><button class="btn" data-act="saveL">Lưu</button><button class="btn ghost" data-act="cancelEdit">Huỷ</button>${sheet.id ? `<button class="btn ghost" data-act="delItem">Xoá căn</button>` : ""}</div>`;
}
function formS() {
  const d = draft;
  return `<h2>${sheet.id ? "Sửa điểm khảo sát" : "Điểm khảo sát mới"}</h2>
<h3>Ảnh</h3>${photosEdit(d.photos)}${locBlock()}
${f("name", "Tên điểm", 'placeholder="VD: Hẻm 20 Đỗ Xuân Hợp"')}<div class="g2">${sel("kind", "Loại điểm", SPOTK)}${sel("ward", "Phường", WARDS)}</div>
<h3>Đánh giá</h3><label>Ngày khảo sát</label><input type="date" data-f="surveyDate" value="${esc(d.surveyDate)}">
<div id="starBox" style="margin-top:8px">${starsUI(SCRIT, d.rate)}</div>
<label>Nhận xét</label><textarea data-f="rateNote" placeholder="Đường xá, ngập nước, dân cư, mặt bằng giá…">${esc(d.rateNote)}</textarea>
<div class="row" style="margin-top:16px"><button class="btn" data-act="saveS">Lưu</button><button class="btn ghost" data-act="cancelEdit">Huỷ</button>${sheet.id ? `<button class="btn ghost" data-act="delItem">Xoá điểm</button>` : ""}</div>`;
}
function formC() {
  const d = draft, cust = d.role === "Khách hàng";
  return `<h2>${sheet.id ? "Sửa" : "Thêm"} ${cust ? "khách hàng" : "liên hệ"}</h2>
<div class="g2">${f("name", "Tên")}${cust ? sel("source", "Nguồn khách", CSRC) : sel("role", "Vai trò", ROLES)}${f("phone", "SĐT (dùng cho Zalo)", 'inputmode="tel"')}${f("fb", "Link Facebook")}</div>
${cust ? `<h3>Nhu cầu</h3><label>Khu vực muốn mua</label><div class="checks">${WARDS.slice(0, 5).map(w => `<label><input type="checkbox" data-fw="${esc(w)}" ${(d.needWards || []).includes(w) ? "checked" : ""}>${esc(w)}</label>`).join("")}</div>
<div class="g2">${sel("needType", "Loại", ["Bất kỳ", ...TYPES])}${f("areaMin", "Diện tích tối thiểu m²", 'inputmode="decimal"')}${f("budgetMin", "Ngân sách từ (tỷ)", 'inputmode="decimal"')}${f("budgetMax", "Đến (tỷ)", 'inputmode="decimal"')}</div>` : f("area", "Khu vực hoạt động", 'placeholder="VD: Phước Long B, Đỗ Xuân Hợp"')}
<label>Ghi chú</label><textarea data-f="notes" placeholder="${cust ? "Mục đích mua, yêu cầu riêng, người quyết định…" : "Chuyên loại hàng gì, phí hợp tác, độ tin cậy…"}">${esc(d.notes)}</textarea>
<div class="row" style="margin-top:16px"><button class="btn" data-act="saveC">Lưu</button><button class="btn ghost" data-act="cancelEdit">Huỷ</button>${sheet.id ? `<button class="btn ghost" data-act="delItem">Xoá</button>` : ""}</div>`;
}


/* ---------- Đọc tin đăng dán vào (Đại Thế Kỷ, Zalo, Facebook…) ---------- */
function parsePost(raw) {
  const t = String(raw || ""), n = norm(t), d = blankL();
  const dec = x => parseFloat(String(x).replace(",", "."));
  let m;
  if ((m = t.match(/(\d+(?:[.,]\d+)?)\s*(?:tỷ|ty|tỉ)\s*(\d{1,3})?/i))) d.ask = String(+(dec(m[1]) + (m[2] ? +m[2] / (m[2].length === 1 ? 10 : m[2].length === 2 ? 100 : 1000) : 0)).toFixed(3));
  else if ((m = t.match(/(\d{3,4})\s*(?:triệu|tr)\b/i))) d.ask = String(+m[1] / 1000);
  if ((m = t.match(/(\d+(?:[.,]\d+)?)\s*(?:m2|m²|㎡|mét vuông)/i))) d.area = String(dec(m[1]));
  if ((m = t.match(/(\d+(?:[.,]\d+)?)\s*m?\s*[x×*]\s*(\d+(?:[.,]\d+)?)/i))) { d.w = String(dec(m[1])); d.l = String(dec(m[2])); if (!d.area) d.area = String(+(dec(m[1]) * dec(m[2])).toFixed(1)); }
  if ((m = n.match(/(\d+)\s*(?:lau|tang)/))) d.floors = String(+m[1] + (/tret/.test(n) && /lau/.test(m[0]) ? 1 : 0));
  else if (/tret|cap 4/.test(n)) d.floors = "1";
  if ((m = t.match(/(?:\+?84|0)[\s.]?\d{2,3}[\s.]?\d{3}[\s.]?\d{3,4}/))) d.phone = phoneN(m[0]);
  if ((m = t.match(/https?:\/\/\S+/))) { const u = m[0].replace(/[),.]+$/, ""); if (/facebook\.com|fb\.com/.test(u)) d.fb = u; else d.link = u; }
  d.legal = /so hong rieng|shr\b/.test(n) ? "Sổ hồng riêng" : /so hong|so do|co so/.test(n) ? (/so do/.test(n) ? "Sổ đỏ" : "Sổ hồng riêng") : /so chung/.test(n) ? "Sổ chung" : /vi bang/.test(n) ? "Vi bằng" : /dang lam so|cho so/.test(n) ? "Đang làm sổ" : "Khác";
  d.alley = /mat tien|mt duong|mat duong/.test(n) ? "Mặt tiền" : /hem xe hoi|hxh|oto|o to|xe hoi/.test(n) ? "Hẻm xe hơi" : /hem xe may|hxm/.test(n) ? "Hẻm xe máy" : /hem/.test(n) ? "Hẻm 3–5m" : "Chưa rõ";
  d.type = /can ho|chung cu|apartment/.test(n) ? "Căn hộ" : /dat nen|ban dat|lo dat|\bdat\b|\bnen\b/.test(n) && !/nha/.test(n.slice(0, 80)) ? "Đất nền" : "Nhà phố";
  for (const w of WARDS) if (w !== "Khác" && n.includes(norm(w).replace(" (cu)", ""))) { d.ward = w; break; }
  if (/\bplb\b/.test(n)) d.ward = "Phước Long B"; else if (/\bpla\b/.test(n)) d.ward = "Phước Long A";
  for (const k of DIRS.slice(1).sort((a, b) => b.length - a.length)) if (n.includes("huong " + norm(k))) { d.dir = k; break; }
  const known = [...new Set(["Đỗ Xuân Hợp", "Dương Đình Hội", "Tây Hòa", "Đình Phong Phú", "Lã Xuân Oai", "Nguyễn Duy Trinh", "Lò Lu", "Trường Lưu", "Long Thuận", "Bưng Ông Thoàn", "Nguyễn Xiển", "Liên Phường", "Đồng Văn Cống", "Phước Thiện", "Võ Chí Công", "Hồ Bá Phấn", "Man Thiện", "Lê Văn Việt", "Tăng Nhơn Phú", "Ích Thạnh", "Nguyễn Văn Tăng", "Long Phước", "Gò Cát", "Phú Hữu", "Đường số 1", ...L.map(l => l.street).filter(x => x && x.length > 4)])].sort((a, b) => b.length - a.length);
  d.street = known.find(k => n.includes(norm(k))) || "";
  if (!d.street && (m = t.match(/(?:[Đđ]ường|ĐƯỜNG|[Mm]ặt tiền|MẶT TIỀN)\s+((?:[A-ZĐÂĂÊÔƠƯÀ-ỹ][\p{Ll}̀-ͯ]*\s?){1,4})/u))) d.street = m[1].trim();
  m = t.match(/(?:số nhà|số|hẻm|hxh)\s*(\d+[\w/]*)/i);
  d.addr = d.street ? (m ? `${m[0]} ${d.street}` : `Đường ${d.street}`) : "";
  const loc = parseLoc(t); if (loc) { d.lat = loc.lat; d.lng = loc.lng; }
  const am = ["chợ", "trường", "bệnh viện", "vinhomes", "công viên", "siêu thị", "metro", "vành đai", "cao tốc", "khu công nghệ cao", "đại học"].filter(k => n.includes(norm(k)));
  d.amen = am.map(k => k[0].toUpperCase() + k.slice(1)).join(", ");
  d.src = /daitheky|dai the ky/.test(n) ? "Đại Thế Kỷ" : /zalo/.test(n) ? "Zalo" : /facebook|fb\.com/.test(n) ? "Facebook" : /chotot|cho tot/.test(n) ? "Chợ Tốt" : "Đại Thế Kỷ";
  d.ownerType = /chinh chu|cc ban|chu nha/.test(n) ? "Chính chủ" : "Chưa rõ";
  if ((m = n.match(/(\d+)\s*(?:pn|phong ngu)/))) d.pn = m[1];
  if ((m = n.match(/(\d+)\s*(?:wc|toilet|ve sinh)/))) d.wc = m[1];
  if ((m = n.match(/(?:cho thue|thu nhap|dong tien|hd thue|hop dong thue)[^\d]{0,25}(\d+(?:[.,]\d+)?)\s*(?:tr|trieu)/))) d.thue = String(dec(m[1]));
  if (/facebook\.com|fb\.com/.test(n) && d.fb && /\/(posts|groups|permalink|share)\//.test(d.fb)) { d.fbPost = d.fb; d.fb = ""; }
  d.feats = [...featsOf({ ...d, notes: t })];
  d.notes = t.trim().slice(0, 3000);
  return d;
}
/* Đọc chữ chép từ ảnh giấy chứng nhận (sổ hồng/sổ đỏ). Không lấy tên, CCCD, địa chỉ thường trú của chủ. */
function parseSo(raw) {
  const t = raw.replace(/\r/g, "").replace(/[ \t]+/g, " "), o = {};
  const nb = v => v && v.replace(/\.(?=\d{3}\b)/g, "").replace(",", ".");
  const m = (re, i = 1) => { const x = t.match(re); return x ? x[i].trim() : ""; };
  const at = Math.max(0, t.search(/th[ửu]a\s*đ[ấa]t\s*s[ốo]/i));
  const land = t.slice(at);
  o.soThua = m(/th[ửu]a\s*đ[ấa]t\s*s[ốo]\s*[:.]?\s*(\d+)/i);
  o.soTo = m(/t[ờo]\s*b[ảa]n\s*đ[ồo]\s*(?:s[ốo])?\s*[:.]?\s*(\d+)/i);
  const ad = land.match(/đ[ịi]a\s*ch[ỉi]\s*(?:th[ửu]a\s*đ[ấa]t)?\s*[:.]\s*([^\n]+(?:\n(?![a-zđ]\)|[A-ZĐ][^\n]{0,25}:)[^\n]+)?)/i);
  if (ad) o.soAddr = ad[1].replace(/\s*\n\s*/g, " ").replace(/[;.]\s*$/, "").trim();
  o.dtSo = nb(m(/di[ệe]n\s*t[íi]ch\s*(?:th[ửu]a\s*đ[ấa]t)?\s*[:.]?\s*([\d.,]+)\s*m/i));
  const md = land.match(/(?:m[ụu]c\s*đ[íi]ch\s*s[ửu]\s*d[ụu]ng|lo[ạa]i\s*đ[ấa]t)\s*[:.]?\s*([\s\S]*?)(?=\n\s*(?:[a-zđ]\)|th[ờo]i\s*h[ạa]n|ngu[ồo]n\s*g[ốo]c|h[ìi]nh\s*th[ứu]c)|$)/i);
  if (md) o.mucDich = md[1].replace(/\s*\n\s*/g, " ").trim().slice(0, 200);
  const od = t.match(/đ[ấa]t\s*[ởo]\s*(?:t[ạa]i\s*đ[ôo]\s*th[ịi]|t[ạa]i\s*n[ôo]ng\s*th[ôo]n|\(?ODT\)?|\(?ONT\)?)?[^\d\n]{0,15}?([\d.,]+)\s*m/i);
  if (od) o.dtOdt = nb(od[1]);
  o.thoiHan = m(/th[ờo]i\s*h[ạa]n\s*(?:s[ửu]\s*d[ụu]ng)?\s*[:.]?\s*([^\n]+)/i).slice(0, 120);
  o.nguonGoc = m(/ngu[ồo]n\s*g[ốo]c\s*(?:s[ửu]\s*d[ụu]ng)?\s*[:.]?\s*([^\n]+)/i).slice(0, 160);
  o.dtSan = nb(m(/di[ệe]n\s*t[íi]ch\s*s[àa]n\s*[:.]?\s*([\d.,]+)\s*m/i));
  const fl = m(/s[ốo]\s*t[ầa]ng\s*[:.]?\s*(\d+)/i);
  o.soSeri = m(/\b([A-Z]{2}\s?\d{6,8})\b/);
  const ht = m(/h[ìi]nh\s*th[ứu]c\s*s[ửu]\s*d[ụu]ng\s*[:.]?\s*(s[ửu]\s*d[ụu]ng\s*(?:ri[êe]ng|chung))/i);
  if (/chung/i.test(ht)) o.hinhThuc = "Sổ chung (đồng sử dụng, nhiều người tên trên sổ)"; else if (/ri[êe]ng/i.test(ht)) o.hinhThuc = "Sổ riêng, 1 thửa";
  const codes = [...t.matchAll(/\b(ODT|ONT|CLN|HNK|LUK|LUC|BHK|NTS|TMD|SKC|RSX)\b[^\d\n]{0,25}?([\d.,]+)\s*m/g)].map(x => `${x[1]} ${nb(x[2])}`);
  if (codes.length) o.maDat = [...new Set(codes)].join("; ");
  const hasO = /\b(ODT|ONT)\b|đ[ấa]t\s*[ởo]/i.test(o.mucDich || t), hasN = /\b(CLN|HNK|LUK|LUC|BHK|NTS|RSX)\b|tr[ồo]ng\s*c[âa]y|n[ôo]ng\s*nghi[ệe]p|tr[ồo]ng\s*l[úu]a/i.test(o.mucDich || "");
  if (hasO && hasN) o.loaiDat = "Đất ở + đất nông nghiệp"; else if (hasO && o.mucDich) o.loaiDat = "Toàn bộ đất ở (ODT/ONT)"; else if (hasN) o.loaiDat = "Toàn bộ đất nông nghiệp (CLN, HNK, LUK…)";
  const tc = [...t.matchAll(/(x[óo]a\s*(?:đ[ăa]ng\s*k[ýy]\s*)?th[ếe]\s*ch[ấa]p|gi[ảa]i\s*ch[ấa]p)|th[ếe]\s*ch[ấa]p\s*(?:b[ằa]ng\s*quy[ềe]n[^\n]{0,40})?t[ạa]i\s*(ng[âa]n\s*h[àa]ng[^\n,;.]{0,50})/gi)];
  if (tc.length) { const last = tc[tc.length - 1]; if (last[1]) o.theChap = "Đã xoá thế chấp (có ghi trên sổ)"; else { o.theChap = "Đang thế chấp ngân hàng"; o.nganHang = last[2].replace(/\s+/g, " ").replace(/\s+(theo|h[ồo]\s*s[ơo]|s[ốo]|ng[àa]y)\b.*$/i, "").trim(); } }
  for (const k of Object.keys(o)) if (!o[k]) delete o[k];
  if (fl) o._floors = fl;
  return o;
}
function applySo(text) {
  const o = parseSo(text), d = draft, got = [];
  const names = { soTo: "tờ", soThua: "thửa", dtSo: "diện tích", dtOdt: "đất ở", soAddr: "địa chỉ", mucDich: "mục đích", thoiHan: "thời hạn", nguonGoc: "nguồn gốc", dtSan: "DT sàn", soSeri: "seri", hinhThuc: "sổ riêng/chung", maDat: "loại đất", loaiDat: "đất ở/nông nghiệp", theChap: "thế chấp", nganHang: "ngân hàng" };
  for (const [k, v] of Object.entries(o)) if (names[k]) { d[k] = v; got.push(names[k]); }
  if (o.dtSo && !num(d.area)) d.area = o.dtSo;
  if (o._floors && !num(d.floors)) d.floors = o._floors;
  if (o.soAddr) { const w = WARDS.slice(0, 5).find(w => norm(o.soAddr).includes(norm(w.replace(" (cũ)", "")))); if (w) d.ward = w; if (!d.addr) d.addr = o.soAddr; }
  if (/s[ổo]\s*h[ồo]ng|quy[ềe]n\s*s[ởo]\s*h[ữu]u\s*nh[àa]/i.test(text) && d.legal === "Khác") d.legal = "Sổ hồng riêng";
  const pts = parseSoPts(text);
  if (pts.length >= 3) {
    d.soPts = pts; const c = ptsCenter(pts), w = fromVN2000(c.x, c.y), A = ptsArea(pts);
    got.push(`${pts.length} góc toạ độ (DT theo toạ độ ≈ ${A.toFixed(1)} m²)`);
    if (d.lat == null || dist({ lat: +d.lat, lng: +d.lng }, w) < 30 || confirm(`Toạ độ trên sổ cách ghim hiện tại ${Math.round(dist({ lat: +d.lat, lng: +d.lng }, w))} m. Dời ghim về đúng vị trí thửa đất theo sổ?`)) { d.lat = +w.lat.toFixed(6); d.lng = +w.lng.toFixed(6); d.approx = false; got.push("đã ghim theo toạ độ sổ"); }
  }
  renderSheet();
  const msg = $("#soMsg"); if (msg) msg.textContent = got.length ? "Đã điền: " + got.join(", ") + ". Anh kiểm tra lại cho đúng." : "Chưa đọc được. Anh chép phần có chữ “Thửa đất số”, “Tờ bản đồ số”.";
  openSecs.add("so");
}
/* ---------- Ước tính xây dựng ----------
   Nguồn đã đối chiếu (file anh Thắng gửi 16/12/2026):
   - HSSDĐ cơ bản theo lộ giới: Quy định quản lý QH phân khu 5–8 TP Thủ Đức, Điều 3 mục 3.1
     (QĐQL-PK5 tr.6–7; PK6 tr.6; PK7 tr.8; PK8 tr.6–7): L ≥ 30 m: 6,0 · 16–30 m: 5,0 · 6–16 m: 4,0 · < 6 m: 3,0.
   - Tầng cao, chiều cao, HSSDĐ từng ô phố: Phụ lục 1 các QĐQL (file qh-opho.js).
   - Nhà ở riêng lẻ không vượt HSSDĐ, chiều cao, tầng cao cơ bản của lô (QĐQL mục 3).
   - Mật độ: các QĐQL ghi "tuân thủ QCXDVN" → dùng bảng mật độ lô nhà ở riêng lẻ của QCVN 01:2021/BXD, nội suy.
   - TANG_LG (hẻm < 3,5 m → 3 tầng; lộ giới ≥ 16 m → 6 tầng) là mốc tham khảo cũ, CHƯA có trong file gốc anh gửi
     (phần thân Quy chế QĐ 81/2026 chưa có). Có bản gốc thì sửa lại. */
const CHUCNANG = ["", "Đất ở hiện hữu", "Đất ở mới", "Đất hỗn hợp", "Đất cây xanh", "Đất giao thông", "Đất công trình công cộng", "Khác"];
const MD_TABLE = [[90, 100], [100, 90], [200, 70], [300, 60], [500, 50], [1000, 40]];
const TANG_LG = [[0, 3.5, 3], [3.5, 16, null], [16, Infinity, 6]];
const hsLG = lg => lg >= 30 ? 6 : lg >= 16 ? 5 : lg >= 6 ? 4 : 3;
const CN_OP = { OH: "nhóm nhà ở hiện trạng", OD: "nhóm nhà ở quy hoạch", OV: "nhà ở kết hợp kinh tế vườn", HH: "đất hỗn hợp", CX: "cây xanh", XD: "cây xanh / mặt nước", MN: "trường mầm non", TH: "trường tiểu học", CS: "trường THCS", PT: "trường THPT", YT: "y tế", VH: "văn hoá", TD: "thể dục thể thao", DV: "dịch vụ", CC: "công cộng", HC: "hành chính", TG: "tôn giáo", CD: "công trình đầu mối", DT: "dịch vụ đô thị", BX: "bến xe", P: "bãi đậu xe", KT: "hạ tầng kỹ thuật", TT: "trung tâm", DL: "du lịch", LC: "lâu dài", BV: "bệnh viện", SR: "sông rạch", XC: "cây xanh hành lang tuyến điện / đường sắt", HO: "hồ ao", AN: "an ninh", QP: "quốc phòng" };
/* "8.1.OH.05", "8.1 OH 5", "7.1.5-OH" → "8.1.OH.5" */
function opKey(raw) {
  const s = String(raw || "").toUpperCase().replace(/\s+/g, ".").replace(/\.+/g, ".");
  let m = s.match(/([5-8])\.(\d{1,2})\.([A-Z]{1,3})\.?0*(\d{1,3}[A-Z]?)\b/);
  if (m) return `${m[1]}.${m[2]}.${m[3]}.${m[4]}`;
  m = s.match(/([5-8])(?:\.(\d{1,2}))?-([A-Z]{1,3})-0*(\d{1,3}[A-Z]?)\b/);
  if (m) return `${m[1]}.${m[2] || 0}.${m[3]}.${m[4]}`;
  m = s.match(/([5-8])\.(\d{1,2})\.0*(\d{1,3}[A-Z]?)-([A-Z]{1,3})\b/);
  return m ? `${m[1]}.${m[2]}.${m[4]}.${m[3]}` : "";
}
/* GIS nhiều khi chỉ ghi đơn vị ở, VD "8.6" (phân khu 8, đơn vị ở 6) */
const dvoKey = raw => { const m = String(raw || "").trim().match(/^([5-8])\s*\.\s*(\d{1,2})$/); return m ? `${m[1]}.${m[2]}` : ""; };
function dvoInfo(d) {
  const ks = Object.keys(OPHO).filter(k => k.startsWith(d + ".") && /\.(OH|OD)\./.test(k)); if (!ks.length) return null;
  const rg = i => { const a = ks.map(k => OPHO[k][i]).filter(x => x != null); return a.length ? (Math.min(...a) === Math.max(...a) ? String(Math.min(...a)) : `${Math.min(...a)}–${Math.max(...a)}`).replace(/\./g, ",") : "?"; };
  return { k: d, partial: true, pk: d[0], n: ks.length, tang: rg(0), hs: rg(2) };
}
function opInfo(raw) {
  const k = opKey(raw), v = k && OPHO[k]; if (!v) { const d = dvoKey(raw); return d ? dvoInfo(d) : null; }
  const cn = k.split(".")[2];
  return { k, tang: v[0], cao: v[1], hs: v[2], tr: v[3], dt: v[4], note: v[5] || "", parts: v[6] || [], hh: HH2[k], cn, cnTen: CN_OP[cn] || cn, o: /^(OH|OD|OV|HH)$/.test(cn), pk: k[0] };
}
/* ---------- Công cụ → Quy hoạch: tra ô phố, máy tính HSSDĐ (theo QĐQL phân khu 5–8 mục 3.1–3.3) ---------- */
let QHT = { q: "", cn: "", lg: "", ud: 0, ga: "", hai: false };
const opCode = k => { const [p, d, cn, n] = k.split("."); if (d === "0") return `${p}-${cn}-${n}`; return p === "7" ? `${p}.${d}.${n}-${cn}` : p === "5" ? `${p}.${d}.${cn}.${/^\d$/.test(n) ? "0" + n : n}` : `${p}.${d}-${cn}-${n}`; };
function opSearch(q, cn) {
  const raw = String(q || "").trim(); if (!raw) return [];
  const ex = opKey(raw), d = dvoKey(raw), Q = raw.toUpperCase().replace(/\s+/g, "");
  let ks = Object.keys(OPHO);
  ks = ex ? ks.filter(k => k === ex) : d ? ks.filter(k => k.startsWith(d + ".")) : ks.filter(k => k.includes(Q) || opCode(k).includes(Q));
  if (cn) ks = ks.filter(k => k.split(".")[2] === cn);
  const nk = k => k.split(".").map(x => /^\d+$/.test(x) ? x.padStart(3, "0") : x).join(".");
  return ks.sort((a, b) => nk(a) < nk(b) ? -1 : 1);
}
const hsCoBan = L => L >= 30 ? 6 : L >= 16 ? 5 : L >= 6 ? 4 : 3;
function hsTod(L, ga) {
  if (ga == null || isNaN(ga)) return null;
  if (ga <= 200 && L >= 30) return 12.8; if (ga <= 200 && L >= 16) return 10;
  if (ga > 200 && ga <= 400 && L >= 30) return 10; if (ga > 200 && ga <= 400 && L >= 16) return 8;
  if (ga > 400 && ga <= 800 && L >= 30) return 8; return null;
}
const vn = x => String(x).replace(".", ",");
function qhtOut() {
  const hits = opSearch(QHT.q, QHT.cn), n = 60;
  const t1 = !QHT.q.trim() ? `<p class="note">Gõ ký hiệu ô (VD 8.6.OH.5, 7.10.11-HH, 5.3.OD.19) hoặc đơn vị ở (VD 8.6, 7.10) để xem cả đơn vị ở.</p>`
    : !hits.length ? `<div class="warn">Không thấy ô “${esc(QHT.q)}” trong bảng phân khu 5–8. PK6, PK8 bản gốc chỉ đánh số thứ tự trong từng chức năng của đơn vị ở, nên ghi dạng 8.11-DV-2 hoặc 8.11.DV.2.</div>`
    : `<div class="scroll"><table><tr><th>Ô phố</th><th>Chức năng</th><th>DT (ha)</th><th>Tầng</th><th>Cao (m)</th><th>HSSDĐ</th><th>Nguồn</th></tr>${hits.slice(0, n).map(k => { const v = OPHO[k], cn = k.split(".")[2], h = HH2[k], sub = [v[5], ...(v[6] || []).map(p => `${p[0]}: ${p[1] ?? "—"} tầng, cao ${p[2] ?? "—"} m, HSSDĐ ${p[3] != null ? vn(p[3]) : "—"}${p[4] != null ? `, ${vn(p[4])} ha` : ""}`), h && `Cơ cấu đất (Phụ lục 2, tr.${h[2]}): ${h[1]}`].filter(Boolean); return `<tr><td><b>${esc(opCode(k))}</b></td><td style="white-space:normal">${esc(CN_OP[cn] || cn)}${cn === "HH" ? " (phần nhà ở)" : ""}</td><td>${v[4] != null ? vn(v[4]) : "—"}</td><td>${v[0] ?? "—"}</td><td>${v[1] ?? "—"}</td><td>${v[2] != null ? vn(v[2]) : "—"}</td><td>PK${k[0]} tr.${esc(v[3])}</td></tr>${sub.length ? `<tr><td></td><td colspan="6" class="note" style="white-space:normal">${sub.map(esc).join("<br>")}</td></tr>` : ""}`; }).join("")}</table></div><p class="note">${hits.length} ô${hits.length > n ? ` (hiện ${n})` : ""}. PK6, PK8 bản gốc không có mã ô riêng: số cuối là số thứ tự trong bảng của chức năng đó. Ô hỗn hợp (HH): dòng chính là phần nhà ở, bên dưới là các phần khác và cơ cấu đất theo Phụ lục 2.</p>`;
  const L = num(QHT.lg); let t2 = `<p class="note">Nhập lộ giới để tính.</p>`;
  if (L) {
    const V = hsCoBan(L), ud = +QHT.ud || 0, bonus = Math.min(ud * Math.min(1, 0.25 * V), 2), tod = hsTod(L, QHT.ga === "" ? null : num(QHT.ga));
    t2 = `<div class="scroll"><table><tr><th>HSSDĐ cơ bản (V)</th><td><b>${vn(V)}</b> (lộ giới ${vn(L)} m)</td></tr>${ud ? `<tr><th>Cộng ưu đãi</th><td>${ud} điều kiện × min(1,0; 0,25×V) = <b>+${vn(+bonus.toFixed(2))}</b> → <b>${vn(+(V + bonus).toFixed(2))}</b></td></tr>` : ""}${tod != null ? `<tr><th>Trần gần ga (${vn(num(QHT.ga))} m)</th><td><b>${vn(tod)}</b>, chỉ khi lô vuông vắn ≥ 1.000 m², công trình độc lập</td></tr>` : QHT.ga !== "" ? `<tr><th>Trần gần ga</th><td>Không thuộc trường hợp trong bảng (mục 3.3)</td></tr>` : ""}${QHT.hai && L >= 20 ? `<tr><th>Giáp ≥ 2 đường ≥ 20 m</th><td>Trần <b>8,0</b> (mục 3.3)</td></tr>` : ""}</table></div>
${ud ? `<p class="note">Chiều cao cộng thêm tính trung bình 4,0 m/tầng. Đường chưa đầu tư hoàn chỉnh theo lộ giới thì không được cộng ưu đãi.</p>` : ""}`;
  }
  return `<h3>Kết quả ô phố</h3>${t1}<h3>Hệ số sử dụng đất</h3>${t2}`;
}
function viewQHT() {
  const cns = ["", "OH", "OD", "OV", "HH", "CX", "XD", "MN", "TH", "CS", "PT", "YT", "VH", "TD", "DV", "CC", "HC", "TG"];
  return `<p class="note">Chỉ tiêu QH phân khu 1/2000 số 5, 6, 7, 8 (TP Thủ Đức, Q9 cũ), chép từ Quy định quản lý kèm QĐ 8252–8255/QĐ-UBND. Mỗi số có trang PDF để đối chiếu bản gốc. Số liệu đọc từ bản scan: việc quan trọng thì kiểm tra lại trang gốc.</p>
<h3>Tra ô phố</h3><div class="g2"><div><label>Ký hiệu ô / đơn vị ở</label><input data-qht="q" value="${esc(QHT.q)}" placeholder="VD 8.6.OH.5 hoặc 7.10"></div><div><label>Chức năng</label><select data-qht="cn">${cns.map(c => `<option value="${c}" ${QHT.cn === c ? "selected" : ""}>${c ? c + " – " + (CN_OP[c] || c) : "Tất cả"}</option>`).join("")}</select></div></div>
<h3>Máy tính hệ số sử dụng đất</h3><div class="g2"><div><label>Lộ giới (m)</label><input data-qht="lg" inputmode="decimal" value="${esc(QHT.lg)}"></div><div><label>Cách ga metro (m, nếu có)</label><input data-qht="ga" inputmode="decimal" value="${esc(QHT.ga)}"></div>
<div><label>Số điều kiện ưu đãi đạt</label><select data-qht="ud">${[0, 1, 2, 3, 4].map(i => `<option ${+QHT.ud === i ? "selected" : ""}>${i}</option>`).join("")}</select></div><div><label>&nbsp;</label><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-qht="hai" ${QHT.hai ? "checked" : ""}>Giáp ≥ 2 đường</label></div></div>
<details class="more"><summary>4 điều kiện ưu đãi (mục 3.2)</summary><p class="note">a) Không gian mở công cộng ≥ 30% diện tích lô · b) Kết nối trực tiếp ga metro / ga đường sắt / trạm xe buýt · c) Bảo tồn công trình kiến trúc có giá trị · d) Lô vuông vắn, ≥ 1.000 m², công trình độc lập. Mỗi điều kiện cộng min(1,0; 0,25×V), tổng ưu đãi ≤ 2,0. Nhà phố thông thường hầu như không đạt.</p></details>
<div id="qhtOut">${qhtOut()}</div>
<h3>Quy tắc chung (QĐQL mục 3)</h3><p class="note">Lộ giới ≥ 30 m: 6,0 · 16–30 m: 5,0 · 6–16 m: 4,0 · dưới 6 m: 3,0. Lô giáp nhiều đường: lấy đường lớn nếu bề rộng lô tại ranh lộ giới đường lớn ≥ 3,0 m, không thì theo đường hệ số thấp. Nhà ở riêng lẻ không vượt HSSDĐ, chiều cao, tầng cao cơ bản của lô. Nguồn: QĐQL-PK5 tr.6–9; PK6 tr.6–8; PK7 tr.8–10; PK8 tr.6–8.</p>
<div class="warn">Tài liệu <b>không có</b>: bảng lộ giới → số tầng / chiều cao / khoảng lùi; mật độ theo diện tích lô; quy định lô nhỏ, hẹp, hẻm dưới 3,5 m. Các QĐQL chỉ ghi mật độ “tuân thủ QCXDVN”, khoảng lùi “theo thuyết minh và bản vẽ đồ án”. Phần thân Quy chế QĐ 81/2026 có các bảng này nhưng chưa có file.</div>`;
}
function mdMax(S) {
  if (S <= MD_TABLE[0][0]) return MD_TABLE[0][1];
  for (let i = 1; i < MD_TABLE.length; i++) { const [a, ma] = MD_TABLE[i - 1], [b, mb] = MD_TABLE[i]; if (S <= b) return ma + (mb - ma) * (S - a) / (b - a); }
  return MD_TABLE[MD_TABLE.length - 1][1];
}
function buildCalc(l) {
  const S = num(l.dtSo) || num(l.area); if (!S) return null;
  const W = num(l.w), D = num(l.l), lui = num(l.luiTruoc) || 0, luiS = num(l.luiSau) || 0, lg = num(l.loGioi), odt = num(l.dtOdt);
  const op0 = opInfo(l.oPho), op = op0 && !op0.partial ? op0 : null;
  const why = [], warn = [];
  if (l.oPho && !op0) warn.push(`Không thấy ô phố “${l.oPho}” trong bảng QH 1/2000 phân khu 5–8. Anh ghi dạng 8.1.OH.5 (phân khu.đơn vị ở.chức năng.số ô).`);
  if (op0 && op0.partial) why.push(`GIS chỉ ghi đơn vị ở ${op0.k} (QH phân khu số ${op0.pk}), chưa rõ số ô. Các ô nhà ở trong đơn vị ở này: tầng cao ${op0.tang}, HSSDĐ ${op0.hs} (QĐQL-PK${op0.pk}, Phụ lục 1). App dùng tầng cao, hệ số GIS trả về; muốn chính xác anh xem số ô trên bản đồ GIS rồi gõ đủ, VD ${op0.k}.OH.5.`);
  if (op) why.push(`Ô phố ${op.k} (${op.cnTen}, QH phân khu số ${op.pk}): tầng cao ${op.tang ?? "không khống chế"}${op.cao ? `, cao ${op.cao} m` : ""}${op.hs != null ? `, HSSDĐ ${String(op.hs).replace(".", ",")}` : ""} (QĐQL-PK${op.pk}, Phụ lục 1 tr.${op.tr}).`);
  if (op && op.hh) why.push(`Ô hỗn hợp ${opCode(op.k)}: cơ cấu đất ${op.hh[1]} (QĐQL-PK${op.pk}, Phụ lục 2 tr.${op.hh[2]}).`);
  if (op && op.note) why.push(`Ghi chú bản gốc: ${op.note}.`);
  const hMax = num(l.chieuCao) || (op && op.cao) || 0;
  let md = mdMax(S); why.push(`Mật độ tối đa theo diện tích lô ${S} m²: ${md.toFixed(0)}% (QCVN 01:2021, các QĐQL phân khu dẫn chiếu).`);
  if (num(l.mdGIS) && num(l.mdGIS) < md) { md = num(l.mdGIS); why.push(`Quy hoạch khống chế mật độ ${md}%.`); }
  let foot = S * md / 100;
  if (W && D && (lui || luiS)) { const f2 = W * Math.max(0, D - lui - luiS); if (f2 < foot) { foot = f2; why.push(`Trừ khoảng lùi${lui ? ` trước ${lui} m` : ""}${luiS ? ` sau ${luiS} m` : ""}: còn ${W} × ${(D - lui - luiS).toFixed(1)} m.`); } }
  if (num(l.dtXD)) { foot = num(l.dtXD); why.push(`Diện tích xây dựng anh nhập: ${foot} m².`); }
  /* Hệ số sử dụng đất: lấy số nhỏ nhất trong (lộ giới, ô phố, GIS) */
  const hsC = [];
  if (lg) hsC.push([hsLG(lg), `lộ giới ${lg} m`]);
  if (op && op.hs != null) hsC.push([op.hs, `ô phố ${op.k}`]);
  if (num(l.hsdGIS)) hsC.push([num(l.hsdGIS), "GIS / anh nhập"]);
  const hsMin = hsC.length ? hsC.reduce((a, b) => b[0] < a[0] ? b : a) : null, hs = hsMin && hsMin[0];
  if (hsMin) why.push(`Hệ số SDĐ áp dụng ${String(hs).replace(".", ",")} (theo ${hsMin[1]}${lg && hsMin[1].startsWith("lộ") ? "; QĐQL phân khu mục 3.1: L ≥ 30 m: 6 · 16–30 m: 5 · 6–16 m: 4 · < 6 m: 3" : ""}) → tổng sàn tối đa ${(hs * S).toFixed(0)} m².`);
  /* Tầng: nhỏ nhất trong (mốc lộ giới tham khảo, ô phố, GIS), rồi giới hạn theo hệ số và chiều cao */
  let tang = null, src = "";
  const band = lg ? TANG_LG.find(([a, b]) => lg >= a && lg < b) : null;
  if (band && band[2]) { tang = band[2]; src = `lộ giới ${lg} m (mốc tham khảo)`; }
  if (op && op.tang && (!tang || op.tang < tang)) { tang = op.tang; src = `ô phố ${op.k}`; }
  if (num(l.tangGIS) && (!tang || num(l.tangGIS) < tang)) { tang = num(l.tangGIS); src = "quy hoạch (GIS / anh nhập)"; }
  if (tang) why.push(`Tầng cao tối đa ${tang} tầng (theo ${src}).`);
  if (hs && foot) { const t2 = Math.max(1, Math.floor(hs * S / foot + 1e-9)); if (!tang || t2 < tang) { tang = t2; why.push(`Hệ số SDĐ ${String(hs).replace(".", ",")} cho tối đa ${t2} tầng phủ kín ${foot.toFixed(0)} m².`); } }
  if (tang && hMax) { const t3 = Math.max(1, Math.floor((hMax - 3.8) / 3.4) + 1); if (t3 < tang) { tang = t3; why.push(`Chiều cao tối đa ${hMax} m (tầng trệt ~3,8 m, tầng trên ~3,4 m) cho ${t3} tầng.`); } }
  if (!tang) warn.push("Chưa có lộ giới, ô phố hay tầng cao theo GIS nên chưa tính được số tầng.");
  if (num(l.tangTT)) { tang = num(l.tangTT); why.push(`Số tầng anh nhập: ${tang} tầng.`); }
  let san = tang ? foot * tang : null;
  if (san && hs && !num(l.tangTT) && san > hs * S) san = hs * S;
  if (num(l.sanTT)) { san = num(l.sanTT); why.push(`Tổng diện tích sàn anh nhập: ${san} m².`); }
  if (san && hs && san > hs * S + 1) warn.push(`Tổng sàn ${san.toFixed(0)} m² vượt hệ số SDĐ ${String(hs).replace(".", ",")} (tối đa ${(hs * S).toFixed(0)} m²): cần giấy phép / ưu đãi mới được.`);
  const cao = num(l.chieuCao) || (tang ? +(3.8 + (tang - 1) * 3.4).toFixed(1) : null);
  if (op && !op.o) warn.push(`Ô phố ${op.k} là đất ${op.cnTen}, không phải đất nhóm nhà ở: nhà riêng lẻ thường không được xây mới, chỉ sửa chữa, cải tạo. Hỏi kỹ trước khi tư vấn khách.`);
  if (lg && lg < 3.5) warn.push("Hẻm dưới 3,5 m: HSSDĐ cơ bản 3,0 (lộ giới < 6 m). Mốc 3 tầng là tham khảo, chưa có trong file gốc.");
  if (l.chucNang && !/^Đất ở|hỗn hợp/i.test(l.chucNang)) warn.push(`Chức năng quy hoạch là “${l.chucNang}”: thường không được xây mới, chỉ sửa chữa, cải tạo. Cần hỏi kỹ trước khi tư vấn khách.`);
  if (odt && odt < S - 0.5) warn.push(`Đất ở chỉ ${odt} m² trên ${S} m²: muốn xây hết phải chuyển mục đích phần còn lại (tốn tiền sử dụng đất).`);
  if (W && W < 3) warn.push("Mặt tiền dưới 3 m: lô nhỏ, hẹp thường bị hạn chế số tầng. Kiểm tra quy định lô đất nhỏ.");
  return { S, md: num(l.dtXD) ? foot / S * 100 : md, foot, tang, san, cao, hMax, hs, op, op0, why, warn };
}
function buildBlock(l) {
  const c = buildCalc(l); if (!c) return "";
  const r = (t, v) => `<tr><th>${t}</th><td style="white-space:normal"><b>${v}</b></td></tr>`;
  return `<h3>Xây được gì (ước tính)</h3><div class="scroll"><table>${r("Mật độ xây dựng", c.md.toFixed(0) + "%")}${r("Diện tích xây dựng (sàn tầng trệt)", c.foot.toFixed(1) + " m²")}${c.op ? r("Ô phố QH 1/2000", esc(c.op.k) + " – " + esc(c.op.cnTen)) : c.op0 ? r("Ô phố QH 1/2000", "đơn vị ở " + esc(c.op0.k) + " (chưa rõ số ô)") : ""}${c.hs ? r("Hệ số sử dụng đất", String(c.hs).replace(".", ",") + " (sàn ≤ " + (c.hs * c.S).toFixed(0) + " m²)") : ""}${r("Số tầng tối đa", c.tang ? c.tang + " tầng" : "chưa rõ")}${r("Tổng diện tích sàn", c.san ? "≈ " + c.san.toFixed(0) + " m²" : "—")}${r("Chiều cao công trình", c.cao ? (num(l.chieuCao) ? "≤ " + l.chieuCao + " m" : "≈ " + String(c.cao).replace(".", ",") + " m (ước tính)" + (c.hMax ? ", ô phố cho phép ≤ " + c.hMax + " m" : "")) : "—")}${num(l.luiTruoc) || num(l.luiSau) ? r("Khoảng lùi", [num(l.luiTruoc) ? "trước " + l.luiTruoc + " m" : "", num(l.luiSau) ? "sau " + l.luiSau + " m" : ""].filter(Boolean).join(", ")) : ""}</table></div>
<details class="more"><summary>✏️ Anh tự nhập / sửa chỉ tiêu (theo GIS, QH 1/2000, giấy phép)</summary><p class="note">Nhập ô nào app dùng ô đó, để trống thì app tự tính. Gõ xong là lưu.</p>
<div><label>Ô phố QH 1/2000 (xem trên GIS, VD 8.1.OH.5)</label><input data-act="bset" data-k="oPho" data-id="${esc(l.id)}" value="${esc(l.oPho || "")}" placeholder="${/Long Trường/.test(l.ward || "") ? "5.x.OH.x" : /Phú Hữu/.test(l.ward || "") ? "6.x / 7.x / 8.x" : "8.x.OH.x"}"></div>
<div class="g3">${[["loGioi", "Lộ giới (m)"], ["mdGIS", "Mật độ tối đa %"], ["hsdGIS", "Hệ số SDĐ"], ["tangGIS", "Tầng cao tối đa (QH)"], ["chieuCao", "Chiều cao tối đa (m)"], ["luiTruoc", "Lùi trước (m)"], ["luiSau", "Lùi sau (m)"], ["dtXD", "DT xây dựng (m²)"], ["tangTT", "Số tầng xây được"], ["sanTT", "Tổng DT sàn (m²)"]].map(([k, t]) => `<div><label>${t}</label><input inputmode="decimal" data-act="bset" data-k="${k}" data-id="${esc(l.id)}" value="${esc(l[k] || "")}"></div>`).join("")}</div></details>
<p class="note">${c.why.map(esc).join(" ")}</p>${c.warn.map(w => `<div class="warn">${esc(w)}</div>`).join("")}
<p class="note">Chưa tính tầng lửng, tum thang, ban công. Đây là ước tính để trả lời khách nhanh, không thay giấy phép hay thông tin quy hoạch chính thức.</p>`;
}
const QH_URL = "https://gisxaydung.tphcm.gov.vn/tracuuttqh";
/* Đổi WGS84 (GPS) sang VN-2000, múi 3° kinh tuyến trục 105°45' (TP.HCM), như trang GIS của Sở QH-KT dùng */
function toVN2000(lat, lng) {
  const a = 6378137, f = 1 / 298.257223563, e2 = f * (2 - f), r = Math.PI / 180;
  const la = lat * r, lo = lng * r, N = a / Math.sqrt(1 - e2 * Math.sin(la) ** 2);
  let X = N * Math.cos(la) * Math.cos(lo), Y = N * Math.cos(la) * Math.sin(lo), Z = N * (1 - e2) * Math.sin(la);
  // Tham số chính thức VN2000 -> WGS84, áp dụng ngược lại
  const tx = -191.90441429, ty = -39.30318279, tz = -111.45032835, s = 0.252906278e-6, sr = r / 3600;
  const rx = -0.00928836 * sr, ry = 0.01975479 * sr, rz = -0.00427372 * sr;
  X -= tx; Y -= ty; Z -= tz; X /= 1 + s; Y /= 1 + s; Z /= 1 + s;
  [X, Y, Z] = [X + rz * Y - ry * Z, -rz * X + Y + rx * Z, ry * X - rx * Y + Z];
  const p = Math.hypot(X, Y), L2 = Math.atan2(Y, X); let B = Math.atan2(Z, p * (1 - e2));
  for (let i = 0; i < 6; i++) { const n = a / Math.sqrt(1 - e2 * Math.sin(B) ** 2); B = Math.atan2(Z + e2 * n * Math.sin(B), p); }
  const k0 = 0.9999, L0 = 105.75 * r, ep2 = e2 / (1 - e2), n = a / Math.sqrt(1 - e2 * Math.sin(B) ** 2);
  const T = Math.tan(B) ** 2, C2 = ep2 * Math.cos(B) ** 2, A = (L2 - L0) * Math.cos(B);
  const M = a * ((1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256) * B - (3 * e2 / 8 + 3 * e2 ** 2 / 32 + 45 * e2 ** 3 / 1024) * Math.sin(2 * B) + (15 * e2 ** 2 / 256 + 45 * e2 ** 3 / 1024) * Math.sin(4 * B) - (35 * e2 ** 3 / 3072) * Math.sin(6 * B));
  const x = k0 * (M + n * Math.tan(B) * (A ** 2 / 2 + (5 - T + 9 * C2 + 4 * C2 ** 2) * A ** 4 / 24 + (61 - 58 * T + T ** 2 + 600 * C2 - 330 * ep2) * A ** 6 / 720));
  const y = 500000 + k0 * n * (A + (1 - T + C2) * A ** 3 / 6 + (5 - 18 * T + T ** 2 + 72 * C2 - 58 * ep2) * A ** 5 / 120);
  return { x, y };
}
const vnNum = v => v.toFixed(3).replace(".", ",");
/* VN-2000 (TM3, kinh tuyến trục 105°45′) → WGS84: ngược lại toVN2000. */
function fromVN2000(x, y) {
  const a = 6378137, f = 1 / 298.257223563, e2 = f * (2 - f), r = Math.PI / 180, k0 = 0.9999, L0 = 105.75 * r, ep2 = e2 / (1 - e2);
  const M = x / k0, mu = M / (a * (1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256)), e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2));
  const B1 = mu + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * Math.sin(2 * mu) + (21 * e1 ** 2 / 16 - 55 * e1 ** 4 / 32) * Math.sin(4 * mu) + (151 * e1 ** 3 / 96) * Math.sin(6 * mu) + (1097 * e1 ** 4 / 512) * Math.sin(8 * mu);
  const N1 = a / Math.sqrt(1 - e2 * Math.sin(B1) ** 2), T1 = Math.tan(B1) ** 2, C1 = ep2 * Math.cos(B1) ** 2, R1 = a * (1 - e2) / (1 - e2 * Math.sin(B1) ** 2) ** 1.5, D = (y - 500000) / (N1 * k0);
  const B = B1 - (N1 * Math.tan(B1) / R1) * (D ** 2 / 2 - (5 + 3 * T1 + 10 * C1 - 4 * C1 ** 2 - 9 * ep2) * D ** 4 / 24 + (61 + 90 * T1 + 298 * C1 + 45 * T1 ** 2 - 252 * ep2 - 3 * C1 ** 2) * D ** 6 / 720);
  const Lg = L0 + (D - (1 + 2 * T1 + C1) * D ** 3 / 6 + (5 - 2 * C1 + 28 * T1 - 3 * C1 ** 2 + 8 * ep2 + 24 * T1 ** 2) * D ** 5 / 120) / Math.cos(B1);
  const N = a / Math.sqrt(1 - e2 * Math.sin(B) ** 2);
  let X = N * Math.cos(B) * Math.cos(Lg), Y = N * Math.cos(B) * Math.sin(Lg), Z = N * (1 - e2) * Math.sin(B);
  const tx = -191.90441429, ty = -39.30318279, tz = -111.45032835, s = 0.252906278e-6, sr = r / 3600;
  const rx = -0.00928836 * sr, ry = 0.01975479 * sr, rz = -0.00427372 * sr;
  [X, Y, Z] = [X - rz * Y + ry * Z, rz * X + Y - rx * Z, -ry * X + rx * Y + Z];
  X = X * (1 + s) + tx; Y = Y * (1 + s) + ty; Z = Z * (1 + s) + tz;
  const p = Math.hypot(X, Y); let la = Math.atan2(Z, p * (1 - e2));
  for (let i = 0; i < 6; i++) { const n = a / Math.sqrt(1 - e2 * Math.sin(la) ** 2); la = Math.atan2(Z + e2 * n * Math.sin(la), p); }
  return { lat: la / r, lng: Math.atan2(Y, X) / r };
}
/* Toạ độ góc thửa trên sổ (bảng "Tọa độ" X ~ 1.1xx.xxx, Y ~ 5xx.xxx–6xx.xxx ở TP.HCM). */
function parseSoPts(raw) {
  const fixD = w => w.replace(/[Oo]/g, "0").replace(/G/g, "6").replace(/[Il|]/g, "1").replace(/S/g, "5").replace(/B/g, "8");
  const t = String(raw).replace(/(?<![\p{L}\d])[A-Za-z](\d{6,7})(?=[.,]\d{1,3}(?![\p{L}\d]))/gu, "$1").replace(/(?<![\p{L}\d])[\dOoGIl|SB]{6,7}(?=[.,]\d{1,3}(?![\p{L}\d]))/gu, w => (w.match(/\d/g) || []).length >= 4 ? fixD(w) : w).replace(/\b(1\s?[12]\d{2}|[56]\d{2})[ ](\d{3})(?=[.,]\d|\b)/g, (_, a, b) => a.replace(/\s/g, "") + b), out = [];
  const num2 = (a, b) => +(a.replace(/[.,]/g, "") + (b ? "." + b : ""));
  const reX = /\b(1[12]\d{5}|1[.,]?[12]\d{2}[.,]?\d{3})(?:[.,](\d{1,3}))?\b/, reY = /\b([56]\d{5}|[56]\d{2}[.,]\d{3})(?:[.,](\d{1,3}))?\b/;
  for (const line of t.split(/\n/)) {
    const mx = line.match(reX); if (!mx) continue;
    const rest = line.slice(line.indexOf(mx[0]) + mx[0].length), my = rest.match(reY); if (!my) continue;
    const x = num2(mx[1], mx[2]), y = num2(my[1], my[2]);
    if (x > 1.1e6 && x < 1.3e6 && y > 5e5 && y < 7e5 && !out.some(p => Math.abs(p[0] - x) < 0.01 && Math.abs(p[1] - y) < 0.01)) out.push([x, y]);
  }
  return out.slice(0, 40);
}
const ptsCenter = pts => { let A = 0, cx = 0, cy = 0; for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length], k = x1 * y2 - x2 * y1; A += k; cx += (x1 + x2) * k; cy += (y1 + y2) * k; } if (Math.abs(A) < 1e-6) return { x: pts.reduce((s, p) => s + p[0], 0) / pts.length, y: pts.reduce((s, p) => s + p[1], 0) / pts.length }; return { x: cx / (3 * A), y: cy / (3 * A) }; };
const ptsArea = pts => { let A = 0; for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; A += x1 * y2 - x2 * y1; } return Math.abs(A) / 2; };
/* Đọc kết quả tra GIS (dán chữ hoặc ảnh chụp màn hình) → chỉ tiêu quy hoạch. */
function parseGIS(raw) {
  const t = String(raw).replace(/\r/g, "").replace(/[ \t]+/g, " "), o = {};
  const n = v => v ? String(+v.replace(",", ".")) : "";
  const cn = t.match(/(đất\s*ở\s*hiện\s*hữu|đất\s*ở\s*mới|đất\s*hỗn\s*hợp|đất\s*cây\s*xanh|đất\s*giao\s*thông|đất\s*công\s*trình\s*công\s*cộng|đất\s*ở)/i);
  if (cn) { const v = cn[1].replace(/\s+/g, " ").toLowerCase(); o.chucNang = CHUCNANG.find(c => c && c.toLowerCase() === v) || (v === "đất ở" ? "Đất ở hiện hữu" : "Khác"); o._cn = cn[1].replace(/\s+/g, " "); }
  const md = t.match(/m[ậa]t\s*đ[ộo][^\d\n]{0,40}?(\d{1,3}(?:[.,]\d+)?)\s*%/i); if (md) o.mdGIS = n(md[1]);
  const tg = t.match(/t[ầa]ng\s*cao[^\d\n]{0,40}?(\d{1,2})(?:\s*(?:[-–]|đến)\s*(\d{1,2}))?/i); if (tg) o.tangGIS = tg[2] || tg[1];
  const hs = t.match(/h[ệe]\s*s[ốo]\s*s[ửu]\s*d[ụu]ng\s*đ[ấa]t[^\d\n]{0,30}?(\d{1,2}(?:[.,]\d+)?)/i); if (hs) o.hsdGIS = n(hs[1]);
  const lg = t.match(/l[ộo]\s*gi[ớo]i[^\d\n]{0,40}?(\d{1,3}(?:[.,]\d+)?)\s*m/i); if (lg) o.loGioi = n(lg[1]);
  const opm = t.match(/\b[5-8]\s*\.\s*\d{1,2}\s*\.\s*(?:[A-Z]{1,3}\s*\.\s*\d{1,3}[A-Z]?|\d{1,3}[A-Z]?\s*-\s*[A-Z]{1,3})\b/); if (opm && opKey(opm[0].replace(/\s+/g, ""))) o.oPho = opKey(opm[0].replace(/\s+/g, "")); else { const dv = t.match(/k[ýy]\s*hi[ệe]u[^\n\d]{0,20}([5-8]\s*\.\s*\d{1,2})(?![\d.])/i); if (dv) o.oPho = dvoKey(dv[1]); }
  const to = t.match(/s[ốo]\s*t[ờo](?:\s*b[ảa]n\s*đ[ồo])?\s*(?:s[ốo])?\s*[:.]?\s*(\d{1,4})\b/i); if (to) o.soTo = to[1];
  const th = t.match(/s[ốo]\s*th[ửu]a\s*(?:đ[ấa]t)?\s*(?:s[ốo])?\s*[:.]?\s*(\d{1,5})\b/i); if (th) o.soThua = th[1];
  const pkm = t.match(/ph[âa]n\s*khu\s*s[ốo]\s*([5-8])\b/i), qd = t.match(/\b(825[2-5])\s*\/\s*Q[ĐD]/i);
  const pkn = pkm ? pkm[1] : qd ? String(+qd[1] - 8247) : "";
  if (pkn) o._pk = `Phân khu số ${pkn} (QĐ ${8247 + +pkn}/QĐ-UBND)`;
  const da = t.match(/((?:đồ\s*án|quy\s*hoạch\s*(?:phân\s*khu|chi\s*tiết))[^\n]{0,140})/i);
  const parts = [o._cn, o.mdGIS && `mật độ ≤ ${o.mdGIS}%`, o.tangGIS && `tầng cao ≤ ${o.tangGIS}`, o.hsdGIS && `HSSDĐ ${o.hsdGIS}`, o.loGioi && `lộ giới ${o.loGioi} m`, o._pk, o.soTo && o.soThua && `tờ ${o.soTo} thửa ${o.soThua}`, !o._pk && da && da[1].trim()].filter(Boolean);
  if (parts.length) o.quyHoach = parts.join("; ").slice(0, 300);
  delete o._cn; delete o._pk; return o;
}
/* Đọc chữ từ ảnh ngay trên máy (Tesseract, tiếng Việt). Ảnh không gửi đi đâu. */
let ocrWorker = null;
async function ocrImages(files, msgEl) {
  const say = t => { if (msgEl) msgEl.textContent = t; };
  if (!window.Tesseract) { say("Đang tải bộ đọc chữ (lần đầu khoảng 10–15 MB, các lần sau nhanh)…"); await loadJs("https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js"); }
  if (!ocrWorker) ocrWorker = await Tesseract.createWorker("vie", 1, { workerPath: "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js", corePath: "https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1", langPath: "https://cdn.jsdelivr.net/npm/@tesseract.js-data/vie@1.0.0/4.0.0_best_int", logger: m => { if (m.status === "recognizing text") say(`Đang đọc chữ… ${Math.round(m.progress * 100)}%`); } });
  let text = "";
  for (const [i, f] of [...files].entries()) { say(`Đang đọc ảnh ${i + 1}/${files.length}…`); const { data } = await ocrWorker.recognize(await shrinkImg(f, 2200)); text += "\n" + data.text; }
  return text;
}
async function shrinkImg(file, max) {
  try { const bmp = await createImageBitmap(file, { imageOrientation: "from-image" }); const k = Math.min(1, max / Math.max(bmp.width, bmp.height)); const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height); return await new Promise(r => c.toBlob(r, "image/jpeg", 0.9)); } catch (_) { return file; }
}
let gisParsed = null;
/* Tra GIS tự động: gọi thẳng cổng dữ liệu công khai mà trang GIS Sở QH-KT dùng (api-gisxaydung.tphcm.gov.vn).
   B1: có ghim → hỏi thửa đất tại điểm đó (lấy tờ, thửa, DT, OBJECTID). B2: hỏi thông tin quy hoạch theo OBJECTID,
   hoặc theo các góc toạ độ sổ (VN-2000, [Y, X] như ô "Tọa độ" của trang GIS). Không chạy được thì anh tra tay như cũ. */
const GIS_API = "https://api-gisxaydung.tphcm.gov.vn";
/* File Excel toạ độ cho nút "Tải tệp tin toạ độ lên từ máy" của trang GIS: sheet đầu, dòng tiêu đề lng | lat,
   cột lng = X (1.1…/1.2…), cột lat = Y (5…/6…), đúng như file mẫu của trang. Tự đóng gói .xlsx (zip không nén). */
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (const x of b) c = CRC_T[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zipStore(files) {
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
  const u16 = v => [v & 255, (v >>> 8) & 255], u32 = v => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
  for (const [name, text] of files) {
    const nb = enc.encode(name), db = enc.encode(text), c = crc32(db);
    const head = [...u32(0x04034b50), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(c), ...u32(db.length), ...u32(db.length), ...u16(nb.length), ...u16(0)];
    parts.push(new Uint8Array(head), nb, db);
    cen.push(new Uint8Array([...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(c), ...u32(db.length), ...u32(db.length), ...u16(nb.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off)]), nb);
    off += head.length + nb.length + db.length;
  }
  const cs = cen.reduce((a, b) => a + b.length, 0);
  return new Blob([...parts, ...cen, new Uint8Array([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(cs), ...u32(off), ...u16(0)])], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}
function xlsxPts(pts) {
  const row = (r, a, b, str) => `<row r="${r}">` + [["A", a], ["B", b]].map(([c, v]) => str ? `<c r="${c}${r}" t="inlineStr"><is><t>${v}</t></is></c>` : `<c r="${c}${r}"><v>${v}</v></c>`).join("") + `</row>`;
  const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${row(1, "lng", "lat", true)}${pts.map((q, i) => row(i + 2, (+q[0]).toFixed(3), (+q[1]).toFixed(3))).join("")}</sheetData></worksheet>`;
  return zipStore([
    ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`],
    ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ["xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Template" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ["xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`],
    ["xl/worksheets/sheet1.xml", sheet]]);
}
function gisPts(l) {
  if ((l.soPts || []).length >= 3) return l.soPts;
  if (l.lat == null) return null;
  const c = toVN2000(+l.lat, +l.lng), d = 2; return [[c.x + d, c.y - d], [c.x + d, c.y + d], [c.x - d, c.y + d], [c.x - d, c.y - d]];
}
async function gisExcel(l) {
  const pts = gisPts(l); if (!pts) { toast("Căn chưa có ghim hoặc toạ độ sổ"); return; }
  const name = "toa-do-" + String(l.soTo && l.soThua ? `to${l.soTo}-thua${l.soThua}` : (l.addr || "ghim")).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").replace(/[^A-Za-z0-9]+/g, "-").slice(0, 40) + ".xlsx";
  const blob = xlsxPts(pts), f = new File([blob], name, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); toast("Chọn “Lưu vào Tệp”. Sang trang GIS bấm “Tải tệp tin toạ độ lên từ máy” → chọn file này.", 6000); return; } catch (e) { if (e.name === "AbortError") return; } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  toast("Đã tải file " + name + ". Sang trang GIS bấm “Tải tệp tin toạ độ lên từ máy” → chọn file này.", 6000);
}
/* ---------- Tra GIS hàng loạt qua máy tính anh ----------
   Chỉ xuất căn có vị trí chuẩn; không xuất SĐT, tên chủ. Kết quả nhập lại: {"kind":"gis-ketqua","items":[…]} */
const gisList = () => L.filter(l => l.status !== "Ngưng" && l.lat != null && ((l.soPts || []).length >= 3 || l.surveyDate || (!l.approx && l.src === "Khảo sát")));
async function saveFile(blob, name, hint) {
  const f = new File([blob], name, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); toast(hint, 6000); return; } catch (e) { if (e.name === "AbortError") return; } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); toast("Đã tải file " + name + ". " + hint, 6000);
}
function gisExportData() {
  return { kind: "gis-tra", ngay: today(), items: gisList().map(l => { const c = toVN2000(+l.lat, +l.lng); return { id: l.id, diaChi: l.addr || "", phuong: l.ward || "", lat: +l.lat, lng: +l.lng, X: +c.x.toFixed(2), Y: +c.y.toFixed(2), soTo: l.soTo || "", soThua: l.soThua || "", dienTich: num(l.dtSo) || num(l.area) || null, soPts: (l.soPts || []).length >= 3 ? l.soPts : undefined }; }) };
}
const GIS_PROMPT = `Anh gửi file can-tra-gis.json (danh sách căn nhà đất cần tra quy hoạch, khu Q9 cũ TP Thủ Đức). Em tra giúp anh trên cổng GIS Sở Quy hoạch – Kiến trúc TP.HCM (https://gisxaydung.tphcm.gov.vn/tracuuttqh), từng căn một:
1. Tìm thửa đất: theo toạ độ lat/lng (WGS84). Nếu căn có soPts (toạ độ góc thửa VN-2000, [X, Y]) thì ưu tiên dùng soPts. Có tờ/thửa thì đối chiếu cho đúng thửa.
   Trang GIS dùng các địa chỉ công khai: GET https://api-gisxaydung.tphcm.gov.vn/rest/thua-dat/query (tham số ArcGIS: geometry điểm {x: lng, y: lat, spatialReference {wkid 4326}}, geometryType esriGeometryPoint, spatialRel esriSpatialRelIntersects, outFields *, returnGeometry false, f json) → lấy OBJECTID, SoTo, SoThua; rồi POST https://api-gisxaydung.tphcm.gov.vn/thong-tin-quy-hoach/dnm với {"objectId": OBJECTID} (hoặc {"paths": [[Y, X], …]} theo soPts). Nếu gọi trực tiếp không được thì tra bằng trình duyệt trên trang GIS như người dùng bình thường.
2. Không vượt qua bất kỳ cơ chế chặn nào của trang (không giả header, không đổi IP). Bị chặn thì dừng và báo anh.
3. Tra chậm, mỗi căn cách nhau vài giây.
4. Chỉ ghi đúng số liệu GIS trả về, không đoán. Thửa không khớp hoặc không có dữ liệu thì ghi vào ghiChu.
Xuất file ket-qua-gis.json đúng dạng:
{"kind":"gis-ketqua","items":[{"id":"(giữ nguyên id trong file)","soTo":"","soThua":"","kyHieuLoDat":"(ký hiệu ô phố, VD 8.1.OH.5)","chucNang":"(mục đích sử dụng đất)","mdGIS":"(mật độ %)","tangGIS":"(tầng cao tối đa)","hsdGIS":"(hệ số SDĐ)","loGioi":"(lộ giới m, nếu có)","doAn":"(tên đồ án)","ghiChu":""}]}`;
function gisApply(j) {
  let n = 0, miss = 0; const now = today();
  for (const r of j.items || []) {
    const l = find(L, r.id); if (!l) { miss++; continue; }
    const p = {}, v = k => r[k] != null && String(r[k]).trim() !== "" ? String(r[k]).trim() : "";
    const nb = k => { const x = v(k).replace(",", ".").match(/\d+(?:\.\d+)?/); return x ? x[0] : ""; };
    if (v("soTo") && !l.soTo) p.soTo = v("soTo"); if (v("soThua") && !l.soThua) p.soThua = v("soThua");
    if (v("soTo")) { p.gisTo = v("soTo"); p.gisThua = v("soThua"); }
    const op = opKey(v("oPho") || v("kyHieuLoDat")) || dvoKey(v("oPho") || v("kyHieuLoDat")); if (op && !(dvoKey(op) && opKey(l.oPho))) p.oPho = op;
    for (const k of ["mdGIS", "tangGIS", "hsdGIS", "loGioi", "chieuCao"]) if (nb(k)) p[k] = nb(k);
    if (v("chucNang")) { const g = parseGIS("Chức năng: " + v("chucNang")); if (g.chucNang) p.chucNang = g.chucNang; }
    const sum = [v("chucNang"), v("kyHieuLoDat") && "ô " + v("kyHieuLoDat"), v("doAn"), v("ghiChu")].filter(Boolean).join("; ");
    if (sum) p.quyHoach = ("GIS " + now + ": " + sum).slice(0, 300);
    if (Object.keys(p).length) { p.gisDate = now; patch("listings", l, p); n++; }
  }
  return `Đã cập nhật quy hoạch cho ${n} căn.` + (miss ? ` ${miss} căn không còn trong app.` : "") + " Mở từng căn → “Xây được gì” để xem số tầng, tổng sàn.";
}
async function gisAuto(l) {
  const msg = $("#gisMsg"), say = t => { if (msg) msg.textContent = t; };
  let oid = null, parcel = null, info = null;
  try {
    if (l.lat != null) {
      say("Đang tìm thửa đất tại vị trí ghim…");
      const q = new URLSearchParams({ where: "1=1", geometry: JSON.stringify({ x: +l.lng, y: +l.lat, spatialReference: { wkid: 4326 } }), geometryType: "esriGeometryPoint", spatialRel: "esriSpatialRelIntersects", inSR: 4326, outSR: 4326, outFields: "*", returnGeometry: "false", f: "json" });
      const r = await fetch(GIS_API + "/rest/thua-dat/query?" + q); if (!r.ok) throw new Error("GIS trả lỗi " + r.status);
      const f = ((await r.json()).features || [])[0]; parcel = f && f.attributes;
      if (parcel) oid = parcel.OBJECTID;
    }
    const paths = (l.soPts || []).length >= 3 ? l.soPts.map(q => [q[1], q[0]]) : undefined;
    if (oid == null && !paths) { say("Không thấy thửa đất tại điểm ghim. Anh ghim đúng nóc nhà rồi thử lại, hoặc chụp sổ có bảng toạ độ."); return; }
    say("Đang lấy thông tin quy hoạch…");
    const r2 = await fetch(GIS_API + "/thong-tin-quy-hoach/dnm", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(paths && !oid ? { paths } : { objectId: oid }) });
    if (!r2.ok) throw new Error("GIS trả lỗi " + r2.status);
    info = await r2.json();
  } catch (e) {
    say(`Chưa tra tự động được (${e.message === "Failed to fetch" || e.name === "TypeError" ? "trang GIS không cho app gọi trực tiếp" : / 40[13]$/.test(e.message) ? "cổng GIS đòi đăng nhập, app không tự vào được" : e.message}). Anh bấm “Mở trang GIS” để tra tay, rồi chụp màn hình kết quả đưa vào app.`); return;
  }
  const P = parcel ? { soTo: parcel.SoTo ?? parcel.soTo, soThua: parcel.SoThua ?? parcel.soThua, dt: parcel.DienTich ?? parcel.dienTich } : {};
  const lines = [], rows = [];
  for (const it of Array.isArray(info) ? info : info ? [info] : []) for (const da of it.doAns || [{ phanKhuChucNangs: [it] }]) {
    const ten = Object.entries(da).find(([k, v]) => /^ten/i.test(k) && typeof v === "string")?.[1] || "";
    for (const pk of da.phanKhuChucNangs || []) {
      const v = k => pk[k] ?? pk[k[0].toUpperCase() + k.slice(1)];
      const cn = v("mucDichSuDungDat"), md = v("matDoXayDungTrungBinh") ?? v("matDoXayDung"), tc = v("tangCaoXayDung"), hs = v("heSoSuDungDat");
      if (!lines.length) { if (cn) lines.push("Chức năng sử dụng đất: " + cn); if (md != null) lines.push("Mật độ xây dựng tối đa: " + md + "%"); if (tc != null) lines.push("Tầng cao tối đa: " + tc + " tầng"); if (hs != null) lines.push("Hệ số sử dụng đất: " + hs); if (v("kyHieuLoDat")) lines.push("Ký hiệu ô: " + v("kyHieuLoDat")); }
      rows.push([ten, cn, v("kyHieuLoDat"), md, tc, hs, v("dienTich")]);
    }
  }
  const box = $("#gisBox"); if (box) box.value = lines.join("\n");
  if (lines.length) showGis(); else say("Đã gọi được GIS nhưng chưa thấy chỉ tiêu quy hoạch cho thửa này. Anh mở trang GIS để xem bản đồ.");
  if (P.soTo && P.soThua) { if (gisParsed) Object.assign(gisParsed, { soTo: String(P.soTo), soThua: String(P.soThua) }); }
  const out = $("#gisAuto");
  if (out) out.innerHTML = (P.soTo ? `<div class="note">Thửa tại điểm ghim: tờ <b>${esc(P.soTo)}</b>, thửa <b>${esc(P.soThua)}</b>${P.dt ? `, DT ${esc((+P.dt).toFixed(1))} m²` : ""}.</div>` : "")
    + (rows.length ? `<div class="scroll"><table><tr><th>Đồ án</th><th>Chức năng</th><th>Ô</th><th>MĐ %</th><th>Tầng</th><th>HSSDĐ</th></tr>${rows.slice(0, 8).map(r => `<tr>${r.slice(0, 6).map(x => `<td style="white-space:normal">${esc(x ?? "")}</td>`).join("")}</tr>`).join("")}</table></div><p class="note">Số liệu từ cổng GIS Sở QH-KT, chỉ để tham khảo. Trước khi chốt cọc, xin thông tin quy hoạch chính thức.</p>` : "")
    + `<details><summary class="note">Dữ liệu gốc (gửi em nếu sai)</summary><textarea readonly style="min-height:120px">${esc(JSON.stringify({ parcel, info }).slice(0, 6000))}</textarea></details>`;
}
function showGis() {
  gisParsed = parseGIS(($("#gisBox") || {}).value || ""); const o = gisParsed, out = $("#gisOut"), msg = $("#gisMsg");
  const names = [["soTo", "Số tờ"], ["soThua", "Số thửa"], ["chucNang", "Chức năng SDĐ"], ["oPho", "Ô phố QH 1/2000"], ["mdGIS", "Mật độ tối đa %"], ["tangGIS", "Tầng cao tối đa"], ["hsdGIS", "Hệ số SDĐ"], ["loGioi", "Lộ giới (m)"], ["quyHoach", "Tóm tắt"]];
  const got = names.filter(([k]) => o[k]);
  if (msg) msg.textContent = got.length ? "App đọc được (anh so lại với trang GIS):" : "Chưa thấy chỉ tiêu nào. Anh chụp rõ phần bảng kết quả (chức năng, mật độ, tầng cao, lộ giới).";
  if (out) out.innerHTML = got.length ? `<div class="scroll"><table>${got.map(([k, t]) => `<tr><th>${t}</th><td style="white-space:normal">${esc(o[k])}</td></tr>`).join("")}</table></div><button class="btn" style="width:100%;margin-top:8px" data-act="saveGis">Lưu vào căn</button>` : "";
}
/* Tin gốc: link Chợ Tốt trên iPhone tự nhảy vào app Chợ Tốt (không chép được SĐT).
   x-safari-https:// buộc mở bằng Safari (iOS 17 trở lên). */
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
function srcLinks(l, cls) {
  if (!okUrl(l.link)) return "";
  const ct = /chotot\.com/i.test(l.link);
  if (!ct) return `<a class="${cls}" href="${esc(l.link)}" target="_blank" rel="noopener">Tin gốc</a>`;
  const safari = isIOS ? l.link.replace(/^https?:\/\//i, "x-safari-https://") : l.link;
  return `<a class="${cls}" href="${esc(safari)}" target="_blank" rel="noopener">Tin gốc (Safari)</a><button class="${cls}" data-act="copyTxt" data-v="${esc(l.link)}">Chép link tin</button>`;
}
/* Câu hỏi khách hay hỏi + gợi ý trả lời, soạn theo dữ liệu của từng căn.
   Chỗ nào chưa có số liệu thì trả lời theo hướng hẹn kiểm tra, không khẳng định bừa. */
function qaList(l) {
  const P = priceOf(l), u = unit(l), m = wardMed(l), c = buildCalc(l), near = nearMoc(l), f = featsOf(l), y = yieldOf(l);
  const ward = String(l.ward || "").replace(" (cũ)", ""), mm = me(), call = [mm.name, mm.phone].filter(Boolean).join(" - ");
  const pct = u && m ? Math.round((u - m) / m * 100) : null, km = d => (d / 1000).toFixed(1).replace(".", ",") + " km";
  const so = /s[ổo]\s*(h[ồo]ng|đ[ỏo])/i.test(l.legal || "");
  const Q = [];
  Q.push(["Giá này còn thương lượng không?", `Dạ, chủ nhà đang chào ${P ? ty(P) : "giá em sẽ báo lại"}${u ? `, tương đương khoảng ${u.toFixed(0)} triệu/m²` : ""}.${pct != null ? ` So với mặt bằng ${ward} (khoảng ${m.toFixed(0)} triệu/m²), căn này đang ${pct <= -5 ? `thấp hơn khoảng ${-pct}%, mức giá tốt trong khu vực` : pct >= 5 ? `cao hơn khoảng ${pct}%, bù lại ${[...f].slice(0, 2).join(", ").toLowerCase() || "vị trí và hiện trạng tốt"}` : "ngang mặt bằng chung"}.` : ""} Giá vẫn có biên độ thương lượng khi mình xem thực tế và thiện chí. Anh/chị xem nhà xong, em trực tiếp làm việc với chủ để có mức giá tốt nhất cho mình.`]);
  Q.push(["Pháp lý thế nào, sổ riêng chưa?", so ? `Dạ, nhà có ${l.legal.toLowerCase()}${l.dtOdt ? `, đất ở (thổ cư) ${l.dtOdt} m²` : ""}${l.soTo ? `, tờ ${l.soTo} thửa ${l.soThua || "?"}` : ""}. Trước khi đặt cọc em gửi anh/chị bản chụp sổ để kiểm tra, và mình tra cứu tình trạng sổ tại văn phòng công chứng / văn phòng đăng ký đất đai (không thế chấp, không tranh chấp, không bị ngăn chặn) cho yên tâm tuyệt đối.` : /vi\s*b[ằa]ng|gi[ấa]y\s*tay/i.test(l.legal || "") ? `Dạ, em nói rõ để anh/chị cân nhắc: căn này là ${l.legal.toLowerCase()}, chưa có sổ riêng nên chưa sang tên ngay được và ngân hàng không cho vay. Bù lại giá thường mềm hơn nhà có sổ. Nếu anh/chị quan tâm, em kiểm tra kỹ nguồn gốc đất và khả năng ra sổ trước khi mình quyết.` : `Dạ, pháp lý hiện là ${l.legal || "chưa rõ"}. Em sẽ gửi anh/chị giấy tờ để xem trước, và kiểm tra kỹ tại văn phòng đăng ký đất đai trước khi đặt cọc.`]);
  Q.push(["Diện tích bao nhiêu, công nhận đủ không?", `Dạ, ${l.area ? `diện tích ${l.area} m²` : "diện tích em sẽ báo theo sổ"}${l.w ? `, ngang ${l.w} m × dài ${l.l || "?"} m` : ""}${l.dtSo ? `; trên sổ ghi ${l.dtSo} m²` : ""}${l.dtOdt ? `, trong đó đất ở ${l.dtOdt} m²` : ""}${l.floors ? `. Nhà ${l.floors} tầng${l.dtSan ? `, diện tích sàn ${l.dtSan} m²` : ""}` : ""}. Khi xem nhà, em mang theo bản chụp sổ để anh/chị đối chiếu thực tế.`]);
  Q.push(["Đường vào thế nào, xe hơi vào được không?", `Dạ, ${l.alley && l.alley !== "Chưa rõ" ? `căn này ${l.alley.toLowerCase()}` : "đường vào em sẽ quay video gửi anh/chị"}${l.ngang2 ? `, đường trước nhà rộng khoảng ${l.ngang2} m` : ""}${l.loGioi ? `, lộ giới theo quy hoạch ${l.loGioi} m` : ""}.${f.has("Ô tô vào nhà") ? " Ô tô vào tận nhà." : f.has("Hẻm xe hơi tới nhà") ? " Xe hơi tới tận cửa." : ""} Anh/chị đi xem em dẫn đúng lối vào để mình thấy thực tế.`]);
  Q.push(["Có dính quy hoạch không?", `${l.quyHoach ? `Dạ, em đã tra trên cổng thông tin quy hoạch của Sở Quy hoạch – Kiến trúc: ${l.quyHoach}.` : `Dạ, em sẽ tra trên cổng thông tin quy hoạch của Sở Quy hoạch – Kiến trúc theo số tờ, thửa và gửi anh/chị ảnh chụp kết quả.`} Trước khi công chứng, mình có thể xin thông tin quy hoạch chính thức tại UBND phường để chắc chắn 100%.${near.length ? ` Về hạ tầng xung quanh: ${near.filter(x => x.d < 5000).slice(0, 3).map(x => `${x.name.replace(/ \(.*\)$/, "")} khoảng ${km(x.d)}`).join(", ")}.` : ""}`]);
  if (l.type !== "Căn hộ") Q.push(["Mua về xây mới được mấy tầng?", c && c.tang ? `Dạ, theo quy định kiến trúc TP.HCM, lô ${c.S} m² được xây mật độ khoảng ${c.md}%, tức sàn trệt khoảng ${c.foot.toFixed(0)} m², cao khoảng ${c.tang} tầng, tổng sàn ước ${c.san.toFixed(0)} m². Số liệu chính xác theo giấy phép xây dựng; em có thể giới thiệu đơn vị thiết kế xin phép giúp anh/chị.` : `Dạ, số tầng phụ thuộc lộ giới và chỉ tiêu quy hoạch của ô phố. Em tra GIS và báo anh/chị mật độ, tầng cao tối đa cụ thể cho lô này.`]);
  Q.push(["Gần tiện ích gì, cách Metro bao xa?", `Dạ, ${near.length ? near.slice(0, 4).map(x => `${x.name.replace(/ \(.*\)$/, "")} khoảng ${km(x.d)}`).join(", ") + " (đường chim bay)" : "em sẽ gửi anh/chị vị trí trên bản đồ"}${l.amen ? `. Xung quanh có ${l.amen}` : ""}. ${l.lat != null ? "Em gửi anh/chị vị trí Google Maps để mình xem đường đi cụ thể." : ""}`]);
  Q.push(["Cho thuê được bao nhiêu?", num(l.thue) ? `Dạ, nhà đang cho thuê ${l.thue} triệu/tháng${y ? `, lợi suất khoảng ${y.toFixed(1)}%/năm trên giá mua` : ""}. Mua là có dòng tiền ngay; em gửi anh/chị hợp đồng thuê để xem thời hạn, tiền cọc.` : `Dạ, căn này hiện chưa cho thuê. Em khảo sát giá thuê các căn tương tự quanh ${ward} và báo anh/chị con số cụ thể để mình tính dòng tiền.`]);
  Q.push(["Khu này có ngập không, an ninh thế nào?", `Dạ, ${l.rateNote ? `theo khảo sát của em: ${l.rateNote.slice(0, 160)}. ` : ""}em khuyên anh/chị xem thêm một lần vào buổi tối hoặc sau cơn mưa lớn để đánh giá thực tế; em sẵn sàng dẫn đi. Em cũng hỏi giúp hàng xóm, tổ dân phố về tình hình khu vực.`]);
  if (l.dir) Q.push(["Nhà hướng gì?", `Dạ, nhà hướng ${l.dir}. Anh/chị cho em xin năm sinh của người đứng tên, em tham khảo thêm hướng hợp tuổi gửi anh/chị.`]);
  Q.push(["Vay ngân hàng được không, bao nhiêu?", so ? `Dạ được. Nhà có sổ nên các ngân hàng thường cho vay đến khoảng 70% giá trị định giá, thời hạn có thể 15–25 năm (giá định giá thường thấp hơn giá mua). Em giới thiệu anh/chị cán bộ ngân hàng để định giá và báo hạn mức cụ thể trước khi đặt cọc.` : `Dạ, với pháp lý hiện tại (${l.legal || "chưa rõ"}) ngân hàng khó cho vay thế chấp chính căn này. Anh/chị cần vay thì em tư vấn căn có sổ riêng phù hợp hơn.`]);
  Q.push(["Thuế phí sang tên ai chịu?", "Dạ, theo thông lệ: bên bán nộp thuế thu nhập cá nhân 2% giá chuyển nhượng, bên mua nộp lệ phí trước bạ 0,5%, phí công chứng tính theo biểu phí (mức thuế phí có thể thay đổi theo luật mới, em kiểm tra lại với công chứng trước khi ký). Tuy vậy hai bên có thể thoả thuận khác và ghi rõ trong hợp đồng đặt cọc. Lúc làm thủ tục em kiểm tra lại mức thuế, phí mới nhất để anh/chị không bất ngờ."]);
  /* Pháp lý khách hay hỏi, soạn theo các ô pháp lý của căn */
  const S0 = num(l.dtSo) || num(l.area), od0 = num(l.dtOdt);
  Q.push(["Bao nhiêu thổ cư, có đất nông nghiệp không?", od0 && S0 ? (od0 >= S0 - 0.5 ? `Dạ, toàn bộ ${S0} m² là đất ở (thổ cư)${l.maDat ? ` (${l.maDat})` : ""}, xây nhà được trên cả lô theo quy hoạch.` : `Dạ, lô ${S0} m² có ${od0} m² đất ở, còn ${(S0 - od0).toFixed(0)} m² là đất nông nghiệp${l.maDat ? ` (${l.maDat})` : ""}. Phần đất ở xây nhà được ngay; phần nông nghiệp muốn xây phải xin chuyển mục đích và nộp tiền sử dụng đất, em ước tính giúp anh/chị trước khi quyết.`) : /nông nghiệp/i.test(l.loaiDat || "") ? `Dạ, ${l.loaiDat.toLowerCase()}. Em gửi anh/chị ảnh trang sổ ghi mục đích sử dụng và ước tính chi phí chuyển mục đích.` : "Dạ, em kiểm tra trang sổ phần mục đích sử dụng (ODT là đất ở đô thị, CLN, HNK là đất nông nghiệp) rồi báo anh/chị chính xác diện tích thổ cư."]);
  Q.push(["Sổ riêng hay sổ chung? Ai đứng tên?", l.hinhThuc ? `Dạ, ${l.hinhThuc.toLowerCase()}${l.dungTen ? `, ${({ "Cá nhân (độc thân)": "một người đứng tên", "Vợ chồng / tài sản chung": "hai vợ chồng đứng tên", "Nhiều người (thừa kế, đồng sở hữu)": "nhiều người cùng đứng tên", "Hộ gia đình (cấp trước 2024)": "cấp cho hộ gia đình", "Công ty": "công ty đứng tên" })[l.dungTen] || l.dungTen.toLowerCase()}` : ""}.${/chung|vi bằng/i.test(l.hinhThuc) ? " Sổ chung thì cần đủ chữ ký các đồng sở hữu hoặc tách thửa trước khi công chứng; em sẽ làm rõ điều này trước khi anh/chị đặt cọc." : " Công chứng sang tên bình thường."}${/Vợ chồng/.test(l.dungTen || "") ? " Tài sản chung vợ chồng nên lúc ký cả hai vợ chồng chủ nhà cùng ký." : ""}` : "Dạ, em kiểm tra sổ và báo anh/chị: sổ riêng hay chung, mấy người đứng tên, để biết khi ký cần những ai."]);
  Q.push(["Nhà có đang thế chấp ngân hàng không?", /Đang thế chấp/.test(l.theChap || "") ? `Dạ, sổ đang thế chấp${l.nganHang ? ` tại ${l.nganHang}` : " ngân hàng"}. Cách làm an toàn: anh/chị đặt cọc, hai bên cùng ra ngân hàng tất toán khoản vay (hoặc ngân hàng của anh/chị giải ngân trả nợ thay), ngân hàng xoá thế chấp, trả sổ rồi mới công chứng. Các bước này ghi rõ trong hợp đồng cọc, tiền không đi qua tay ai khác.` : /Không thế chấp|Đã xoá/.test(l.theChap || "") ? "Dạ, sổ không thế chấp (đã kiểm tra trang biến động của sổ). Trước khi cọc em vẫn nhờ công chứng tra cứu ngăn chặn cho chắc." : "Dạ, em xem trang 3, 4 của sổ (phần biến động) và nhờ công chứng tra cứu, báo anh/chị trước khi đặt cọc."]);
  if (l.type !== "Đất nền") Q.push(["Nhà đã hoàn công chưa?", /đã hoàn công/i.test(l.hoanCong || "") || num(l.dtSan) ? `Dạ, nhà đã được ghi nhận trên sổ${num(l.dtSan) ? ` (diện tích sàn ${l.dtSan} m²)` : ""}, ngân hàng định giá cả nhà lẫn đất.` : /chưa hoàn công/i.test(l.hoanCong || "") ? "Dạ, nhà có giấy phép nhưng chưa hoàn công nên sổ chưa ghi nhận nhà. Ngân hàng thường chỉ định giá phần đất. Hai bên thoả thuận ai làm hoàn công, em hỗ trợ thủ tục." : /không phép|sai phép/i.test(l.hoanCong || "") ? "Dạ, nhà xây chưa đúng giấy phép, giá trị chủ yếu tính theo đất. Em nói rõ để anh/chị cân nhắc." : "Dạ, em kiểm tra sổ xem nhà đã được ghi nhận chưa và báo anh/chị."]);
  Q.push(["Có tranh chấp, bị ngăn chặn hay dính lộ giới không?", `${/Đã kiểm tra/.test(l.tranhChap || "") ? "Dạ, em đã kiểm tra: không tranh chấp, không bị ngăn chặn giao dịch." : "Dạ, trước khi anh/chị cọc em nhờ văn phòng công chứng tra cứu ngăn chặn theo số sổ và hỏi phường, hàng xóm về tranh chấp ranh đất, lối đi."}${num(l.dtLoGioi) ? ` Lô có khoảng ${l.dtLoGioi} m² vướng lộ giới / quy hoạch, phần này không xây mới được, khi mở đường được bồi thường.` : l.loGioi ? ` Lộ giới đường trước nhà ${l.loGioi} m theo quy hoạch.` : ""}`]);
  if (/uỷ quyền|thừa kế/.test(l.nguoiBan || "")) Q.push(["Ai ký bán? Mua qua uỷ quyền có an toàn không?", /uỷ quyền/.test(l.nguoiBan) ? "Dạ, người bán ký theo hợp đồng uỷ quyền công chứng. Em kiểm tra phạm vi (có quyền bán, nhận tiền), thời hạn, và gọi xác nhận trực tiếp với chủ sổ. An toàn nhất là chủ sổ ký trực tiếp hoặc tiền thanh toán vào tài khoản chủ sổ." : "Dạ, nhà là tài sản thừa kế: các đồng thừa kế phải khai nhận / thoả thuận phân chia di sản và cập nhật sổ trước khi bán. Em liệt kê đủ người cần ký cho anh/chị."]);
  if (l.type !== "Căn hộ") Q.push(["Mua về tách thửa / chia lô được không?", /Đã tách/.test(l.tachThua || "") ? "Dạ, lô đã có sổ riêng." : /Tách được/.test(l.tachThua || "") ? "Dạ, lô đủ diện tích và bề rộng tối thiểu để tách thửa theo quy định của TP.HCM. Khi làm cần đo đạc, nộp hồ sơ ở bộ phận một cửa; em giới thiệu đơn vị đo đạc." : /Không tách/.test(l.tachThua || "") ? "Dạ, lô này không đủ điều kiện tách thửa, anh/chị mua để ở hoặc giữ nguyên lô." : "Dạ, tách thửa phụ thuộc diện tích, bề rộng tối thiểu và quy hoạch của từng khu. Em kiểm tra cụ thể theo quy định hiện hành của TP.HCM rồi báo anh/chị."]);
  Q.push(["Làm sao biết sổ thật, không bị lừa?", "Dạ, em xin bản sao sổ đủ các trang, đối chiếu tờ, thửa, diện tích với lô đất thật và bản đồ GIS. Trước khi cọc, mình nhờ văn phòng công chứng tra cứu ngăn chặn, hoặc nộp phiếu yêu cầu cung cấp thông tin đất đai ở Văn phòng đăng ký đất đai để xác nhận sổ thật, ai đứng tên, có thế chấp không. Sổ mẫu mới có mã QR thì quét để đối chiếu. Tiền cọc chuyển khoản vào tài khoản chủ sổ, có hợp đồng cọc rõ ràng."]);
  Q.push(["Thủ tục đặt cọc, thanh toán thế nào?", "Dạ, sau khi thống nhất giá, hai bên ký hợp đồng đặt cọc (thường 5–10% giá trị), ghi rõ giá, thời hạn công chứng, ai chịu thuế phí, tình trạng nhà bàn giao. Trước khi cọc mình kiểm tra sổ, quy hoạch, tình trạng thế chấp. Công chứng xong thanh toán phần còn lại, nên chuyển khoản qua ngân hàng, rồi nộp hồ sơ sang tên. Em theo sát từng bước cho anh/chị."]);
  Q.push(["Khi nào xem nhà được?", `Dạ, anh/chị cho em xin khung giờ thuận tiện, em hẹn chủ nhà và dẫn anh/chị đi xem ngay trong ngày.${call ? ` Anh/chị liên hệ ${call} (Zalo cùng số).` : ""}`]);
  return Q;
}
/* ---------- Pháp lý thửa đất / tài sản ----------
   Các ô anh tự chọn khi xem sổ, hỏi chủ; app dò rủi ro, đối chiếu số liệu sổ ↔ toạ độ ↔ GIS, soạn câu trả lời khách.
   Không phán sổ thật hay giả: chỉ cơ quan đăng ký đất đai và công chứng mới xác nhận được. */
const PL = {
  loaiDat: ["", "Toàn bộ đất ở (ODT/ONT)", "Đất ở + đất nông nghiệp", "Toàn bộ đất nông nghiệp (CLN, HNK, LUK…)", "Đất thương mại dịch vụ (TMD)", "Đất dự án / khác"],
  hinhThuc: ["", "Sổ riêng, 1 thửa", "Sổ chung (đồng sử dụng, nhiều người tên trên sổ)", "Sổ chung, chia bằng vi bằng / giấy tay", "Sổ tổng của dự án (chưa tách)", "Chưa có sổ"],
  dungTen: ["", "Cá nhân (độc thân)", "Vợ chồng / tài sản chung", "Nhiều người (thừa kế, đồng sở hữu)", "Hộ gia đình (cấp trước 2024)", "Công ty"],
  nguoiBan: ["", "Chủ trên sổ trực tiếp ký", "Bán qua hợp đồng uỷ quyền", "Người thừa kế (chưa khai nhận)", "Chưa rõ"],
  mauSo: ["", "Sổ đỏ cũ (trước 12/2009)", "Sổ hồng mẫu 2009–2014", "Sổ hồng mẫu 2014–7/2024", "Mẫu mới từ 8/2024 (có mã QR)"],
  theChap: ["", "Không thế chấp", "Đang thế chấp ngân hàng", "Đã xoá thế chấp (có ghi trên sổ)"],
  hoanCong: ["", "Nhà đã ghi nhận trên sổ (đã hoàn công)", "Có giấy phép, chưa hoàn công", "Xây không phép / sai phép", "Đất trống, không áp dụng"],
  tachThua: ["", "Đã tách sổ riêng", "Tách được (đủ diện tích, bề rộng tối thiểu)", "Không tách được", "Chưa kiểm tra"],
  tranhChap: ["", "Đã kiểm tra: không tranh chấp, không ngăn chặn", "Có tranh chấp / ngăn chặn", "Chưa kiểm tra"],
  thuePhi: ["", "Thông lệ: bán chịu thuế TNCN, mua chịu trước bạ", "Bên mua bao thuế phí", "Bên bán bao thuế phí", "Thoả thuận khác"],
};
const PL_LBL = { loaiDat: "Loại đất", hinhThuc: "Hình thức sổ", dungTen: "Người đứng tên", nguoiBan: "Người ký bán", mauSo: "Mẫu sổ", theChap: "Thế chấp / vay", hoanCong: "Nhà trên đất", tachThua: "Tách thửa", tranhChap: "Tranh chấp, ngăn chặn", thuePhi: "Thuế phí" };
const PL_TXT = [["maDat", "Ký hiệu loại đất trên sổ", 'placeholder="VD ODT 60; CLN 40"'], ["namCap", "Năm cấp sổ", 'inputmode="numeric"'], ["nganHang", "Ngân hàng đang thế chấp", ""], ["noVay", "Dư nợ còn lại (tỷ)", 'inputmode="decimal"'], ["dtLoGioi", "DT vướng lộ giới / QH (m²)", 'inputmode="decimal"'], ["plNote", "Ghi chú pháp lý", 'placeholder="VD: còn nợ tiền sử dụng đất, sổ cấp sai diện tích…"']];
const plHas = l => Object.keys(PL).some(k => l[k]) || PL_TXT.some(([k]) => l[k]);
function plForm(d) {
  const s = (k) => `<div><label>${PL_LBL[k]}</label><select data-f="${k}">${opts(PL[k], d[k] || "")}</select></div>`;
  return `<details class="more" data-sec="pl" ${openSecs.has("pl") || plHas(d) ? "open" : ""}><summary>⚖️ Pháp lý chi tiết: loại đất, sổ riêng/chung, vay, hoàn công…</summary>
<p class="note">Chọn theo sổ và lời chủ nhà. Để trống = chưa rõ. App tự dò rủi ro và soạn câu trả lời khách theo các ô này.</p>
<div class="g2">${["loaiDat", "hinhThuc", "dungTen", "nguoiBan", "mauSo", "theChap", "hoanCong", "tachThua", "tranhChap", "thuePhi"].map(s).join("")}</div>
<div class="g2">${PL_TXT.map(([k, t, x]) => f(k, t, x)).join("")}</div></details>`;
}
/* Đối chiếu số liệu: sổ ↔ toạ độ góc ↔ tin rao ↔ GIS. Lệch nhiều = phải hỏi lại / kiểm tra kỹ (không kết luận sổ giả). */
function soCheck(l) {
  const out = [], S = num(l.dtSo), od = num(l.dtOdt), nam = num(l.namCap);
  if (S && (l.soPts || []).length >= 3) { const A = ptsArea(l.soPts), p = Math.abs(A - S) / S * 100; out.push(p > 5 ? ["bad", `Diện tích theo toạ độ góc ≈ ${A.toFixed(1)} m², sổ ghi ${S} m² (lệch ${p.toFixed(0)}%). Kiểm tra lại bảng toạ độ hoặc sổ cấp sai, có thể phải đo đạc lại.`] : ["ok", `Diện tích theo toạ độ góc ≈ ${A.toFixed(1)} m² khớp sổ (${S} m²).`]); }
  if (S && num(l.area) && Math.abs(num(l.area) - S) / S > 0.1) out.push(["warn", `Tin rao ghi ${l.area} m², sổ ghi ${S} m²: báo khách theo sổ, hỏi chủ phần chênh (đất chưa công nhận, lấn chiếm, vướng lộ giới?).`]);
  if (S && num(l.w) && num(l.l) && Math.abs(num(l.w) * num(l.l) - S) / S > 0.15) out.push(["warn", `Ngang × dài (${l.w} × ${l.l} = ${(num(l.w) * num(l.l)).toFixed(0)} m²) lệch sổ ${S} m²: lô có thể không vuông, đo lại khi khảo sát.`]);
  if (od && S && od > S + 0.5) out.push(["bad", `Đất ở ${od} m² lớn hơn tổng diện tích sổ ${S} m²: số liệu sai, kiểm tra lại.`]);
  if (nam) {
    if (/QR/.test(l.mauSo || "") && nam < 2024) out.push(["bad", `Sổ mẫu mới có mã QR nhưng năm cấp ${nam}: mẫu có QR chỉ cấp từ 8/2024 (Luật Đất đai 2024). Hỏi lại: sổ cấp đổi hay ghi nhầm năm?`]);
    if (/trước 12\/2009/.test(l.mauSo || "") && nam > 2010) out.push(["bad", `Ghi sổ đỏ cũ nhưng năm cấp ${nam}: sổ đỏ mẫu cũ không còn cấp sau 12/2009. Kiểm tra lại.`]);
    if (nam > new Date().getFullYear()) out.push(["bad", `Năm cấp ${nam} chưa tới.`]);
  }
  if (l.soAddr && l.ward && !norm(l.soAddr).includes(norm(String(l.ward).replace(/\s*\(cũ\)/, "")).replace(/^phuong /, ""))) out.push(["warn", `Địa chỉ trên sổ (“${l.soAddr.slice(0, 60)}”) không có tên phường ${l.ward}. Sổ cũ có thể ghi xã/phường trước sáp nhập; nếu không phải thì hỏi lại.`]);
  if (l.gisTo && l.soTo && (String(l.gisTo) !== String(l.soTo) || String(l.gisThua) !== String(l.soThua))) out.push(["bad", `GIS tại vị trí ghim ra tờ ${l.gisTo} thửa ${l.gisThua}, sổ ghi tờ ${l.soTo} thửa ${l.soThua}. Ghim lệch hoặc sổ không phải thửa này: kiểm tra tại thực địa.`]);
  return out;
}
function plRisk(l) {
  const r = [], S = num(l.dtSo) || num(l.area), od = num(l.dtOdt), c = buildCalc(l);
  const add = (lv, t, todo) => r.push([lv, t, todo]);
  if (/vi bằng|giấy tay/i.test(l.hinhThuc || "") || l.legal === "Vi bằng") add("bad", "Mua bằng vi bằng / giấy tay: vi bằng chỉ ghi nhận sự kiện, không thay hợp đồng công chứng, không sang tên được. Rủi ro mất tiền, bị một nhà bán cho nhiều người.", "Chỉ nên mua khi đã tách sổ riêng. Nếu khách vẫn mua: giá phải thấp hẳn, khách tự chịu rủi ro, ghi rõ bằng văn bản.");
  else if (/Sổ chung/.test(l.hinhThuc || "") || l.legal === "Sổ chung") add("warn", "Sổ chung: bán phải có đủ chữ ký tất cả người trên sổ, hoặc phải tách thửa trước.", "Hỏi chủ: sổ mấy người đứng tên, ai đồng ý bán, tách thửa được không. Xin bản sao sổ đủ các trang.");
  if (/Sổ tổng/.test(l.hinhThuc || "") || l.legal === "Đang làm sổ") add("warn", "Chưa có sổ riêng: thời gian ra sổ, chi phí, nghĩa vụ tài chính chưa chắc.", "Xin văn bản của chủ đầu tư / cơ quan về tiến độ ra sổ; ghi trách nhiệm ra sổ vào hợp đồng.");
  if (/nông nghiệp/i.test(l.loaiDat || "") || (od && S && od < S - 0.5)) add("warn", `${od && S ? `Đất ở ${od} m² / ${S} m², còn ${(S - od).toFixed(0)} m² đất nông nghiệp` : "Có đất nông nghiệp"}: phần nông nghiệp không được xây nhà, muốn xây phải xin chuyển mục đích và nộp tiền sử dụng đất (tính theo bảng giá đất hiện hành, có thể rất lớn).`, "Hỏi phần nông nghiệp có nằm trong quy hoạch đất ở để chuyển mục đích được không (tra GIS), ước tiền chuyển mục đích trước khi báo giá cho khách.");
  if (/Toàn bộ đất nông nghiệp/.test(l.loaiDat || "")) add("bad", "Toàn bộ đất nông nghiệp: chưa được xây nhà. Giá trị phụ thuộc vào việc có chuyển lên đất ở được hay không.", "Tra quy hoạch: đất ở thì có thể chuyển mục đích; cây xanh, giao thông… thì không. Nói rõ với khách.");
  if (/Đang thế chấp/.test(l.theChap || "")) add("warn", `Sổ đang thế chấp${l.nganHang ? ` tại ${l.nganHang}` : ""}${num(l.noVay) ? `, dư nợ khoảng ${l.noVay} tỷ` : ""}: phải giải chấp trước khi công chứng sang tên.`, "Cách an toàn: khách đặt cọc → cùng chủ ra ngân hàng tất toán khoản vay (hoặc ngân hàng bên mua giải ngân trả nợ) → ngân hàng trả sổ, xoá thế chấp → công chứng. Ghi rõ các bước, thời hạn vào hợp đồng cọc.");
  if (/uỷ quyền/.test(l.nguoiBan || "")) add("warn", "Bán qua uỷ quyền: hợp đồng uỷ quyền hết hiệu lực khi người uỷ quyền mất hoặc huỷ uỷ quyền; phạm vi uỷ quyền phải có quyền bán, nhận tiền.", "Xem hợp đồng uỷ quyền bản công chứng: phạm vi, thời hạn. Gọi xác nhận trực tiếp với chủ sổ. Tốt nhất chủ sổ ký trực tiếp.");
  if (/thừa kế/i.test(l.nguoiBan || "") || /Nhiều người/.test(l.dungTen || "")) add("warn", "Nhiều người có quyền (thừa kế, đồng sở hữu): cần đủ người ký, nếu là thừa kế phải khai nhận / thoả thuận phân chia di sản và cập nhật sổ trước.", "Liệt kê đủ người có quyền, xem văn bản khai nhận thừa kế; người ở xa phải uỷ quyền công chứng.");
  if (/Vợ chồng/.test(l.dungTen || "")) add("info", "Tài sản chung vợ chồng: cả hai vợ chồng cùng ký hợp đồng.", "Xin giấy đăng ký kết hôn; ly hôn thì cần bản án / thoả thuận chia tài sản.");
  if (/Hộ gia đình/.test(l.dungTen || "")) add("warn", "Sổ cấp cho hộ gia đình: các thành viên có chung quyền sử dụng đất lúc cấp sổ đều phải đồng ý bán.", "Hỏi danh sách thành viên hộ lúc cấp sổ; công chứng viên sẽ yêu cầu đủ chữ ký hoặc văn bản đồng ý.");
  if (/Có tranh chấp/.test(l.tranhChap || "")) add("bad", "Đang có tranh chấp / ngăn chặn: không công chứng được.", "Dừng giao dịch đến khi giải quyết xong, có văn bản gỡ ngăn chặn.");
  else if (!/Đã kiểm tra/.test(l.tranhChap || "")) add("info", "Chưa kiểm tra tranh chấp, ngăn chặn giao dịch.", "Trước khi cọc: nhờ văn phòng công chứng tra cứu ngăn chặn theo số sổ; hỏi UBND phường, hàng xóm về tranh chấp ranh, lối đi.");
  if (/không phép|sai phép/i.test(l.hoanCong || "")) add("warn", "Nhà xây không phép / sai phép: có thể bị xử phạt, khó hoàn công, ngân hàng định giá thấp hoặc chỉ tính đất.", "Báo khách giá trị chủ yếu là đất; hỏi khả năng hợp thức hoá.");
  else if (/chưa hoàn công/i.test(l.hoanCong || "")) add("info", "Nhà chưa hoàn công: sổ chưa ghi nhận nhà, vay ngân hàng thường chỉ định giá phần đất.", "Hỏi chủ có giấy phép xây dựng, bản vẽ không; chi phí, thời gian hoàn công ai chịu.");
  if (num(l.dtLoGioi)) add("warn", `Vướng lộ giới / quy hoạch khoảng ${l.dtLoGioi} m²: phần này không được xây mới, khi mở đường được bồi thường theo giá nhà nước.`, `Báo khách diện tích sử dụng thật còn khoảng ${S ? (S - num(l.dtLoGioi)).toFixed(0) : "?"} m².`);
  if (c && c.op && !c.op.o) add("bad", `Ô phố ${opCode(c.op.k)} là đất ${c.op.cnTen}, không phải đất nhóm nhà ở.`, "Thường chỉ được sửa chữa, cải tạo; khi thực hiện quy hoạch có thể bị thu hồi. Nói rõ với khách.");
  if (/Không tách được/.test(l.tachThua || "")) add("info", "Không tách thửa được: khách mua để chia lô bán lại sẽ không làm được.", "");
  if (l.plNote) add("info", l.plNote, "");
  return r;
}
const SO_TEST = [
  ["Mẫu sổ đúng thời kỳ", "Sổ đỏ (bìa đỏ) cấp trước 12/2009; sổ hồng mẫu 2009 (Thông tư 17/2009) và 2014 (Thông tư 23/2014); từ 8/2024 mẫu mới có mã QR (Luật Đất đai 2024). Năm cấp phải khớp mẫu."],
  ["Mã QR (sổ mẫu mới)", "Quét QR bằng camera: phải mở ra trang của cơ quan nhà nước (tên miền .gov.vn) với thông tin khớp sổ. Không ra, ra trang lạ hoặc thông tin lệch là dấu hiệu nguy hiểm."],
  ["Số seri phôi, số vào sổ cấp GCN", "Seri phôi 2 chữ cái + 6 số (VD CS 123456) in ở trang 1; số vào sổ cấp GCN ghi ở trang 2 (VD CS01234). Chụp lại để công chứng / văn phòng đăng ký tra."],
  ["Chất lượng phôi, con dấu", "Phôi thật in hoa văn, màu đều, sắc nét; con dấu đỏ của cơ quan cấp (UBND quận/huyện hoặc Sở TN-MT / VPĐKĐĐ) tròn, chữ rõ, không lem; chữ ký người có thẩm quyền ký trực tiếp. Sờ thấy bề mặt giấy đặc biệt, không phải giấy in thường."],
  ["Trang 3, 4 (biến động)", "Xem đủ các trang: thế chấp, xoá thế chấp, chuyển nhượng, tách thửa có ghi và đóng dấu. Sổ đã chuyển nhượng cho người khác mà chưa ghi là rủi ro."],
  ["Đối chiếu thực địa", "Tờ / thửa / diện tích / toạ độ góc phải khớp lô đất thật và trang GIS. App đối chiếu sẵn ở phần trên khi anh đọc sổ, ghim vị trí."],
  ["Cách chắc chắn nhất", "1) Xin bản sao sổ, nhờ văn phòng công chứng tra cứu ngăn chặn và kiểm tra trước khi cọc. 2) Nộp phiếu yêu cầu cung cấp thông tin đất đai tại Chi nhánh Văn phòng đăng ký đất đai TP Thủ Đức (hoặc qua Cổng dịch vụ công): biết sổ có thật, ai đứng tên, đang thế chấp hay không. 3) Không chuyển tiền cọc lớn trước khi có kết quả."],
];
function plBlock(l) {
  const rows = [["Pháp lý", l.legal], ...Object.keys(PL).map(k => [PL_LBL[k], l[k]]), ["Ký hiệu loại đất", l.maDat], ["Năm cấp sổ", l.namCap], ["Ngân hàng", l.nganHang], ["Dư nợ", num(l.noVay) ? l.noVay + " tỷ" : ""], ["DT vướng lộ giới / QH", num(l.dtLoGioi) ? l.dtLoGioi + " m²" : ""]].filter(x => x[1]);
  const risk = plRisk(l), chk = soCheck(l), ic = { bad: "⛔", warn: "⚠️", info: "ℹ️", ok: "✅" };
  const miss = ["loaiDat", "hinhThuc", "dungTen", "theChap", "tranhChap"].filter(k => !l[k]).map(k => PL_LBL[k].toLowerCase());
  return `<h3>⚖️ Pháp lý</h3>${rows.length ? `<div class="scroll"><table>${rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td style="white-space:normal">${esc(v)}</td></tr>`).join("")}</table></div>` : ""}
${miss.length ? `<p class="note">Chưa rõ: ${esc(miss.join(", "))}. <a href="#" data-act="editPL">Bổ sung pháp lý</a></p>` : `<p class="note"><a href="#" data-act="editPL">Sửa pháp lý</a></p>`}
${risk.length ? `<div class="pl-risk">${risk.map(([lv, t, todo]) => `<div class="pl-r ${lv}"><b>${ic[lv]} ${esc(t)}</b>${todo ? `<div class="note">→ ${esc(todo)}</div>` : ""}</div>`).join("")}</div>` : ""}
<details class="more"><summary>🔍 Kiểm tra sổ thật / giả, đối chiếu số liệu</summary>
<div class="warn">App không xác định được sổ thật hay giả qua ảnh. Phần dưới giúp anh phát hiện dấu hiệu bất thường; xác nhận chắc chắn phải qua văn phòng đăng ký đất đai hoặc công chứng.</div>
${chk.length ? `<h4>Đối chiếu tự động</h4>${chk.map(([lv, t]) => `<div class="pl-r ${lv}">${ic[lv]} ${esc(t)}</div>`).join("")}` : `<p class="note">Chưa đủ số liệu để đối chiếu. Đọc sổ (có bảng toạ độ) và nhập năm cấp, mẫu sổ để app so.</p>`}
<p class="note">Xem thêm các tình huống hay gặp ở <a href="#" data-act="soTay">Công cụ → Pháp lý</a>.</p><h4>Tự kiểm tra khi cầm sổ</h4>${SO_TEST.map(([t, d]) => `<div class="log"><b>${esc(t)}</b><div>${esc(d)}</div></div>`).join("")}</details>`;
}
/* ---------- Sổ tay pháp lý môi giới: tình huống hay gặp khi bán đất nền, nhà phố (Q9 cũ) ----------
   Mỗi mục: [tình huống, dấu hiệu nhận biết, cách xử lý]. Nội dung kinh nghiệm chung, không thay tư vấn của công chứng / luật sư;
   quy định thay đổi theo thời gian (Luật Đất đai 2024 và văn bản hướng dẫn), con số cụ thể phải kiểm tra lại khi làm hồ sơ. */
const SOTAY = [
  ["📕 Sổ và giấy tờ", [
    ["Sổ chung nhiều người đứng tên", "Trang 1 có 2 tên trở lên, hoặc ghi “sử dụng chung”.", "Bán cả thửa: đủ chữ ký tất cả. Bán một phần: phải tách thửa trước. Hỏi rõ ai đồng ý, ai không."],
    ["Mua bằng vi bằng / giấy tay", "Chủ chỉ có vi bằng thừa phát lại hoặc giấy viết tay, sổ là sổ tổng của người khác.", "Vi bằng không thay hợp đồng công chứng, không sang tên được. Rủi ro một nền bán nhiều người, xây không phép. Chỉ giới thiệu khi khách hiểu rủi ro, giá thấp hẳn."],
    ["Sổ cấp cho hộ gia đình", "Ghi “Hộ ông/bà …”, thường cấp trước 2024.", "Các thành viên có chung quyền lúc cấp sổ phải ký hoặc có văn bản đồng ý. Hỏi sổ hộ khẩu / danh sách thành viên thời điểm cấp."],
    ["Sổ chưa cập nhật biến động", "Đã mua bán, tách, xây nhà… nhưng trang 3, 4 trống.", "Người trên sổ mới là chủ hợp pháp. Yêu cầu cập nhật / đăng ký biến động trước khi công chứng."],
    ["Sổ ghi nợ tiền sử dụng đất", "Trang 3, 4 có dòng “ghi nợ tiền sử dụng đất”.", "Phải nộp đủ trước khi chuyển nhượng. Hỏi số tiền, ai chịu, đưa vào giá."],
    ["Sổ đang thế chấp / cầm cố", "Trang biến động ghi thế chấp tại ngân hàng; hoặc chủ “đưa photo, sổ gốc gửi người khác”.", "Ngân hàng: cọc → tất toán → xoá thế chấp → công chứng. Cầm cố cho cá nhân (cầm sổ vay nóng) rất rủi ro: chủ nợ có thể tranh chấp, cẩn thận."],
    ["Chủ chỉ đưa bản photo", "Hẹn mãi không cho xem sổ gốc.", "Không nhận cọc lớn khi chưa thấy sổ gốc. Xin số seri, nhờ công chứng tra ngăn chặn."],
    ["Mất sổ / sổ hư, rách", "Chủ nói đang xin cấp lại.", "Chờ cấp lại xong mới giao dịch; giao dịch trong lúc này dễ bị lừa."],
    ["Sổ giả, sổ bị tẩy xoá", "Phôi mờ, dấu lem, mẫu không đúng năm, sửa số bằng tay, QR không ra trang nhà nước.", "Dùng mục 🔍 Kiểm tra sổ trong căn; xác nhận qua công chứng / văn phòng đăng ký đất đai trước khi chuyển tiền."],
  ]],
  ["🌾 Loại đất và quy hoạch", [
    ["Chỉ một phần là thổ cư", "Mục đích: ODT x m² + CLN/HNK y m².", "Chỉ xây trên phần đất ở. Chuyển mục đích phần còn lại phải phù hợp quy hoạch và nộp tiền sử dụng đất; ước chi phí trước khi báo giá."],
    ["Toàn bộ đất nông nghiệp", "CLN, HNK, LUK, NTS…; khu ruộng, vườn Long Trường, Phú Hữu, Long Phước.", "Chưa được xây nhà. Giá trị phụ thuộc chuyển được lên đất ở hay không (tra quy hoạch: đất ở mới được chuyển)."],
    ["Dính lộ giới / mở đường", "GIS có đường quy hoạch cắt qua; nhà hai bên đã lùi.", "Phần vướng lộ giới không xây mới, khi mở đường được bồi thường theo giá nhà nước (thấp hơn thị trường). Báo khách diện tích sử dụng thật."],
    ["Quy hoạch cây xanh, công trình công cộng, giao thông", "Ô phố CX, XD, GD, YT, TH…", "Thường chỉ sửa chữa, cải tạo; có thể bị thu hồi. Nói rõ, giá phải phản ánh."],
    ["Dự án treo / khu thu hồi", "Khu có quyết định thu hồi lâu năm chưa làm.", "Hỏi UBND phường; chỉ được sửa chữa nhỏ, khó xin phép xây."],
    ["Hành lang điện cao thế, sông rạch", "Dây điện trên đầu, sát kênh rạch.", "Bị hạn chế xây (khoảng cách an toàn, hành lang bảo vệ bờ). Kiểm tra trên GIS và thực địa."],
  ]],
  ["📐 Hiện trạng so với sổ", [
    ["Diện tích thực tế khác sổ", "Đo thực tế dư hoặc thiếu; tin rao ghi lớn hơn sổ.", "Giá tính theo sổ. Phần dư chưa công nhận thì chưa phải của khách. Đo đạc lại nếu lệch nhiều."],
    ["Lấn chiếm / tranh chấp ranh", "Tường rào lệch, hàng xóm khiếu nại, ranh trên sổ khác thực tế.", "Hỏi hàng xóm, tổ trưởng; đối chiếu toạ độ góc. Chưa rõ thì không cọc."],
    ["Không có lối đi / hẻm tự mở", "Đất trong hẻm chung của nhiều nhà, lối đi trên đất người khác.", "Kiểm tra lối đi có trên sổ hay là đường công cộng. Lối đi nhờ: rủi ro bị rào lại."],
    ["Nhà xây không phép, sai phép", "Không có giấy phép, xây quá tầng, lấn lộ giới.", "Có thể bị xử phạt, khó hoàn công, ngân hàng chỉ định giá đất."],
    ["Nhà chưa hoàn công", "Sổ chỉ có đất, chưa ghi nhà.", "Vay khó, định giá thấp. Thoả thuận ai làm hoàn công, chi phí."],
    ["Nhà xây trên đất nông nghiệp", "Có nhà nhưng sổ ghi CLN/HNK.", "Vi phạm, có thể bị buộc tháo dỡ hoặc phạt; không hoàn công được. Giá chỉ tính như đất nông nghiệp."],
  ]],
  ["👥 Người bán", [
    ["Tài sản chung vợ chồng", "Mua trong thời kỳ hôn nhân, hoặc sổ đứng tên cả hai.", "Cả hai cùng ký. Đứng tên một người vẫn có thể là tài sản chung: công chứng yêu cầu chứng minh tình trạng hôn nhân."],
    ["Đã ly hôn / đang ly hôn", "Chủ nói “nhà của tôi, vợ/chồng cũ không liên quan”.", "Cần bản án / quyết định ly hôn có phần chia tài sản hoặc thoả thuận. Đang ly hôn: dễ bị ngăn chặn."],
    ["Chủ đã mất, con cháu bán", "Người đứng tên đã mất.", "Phải khai nhận / thoả thuận phân chia di sản, đủ người thừa kế ký, cập nhật sổ rồi mới bán."],
    ["Bán qua uỷ quyền", "Người bán cầm hợp đồng uỷ quyền.", "Xem phạm vi (bán, nhận tiền), thời hạn; uỷ quyền chấm dứt khi người uỷ quyền mất. Gọi xác nhận với chủ sổ; tiền chuyển vào tài khoản chủ sổ."],
    ["Chủ ở nước ngoài / ở xa", "Không về ký được.", "Uỷ quyền tại cơ quan đại diện Việt Nam ở nước ngoài hoặc công chứng, hợp pháp hoá đúng thủ tục."],
    ["Chủ đang nợ, bị kê biên, thi hành án", "Nhiều người đến đòi nợ, có thông báo của toà, thi hành án.", "Tra cứu ngăn chặn trước khi cọc; tài sản bị kê biên không công chứng được."],
    ["Môi giới “chặn đầu” giả làm chủ", "Người dẫn xem không phải chủ, ép cọc nhanh.", "Gặp trực tiếp chủ trên sổ, đối chiếu căn cước với sổ. Ký cọc với chủ sổ."],
  ]],
  ["🤝 Đặt cọc và thanh toán", [
    ["Cọc giấy tay sơ sài", "Không ghi rõ giá, hạn công chứng, phạt cọc.", "Hợp đồng cọc ghi: giá, tiến độ thanh toán, hạn công chứng, ai chịu thuế phí, tình trạng giao nhà, phạt cọc, xử lý khi bị ngăn chặn / không giải chấp được. Nên công chứng hợp đồng cọc nếu số tiền lớn."],
    ["Một nhà bán cho nhiều người", "Chủ nhận cọc nhiều khách.", "Tra ngăn chặn; cọc với chủ sổ; nên giữ sổ gốc hoặc công chứng hợp đồng cọc."],
    ["Ghi giá thấp trên hợp đồng để giảm thuế", "Chủ / khách đề nghị ghi giá thấp hơn thực tế.", "Rủi ro bị truy thu, phạt; khi tranh chấp chỉ đòi được theo giá ghi trên hợp đồng. Khuyên ghi đúng giá."],
    ["Thanh toán tiền mặt, qua người trung gian", "Chủ yêu cầu đưa tiền cho người nhà / môi giới.", "Chuyển khoản vào tài khoản chủ sổ, ghi nội dung rõ. Khoản lớn: dùng tài khoản phong toả / ngân hàng giữ hộ."],
    ["Nhà đang cho thuê", "Có người thuê, hợp đồng còn hạn.", "Thoả thuận bàn giao: thanh lý hay chuyển hợp đồng thuê cho người mua, ai giữ tiền cọc của người thuê."],
    ["Phí môi giới bị chối", "Khách / chủ tự giao dịch sau khi anh dẫn xem.", "Ký thoả thuận phí môi giới (hoặc ghi trong phiếu xem nhà) trước khi dẫn đi; lưu tin nhắn, lịch xem."],
  ]],
  ["💰 Thuế, phí, vay", [
    ["Thuế thu nhập cá nhân, lệ phí trước bạ", "Khách hỏi ai chịu, bao nhiêu.", "Thông lệ: bán chịu thuế TNCN, mua chịu lệ phí trước bạ; tỷ lệ tính theo quy định hiện hành (luật có thể thay đổi), kiểm tra lại với công chứng. Ghi rõ trong hợp đồng cọc."],
    ["Phí công chứng, đo vẽ, thẩm định", "Phát sinh khi làm hồ sơ.", "Báo trước cho khách; thường bên mua chịu, trừ khi thoả thuận khác."],
    ["Khách vay ngân hàng", "Khách cần vay 50–70%.", "Cho ngân hàng định giá sớm (định giá thường thấp hơn giá mua). Nhà chưa hoàn công, đất nông nghiệp, vi bằng: vay khó hoặc không vay được. Thoả thuận tiến độ giải ngân trong hợp đồng cọc."],
  ]],
  ["✂️ Tách thửa, hợp thửa, chia lô", [
    ["Mua lô lớn để chia nhỏ", "Khách đầu tư muốn tách nhiều nền.", "Tách phải đủ diện tích, bề rộng tối thiểu theo quy định TP.HCM hiện hành, phù hợp quy hoạch, có lối đi; chia nhiều lô có thể phải làm hạ tầng như dự án. Kiểm tra trước khi tư vấn."],
    ["Đất phân lô tự phát", "Khu mới chia nền, đường đất, chưa có sổ riêng từng nền.", "Rủi ro không ra sổ, bị xử phạt, không xin phép xây được. Hỏi kỹ từng nền đã có sổ riêng chưa."],
    ["Hợp thửa để xây lớn", "Mua 2 lô liền kề.", "Hợp thửa được khi cùng mục đích sử dụng, liền kề; làm thủ tục trước khi xin phép xây."],
  ]],
];
const SOTAY_CHECK = ["Xem sổ gốc, chụp đủ các trang (cả trang biến động)", "Đối chiếu căn cước người bán với tên trên sổ", "Kiểm tra tình trạng hôn nhân / người cùng đứng tên / thừa kế", "Tra quy hoạch trên GIS theo tờ thửa hoặc toạ độ sổ", "Đo thực tế, đối chiếu ranh, diện tích, lối đi", "Hỏi thế chấp, nợ tiền sử dụng đất", "Nhờ công chứng tra cứu ngăn chặn", "Thống nhất ai chịu thuế phí, hạn công chứng, phạt cọc", "Tiền cọc chuyển khoản vào tài khoản chủ sổ", "Ký thoả thuận phí môi giới"];
let stQ = "";
function viewSoTay() {
  const q = norm(stQ.trim());
  const secs = SOTAY.map(([h, items]) => [h, items.filter(it => !q || norm(it.join(" ")).includes(q))]).filter(([, it]) => it.length);
  return `<p class="note">Các tình huống pháp lý hay gặp khi bán đất nền, nhà phố khu Q9 cũ, kèm dấu hiệu và cách xử lý. Kinh nghiệm chung, không thay tư vấn của công chứng, luật sư. Quy định thay đổi theo thời gian: con số cụ thể (thuế, diện tích tách thửa…) kiểm tra lại khi làm hồ sơ.</p>
<input data-st="q" value="${esc(stQ)}" placeholder="Tìm: thế chấp, vi bằng, thừa kế, lộ giới…" style="margin:6px 0">
<details class="more" ${q ? "" : "open"}><summary>✅ Kiểm tra trước khi cho khách đặt cọc (${SOTAY_CHECK.length} việc)</summary><ol class="note" style="padding-left:20px">${SOTAY_CHECK.map(x => `<li>${esc(x)}</li>`).join("")}</ol></details>
<div id="stOut">${secs.map(([h, it]) => `<h3>${esc(h)}</h3>${it.map(([t, d, x]) => `<details class="more"><summary>${esc(t)}</summary><div class="note"><b>Dấu hiệu:</b> ${esc(d)}</div><div style="margin-top:4px"><b>Xử lý:</b> ${esc(x)}</div></details>`).join("")}`).join("") || `<p class="note">Không thấy mục nào.</p>`}</div>`;
}
function qaBlock(l) {
  const Q = qaList(l);
  return `<details class="more"><summary>Khách hỏi – trả lời mẫu (${Q.length} câu)</summary><p class="note">Soạn theo thông tin của căn này. Đọc lại, sửa cho đúng thực tế trước khi gửi khách.</p>${Q.map(([q, a]) => `<div class="log"><b>${esc(q)}</b><div>${esc(a)}</div><button class="btn sm ghost" style="margin-top:6px" data-act="copyTxt" data-v="${esc(a)}">Chép câu trả lời</button></div>`).join("")}</details>`;
}
/* ---------- Xung quanh căn (OpenStreetMap, điện thoại gọi thẳng Overpass) ----------
   Đường lớn, công trình đang/sắp xây, trường, bệnh viện, chợ, công viên, và các điểm cần lưu ý
   (nghĩa trang, chùa, nhà thờ, đình, miếu). Dữ liệu cộng đồng, có thể thiếu. Kết quả lưu trên máy. */
const OVERPASS = "https://overpass-api.de/api/interpreter";
const arKey = l => `sohang_ar_${(+l.lat).toFixed(4)}_${(+l.lng).toFixed(4)}`;
const arGet = l => { try { return JSON.parse(localStorage[arKey(l)] || "null"); } catch (_) { return null; } };
const arBusy = new Set();
function arQuery(lat, lng) {
  const A = r => `(around:${r},${lat},${lng})`;
  return `[out:json][timeout:25];
(way["highway"~"^(motorway|trunk|primary|secondary|tertiary)$"]["name"]${A(1000)};way["highway"="construction"]${A(2000)};way["highway"="proposed"]${A(2000)};
way["highway"~"^(trunk|primary|secondary|tertiary|unclassified|residential|living_street|service|track|pedestrian|footway|path|steps)$"]${A(DV_R)};)->.r;
.r out tags geom;
(nwr["landuse"="construction"]${A(1000)};nwr["building"="construction"]["name"]${A(1000)};
nwr["landuse"="cemetery"]${A(1000)};nwr["amenity"="grave_yard"]${A(1000)};nwr["historic"="tomb"]${A(500)};
nwr["amenity"="place_of_worship"]${A(800)};
nwr["amenity"~"^(school|kindergarten|university|college|hospital|clinic|marketplace)$"]${A(1500)};
nwr["shop"~"^(supermarket|mall)$"]${A(1500)};nwr["leisure"="park"]["name"]${A(1200)};);
out tags center;`;
}
function segDist(p, a, b) { const k = Math.cos(p.lat * Math.PI / 180) * 111320, q = 110540; const ax = (a.lon - p.lng) * k, ay = (a.lat - p.lat) * q, bx = (b.lon - p.lng) * k, by = (b.lat - p.lat) * q; const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy; const t = L2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L2)) : 0; return Math.hypot(ax + t * dx, ay + t * dy); }
function arClassify(el, p) {
  const t = el.tags || {}, name = t.name || t["name:vi"] || "";
  let d;
  if (el.geometry && el.geometry.length > 1) { d = Infinity; for (let i = 1; i < el.geometry.length; i++) d = Math.min(d, segDist(p, el.geometry[i - 1], el.geometry[i])); }
  else { const c = el.center || el; if (c.lat == null) return null; d = dist(p, { lat: c.lat, lng: c.lon }); }
  const n = norm(name);
  if (t.highway === "construction" || t.highway === "proposed") return { g: "xay", name: (name || "Tuyến đường") + (t.highway === "proposed" ? " (quy hoạch)" : " (đang thi công)"), d };
  if (t.highway) return /^(motorway|trunk|primary|secondary|tertiary)$/.test(t.highway) && name ? { g: "duong", name, d, cls: t.highway } : null;
  if (t.landuse === "construction" || t.building === "construction") return { g: "xay", name: name || "Công trình đang xây dựng", d };
  if (t.landuse === "cemetery" || t.amenity === "grave_yard") return { g: "luuy", name: name || "Nghĩa trang / khu mộ", kind: "Nghĩa trang, mộ", d };
  if (t.historic === "tomb") return { g: "luuy", name: name || "Mộ", kind: "Mộ", d };
  if (t.amenity === "place_of_worship") { const kind = /chua|tu vien|thien vien|tinh xa/.test(n) || t.religion === "buddhist" ? "Chùa" : /nha tho|giao xu|thanh duong/.test(n) || t.religion === "christian" ? "Nhà thờ" : /dinh\b/.test(n) ? "Đình" : /mieu|den\b|dien\b/.test(n) ? "Đền, miếu" : "Nơi thờ tự"; return { g: "luuy", name: name || kind, kind, d }; }
  if (t.amenity === "hospital" || t.amenity === "clinic") return { g: "yte", name: name || (t.amenity === "hospital" ? "Bệnh viện" : "Phòng khám"), kind: t.amenity === "hospital" ? "Bệnh viện" : "Phòng khám", d };
  if (t.amenity === "kindergarten") return { g: "truong", name: name || "Trường mầm non", kind: "Mầm non", d };
  if (t.amenity === "school") return { g: "truong", name: name || "Trường học", kind: /tieu hoc/.test(n) ? "Tiểu học" : /trung hoc co so|thcs/.test(n) ? "THCS" : /trung hoc pho thong|thpt/.test(n) ? "THPT" : /mam non|mau giao/.test(n) ? "Mầm non" : "Trường", d };
  if (t.amenity === "university" || t.amenity === "college") return { g: "truong", name: name || "Trường đại học", kind: "Đại học, cao đẳng", d };
  if (t.amenity === "marketplace") return { g: "mua", name: name || "Chợ", kind: "Chợ", d };
  if (t.shop) return { g: "mua", name: name || (t.shop === "mall" ? "Trung tâm thương mại" : "Siêu thị"), kind: t.shop === "mall" ? "TTTM" : "Siêu thị", d };
  if (t.leisure === "park") return { g: "cv", name, kind: "Công viên", d };
  return null;
}
/* ---------- Đường vào: tự gợi ý mặt tiền / hẻm từ vị trí thửa + OpenStreetMap ----------
   Có toạ độ góc thửa trên sổ: đo từ cạnh thửa ra mép đường (chính xác hơn). Chỉ có ghim: đo từ ghim, coi ghim ở giữa nhà.
   Mép đường = tim đường trừ nửa bề rộng (lấy thẻ width nếu có, không thì ước theo loại đường).
   OSM ở TP.HCM hầu như không ghi độ rộng hẻm, nên chỉ gợi ý mặt tiền hay hẻm (kèm tên); hẻm rộng bao nhiêu anh chọn một chạm. */
const DV_R = 70;
const DV_HALF = { motorway: 12, trunk: 12, primary: 10, secondary: 8, tertiary: 6, unclassified: 4, residential: 4, living_street: 3, service: 2.5, track: 2, pedestrian: 2, footway: 1, path: 1, steps: 1 };
const DV_SMALL = /^(service|track|pedestrian|footway|path|steps|living_street|residential|unclassified)$/;
function dvGeom(l) {
  const p = { lat: +l.lat, lng: +l.lng }, k = Math.cos(p.lat * Math.PI / 180) * 111320, q = 110540;
  const xy = (lat, lng) => [(lng - p.lng) * k, (lat - p.lat) * q];
  const so = (l.soPts || []).length >= 3;
  const shape = so ? l.soPts.map(([x, y]) => { const w = fromVN2000(+x, +y); return xy(w.lat, w.lng); }) : [[0, 0]];
  return { xy, shape, so };
}
function dvPtSeg(P, A, B) { const dx = B[0] - A[0], dy = B[1] - A[1], L2 = dx * dx + dy * dy, t = L2 ? Math.max(0, Math.min(1, ((P[0] - A[0]) * dx + (P[1] - A[1]) * dy) / L2)) : 0; return Math.hypot(A[0] + t * dx - P[0], A[1] + t * dy - P[1]); }
function dvCross(a, b, c, d) { const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; }
function dvInside(P, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > P[1]) !== (yj > P[1]) && P[0] < (xj - xi) * (P[1] - yi) / (yj - yi) + xi) c = !c; } return c; }
/* Khoảng cách (m) từ tim đường (đường gấp khúc) tới thửa (đa giác) hoặc ghim (1 điểm). */
function dvDist(line, shape) {
  if (shape.length === 1) { let d = Infinity; for (let i = 1; i < line.length; i++) d = Math.min(d, dvPtSeg(shape[0], line[i - 1], line[i])); return d; }
  if (line.some(P => dvInside(P, shape))) return 0;
  let d = Infinity;
  for (let i = 1; i < line.length; i++) for (let j = 0; j < shape.length; j++) {
    const A = line[i - 1], B = line[i], C = shape[j], D = shape[(j + 1) % shape.length];
    if (dvCross(A, B, C, D)) return 0;
    d = Math.min(d, dvPtSeg(C, A, B), dvPtSeg(D, A, B), dvPtSeg(A, C, D), dvPtSeg(B, C, D));
  }
  return d;
}
const dvIsHem = (t, name) => /^(hem|kiet|ngo|ngach)\b/.test(norm(name)) || (!name && DV_SMALL.test(t.highway || ""));
const dvWidth = t => { const w = parseFloat(String(t.width || "").replace(",", ".")); return w > 0 && w < 60 ? w : null; };
/* Loại hẻm theo độ rộng (m) theo cách app đang chia: ≥ 5 m xe hơi, 3–5 m, dưới 3 m xe máy. */
const dvAlleyOf = (w, cls) => w != null ? (w >= 5 ? "Hẻm xe hơi" : w >= 3 ? "Hẻm 3–5m" : "Hẻm xe máy") : /^(footway|path|steps)$/.test(cls) ? "Hẻm xe máy" : "";
function duongVao(elements, l) {
  if (l.lat == null) return null;
  const { xy, shape, so } = dvGeom(l), thr = so ? 3 : 12, best = new Map();
  for (const el of elements) {
    const t = el.tags || {}; if (!t.highway || !el.geometry || el.geometry.length < 2 || t.highway === "construction" || t.highway === "proposed") continue;
    const name = t.name || t["name:vi"] || "", hem = dvIsHem(t, name), w = dvWidth(t);
    const d = dvDist(el.geometry.map(g => xy(g.lat, g.lon)), shape), gap = d - (w != null ? w / 2 : DV_HALF[t.highway] ?? 3);
    if (!isFinite(d) || d > DV_R) continue;
    const key = name ? norm(name) : "#" + el.id, old = best.get(key);
    if (!old || old.gap > gap) best.set(key, { name: name || (hem ? "Hẻm (bản đồ chưa có tên)" : "Đường chưa có tên"), cls: t.highway, hem, w, gap: Math.round(Math.max(0, gap) * 10) / 10, d: Math.round(d) });
  }
  const all = [...best.values()].sort((a, b) => a.gap - b.gap), front = all.filter(x => x.gap <= thr);
  const street = front.find(x => !x.hem), alley = front.find(x => x.hem);
  const base = { so, list: all.slice(0, 5) };
  /* Sát cả đường lẫn hẻm: đường phải gần ngang hẻm mới tính mặt tiền (căn góc); hẻm gần hẳn thì là căn đầu hẻm. */
  if (street && (!alley || street.gap <= alley.gap + (so ? 1 : 2))) return { ...base, kind: "mt", road: street.name, cls: street.cls, w: street.w, alley: "Mặt tiền", goc: alley && alley.name };
  if (alley) {
    const out = all.filter(x => !x.hem).sort((a, b) => a.d - b.d)[0];
    return { ...base, kind: "hem", road: alley.name, cls: alley.cls, w: alley.w, alley: dvAlleyOf(alley.w, alley.cls), ra: out ? { name: out.name, d: out.d } : null, dauHem: !!street };
  }
  return { ...base, kind: "none" };
}
const DV_HEMS = ["Hẻm xe hơi", "Hẻm 3–5m", "Hẻm xe máy"];
function dvBlock(l, c) {
  const dv = c && c.dv; if (!dv || !find(L, l.id)) return "";
  const src = dv.so ? "đo từ cạnh thửa theo toạ độ sổ" : "đo từ ghim (ghim lệch thì kết quả lệch, nên đọc toạ độ sổ)";
  const cur = l.alley || "Chưa rõ", btn = (val, txt) => `<button class="btn sm ${cur === val ? "" : "ghost"}" data-act="dvSet" data-id="${esc(l.id)}" data-v="${esc(val)}">${cur === val ? "✓ " : ""}${esc(txt || val)}</button>`;
  let head, body = "", btns = "";
  if (dv.kind === "mt") {
    head = `Mặt tiền ${/^(đường|phố|quốc lộ|tỉnh lộ|xa lộ)\b/i.test(dv.road) ? "" : "đường "}${dv.road}`;
    if (dv.goc) body = `Thửa còn sát ${dv.goc}: có thể là căn góc, anh xem thực tế.`;
    btns = btn("Mặt tiền");
  } else if (dv.kind === "hem") {
    head = dv.road;
    body = [dv.w != null ? `Bản đồ ghi rộng khoảng ${String(dv.w).replace(".", ",")} m.` : "Bản đồ chưa ghi độ rộng hẻm, anh chọn theo thực tế.", dv.ra ? (dv.dauHem ? `Gần đầu hẻm, sát ${dv.ra.name}.` : `Ra ${dv.ra.name} khoảng ${mS(dv.ra.d)} (đường chim bay).`) : ""].filter(Boolean).join(" ");
    btns = DV_HEMS.map(h => btn(h, h === dv.alley ? h + " (gợi ý)" : h)).join("");
  } else {
    head = "Chưa xác định được";
    body = "Bản đồ không có đường hay hẻm nào sát thửa. Có thể hẻm nhỏ chưa được vẽ trên bản đồ, anh chọn tay ở mục Sửa.";
  }
  return `<div class="ar-g dv"><div class="ar-h">🚪 Đường vào (gợi ý)</div><div class="ar-r"><span><b>${esc(head)}</b></span></div>${body ? `<div class="ar-n">${esc(body)}</div>` : ""}
${btns ? `<div class="row" style="flex-wrap:wrap;margin-top:6px">${btns}</div>` : ""}<div class="ar-n">Đang lưu: <b>${esc(cur)}</b>. Gợi ý ${esc(src)}, dữ liệu OpenStreetMap. Bấm để chọn, app không tự đổi.</div></div>`;
}
async function loadAround(l, force) {
  if (l.lat == null || arBusy.has(l.id) || (!force && arGet(l))) return;
  arBusy.add(l.id); const box = $("#around"); if (box) box.innerHTML = `<p class="note">Đang quét xung quanh căn (đường lớn, trường, bệnh viện, chùa, nghĩa trang…)…</p>`;
  try {
    const r = await fetch(OVERPASS, { method: "POST", body: new URLSearchParams({ data: arQuery(+l.lat, +l.lng) }) });
    if (!r.ok) throw new Error("máy chủ bản đồ trả lỗi " + r.status);
    const j = await r.json(), p = { lat: +l.lat, lng: +l.lng }, best = new Map();
    for (const el of j.elements || []) { const x = arClassify(el, p); if (!x || !isFinite(x.d)) continue; x.named = !!((el.tags || {}).name || (el.tags || {})["name:vi"]); const k = x.g + "|" + norm(x.name); if (!best.has(k) || best.get(k).d > x.d) best.set(k, { ...x, d: Math.round(x.d) }); }
    const items = [...best.values()].sort((a, b) => a.d - b.d), dv = duongVao(j.elements || [], l);
    try { localStorage[arKey(l)] = JSON.stringify({ t: Date.now(), items, dv }); } catch (_) {}
  } catch (e) { const b2 = $("#around"); if (b2) b2.innerHTML = `<div class="warn">Chưa quét được (${esc(e.message || e)}). Kiểm tra mạng rồi bấm thử lại.</div><button class="btn sm ghost" data-act="arScan" data-id="${esc(l.id)}">Quét lại</button>`; arBusy.delete(l.id); return; }
  arBusy.delete(l.id);
  const b3 = $("#around"); if (b3 && sheet && sheet.id === l.id) b3.outerHTML = aroundBlock(l);
}
const AR_G = [["duong", "🛣️", "Đường lớn", 1000, 5], ["xay", "🏗️", "Đang xây, quy hoạch", 2000, 4], ["truong", "🏫", "Trường học", 1500, 5], ["yte", "🏥", "Bệnh viện, phòng khám", 1500, 4], ["mua", "🛒", "Chợ, siêu thị, TTTM", 1500, 4], ["cv", "🌳", "Công viên", 1200, 3], ["luuy", "⚠️", "Cần lưu ý: nghĩa trang, mộ, chùa, nhà thờ, đình, miếu", 1000, 8]];
const mS = d => d < 1000 ? `${d} m` : (d / 1000).toFixed(1).replace(".", ",") + " km";
function aroundBlock(l) {
  if (l.lat == null) return `<div id="around"><h3>Xung quanh căn</h3><div class="warn">Căn này chưa ghim vị trí nên chưa xem được đường lớn, trường, bệnh viện, chùa, nghĩa trang xung quanh. Bấm <b>Sửa</b> → <b>Ghim trên bản đồ</b> (hoặc chụp ảnh sổ có bảng toạ độ) rồi lưu.</div></div>`;
  const c = arGet(l);
  if (!c) { setTimeout(() => loadAround(l), 50); return `<div id="around"><h3>Xung quanh căn</h3><p class="note">Đang quét…</p></div>`; }
  if (!("dv" in c) && find(L, l.id)) setTimeout(() => loadAround(l, true), 50); /* bản quét cũ chưa có gợi ý đường vào */
  const key = x => norm(String(x.name).replace(/^(đường|phố)\s+/i, "").replace(/\s*\(.*\)$/, ""));
  const by = g => { const seen = new Set(); return c.items.filter(x => x.g === g && !seen.has(key(x)) && seen.add(key(x))); };
  const lbl = x => `${x.kind && x.named && !norm(x.name).includes(norm(x.kind)) ? `<span class="ar-k">${esc(x.kind)}</span> ` : ""}${esc(x.name)}`;
  const rows = AR_G.map(([g, ic, t, lim, n]) => {
    const all = by(g).filter(x => x.d <= lim), xs = all.slice(0, n);
    if (!xs.length) return g === "luuy" ? `<div class="ar-g ok"><div class="ar-h">✅ Không thấy nghĩa trang, chùa, đình, miếu trong 1 km</div><div class="ar-n">Theo dữ liệu bản đồ, anh nhìn thêm thực tế khi khảo sát.</div></div>` : "";
    return `<div class="ar-g ${g === "luuy" ? "warn2" : ""}"><div class="ar-h">${ic} ${t}</div>${xs.map(x => `<div class="ar-r"><span>${lbl(x)}</span><b class="${g === "luuy" ? (x.d < 200 ? "near-bad" : "") : x.d < 300 ? "near-good" : ""}">${mS(x.d)}</b></div>`).join("")}${all.length > n ? `<div class="ar-n">và ${all.length - n} nơi khác</div>` : ""}</div>`;
  }).join("");
  const main = c.items.filter(x => x.g === "duong" && /^(motorway|trunk|primary|secondary)$/.test(x.cls || ""))[0];
  return `<div id="around"><h3>Xung quanh căn</h3>${dvBlock(l, c)}${main ?`<div class="ar-top"><span>Ra trục đường chính<br><b>${esc(main.name)}</b></span><b class="ar-big">${main.d < 30 ? "Mặt đường" : mS(main.d)}</b></div>` : ""}${rows}
<div class="row"><button class="btn sm ghost" data-act="arAmen" data-id="${esc(l.id)}">Đưa vào ô Tiện ích</button><button class="btn sm ghost" data-act="arScan" data-id="${esc(l.id)}">Quét lại</button></div>
<p class="note">Khoảng cách đường chim bay từ ghim. Dữ liệu OpenStreetMap (cộng đồng đóng góp) nên có thể thiếu, nhất là mộ lẻ trong khu dân cư, miếu nhỏ: khi khảo sát anh nhìn thêm thực tế. Quét ngày ${esc(fmtD(new Date(c.t).toISOString().slice(0, 10)))}.</p></div>`;
}
/* Dòng tiện ích tích cực để gửi khách (không đưa mục cần lưu ý). */
function arLine(l) {
  const c = l.lat != null && arGet(l); if (!c) return "";
  const pick = (g, n, lim) => c.items.filter(x => x.g === g && x.d <= lim).slice(0, n);
  const xs = [...c.items.filter(x => x.g === "duong" && /^(motorway|trunk|primary|secondary)$/.test(x.cls || "") && x.d <= 1500).slice(0, 1), ...pick("duong", 2, 800), ...pick("truong", 2, 1000), ...pick("yte", 1, 1500), ...pick("mua", 2, 1200), ...pick("cv", 1, 1000)];
  const seen = new Set(); xs.splice(0, xs.length, ...xs.filter(x => !seen.has(x.name) && seen.add(x.name)));
  return xs.length ? xs.map(x => `${x.g === "duong" && !/^đường/i.test(x.name) ? "đường " : ""}${x.name} ${mS(x.d)}`).join(", ") : "";
}
/* ---------- Video của căn (lưu ngay trên máy, IndexedDB) ---------- */
const vidFiles = {};
const mb = n => (n / 1048576).toFixed(n > 104857600 ? 0 : 1).replace(".", ",") + " MB";
function prepVids(l) { for (const v of l.videos || []) if (!vidFiles[v.path]) idbBlob(v.path).then(b => { if (b) vidFiles[v.path] = new File([b], v.name || "video.mp4", { type: b.type || "video/mp4" }); }).catch(() => {}); }
function ttText(l) {
  const ward = String(l.ward || "").replace(" (cũ)", ""), P = priceOf(l), m = me();
  const tags = ["#nhadatthuduc", "#nhadatquan9", "#" + norm(ward).replace(/[^a-z0-9]/g, ""), l.type === "Đất nền" ? "#datnen" : "#nhapho", "#batdongsan", "#muanha", P ? (P < 5 ? "#nhaduoi5ty" : P <= 10 ? "#nha5den10ty" : "#nhatren10ty") : ""].filter(Boolean).join(" ");
  return [`🏡 ${l.type} ${ward} – ${P ? ty(P) : "giá tốt"}`, `📐 ${l.area || "?"} m²${l.w ? ` (${l.w}×${l.l || "?"})` : ""}${l.floors ? ` · ${l.floors} tầng` : ""}${l.alley && l.alley !== "Chưa rõ" ? ` · ${l.alley}` : ""}`, l.legal && l.legal !== "Khác" ? `📄 ${l.legal}` : "", mocLine(l) ? "📍 " + mocLine(l).replace(/^Gần: /, "Gần ") : "", m.name || m.phone ? `📞 ${[m.name, m.phone].filter(Boolean).join(" - ")}` : "", tags].filter(Boolean).join("\n");
}
function videoBlock(l) {
  const vs = l.videos || []; prepVids(l);
  return `<h3>🎬 Video của căn ${vs.length ? `(${vs.length})` : ""}</h3>
${vs.map((v, i) => `<div class="vid"><video src="${esc(IDB_URLS.get(v.path) || "")}" controls playsinline preload="metadata"></video><div class="meta">${esc(fmtD(v.date || ""))} · ${mb(v.size || 0)}</div><div class="row"><button class="btn sm" data-act="shareVid" data-i="${i}">Chia sẻ → TikTok / CapCut / Zalo…</button><button class="btn sm ghost" data-act="delVid" data-i="${i}">Xoá</button></div></div>`).join("")}
<label class="btn ${vs.length ? "ghost" : ""}" style="width:100%;text-align:center;margin-top:6px">＋ Quay / chọn video<input type="file" accept="video/*" hidden data-act="addVideo"></label>
${vs.length ? `<button class="btn ghost" style="width:100%;margin-top:8px" data-act="copyTxt" data-v="${esc(ttText(l))}">Chép mô tả đăng TikTok</button>` : ""}
<p class="note">Video lưu ngay trong app trên máy này. Đăng TikTok: bấm <b>Chia sẻ</b> → chọn <b>TikTok</b>; muốn cắt ghép thì chọn <b>Lưu video</b> rồi mở <b>CapCut</b> → Dự án mới → chọn video. Máy yếu: quay 1080p, mỗi đoạn dưới 1 phút cho nhẹ. Video không nằm trong file Sao lưu, video quan trọng anh lưu thêm vào thư viện Ảnh.</p><div class="note" id="vidMsg"></div>`;
}
async function addVideo(file, l) {
  const msg = $("#vidMsg");
  if (file.size > 500 * 1048576 && !confirm(`Video nặng ${mb(file.size)}, máy có thể chậm và đầy bộ nhớ. Vẫn lưu?`)) return;
  try {
    if (msg) msg.textContent = `Đang lưu video (${mb(file.size)})…`;
    const r = await store.upload(file);
    patch("listings", l, { videos: [...(l.videos || []), { path: r.path, name: file.name || "video.mp4", size: file.size, date: today() }] });
    vidFiles[r.path] = file; renderSheet(); toast("Đã lưu video vào căn");
    try { const e = await navigator.storage.estimate(); if (e.quota && e.usage / e.quota > 0.8) toast(`Bộ nhớ app đã dùng ${mb(e.usage)} / ${mb(e.quota)}. Nên xoá bớt video cũ.`, 6000); } catch (_) {}
  } catch (e) { if (msg) msg.textContent = "Không lưu được video (" + (e.message || e) + "). Có thể máy hết chỗ trống."; }
}
let QT = null;
function quickHead(l) {
  return `<h2>Tra quy hoạch nhanh</h2><p class="note">Đứng ngay tại lô đất rồi bấm lấy vị trí, hoặc chụp sổ có <b>bảng toạ độ</b>. Không cần tạo căn trước.</p>
<div class="row"><button class="btn sm" data-act="quickGps">📍 Lấy vị trí tôi đang đứng</button><label class="btn sm ghost" style="text-align:center">📷 Chụp / chọn ảnh sổ<input type="file" accept="image/*" multiple hidden data-act="ocrSoQ"></label></div>
<div class="note" id="soMsg">${l.lat != null ? (l.acc ? `Đã lấy vị trí GPS (sai số khoảng ${Math.round(l.acc)} m). Đứng sát lô đất, ngoài trời để chính xác hơn.` : "Đã ghim theo toạ độ sổ.") : ""}</div>
${l.lat != null ? `<a class="btn sm ghost" style="width:100%;margin:6px 0" target="_blank" rel="noopener" href="https://www.google.com/maps?q=${+l.lat},${+l.lng}">Xem điểm này trên Google Maps</a><button class="btn" style="width:100%;margin-bottom:6px" data-act="quickSave">➕ Lưu thành căn mới trong kho</button>` : ""}`;
}
function viewQH() {
  const quick = sheet.id === "_quick";
  const l = quick ? (QT = QT || { id: "_quick" }) : find(L, sheet.id); if (!l) return null;
  const ward = String(l.ward || "").replace(" (cũ)", "");
  const row = (t, v) => v ? `<div class="crit"><span>${t}</span><span style="display:flex;gap:8px;align-items:center"><b>${esc(v)}</b><button class="btn sm ghost" data-act="copyTxt" data-v="${esc(v)}">Chép</button></span></div>` : "";
  let co = "";
  if ((l.soPts || []).length >= 3) {
    const c = ptsCenter(l.soPts);
    co = `<h3>Tab “Tọa độ” (VN-2000) – theo sổ</h3><p class="note">Toạ độ các góc thửa đọc từ sổ. Ô bên trái là X (số 1.1…), ô bên phải là Y (số 5…/6…). Đây là cách tra chính xác nhất.</p>
${row("Tâm thửa X", vnNum(c.x))}${row("Tâm thửa Y", vnNum(c.y))}
${l.soPts.map((q, i) => row("Góc " + (i + 1), vnNum(q[0]) + "  " + vnNum(q[1]))).join("")}
<button class="btn sm ghost" data-act="copyTxt" data-v="${esc(l.soPts.map(q => vnNum(q[0]) + "\t" + vnNum(q[1])).join("\n"))}">Chép tất cả các góc</button>
<p class="note">DT tính theo toạ độ ≈ ${ptsArea(l.soPts).toFixed(1)} m²${l.dtSo ? ` (sổ ghi ${esc(l.dtSo)} m²)` : ""}. Chênh nhiều thì app đọc sai số, anh so lại với sổ.</p>`;
  } else if (l.lat != null) {
    const c = toVN2000(+l.lat, +l.lng), d = 2;
    if (!quick && (l.approx || (l.src && l.src !== "Khảo sát" && !l.surveyDate))) co += `<div class="warn"><b>Vị trí ghim của căn này lấy từ tin rao</b> (${esc(l.src || "")}${l.approx ? ", gần đúng" : ""}). Chợ Tốt, Đại Thế Kỷ thường cố ý làm lệch vị trí 50–300 m, nên tra GIS sẽ ra <b>thửa bên cạnh hoặc giữa đường</b>. Muốn đúng: tới nơi bấm Sửa → Lấy GPS, hoặc kéo ghim vào đúng nóc nhà trên ảnh vệ tinh, hoặc chụp sổ có bảng toạ độ.</div>`;
    const pts = [[c.x + d, c.y - d], [c.x + d, c.y + d], [c.x - d, c.y + d], [c.x - d, c.y - d]];
    co += `<h3>Tab “Tọa độ” (VN-2000)</h3><p class="note">Vị trí ghim đổi sang hệ VN-2000 (kinh tuyến trục 105°45′). Ô bên trái là X (số 1.1…/1.2…), ô bên phải là Y (số 6…). Trang cần 4 góc thì dán 4 dòng dưới, đó là một ô vuông 4 m quanh ghim.</p>
${row("X (Bắc)", vnNum(c.x))}${row("Y (Đông)", vnNum(c.y))}
${pts.map((q, i) => row("Góc " + (i + 1), vnNum(q[0]) + "  " + vnNum(q[1]))).join("")}
<p class="note">Ghim lệch thì kết quả lệch theo. Ghim đúng nóc nhà (dùng ảnh vệ tinh) để tra chính xác.</p>`;
  } else co = `<div class="warn">Căn chưa ghim vị trí nên chưa có tọa độ VN-2000. Anh ghim vị trí trước, hoặc tra bằng tab “Số thửa đất”.</div>`;
  if (quick && l.lat == null && !(l.soTo && l.soThua)) return quickHead(l);
  return `${quick ? quickHead(l) : `<h2>Tra quy hoạch</h2><div class="meta">${esc(l.addr || "")}</div>`}
<a class="btn" style="width:100%;margin:12px 0" href="${esc(QH_URL)}" target="_blank" rel="noopener">Mở trang GIS Sở Quy hoạch – Kiến trúc</a>
<h3>Tab “Số thửa đất”</h3>
${row("Tỉnh/Thành", "Hồ Chí Minh")}${row("Phường cũ", ward)}${row("Số tờ", l.soTo)}${row("Số thửa", l.soThua)}
${!l.soTo || !l.soThua ? `<p class="note">${quick ? "Chưa có tờ/thửa. Có sổ thì bấm “Chụp / chọn ảnh sổ” ở trên." : "Chưa có tờ/thửa. Bấm “Sửa” ở căn → mục Thông tin sổ để dán chữ từ sổ."}</p>` : ""}
${co}
${gisPts(l) ? `<button class="btn" style="width:100%;margin-bottom:6px" data-act="gisExcel">📄 Xuất file Excel toạ độ cho trang GIS</button><p class="note">Lưu file vào <b>Tệp</b>. Trên trang GIS chọn tìm theo toạ độ → <b>Tải tệp tin toạ độ lên từ máy</b> → chọn file → bấm <b>Tìm</b>.</p>` : ""}
<button class="btn ghost" style="width:100%;margin-bottom:6px" data-act="gisAuto">⚡ Thử tra GIS tự động (cổng GIS thường đòi đăng nhập)</button><div id="gisAuto"></div>
<h3>Đưa kết quả GIS vào app</h3><p class="note">Tra xong trên trang GIS: <b>chụp màn hình</b> bảng kết quả rồi bấm nút dưới, hoặc chép chữ kết quả dán vào ô. App tự lấy chức năng đất, mật độ, tầng cao, hệ số, lộ giới và tính lại “Xây được gì”.</p>
<label class="btn" style="width:100%;text-align:center">📷 Chọn ảnh chụp màn hình kết quả GIS<input type="file" accept="image/*" multiple hidden data-act="ocrGis"></label>
<textarea id="gisBox" placeholder="Hoặc dán chữ kết quả tra GIS vào đây" style="margin-top:8px"></textarea>
<div class="row"><button class="btn sm" data-act="readGis">Đọc kết quả</button></div><div class="note" id="gisMsg"></div><div id="gisOut"></div>
${l.quyHoach ? `<div class="note">Đang lưu: <b>${esc(l.quyHoach)}</b></div>` : ""}
${quick ? (l.lat != null ? mocBlock(l) + aroundBlock(l) : "") : `<button class="btn ghost" style="width:100%" data-act="openL" data-id="${esc(l.id)}">← Quay lại căn</button>`}`;
}
function quickSo(text) {
  const o = parseSo(text), pts = parseSoPts(text), q = QT = QT || { id: "_quick" }, got = [];
  for (const k of ["soTo", "soThua", "dtSo", "dtOdt", "soAddr", "mucDich", "thoiHan"]) if (o[k]) q[k] = o[k];
  if (q.soTo) got.push("tờ " + q.soTo); if (q.soThua) got.push("thửa " + q.soThua); if (q.dtSo) got.push("DT " + q.dtSo + " m²");
  if (o.soAddr) { q.addr = o.soAddr; const w = WARDS.slice(0, 5).find(w => norm(o.soAddr).includes(norm(w.replace(" (cũ)", "")))); if (w) q.ward = w; }
  if (pts.length >= 3) { q.soPts = pts; const c = ptsCenter(pts), w = fromVN2000(c.x, c.y); q.lat = +w.lat.toFixed(6); q.lng = +w.lng.toFixed(6); q.acc = 0; got.push(pts.length + " góc toạ độ"); }
  renderSheet();
  const m = $("#soMsg"); if (m) m.textContent = got.length ? "Đọc được: " + got.join(", ") + ". Anh so lại với sổ." + (pts.length < 3 ? " Chưa thấy bảng toạ độ, anh chụp thêm trang sơ đồ thửa đất hoặc bấm lấy vị trí." : "") : "Chưa đọc được. Anh chụp thẳng, đủ sáng trang có “Thửa đất số” và bảng toạ độ.";
}
function openParsed(text) {
  const d = parsePost(text);
  const p = phoneN(d.phone), c = p.length > 8 ? C.find(x => phoneN(x.phone) === p) : null;
  if (c) { d.owner = c.name; d.fb = d.fb || c.fb || ""; if (ROLES.includes(c.role)) d.ownerType = OWNER.includes(c.role) ? c.role : d.ownerType; }
  draft = d; openSheet({ kind: "editL" });
  toast("Đã điền từ tin dán vào. Anh kiểm tra lại, ghim vị trí rồi Lưu.", 4500);
}

/* ---------- Lưu ---------- */
// Cập nhật ngay trên máy để màn hình không phải chờ máy chủ.
function put(colName, id, data) {
  const arr = { listings: L, spots: S, contacts: C }[colName];
  id = store.save(colName, id, data, onErr);
  const o = { ...data, id }, i = arr.findIndex(x => x.id === id);
  if (i >= 0) arr[i] = o; else arr.unshift(o);
  return id;
}
function stamp(o) { const now = Date.now(); o.updated = now; if (!o.created) o.created = now; return o; }
function finishPhotos() { (draft._del || []).forEach(p => store.delPhoto(p.path)); draft._new = []; }
function saveL() {
  const d = draft;
  if (!d.addr && !d.street && d.lat == null) { toast("Nhập địa chỉ hoặc ghim vị trí trước khi lưu"); return; }
  const p = phoneN(d.phone);
  if (p.length > 8) {
    let c = C.find(x => phoneN(x.phone) === p);
    if (!c) { const role = ROLES.includes(d.ownerType) ? d.ownerType : "Đầu chủ"; const id = put("contacts", null, stamp({ ...blankC(role), name: d.owner, phone: d.phone, fb: d.fb, area: d.ward }), onErr); d.ownerId = id; toast("Đã lưu căn và thêm đầu chủ vào danh bạ"); }
    else d.ownerId = c.id;
  }
  finishPhotos();
  const id = put("listings", sheet.id, stamp(d));
  draft = null; sheet = { kind: "L", id, live: true }; renderSheet();
}
function saveS() { const d = draft; if (!d.name) { toast("Đặt tên cho điểm khảo sát"); return; } finishPhotos(); const id = put("spots", sheet.id, stamp(d)); draft = null; sheet = { kind: "S", id, live: true }; renderSheet(); }
function saveC() { const d = draft; if (!d.name && !d.phone) { toast("Nhập tên hoặc số điện thoại"); return; } const id = put("contacts", sheet.id, stamp(d)); const k = d.role === "Khách hàng" ? "C" : "P"; draft = null; sheet = { kind: k, id, live: true }; renderSheet(); }
function patch(colName, o, changes) { const n = stamp({ ...o, ...changes }); store.save(colName, o.id, n, onErr); Object.assign(o, changes); }

/* ---------- Ảnh: thu nhỏ trước khi tải lên ---------- */
async function shrink(file, max = 1600) {
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
  const k = Math.min(1, max / Math.max(img.width, img.height)), cv = document.createElement("canvas");
  cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
  URL.revokeObjectURL(img.src);
  return new Promise(r => cv.toBlob(r, "image/jpeg", 0.82));
}
async function addPhotos(files) {
  const msg = $("#photoMsg"), d = draft; let ok = 0;
  for (const file of files) {
    if (msg) msg.textContent = `Đang tải ảnh ${ok + 1}/${files.length}…`;
    try { const b = await shrink(file, store.kind === "local" ? 900 : 1600); const p = await store.upload(b); if (draft !== d) { store.delPhoto(p.path); return; } d.photos = [...(d.photos || []), p]; (d._new = d._new || []).push(p); ok++; }
    catch (_) { toast("Có ảnh tải lên không được"); }
  }
  renderSheet();
}

/* ---------- Sự kiện ---------- */
document.addEventListener("click", async e => {
  const a = e.target.closest("[data-act]"); if (!a || a.tagName === "INPUT" && a.type !== "button") return;
  const act = a.dataset.act, v = a.dataset.v, id = a.dataset.id;
  if (a.tagName === "A" && a.getAttribute("href") !== "#") return;
  if (a.tagName === "A") e.preventDefault();
  switch (act) {
    case "nav": go(v); break;
    case "route": openSheet({ kind: "RT" }); break;
    case "qsOpen": QS = { text: "", pick: [] }; openSheet({ kind: "QS" }); setTimeout(() => $("#qsBox")?.focus(), 100); break;
    case "qsRun": QS.text = $("#qsBox").value; QS.pick = []; renderSheet(); break;
    case "qsClip": try { QS.text = await navigator.clipboard.readText(); QS.pick = []; renderSheet(); } catch (_) { toast("Không đọc được bộ nhớ, anh giữ ngón tay vào ô → Dán"); } break;
    case "qsSend": { const o = needParse(QS.text); let M = matches({ ...o, sent: [] }); if (M.length < 3) M = [...M, ...qsRelax(o, new Set(M.map(l => l.id))).R]; const ls = QS.pick.length ? QS.pick.map(i => find(L, i)).filter(Boolean) : M.slice(0, 5); if (ls.length) share(listText(ls, "Em gửi anh/chị các căn hợp nhu cầu:")); break; }
    case "qsSave": { const o = needParse(QS.text); draft = { ...blankC("Khách hàng"), ...o, needType: o.needType, notes: QS.text }; openSheet({ kind: "editC" }); toast("Anh điền tên, SĐT khách rồi Lưu. App sẽ tự báo căn hợp."); break; }
    case "simSend": { const l = find(L, id); if (l) share(listText([l, ...similar(l, 4).map(r => r.x)], "Em gửi anh/chị căn này và vài căn tương tự để so sánh:")); break; }
    case "rtOpt": { const k = a.dataset.k; RT[k] = k === "only" ? v === "true" : +v; rtSave(); if (RT.ids.length && k !== "mins") RT.ids = rtPlan(rtCands(), RT.start, RT.n).map(l => l.id); rtSave(); renderSheet(); break; }
    case "rtGo": rtMake(null); break;
    case "rtGps": locate(pos => rtMake({ lat: pos.lat, lng: pos.lng })); break;
    case "rtDone": { const l = find(L, id); if (l) { patch("listings", l, { surveyDate: l.surveyDate === today() ? "" : today() }); rtSave(); renderSheet(); drawMarkers(); } break; }
    case "rtMap": closeSheet(); go("map"); setTimeout(rtDraw, 150); break;
    case "rtCopy": { const st = rtStops(); share("Lộ trình khảo sát " + fmtD(today()) + "\n" + st.map((l, i) => `${i + 1}. ${l.addr || l.street || ""}, ${l.ward} – ${ty(priceOf(l))}${l.phone ? " – " + l.phone : ""}\n   ${directions(l)}`).join("\n")); break; }
    case "layer": layers[v] = !layers[v]; renderLayers(); drawMarkers(); break;
    case "fPoster": F.poster = v; renderView(); drawMarkers(true); break;
    case "fPrice": F.price = v; renderView(); drawMarkers(true); break;
    case "fSrc": F.src = v; renderView(); drawMarkers(true); break;
    case "fDir": F.dir = v === "Tất cả" ? "" : v; renderView(); drawMarkers(true); break;
    case "fFeat": F.feats = F.feats.includes(v) ? F.feats.filter(x => x !== v) : [...F.feats, v]; renderView(); drawMarkers(true); break;
    case "fTang": F.tang = F.tang === +v ? 0 : +v; renderView(); drawMarkers(true); break;
    case "fSan": F.san = F.san === +v ? 0 : +v; renderView(); drawMarkers(true); break;
    case "fReset": F = { ...F, price: "Tất cả", src: "Tất cả", dir: "", feats: [], poster: "Tất cả", tang: 0, san: 0 }; renderView(); drawMarkers(true); break;
    case "fWard": F.ward = v; renderView(); break; case "fStatus": F.status = v; renderView(); break; case "fType": F.type = v; renderView(); break;
    case "fStage": CF.stage = v; renderView(); break; case "fRole": PF.role = v; renderView(); break;
    case "toolTab": toolTab = v; renderView(); break;
    case "openL": openSheet({ kind: "L", id, live: true }); break;
    case "openS": openSheet({ kind: "S", id, live: true }); break;
    case "openC": openSheet({ kind: "C", id, live: true }); break;
    case "openP": openSheet({ kind: "P", id, live: true }); break;
    case "newL": draft = blankL(); openSheet({ kind: "editL" }); break;
    case "parseSo": { const v = ($("#soBox") || {}).value || ""; if (!v.trim()) { toast("Anh dán chữ trên sổ vào ô trước"); break; } applySo(v); break; }
    case "soClip": try { const v = await navigator.clipboard.readText(); if (v) applySo(v); else toast("Bộ nhớ đang trống"); } catch (_) { toast("Máy không cho đọc bộ nhớ, anh bấm giữ vào ô rồi Dán"); } break;
    case "quyHoach": openSheet({ kind: "QH", id: sheet.id }); break;
    case "readGis": showGis(); break;
    case "gisExcel": { const l = sheet.id === "_quick" ? QT : find(L, sheet.id); if (l) gisExcel(l); break; }
    case "gisAuto": { const l = sheet.id === "_quick" ? QT : find(L, sheet.id); if (l) gisAuto(l); break; }
    case "shareVid": {
      const l = find(L, sheet.id), v = l && (l.videos || [])[+a.dataset.i]; if (!v) break;
      const f = vidFiles[v.path]; navigator.clipboard?.writeText(ttText(l)).catch(() => {});
      if (!f) { toast("Đang chuẩn bị video, anh bấm lại sau 1–2 giây"); prepVids(l); break; }
      try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); toast("Mô tả TikTok đã chép sẵn, dán vào ô mô tả", 5000); } else toast("Máy không hỗ trợ chia sẻ video từ app. Anh bấm giữ vào video → Lưu.", 6000); }
      catch (e) { if (e.name !== "AbortError") toast("Không mở được khung chia sẻ (" + e.name + ")", 6000); }
      break;
    }
    case "delVid": { const l = find(L, sheet.id), i = +a.dataset.i, v = l && (l.videos || [])[i]; if (!v || !confirm("Xoá video này khỏi căn?")) break; patch("listings", l, { videos: l.videos.filter((_, j) => j !== i) }); store.delPhoto(v.path); delete vidFiles[v.path]; renderSheet(); toast("Đã xoá video"); break; }
    case "gisExport": { const d = gisExportData(); if (!d.items.length) { toast("Chưa có căn nào có vị trí chuẩn. Khảo sát, ghim lại hoặc đọc toạ độ sổ trước.", 5000); break; } await saveFile(new Blob([JSON.stringify(d, null, 1)], { type: "application/json" }), "can-tra-gis.json", `${d.items.length} căn. Gửi file này sang máy tính (Zalo My Documents).`); break; }
    case "gisPrompt": try { await navigator.clipboard.writeText(GIS_PROMPT); toast("Đã chép lệnh. Dán vào Claude trên máy tính, kèm file can-tra-gis.json", 5000); } catch (_) { toast("Không chép được"); } break;
    case "importPaste": case "importClip": {
      let t = act === "importClip" ? await navigator.clipboard.readText().catch(() => "") : ($("#importText") || {}).value || "";
      t = String(t).replace(/^[\s\S]*?(?=[{[])/, "").replace(/```\s*$/, "").trim();
      if (!t) { toast(act === "importClip" ? "Máy không cho đọc bộ nhớ, anh giữ ngón tay vào ô rồi Dán" : "Anh dán danh sách vào ô trước"); break; }
      await importJson(new File([t], "dan.json", { type: "application/json" })); break;
    }
    case "stSet": { const l = find(L, sheet.id); if (!l || !STATUS.includes(v)) break; patch("listings", l, { status: v, ...(v === "Đã bán" && !l.soldDate ? { soldDate: today() } : {}) }); toast(v === "Đang bán" ? "Đã đưa căn về Đang bán" : `Đã chuyển sang “${v === "Ngưng" ? "Chủ ngưng bán" : v}”. Căn ẩn khỏi kho Đang bán, xem lại ở Lọc thêm → Trạng thái.`, 5000); renderSheet(); renderView(); drawMarkers(); break; }
    case "delL": { const l = find(L, sheet.id); if (!l) break; if (!confirm("Xoá hẳn căn này cùng ảnh, video, nhật ký? Không khôi phục được.\n\nGợi ý: bấm “Đã bán” / “Chủ ngưng bán” thì căn được ẩn mà vẫn giữ lịch sử, và lần nhập tin sau không bị thêm lại.")) break; (l.photos || []).forEach(p => store.delPhoto(p.path)); (l.videos || []).forEach(x => store.delPhoto(x.path)); store.remove("listings", l.id, onErr); closeSheet(); toast("Đã xoá căn"); break; }
    case "arScan": { const l = find(L, id); if (l) loadAround(l, true); break; }
    case "dvSet": { const l = find(L, id); if (!l || !ALLEYS.includes(v)) break; if (l.alley !== v) { patch("listings", l, { alley: v }); toast("Đã lưu đường vào: " + v); } renderSheet(); drawMarkers(); break; }
    case "arAmen": { const l = find(L, id), t = l && arLine(l); if (!t) { toast("Chưa có tiện ích nào để thêm"); break; } patch("listings", l, { amen: [l.amen, "Gần " + t].filter(Boolean).join("; ").slice(0, 400) }); toast("Đã thêm vào ô Tiện ích"); renderSheet(); break; }
    case "quickQH": QT = { id: "_quick" }; openSheet({ kind: "QH", id: "_quick" }); break;
    case "quickGps": locate((pos, acc) => { QT = { ...(QT || { id: "_quick" }), lat: +pos.lat.toFixed(6), lng: +pos.lng.toFixed(6), acc }; delete QT.soPts; if (sheet && sheet.id === "_quick") renderSheet(); }); break;
    case "quickSave": { const q = QT || {}; const { id, acc, ...f } = q; draft = { ...blankL(), alley: "Chưa rõ", legal: "Khác", ownerType: "Chưa rõ", ...f, approx: false, surveyDate: f.surveyDate || (acc != null ? today() : "") }; openSheet({ kind: "editL" }); toast("Anh điền giá, loại hẻm… rồi Lưu."); break; }
    case "saveGis": if (sheet.id === "_quick") { if (gisParsed) Object.assign(QT, gisParsed); toast("Đã ghi kết quả. Bấm “Lưu thành căn mới” để giữ lại."); renderSheet(); break; } { const l = find(L, sheet.id); if (!l || !gisParsed) break; const { ...f2 } = gisParsed; if (f2.soTo) { f2.gisTo = f2.soTo; f2.gisThua = f2.soThua; if (l.soTo) { delete f2.soTo; delete f2.soThua; } } patch("listings", l, f2); toast("Đã lưu kết quả quy hoạch vào căn"); openSheet({ kind: "L", id: l.id }); break; }
    case "calcL": { const l = find(L, sheet.id); if (l) { calcFromListing(l); closeSheet(); toolTab = "calc"; go("tools"); } break; }
    case "useLand": calc.dgDat = v; renderView(); break;
    case "fbL": { const l = find(L, sheet.id); if (l) { try { await navigator.clipboard.writeText(fbText(l)); } catch (_) {} delete sharePrep[l.id]; openSheet({ kind: "FB", id: l.id }); prepShare(l); toast("Đã chép bài đăng"); } break; }
    case "hidePhoto": { const col = a.dataset.col, o = find(col === "listings" ? L : S, sheet.id); if (!o) break; if (!confirm("Bỏ ảnh này khỏi căn?")) break; const i = +a.dataset.i, p = o.photos[i]; patch(col, o, { photos: o.photos.filter((_, j) => j !== i) }); if (p && p.path) store.delPhoto(p.path); renderSheet(); toast("Đã bỏ ảnh"); break; }
    case "saveImgs": {
      const l = find(L, id); if (!l) break; const sp = sharePrep[l.id];
      if (!sp || !sp.done) { toast("Đang chuẩn bị ảnh, anh bấm lại sau 1–2 giây"); prepShare(l); break; }
      if (!sp.files.length) { const ph = $("#fbPhotos"); if (ph) ph.scrollIntoView({ behavior: "smooth" }); toast("Ảnh căn này còn trên trang gốc: anh giữ ngón tay vào từng ảnh bên dưới → Lưu vào Ảnh", 7000); break; }
      try { if (navigator.canShare && navigator.canShare({ files: sp.files })) await navigator.share({ files: sp.files }); else { for (const f of sp.files) { const a2 = document.createElement("a"); a2.href = URL.createObjectURL(f); a2.download = f.name; a2.click(); } } }
      catch (e) { if (e.name !== "AbortError") toast("Không lưu được (" + e.name + ")", 6000); }
      break;
    }
    case "shareFiles": {
      // iPhone chỉ mở khung chia sẻ nếu gọi ngay trong lần bấm, nên ảnh được chuẩn bị sẵn khi mở trang này.
      const l = find(L, id); if (!l) break; const txt = fbText(l), sp = sharePrep[l.id];
      navigator.clipboard?.writeText(txt).catch(() => {});
      if (!sp || !sp.done) { toast("Đang chuẩn bị ảnh, anh bấm lại sau 1–2 giây"); prepShare(l); break; }
      const files = sp.files;
      try {
        if (files.length && navigator.canShare && navigator.canShare({ files, text: txt })) await navigator.share({ files, text: txt });
        else if (files.length && navigator.canShare && navigator.canShare({ files })) { await navigator.share({ files }); toast("Bài đã chép sẵn: giữ ngón tay vào ô nội dung → Dán", 5000); }
        else if (navigator.share) await navigator.share({ text: txt });
        else toast("Đã chép bài, anh mở Zalo/Facebook rồi Dán");
      } catch (e) { if (e.name !== "AbortError") toast("Không mở được khung chia sẻ (" + e.name + "). Bài đã chép sẵn, anh mở Zalo/Facebook rồi Dán", 6000); }
      break;
    }
    case "pick": { if (!draft) break; const k = a.dataset.k; draft[k] = draft[k] === v && k === "dir" ? "" : v; a.parentElement.querySelectorAll(".chip").forEach(b => b.classList.toggle("on", b === a && draft[k] === v)); break; }
    case "pickFeat": { if (!draft) break; const st = new Set(draft.feats || []); st.has(v) ? st.delete(v) : st.add(v); draft.feats = [...st]; a.classList.toggle("on", st.has(v)); break; }
    case "linkFb": case "linkPhone": {
      const col = a.dataset.col, arr = col === "listings" ? L : C, o = find(arr, id); if (!o) break;
      let clip = ""; try { clip = (await navigator.clipboard.readText()).trim(); } catch (_) {}
      if (act === "linkFb") {
        const u0 = /^https:\/\/(www\.|m\.|web\.)?(facebook|fb)\.com\//.test(clip) ? clip : "";
        const u = (prompt("Dán link Facebook của người này (mở Facebook → trang cá nhân → ⋯ → Sao chép liên kết):", u0) || "").trim();
        if (!u) break; if (!/^https:\/\/(www\.|m\.|web\.)?(facebook|fb)\.com\//.test(u)) { toast("Link chưa đúng, cần bắt đầu bằng https://facebook.com/…"); break; }
        patch(col, o, { fb: u }); const p = phoneN(o.phone), c = col === "listings" && p.length > 8 ? C.find(x => phoneN(x.phone) === p) : null; if (c && !c.fb) patch("contacts", c, { fb: u });
        toast("Đã gắn Facebook");
      } else {
        const p0 = phoneN(clip).length >= 9 && phoneN(clip).length <= 11 ? phoneN(clip) : "";
        const v2 = phoneN(prompt("Nhập số điện thoại (dùng cho Gọi và Zalo):", p0) || "");
        if (!v2) break; if (v2.length < 9 || v2.length > 11) { toast("Số điện thoại chưa đúng"); break; }
        patch(col, o, { phone: v2 }); toast("Đã gắn SĐT, bấm Zalo để nhắn");
      }
      renderSheet(); renderView(); break;
    }
    case "meSave": { try { localStorage.sohang_me = JSON.stringify({ name: $("#meName").value.trim(), phone: $("#mePhone").value.trim(), fb: $("#meFb").value.trim() }); } catch (_) {} toast("Đã lưu, tin gửi khách và bài Facebook sẽ có dòng liên hệ của anh"); renderView(); break; }
    case "appReload": { try { const r = await navigator.serviceWorker?.getRegistration(); await r?.update(); const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); } catch (_) {} location.reload(); break; }
    case "fbAdd": { const n = $("#fbName").value.trim(), u = $("#fbUrl").value.trim(); if (!okUrl(u) || !/facebook\.com|fb\.com/.test(u)) { toast("Anh dán link nhóm Facebook (bắt đầu bằng https://)"); break; } setFbGroups([...fbGroups(), { name: n || "Nhóm Facebook", url: u }]); renderView(); toast("Đã lưu nhóm"); break; }
    case "fbDel": { const g = fbGroups(); g.splice(+v, 1); setFbGroups(g); renderView(); break; }
    case "copyTxt": try { await navigator.clipboard.writeText(a.dataset.v); toast("Đã chép: " + a.dataset.v); } catch (_) { toast("Không chép được, anh bấm giữ để copy"); } break;
    case "parsePaste": { const v = $("#pasteBox").value.trim(); if (!v) { toast("Anh dán nội dung tin vào ô trước"); break; } openParsed(v); $("#pasteBox").value = ""; break; }
    case "pasteClip": try { const v = await navigator.clipboard.readText(); if (v) openParsed(v); else toast("Bộ nhớ đang trống"); } catch (_) { toast("Máy không cho đọc bộ nhớ, anh bấm giữ vào ô rồi Dán"); } break;
    case "newC": draft = blankC("Khách hàng"); openSheet({ kind: "editC" }); break;
    case "newP": draft = blankC("Đầu chủ"); openSheet({ kind: "editC" }); break;
    case "soTay": e.preventDefault(); closeSheet(); toolTab = "pl"; go("tools"); break;
    case "editPL": e.preventDefault(); openSecs.add("pl"); { const o = find(L, sheet.id); if (!o) break; draft = { ...blankL(), ...structuredClone(o) }; sheet = { kind: "editL", id: o.id }; renderSheet(); setTimeout(() => { const x = document.querySelector('[data-sec="pl"]'); if (x) x.scrollIntoView({ block: "start" }); }, 50); } break;
    case "editL": { const o = find(L, sheet.id); draft = { ...blankL(), ...structuredClone(o) }; sheet = { kind: "editL", id: o.id }; renderSheet(); break; }
    case "editS": { const o = find(S, sheet.id); draft = { ...blankS(), ...structuredClone(o) }; sheet = { kind: "editS", id: o.id }; renderSheet(); break; }
    case "editC": { const o = find(C, sheet.id); draft = { ...blankC(o.role), ...structuredClone(o) }; sheet = { kind: "editC", id: o.id }; renderSheet(); break; }
    case "cancelEdit": { const back = sheet.id ? { kind: { editL: "L", editS: "S", editC: draft.role === "Khách hàng" ? "C" : "P" }[sheet.kind], id: sheet.id, live: true } : null; if (draft && draft._new) draft._new.forEach(p => store.delPhoto(p.path)); draft = null; if (back) { sheet = back; renderSheet(); } else closeSheet(); break; }
    case "saveL": saveL(); break; case "saveS": saveS(); break; case "saveC": saveC(); break;
    case "delItem": if (a.dataset.sure) { const col = { editL: "listings", editS: "spots", editC: "contacts" }[sheet.kind]; (draft.photos || []).forEach(p => store.delPhoto(p.path)); (draft.videos || []).forEach(v => store.delPhoto(v.path)); store.remove(col, sheet.id, onErr); draft = null; closeSheet(); toast("Đã xoá"); } else { a.dataset.sure = "1"; a.textContent = "Bấm lần nữa để xoá"; } break;
    case "rate": { const [k, n] = v.split(":"); const r = { ...(draft.rate || {}) }; r[k] = r[k] === +n ? 0 : +n; draft.rate = r; if (!draft.surveyDate) draft.surveyDate = today(); $("#starBox").innerHTML = starsUI(sheet.kind === "editS" ? SCRIT : CRIT, draft.rate); const sd = document.querySelector('[data-f="surveyDate"]'); if (sd) sd.value = draft.surveyDate; break; }
    case "delPhoto": { const p = draft.photos[+a.dataset.i]; draft.photos = draft.photos.filter((_, i) => i !== +a.dataset.i); if ((draft._new || []).includes(p)) { store.delPhoto(p.path); draft._new = draft._new.filter(x => x !== p); } else (draft._del = draft._del || []).push(p); renderSheet(); break; }
    case "coverPhoto": { const i = +a.dataset.i; if (i > 0) { const ph = [...draft.photos]; const [p] = ph.splice(i, 1); ph.unshift(p); draft.photos = ph; renderSheet(); } break; }
    case "useGps": locate((pos, acc) => { draft.lat = pos.lat; draft.lng = pos.lng; draft.approx = false; renderSheet(); toast(`Đã ghim theo GPS (sai số khoảng ${Math.round(acc)} m)`); }); break;
    case "pickOnMap": { const keep = { sheet, draft }; startPick(pos => { sheet = keep.sheet; draft = keep.draft; draft.lat = pos.lat; draft.lng = pos.lng; draft.approx = false; $("#sheet").hidden = false; renderSheet(); }); break; }
    case "chooseL": { const d = blankL(); d.lat = draft.lat; d.lng = draft.lng; draft = d; sheet = { kind: "editL" }; renderSheet(); break; }
    case "chooseS": { const d = blankS(); d.lat = draft.lat; d.lng = draft.lng; draft = d; sheet = { kind: "editS" }; renderSheet(); break; }
    case "showOnMap": { const o = find(L, id) || find(S, id); closeSheet(); go("map"); if (map && o && o.lat != null) { leaf ? map.setView([+o.lat, +o.lng], 18) : (map.panTo({ lat: +o.lat, lng: +o.lng }), map.setZoom(18)); peek(find(L, id) ? "l" : "s", id); } else toast("Căn này chưa có vị trí trên bản đồ"); break; }
    case "shareL": share(shareText(find(L, sheet.id))); break;
    case "sendTo": { const c = find(C, sheet.id), l = find(L, id); await share(`Chào ${c.name || "anh/chị"}, em gửi căn phù hợp nhu cầu:\n` + shareText(l)); patch("contacts", c, { sent: [...new Set([...(c.sent || []), id])] }); renderSheet(); break; }
    case "viewed": { const c = find(C, sheet.id), l = find(L, id); const g = { id: uid(), date: today(), kind: "Dẫn khách xem" }; patch("contacts", c, { logs: [...(c.logs || []), { ...g, note: `Xem ${l.addr || l.street}` }], stage: STAGES.indexOf(c.stage || "Mới") < 2 ? "Đã dẫn xem" : c.stage }); patch("listings", l, { logs: [...(l.logs || []), { ...g, with: c.name, note: "" }] }); toast("Đã ghi nhật ký dẫn khách"); renderSheet(); break; }
    case "setStage": { const c = find(C, sheet.id); patch("contacts", c, { stage: v }); renderSheet(); break; }
    case "addLog": {
      const note = $("#logNote").value.trim(), kind = $("#logKind").value, date = $("#logDate").value || today(); if (!note && kind === "Ghi chú") return;
      const colName = { L: "listings", S: "spots", C: "contacts", P: "contacts" }[sheet.kind], arr = { L, S, C, P: C }[sheet.kind], o = find(arr, sheet.id);
      const cid = $("#logCust") ? $("#logCust").value : ""; const cust = cid ? find(C, cid) : null;
      patch(colName, o, { logs: [...(o.logs || []), { id: uid(), date, kind, note, with: cust ? cust.name : "" }] });
      if (cust) patch("contacts", cust, { logs: [...(cust.logs || []), { id: uid(), date, kind, note: `Xem ${o.addr || o.street}. ${note}` }], stage: STAGES.indexOf(cust.stage || "Mới") < 2 ? "Đã dẫn xem" : cust.stage });
      renderSheet(); break;
    }
    case "pFrom": { const l = find(L, id); if (l) { put("contacts", null, stamp({ ...blankC(ROLES.includes(l.ownerType) ? l.ownerType : "Đầu chủ"), name: l.owner, phone: l.phone, fb: l.fb || "", area: l.ward })); renderView(); toast("Đã thêm vào danh bạ"); } break; }
    case "exportCsv": exportCsv(); break; case "exportKml": exportKml(); break; case "exportJson": exportJson(); break;
    case "logout": store.logout(); location.reload(); break;
  }
});
document.addEventListener("input", e => {
  const t = e.target;
  if (t.dataset.f && draft) { draft[t.dataset.f] = t.value; if (t.dataset.f === "w" || t.dataset.f === "l") { const w = num(draft.w), l = num(draft.l), ar = document.querySelector('[data-f="area"]'); if (w && l && ar && !ar.value) { draft.area = String(+(w * l).toFixed(1)); } } return; }
  if (t.dataset.feat && draft) { const st = new Set(draft.feats || []); t.checked ? st.add(t.dataset.feat) : st.delete(t.dataset.feat); draft.feats = [...st]; return; }
  if (t.dataset.fw && draft) { const s = new Set(draft.needWards || []); t.checked ? s.add(t.dataset.fw) : s.delete(t.dataset.fw); draft.needWards = [...s]; return; }
  if (t.dataset.act === "pasteLoc" && draft) { const p = parseLoc(t.value); const m = $("#locMsg"); if (p) { draft.lat = p.lat; draft.lng = p.lng; draft.approx = false; m.textContent = `Đã ghim: ${p.lat.toFixed(6)}, ${p.lng.toFixed(6)}`; } else if (t.value) m.textContent = "Chưa đọc được tọa độ. Dán dạng 10.8123, 106.7712."; return; }
  if (t.dataset.filter) { const k = t.dataset.filter, pos = t.selectionStart; if (k === "text") F.text = t.value; else if (k === "sort") F.sort = t.value; else if (k === "ctext") CF.text = t.value; else if (k === "ptext") PF.text = t.value; renderView(); const n = document.querySelector(`[data-filter="${k}"]`); if (n && n.tagName === "INPUT") { n.focus(); n.setSelectionRange(pos, pos); } return; }
  if (t.dataset.st) { stQ = t.value; const o = $("#stOut"); if (o) { const tmp = document.createElement("div"); tmp.innerHTML = viewSoTay(); o.innerHTML = tmp.querySelector("#stOut").innerHTML; } return; }
  if (t.dataset.qht) { QHT[t.dataset.qht] = t.type === "checkbox" ? t.checked : t.value; const o = $("#qhtOut"); if (o) o.innerHTML = qhtOut(); return; }
  if (t.dataset.calc) { const k = t.dataset.calc; calc[k] = t.type === "checkbox" ? t.checked : t.value; if (k === "ket") { calc.dgXD = String(KETCAU.find(x => x[0] === t.value)[1]); } if (k !== "dt" || true) { const pos = t.selectionStart; renderView(); const n2 = document.querySelector(`[data-calc="${k}"]`); if (n2 && n2.tagName === "INPUT" && n2.type !== "checkbox") { n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (_) {} } } return; }
  if (t.dataset.val) { val[t.dataset.val] = t.value; const k = t.dataset.val, pos = t.selectionStart; renderView(); const n = document.querySelector(`[data-val="${k}"]`); if (n) { n.focus(); if (n.tagName === "INPUT") n.setSelectionRange(pos, pos); } return; }
  if (t.id === "mapSearch") { clearTimeout(drawMarkers._t); drawMarkers._t = setTimeout(() => drawMarkers(), 250); }
});
document.addEventListener("change", async e => {
  if (e.target.dataset && e.target.dataset.act === "ocrSo" && e.target.files.length && draft) {
    const files = [...e.target.files], msg = $("#soMsg");
    try { const text = await ocrImages(files, msg); if (!text.trim()) { msg.textContent = "Không đọc được chữ, anh chụp lại rõ hơn."; return; } applySo(text); } catch (err) { if (msg) msg.textContent = "Không đọc được ảnh (" + (err.message || err) + "). Kiểm tra mạng rồi thử lại, hoặc dán chữ vào ô dưới."; }
    return;
  }
  if (e.target.dataset && e.target.dataset.act === "ocrSoQ" && e.target.files.length) {
    const msg = $("#soMsg");
    try { const text = await ocrImages([...e.target.files], msg); if (!text.trim()) { msg.textContent = "Không đọc được chữ, anh chụp lại rõ hơn."; return; } quickSo(text); } catch (err) { if (msg) msg.textContent = "Không đọc được ảnh (" + (err.message || err) + "). Kiểm tra mạng rồi thử lại."; }
    return;
  }
  if (e.target.dataset && e.target.dataset.act === "ocrGis" && e.target.files.length) {
    const msg = $("#gisMsg");
    try { const text = await ocrImages([...e.target.files], msg); $("#gisBox").value = text.trim(); showGis(); } catch (err) { if (msg) msg.textContent = "Không đọc được ảnh (" + (err.message || err) + ")."; }
    return;
  }
  const t = e.target;
  if (t.dataset.act === "bset") { const l = find(L, t.dataset.id); if (l) { patch("listings", l, { [t.dataset.k]: t.dataset.k === "oPho" ? (opKey(t.value) || t.value.trim()) : t.value.replace(",", ".").trim() }); renderSheet(); toast("Đã lưu, đã tính lại"); } return; }
  if (t.dataset.act === "qsPick") { const i = t.dataset.id; QS.pick = t.checked ? [...new Set([...QS.pick, i])] : QS.pick.filter(x => x !== i); const b = document.querySelector('[data-act="qsSend"]'); if (b) b.textContent = `Gửi ${QS.pick.length ? QS.pick.length + " căn đã chọn" : "5 căn đầu"} qua Zalo`; return; }
  if (t.dataset.act === "addPhotos" && draft) { addPhotos([...t.files]); t.value = ""; }
  if (t.dataset.act === "addVideo" && t.files[0] && sheet && sheet.kind === "L") { const l = find(L, sheet.id); if (l) addVideo(t.files[0], l); t.value = ""; }
  if (t.dataset.act === "setNext") { const c = find(C, sheet.id); patch("contacts", c, { nextDate: t.value }); }
  if (t.id === "importFile" && t.files[0]) importJson(t.files[0]);
});
$("#sheetClose").onclick = () => { if (draft && sheet && sheet.kind.startsWith("edit") && !confirmLeave()) return; closeSheet(); };
$("#sheet").addEventListener("click", e => { if (e.target.id === "sheet") $("#sheetClose").click(); });
function confirmLeave() { const b = $("#sheetClose"); if (b.dataset.sure) { delete b.dataset.sure; return true; } b.dataset.sure = "1"; toast("Chưa lưu. Bấm ✕ lần nữa để bỏ thay đổi."); setTimeout(() => delete b.dataset.sure, 4000); return false; }
$("#addBtn").onclick = () => startPick(pos => { draft = { lat: pos.lat, lng: pos.lng }; openSheet({ kind: "chooser" }); });
$("#gpsBtn").onclick = () => locate();
$("#pickGps").onclick = () => locate(pos => map && (leaf ? map.setView([pos.lat, pos.lng], 19) : map.setCenter(pos)));
$("#pickCancel").onclick = () => { const cb = pickCb; endPick(); if (cb && sheet) $("#sheet").hidden = false; };
$("#pickOk").onclick = () => { const c = map.getCenter(), la = leaf ? c.lat : c.lat(), ln = leaf ? c.lng : c.lng(), cb = pickCb; endPick(); cb && cb({ lat: +la.toFixed(7), lng: +ln.toFixed(7) }); };

/* ---------- Nhập / xuất ---------- */
async function importJson(file) {
  const m = { set textContent(v) { const el = $("#importMsg"); if (el) el.textContent = v; } };
  try {
    const j = JSON.parse(await file.text()); let n = 0;
    const fix = async p => { p = typeof p === "string" ? { url: p, path: null } : { url: p.url || "", path: p.path || null };
      if (p.url.startsWith("data:")) { const b = await (await fetch(p.url)).blob(); return store.upload(b); }
      if (p.path && p.path.startsWith("idb:")) p.path = null;
      return p; };
    const have = new Set([...L, ...S, ...C].map(x => x.id)), links = new Set(L.map(x => x.link).filter(Boolean)); let skip = 0, fixed = 0;
    const put = async (colName, arr) => { for (const o of arr || []) { const { id, ...d } = o;
        if (id && have.has(id) && o.photosFix && colName === "listings") { const ex = find(L, id); if (ex) { const mine = (ex.photos || []).filter(p => p && p.path && p.path.startsWith("idb:")); const inc = (await Promise.all((d.photos || []).map(fix))).filter(p => p.url || p.path); patch("listings", ex, { photos: [...inc, ...mine], hidden: ex.hidden || [] }); fixed++; } continue; }
        if (id && have.has(id)) { skip++; continue; }
        if (colName === "listings" && d.link && links.has(d.link)) { skip++; continue; }
        if (colName === "listings" && !d.updated) { Object.assign(d, { ...blankL(), alley: "Chưa rõ", legal: "Khác", ownerType: "Chưa rõ", src: "Khác", ...d }); if (typeof d.ask === "string") d.ask = d.ask.replace(",", "."); if (d.link) links.add(d.link); }
        delete d.photosFix; if (d.photos) d.photos = (await Promise.all(d.photos.map(fix))).filter(p => p.url || p.path); store.save(colName, id || null, d, onErr); n++; } };
    if (j && j.kind === "gis-ketqua") { importMsg = gisApply(j); m.textContent = importMsg; return; }
    if (j.me && typeof j.me === "object") { try { localStorage.sohang_me = JSON.stringify({ ...me(), ...j.me }); } catch (_) {} }
    if (Array.isArray(j)) await put("listings", j); else { await put("listings", j.listings); await put("spots", j.spots); await put("contacts", j.contacts); }
    importMsg = `Đã nhập ${n} mục mới.` + (fixed ? ` Đã cập nhật ảnh cho ${fixed} căn.` : "") + (skip ? ` Bỏ qua ${skip} mục đã có trong app (giữ nguyên đánh giá, ảnh, nhật ký của anh).` : ""); m.textContent = importMsg;
  } catch (e) { importMsg = "File không đúng định dạng: " + e.message; m.textContent = importMsg; }
}
async function exportJson() {
  toast("Đang đóng gói dữ liệu và ảnh…", 8000);
  const inl = async arr => Promise.all(arr.map(async o => !o.photos ? o : { ...o, photos: await Promise.all(o.photos.map(async p => {
    if (!p || !p.path || !p.path.startsWith("idb:")) return p;
    try { const b = await idbBlob(p.path); return { url: await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }), path: null }; } catch (_) { return p; }
  })) }));
  download(`so-hang-sao-luu-${today()}.json`, JSON.stringify({ listings: await inl(L), spots: await inl(S), contacts: C }), "application/json");
  toast("Đã tạo file sao lưu (có cả ảnh).");
}
function download(name, text, type) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
function exportCsv() {
  const H = ["Địa chỉ", "Đường", "Phường", "Loại", "Diện tích", "Ngang", "Dài", "Tầng", "Hướng", "Hẻm", "Pháp lý", "Giá chào (tỷ)", "Giá chốt (tỷ)", "Đơn giá (tr/m2)", "Trạng thái", "Nguồn", "Đầu chủ", "SĐT", "Zalo", "Facebook", "Tiện ích", "Điểm khảo sát", "Ngày khảo sát", "Vĩ độ", "Kinh độ", "Link", "Ghi chú", "Tờ", "Thửa", "DT sổ", "Đất ở", "Mục đích SD", "Địa chỉ trên sổ", "Quy hoạch"];
  const c = v => { let s = String(v ?? ""); if (/^[=+\-@]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const rows = L.map(i => [i.addr, i.street, i.ward, i.type, i.area, i.w, i.l, i.floors, i.dir, i.alley, i.legal, i.ask, i.deal, unit(i) ? unit(i).toFixed(1) : "", i.status, i.src, i.owner, i.phone, phoneN(i.phone).length > 8 ? "https://zalo.me/" + phoneN(i.phone) : "", i.fb, i.amen, avgRate(i.rate) ? avgRate(i.rate).toFixed(1) : "", i.surveyDate, i.lat, i.lng, i.link, i.notes, i.soTo, i.soThua, i.dtSo, i.dtOdt, i.mucDich, i.soAddr, i.quyHoach].map(c).join(","));
  download(`so-hang-${today()}.csv`, "\ufeff" + [H.join(","), ...rows].join("\n"), "text/csv");
}
function exportKml() {
  const x = s => String(s ?? "").replace(/[&<>]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[ch]));
  const pm = (name, desc, lat, lng, st) => `<Placemark><name>${x(name)}</name><styleUrl>#${st}</styleUrl><description><![CDATA[${desc.replace(/]]>/g, "")}]]></description><Point><coordinates>${lng},${lat},0</coordinates></Point></Placemark>`;
  const byWard = {};
  for (const l of L.filter(l => l.lat != null)) (byWard[l.ward] = byWard[l.ward] || []).push(pm(`${l.type} ${l.area || "?"}m² · ${ty(priceOf(l))}`, `${esc(l.addr)}<br>${esc(l.legal)} · ${esc(l.alley)}<br>${esc(l.owner)} ${esc(l.phone)}`, l.lat, l.lng, l.type === "Đất nền" ? "dat" : "nha"));
  const st = (i, c) => `<Style id="${i}"><IconStyle><Icon><href>http://maps.google.com/mapfiles/kml/paddle/${c}-circle.png</href></Icon></IconStyle></Style>`;
  let k = `<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Sổ Hàng Quận 9</name>${st("nha", "red")}${st("dat", "grn")}${st("ks", "blu")}`;
  for (const w in byWard) k += `<Folder><name>${x(w)}</name>${byWard[w].join("")}</Folder>`;
  k += `<Folder><name>Điểm khảo sát</name>${S.filter(s => s.lat != null).map(s => pm(s.name, esc(s.kind) + " · " + esc(s.ward), s.lat, s.lng, "ks")).join("")}</Folder></Document></kml>`;
  download(`so-hang-${today()}.kml`, k, "application/vnd.google-earth.kml+xml");
}

// Lớp lưu trữ: Firebase (đăng nhập Google, đồng bộ mọi máy, chạy cả khi mất mạng)
// hoặc chế độ thử (lưu trên trình duyệt đang dùng) khi chưa điền cấu hình.
const FB = "https://www.gstatic.com/firebasejs/10.14.1/";

export async function createStore(cfg) {
  if (cfg && cfg.firebase && cfg.firebase.apiKey) return firebaseStore(cfg);
  await idbLoad(); return localStore();
}

async function firebaseStore(cfg) {
  const [{ initializeApp }, A, F, S] = await Promise.all([
    import(FB + "firebase-app.js"), import(FB + "firebase-auth.js"),
    import(FB + "firebase-firestore.js"), import(FB + "firebase-storage.js")
  ]);
  const app = initializeApp(cfg.firebase);
  const auth = A.getAuth(app);
  let db;
  try { db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) }); }
  catch (_) { db = F.getFirestore(app); }
  const st = S.getStorage(app);
  let uid = null;
  const col = name => F.collection(db, "users", uid, name);
  return {
    kind: "firebase",
    onAuth(cb) {
      A.getRedirectResult(auth).catch(() => {});
      A.onAuthStateChanged(auth, u => { uid = u ? u.uid : null; cb(u ? { uid: u.uid, email: u.email, name: u.displayName } : null); });
    },
    async login() {
      const p = new A.GoogleAuthProvider();
      try { await A.signInWithPopup(auth, p); }
      catch (e) {
        if (["auth/popup-blocked", "auth/operation-not-supported-in-this-environment", "auth/cancelled-popup-request"].includes(e.code)) await A.signInWithRedirect(auth, p);
        else throw e;
      }
    },
    logout() { return A.signOut(auth); },
    subscribe(name, cb, onErr) {
      return F.onSnapshot(col(name), s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), e => onErr && onErr(e));
    },
    // Ghi không chờ máy chủ: mất sóng vẫn lưu, có mạng lại tự đồng bộ.
    save(name, id, data, onErr) {
      const ref = id ? F.doc(db, "users", uid, name, id) : F.doc(col(name));
      F.setDoc(ref, clean(data)).catch(e => onErr && onErr(e));
      return ref.id;
    },
    remove(name, id, onErr) { F.deleteDoc(F.doc(db, "users", uid, name, id)).catch(e => onErr && onErr(e)); },
    async upload(blob) {
      const path = `users/${uid}/photos/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
      const r = S.ref(st, path);
      await S.uploadBytes(r, blob, { contentType: "image/jpeg" });
      return { url: await S.getDownloadURL(r), path };
    },
    async delPhoto(path) { if (path) await S.deleteObject(S.ref(st, path)).catch(() => {}); }
  };
}

function localStore() {
  const subs = {};
  const read = n => { try { return JSON.parse(localStorage.getItem("sohang_" + n) || "{}"); } catch (_) { return {}; } };
  const write = (n, o) => { try { localStorage.setItem("sohang_" + n, JSON.stringify(o)); } catch (e) { alert("Bộ nhớ trình duyệt đã đầy. Hãy cấu hình Firebase để lưu không giới hạn."); } };
  const emit = n => (subs[n] || []).forEach(cb => cb(Object.entries(read(n)).map(([id, d]) => ({ id, ...d }))));
  return {
    kind: "local",
    onAuth(cb) { setTimeout(() => cb({ uid: "local", email: "Chế độ thử trên máy này", name: "" }), 0); },
    async login() {}, async logout() {},
    subscribe(n, cb) { (subs[n] = subs[n] || []).push(cb); setTimeout(() => emit(n), 0); return () => {}; },
    save(n, id, data) { const o = read(n); id = id || Math.random().toString(36).slice(2, 12); o[id] = clean(data); write(n, o); setTimeout(() => emit(n), 0); return id; },
    remove(n, id) { const o = read(n); delete o[id]; write(n, o); setTimeout(() => emit(n), 0); },
    async upload(blob) { const k = "idb:" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); await idbDo("readwrite", os => os.put(blob, k)); IDB_URLS.set(k, URL.createObjectURL(blob)); return { url: "", path: k }; },
    async delPhoto(path) { if (path && path.startsWith("idb:")) { await idbDo("readwrite", os => os.delete(path)).catch(() => {}); IDB_URLS.delete(path); } }
  };
}

/* Ảnh ở chế độ máy này: lưu trong IndexedDB (dung lượng lớn), không nhét vào localStorage */
export const IDB_URLS = new Map();
let idb = null;
function idbOpen() {
  return idb || (idb = new Promise((ok, no) => { const r = indexedDB.open("sohang", 1); r.onupgradeneeded = () => r.result.createObjectStore("photos"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
}
async function idbDo(mode, fn) {
  const db = await idbOpen();
  return new Promise((ok, no) => { const tx = db.transaction("photos", mode), q = fn(tx.objectStore("photos")); tx.oncomplete = () => ok(q && q.result); tx.onerror = () => no(tx.error); });
}
async function idbLoad() {
  try {
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    const db = await idbOpen();
    await new Promise(ok => { const c = db.transaction("photos").objectStore("photos").openCursor(); c.onsuccess = () => { const r = c.result; if (!r) return ok(); IDB_URLS.set(r.key, URL.createObjectURL(r.value)); r.continue(); }; c.onerror = () => ok(); });
  } catch (_) {}
}
export async function idbBlob(path) { return idbDo("readonly", os => os.get(path)); }

function clean(o) {
  const out = {};
  for (const [k, v] of Object.entries(o)) if (v !== undefined && !k.startsWith("_") && k !== "id") out[k] = v;
  return out;
}

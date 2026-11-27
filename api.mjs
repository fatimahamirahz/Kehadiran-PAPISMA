import { getStore } from "@netlify/blobs";
// 9.00 pagi & 12.00 tengah hari, 28 Nov 2026 (waktu Malaysia, UTC+8)
const CLOSE = Date.UTC(2026, 10, 28, 1, 0), CERT = Date.UTC(2026, 10, 28, 4, 0);
const DAERAH = ["Batu Pahat","Johor Bahru","Kluang","Kota Tinggi","Kulai","Mersing","Muar","Pontian","Segamat","Tangkak","Lain-lain"];
const j = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });
const dig = s => String(s || "").replace(/\D/g, "");
export default async (req) => {
  const path = new URL(req.url).pathname.replace(/^\/api\/?/, "");
  const store = getStore("hadir"), now = Date.now();
  if (path === "status") return j({ now, close: CLOSE, cert: CERT });
  if (path === "admin") {
    if (!process.env.ADMIN_KEY || req.headers.get("x-admin-key") !== process.env.ADMIN_KEY) return j({ error: "Kata laluan salah." }, 401);
    const { blobs } = await store.list(), rows = [];
    for (const b of blobs) rows.push(await store.get(b.key, { type: "json" }));
    const q = v => '"' + String(v ?? "").replace(/"/g, '""') + '"';
    const csv = "\ufeff" + [["Nama","No KP","Tel","Emel","Daerah","Mod","Daftar","Bersurai"]]
      .concat(rows.map(r => [r.nama, r.ic, r.tel, r.email, r.daerah, r.mod, r.daftar, r.bersurai])).map(r => r.map(q).join(",")).join("\n");
    return new Response(csv, { headers: { "content-type": "text/csv; charset=utf-8" } });
  }
  if (req.method !== "POST") return j({ error: "Kaedah tidak sah." }, 405);
  let b; try { b = await req.json(); } catch { return j({ error: "Data tidak sah." }, 400); }
  const ic = dig(b.ic), tel = dig(b.tel);
  if (ic.length !== 12) return j({ error: "No. kad pengenalan mestilah 12 digit." }, 400);
  if (tel.length < 9 || tel.length > 13) return j({ error: "No. telefon tidak sah." }, 400);
  const r = await store.get(ic, { type: "json" });
  if (path === "daftar") {
    if (now >= CLOSE) return j({ error: "Pendaftaran telah ditutup." }, 403);
    const nama = String(b.nama || "").trim().toUpperCase().slice(0, 120), email = String(b.email || "").trim().slice(0, 120);
    if (nama.length < 3) return j({ error: "Sila isi nama penuh." }, 400);
    if (!/^\S+@\S+\.\S+$/.test(email)) return j({ error: "E-mel tidak sah." }, 400);
    if (!DAERAH.includes(b.daerah)) return j({ error: "Sila pilih daerah." }, 400);
    if (!["Fizikal", "Atas Talian"].includes(b.mod)) return j({ error: "Sila pilih mod kehadiran." }, 400);
    if (r) return j({ error: "No. KP ini sudah didaftarkan. Gunakan tab 'Sijil Kehadiran'." }, 409);
    const rec = { nama, ic, tel, email, daerah: b.daerah, mod: b.mod, daftar: new Date().toISOString(), bersurai: null };
    await store.setJSON(ic, rec);
    return j(rec);
  }
  if (path === "semak" || path === "bersurai") {
    if (!r || r.tel !== tel) return j({ error: "Rekod tidak dijumpai. Semak no. KP dan no. telefon yang didaftar." }, 404);
    if (path === "bersurai") {
      if (now < CERT) return j({ error: "Bersurai dibuka pada 12.00 tengah hari." }, 403);
      if (!r.bersurai) { r.bersurai = new Date().toISOString(); await store.setJSON(ic, r); }
    }
    return j(r);
  }
  return j({ error: "Tidak dijumpai." }, 404);
};
export const config = { path: "/api/*" };

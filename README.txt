PAKEJ APP KEHADIRAN MAT PAPISMA JOHOR 2026 (Netlify)

STRUKTUR
  public/                      -> laman web (index.html, admin.html, sijil-template.jpg)
  netlify/functions/api.mjs    -> pelayan (simpan data, semak masa, CSV admin)
  netlify.toml, package.json

CARA PUBLISH (disyorkan: GitHub)
 1. Muat naik keseluruhan folder ini ke repositori GitHub.
 2. Di Netlify: Add new site > Import from Git > pilih repositori. Biar tetapan lalai.
 3. Site configuration > Environment variables > tambah ADMIN_KEY = (kata laluan pilihan anda). Kemudian Deploy semula.
 4. Kongsi pautan Netlify kepada ahli. Admin: pautan-anda/admin.html (masukkan ADMIN_KEY untuk muat turun CSV).

ATAU guna Netlify CLI:  npm i -g netlify-cli  ->  netlify login  ->  netlify deploy --prod
(Drag-and-drop folder biasa mungkin TIDAK menjalankan function dengan betul.)

CATATAN
 - Pendaftaran tutup 9.00 pagi & Bersurai dibuka 12.00 tgh hari, 28 Nov 2026 (waktu Malaysia), disemak di pelayar mengikut jam pelayan.
 - Untuk ubah masa: edit CLOSE dan CERT di netlify/functions/api.mjs.
 - Ahli mendapatkan sijil dengan no. KP + no. telefon yang didaftar.

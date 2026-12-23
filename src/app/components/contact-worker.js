// Cloudflare Worker: menerima pesan dari form website lalu mengirimnya ke WhatsApp.
// Token API disimpan sebagai environment variable, tidak ditulis di kode.
//
// Variable yang harus diisi di Cloudflare (Settings > Variables and Secrets):
//   FONNTE_TOKEN   = token dari dashboard Fonnte (simpan sebagai Secret)
//   WA_TARGET      = 6281245948561 (nomor tujuan, format internasional tanpa +)
//   ALLOWED_ORIGIN = https://danieldjamilui-ux.github.io
//                    (tambahkan koma untuk domain lain, misalnya http://localhost:5173)

const MAX_NAME = 100;
const MAX_PHONE = 20;
const MAX_MESSAGE = 1000;

export default {
  async fetch(request, env) {
    const allowedOrigins = (env.ALLOWED_ORIGIN || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const origin = request.headers.get("Origin") || "";
    const allowOrigin = allowedOrigins.includes(origin)
      ? origin
      : allowedOrigins[0] || "null";

    const cors = {
      "Access-Control-Allow-Origin": allowOrigin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    const json = (data, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers: { "Content-Type": "application/json", ...cors },
      });

    // Izinkan permintaan pemeriksaan dari browser
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    if (request.method !== "POST") {
      return json({ ok: false, error: "Method tidak diizinkan" }, 405);
    }

    // Tolak permintaan dari domain yang tidak terdaftar
    if (!allowedOrigins.includes(origin)) {
      return json({ ok: false, error: "Origin tidak diizinkan" }, 403);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ ok: false, error: "Data tidak valid" }, 400);
    }

    const name = String(body.name ?? "").trim().slice(0, MAX_NAME);
    const whatsapp = String(body.whatsapp ?? "").trim().slice(0, MAX_PHONE);
    const message = String(body.message ?? "").trim().slice(0, MAX_MESSAGE);

    if (!name || !whatsapp || !message) {
      return json({ ok: false, error: "Data belum lengkap" }, 400);
    }

    const text = [
      "Pesan baru dari website portfolio",
      "",
      `Nama: ${name}`,
      `No. WhatsApp: ${whatsapp}`,
      "",
      "Pesan:",
      message,
    ].join("\n");

    // Kirim lewat API Fonnte. Cek nama field di dokumentasi Fonnte jika ada perubahan.
    const form = new URLSearchParams({
      target: env.WA_TARGET,
      message: text,
    });

    try {
      const res = await fetch("https://api.fonnte.com/send", {
        method: "POST",
        headers: { Authorization: env.FONNTE_TOKEN },
        body: form,
      });

      const result = await res.json().catch(() => ({}));

      if (!res.ok || result.status === false) {
        return json({ ok: false, error: "Gagal mengirim ke WhatsApp" }, 502);
      }

      return json({ ok: true });
    } catch {
      return json({ ok: false, error: "Layanan WhatsApp tidak bisa dihubungi" }, 502);
    }
  },
};
# Panduan Deploy 100% GitHub Pages + Supabase (Tanpa Server Node.js)

Proyek ini kini sudah memiliki **Supabase Edge Function (`supabase/functions/ai-gateway/index.ts`)** dan **GitHub Actions (`.github/workflows/deploy-pages.yml`)**, sehingga Anda bisa menjalankannya **100% gratis di GitHub Pages + Supabase saja** — **tanpa Render, tanpa VPS, dan tanpa server Node.js** (sama seperti PantauBelajar, tetapi lebih aman karena kunci Gemini tiap akun terenkripsi AES-256-GCM di server Supabase).

---

## Langkah 1 — Jalankan Skema & Deploy Edge Function di Supabase (Sekali Saja)

1. Buka [Supabase Dashboard](https://supabase.com/dashboard) → proyek Anda → **SQL Editor**.
   - Salin seluruh isi `supabase/schema.sql`, tempel, lalu klik **Run**.
2. Deploy **1 Edge Function** bernama **`ai-gateway`** (tanpa terminal pun bisa langsung dari dashboard!):
   - Di menu kiri Supabase, buka **Edge Functions** → klik **Deploy a new function → Via Editor**.
   - Beri nama fungsi persis: **`ai-gateway`**.
   - Salin seluruh isi file `supabase/functions/ai-gateway/index.ts` lalu tempel ke editor tersebut.
   - Klik **Deploy function**.
   - *(Penting)* Di halaman pengaturan fungsi `ai-gateway`, matikan opsi **Verify JWT with legacy secret** jika muncul error 401 (fungsi ini sudah memverifikasi sesi pengguna secara aman lewat `supabase.auth.getUser()`).
   - *(Opsional tapi disarankan)* Di **Edge Functions → Secrets**, tambahkan `AI_CREDENTIAL_ENCRYPTION_KEY` berisi teks acak panjang (jika tidak diisi pun tetap otomatis terenkripsi AES-256-GCM memakai kunci internal Supabase).

---

## Langkah 2 — Pasang Form Penautan Gemini API di Repositori GitHub Anda

Setelah proyek ini Anda ekspor ke repositori GitHub Anda sendiri:

1. **Buat file baru** `src/components/SelfHostAiConnect.tsx` di GitHub (klik **Add file → Create new file**), lalu tempel kode berikut:

```tsx
import React, { useState } from 'react';
import { ExternalLink, CheckCircle2, Loader2, Unlink } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Props {
  isLinked: boolean;
  keyLabel?: string;
  onUpdated: () => Promise<void> | void;
}

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
const SUPABASE_KEY = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  ''
).trim();

export const SelfHostAiConnect: React.FC<Props> = ({ isLinked, keyLabel, onUpdated }) => {
  const [apiKey, setApiKey] = useState('');
  const [label, setLabel] = useState(keyLabel || 'Gemini Pribadi');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const callGateway = async (payload: Record<string, unknown>) => {
    if (!supabase) throw new Error('Supabase belum terkonfigurasi.');
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) throw new Error('Silakan masuk akun terlebih dahulu.');

    const res = await fetch(`${SUPABASE_URL}/functions/v1/ai-gateway`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || `Gagal memproses (HTTP ${res.status}).`);
    return json;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim() || saving) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await callGateway({
        action: 'link-credential',
        apiKey: apiKey.trim(),
        keyLabel: label.trim() || 'Gemini Pribadi',
      });
      setApiKey('');
      setMessage('Berhasil! Gemini API pribadi Anda aktif dan terenkripsi di Supabase.');
      await onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menautkan Gemini API.');
    } finally {
      setSaving(false);
    }
  };

  const handleUnlink = async () => {
    if (saving) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await callGateway({ action: 'unlink-credential' });
      setMessage('Koneksi Gemini API akun Anda sudah diputus.');
      await onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memutus koneksi.');
    } finally {
      setSaving(false);
    }
  };

  if (isLinked) {
    return (
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
          <CheckCircle2 className="w-3.5 h-3.5" />
          {keyLabel || 'Gemini Pribadi'} terhubung (terenkripsi)
        </span>
        <button
          type="button"
          onClick={() => void handleUnlink()}
          disabled={saving}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer disabled:opacity-50"
        >
          <Unlink className="w-3 h-3" />
          Putus / Ganti
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => void handleSave(e)} className="space-y-2.5 text-xs">
      <div className="space-y-1">
        <div className="font-semibold text-slate-900 dark:text-white">
          Tautkan Gemini API Pribadi (Gratis)
        </div>
        <ol className="list-decimal pl-4 space-y-0.5 text-[11px] text-slate-600 dark:text-slate-300">
          <li>
            Buka{' '}
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 font-semibold text-[#0284C7] underline"
            >
              Google AI Studio <ExternalLink className="w-3 h-3" />
            </a>{' '}
            → klik <b>Create API key</b>.
          </li>
          <li>Salin kuncinya lalu tempel di kotak di bawah ini.</li>
          <li>Klik <b>Simpan &amp; Aktifkan</b>.</li>
        </ol>
      </div>

      <input
        type="text"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        placeholder="Label (mis. Gemini Pribadi)"
        maxLength={60}
        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F1115] text-xs"
      />
      <input
        type="password"
        autoComplete="off"
        value={apiKey}
        onChange={(e) => setApiKey(e.target.value)}
        placeholder="Tempel Gemini API Key (AIza...)"
        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F1115] text-xs"
      />

      {error && <p className="text-[11px] text-rose-600 dark:text-rose-400">{error}</p>}
      {message && <p className="text-[11px] text-emerald-700 dark:text-emerald-400">{message}</p>}

      <button
        type="submit"
        disabled={saving || apiKey.trim().length < 20}
        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold cursor-pointer disabled:opacity-50"
      >
        {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
        {saving ? 'Menguji & Menyimpan...' : 'Simpan & Aktifkan AI Akun'}
      </button>
    </form>
  );
};
```

2. **Edit `src/components/AiTutorDrawer.tsx`** di GitHub:
   - Tambahkan di atas: `import { SelfHostAiConnect } from './SelfHostAiConnect';`
   - Ganti blok `{cloudUser && accountStatus && !accountStatus.isLinked && ( ... )}` (sekitar baris 651) menjadi:
     ```tsx
     {cloudUser && accountStatus && (
       <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40">
         <SelfHostAiConnect
           isLinked={accountStatus.isLinked}
           keyLabel={accountStatus.keyLabel}
           onUpdated={refreshAccountStatus}
         />
       </div>
     )}
     ```

---

## Langkah 3 — Aktifkan GitHub Pages (Otomatis Deploy Setiap Commit)

1. Di repositori GitHub Anda, buka **Settings → Secrets and variables → Actions → Variables** lalu tambahkan 2 variabel publik Supabase:
   - `VITE_SUPABASE_URL` = URL proyek Supabase Anda (`https://xxxx.supabase.co`)
   - `VITE_SUPABASE_PUBLISHABLE_KEY` = Publishable / anon key Supabase Anda
2. Buka **Settings → Pages → Build and deployment → Source** → pilih **GitHub Actions**.
3. Buka tab **Actions** → pilih **Deploy ke GitHub Pages (Tanpa Server Node.js)** → klik **Run workflow**.
4. Selesai! Dalam ~1 menit aplikasi Anda tayang di `https://<username>.github.io/<nama-repo>/` — **100% tanpa server Node.js**.

---

## Catatan Keamanan
- Kunci Gemini setiap pengguna **tidak pernah disimpan di browser/localStorage** dan **tidak pernah dikirim ulang ke frontend**.
- Semua panggilan ke Google Gemini diproses dari **Supabase Edge Function** menggunakan kunci terenkripsi AES-256-GCM milik akun yang sedang login.
- Jangan lupa tambahkan URL GitHub Pages Anda (`https://<username>.github.io/<nama-repo>/`) di **Supabase Dashboard → Authentication → URL Configuration → Redirect URLs** agar login Google/email berjalan lancar.

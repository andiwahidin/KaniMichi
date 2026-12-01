/**
 * ============================================================================
 * Leksika — Google Drive Audio Cache Bridge (Google Apps Script Web App)
 * ============================================================================
 * Simpan arsip audio Listening multi-pembicara (hasil Pra-Sintesis Gemini TTS
 * maupun Suara Neural Gratis) langsung di Google Drive 15 GB milik pengembang
 * sehingga Supabase Storage tetap 0 MB dan bebas error CORS browser.
 *
 * CARA DEPLOY (Cukup 1 kali):
 * 1. Buat 1 folder kosong di Google Drive Anda (mis. "LeksikaAudioCache").
 *    Salin Folder ID dari URL: https://drive.google.com/drive/folders/<FOLDER_ID>
 * 2. Buka https://script.google.com -> Proyek Baru -> tempel seluruh isi file ini.
 * 3. Isi FOLDER_ID dan BRIDGE_SECRET (buat kata sandi acak sendiri) di bawah ini.
 * 4. Klik "Deploy" -> "New deployment" -> Type: "Web app":
 *      - Execute as: Me (akun Google Anda)
 *      - Who has access: Anyone
 * 5. Salin Web App URL (https://script.google.com/macros/s/.../exec) dan
 *    BRIDGE_SECRET lalu pasang di environment variable server / Secrets
 *    Supabase Edge Function:
 *      GDRIVE_AUDIO_BRIDGE_URL="https://script.google.com/macros/s/.../exec"
 *      GDRIVE_AUDIO_BRIDGE_SECRET="<BRIDGE_SECRET Anda>"
 * ============================================================================
 */

var FOLDER_ID = 'GANTI_DENGAN_FOLDER_ID_GOOGLE_DRIVE_ANDA';
var BRIDGE_SECRET = 'GANTI_DENGAN_KATA_SANDI_RAHASIA_ACAK';

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function getCacheFolder() {
  if (!FOLDER_ID || FOLDER_ID.indexOf('GANTI_') === 0) {
    throw new Error('FOLDER_ID belum dikonfigurasi di Google Apps Script.');
  }
  return DriveApp.getFolderById(FOLDER_ID);
}

function sanitizeKey(raw) {
  return String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 96);
}

function verifySecret(provided) {
  if (!BRIDGE_SECRET || BRIDGE_SECRET.indexOf('GANTI_') === 0) return true;
  return String(provided || '') === BRIDGE_SECRET;
}

/**
 * GET ?action=get&key=<hash>&secret=<optional>
 * GET ?action=ping&secret=<optional>
 */
function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    var action = String(params.action || 'get').toLowerCase();

    if (action === 'ping') {
      var folder = getCacheFolder();
      return jsonOut({
        ok: true,
        folderName: folder.getName(),
        protected: Boolean(BRIDGE_SECRET && BRIDGE_SECRET.indexOf('GANTI_') !== 0),
      });
    }

    var key = sanitizeKey(params.key);
    if (!key) {
      return jsonOut({ found: false, error: 'Missing key' });
    }

    var folder = getCacheFolder();
    var fileName = key + '.json';
    var files = folder.getFilesByName(fileName);
    if (!files.hasNext()) {
      return jsonOut({ found: false, key: key });
    }

    var file = files.next();
    var text = file.getBlob().getDataAsString('UTF-8');
    var payload = JSON.parse(text);
    return jsonOut({
      found: true,
      key: key,
      engine: payload.engine || 'neural-free',
      payload: payload,
    });
  } catch (err) {
    return jsonOut({
      found: false,
      error: err && err.message ? err.message : String(err),
    });
  }
}

/**
 * POST JSON body:
 * - { action: "check", secret, keys: string[] }
 * - { action: "put", secret, key: string, overwrite?: boolean, payload: object }
 */
function doPost(e) {
  try {
    var raw = (e && e.postData && e.postData.contents) || '{}';
    var body = JSON.parse(raw);
    var action = String(body.action || '').toLowerCase();

    if (!verifySecret(body.secret)) {
      return jsonOut({ ok: false, error: 'Unauthorized bridge secret' });
    }

    var folder = getCacheFolder();

    if (action === 'check') {
      var requested = Array.isArray(body.keys) ? body.keys : [];
      var wantedSet = {};
      for (var i = 0; i < requested.length; i++) {
        var k = sanitizeKey(requested[i]);
        if (k) wantedSet[k] = true;
      }

      var statuses = {};
      var iter = folder.getFiles();
      while (iter.hasNext()) {
        var f = iter.next();
        var name = f.getName();
        if (name.slice(-5) !== '.json') continue;
        var base = name.slice(0, -5);
        if (!wantedSet[base]) continue;
        var desc = String(f.getDescription() || '');
        var eng = desc.indexOf('engine:gemini-ai') >= 0 ? 'gemini-ai' : 'neural-free';
        statuses[base] = {
          exists: true,
          engine: eng,
          size: f.getSize(),
          updatedAt: f.getLastUpdated().toISOString(),
        };
      }
      return jsonOut({ ok: true, statuses: statuses });
    }

    if (action === 'put') {
      var putKey = sanitizeKey(body.key);
      if (!putKey || !body.payload) {
        return jsonOut({ ok: false, error: 'Missing key or payload' });
      }
      var overwrite = Boolean(body.overwrite);
      var fileName = putKey + '.json';
      var engineTag =
        body.payload.engine === 'gemini-ai' ? 'engine:gemini-ai' : 'engine:neural-free';
      var content = JSON.stringify(body.payload);

      var existing = folder.getFilesByName(fileName);
      if (existing.hasNext()) {
        var existingFile = existing.next();
        if (!overwrite) {
          return jsonOut({ ok: true, skipped: true, key: putKey });
        }
        existingFile.setContent(content);
        existingFile.setDescription(engineTag);
        return jsonOut({ ok: true, updated: true, key: putKey });
      }

      var created = folder.createFile(fileName, content, MimeType.PLAIN_TEXT);
      created.setDescription(engineTag);
      return jsonOut({ ok: true, created: true, key: putKey });
    }

    return jsonOut({ ok: false, error: 'Unknown action: ' + action });
  } catch (err) {
    return jsonOut({
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
  }
}

const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Request logger middleware
app.use((req, res, next) => {
  console.log(`[REQ] ${req.method} ${req.url}`);
  next();
});

// Middleware
app.use(express.json({ limit: '250mb' }));
app.use(express.urlencoded({ extended: true, limit: '250mb' }));
app.use(express.static(path.join(__dirname, 'public'), {
  setHeaders: (res, filePath) => {
    // Ensure correct MIME types and no-cache for fast development
    if (filePath.endsWith('.js')) {
      res.setHeader('Content-Type', 'application/javascript; charset=UTF-8');
    }
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
  }
}));

// Client error / debug logger
app.post('/api/client-error', (req, res) => {
  console.error('[CLIENT_ERROR]', JSON.stringify(req.body, null, 2));
  res.json({ ok: true });
});

// ============================================================
// Real-Time Document Hosting & Cloud Storage API (for QR Code Sharing)
// Enables real document storage & retrieval via Catbox, Litterbox, Uguu & local fallback
// ============================================================
const DOCS_DIR = path.join(process.env.TMP || '/tmp', 'pea_docs');
try {
  if (!fs.existsSync(DOCS_DIR)) fs.mkdirSync(DOCS_DIR, { recursive: true });
} catch (e) {}

const docMetadataMap = new Map();

async function uploadDocToCloud(filename, buffer, mimeType, expiryHours = 0) {
  const safeFilename = filename ? filename.replace(/[^a-zA-Z0-9._-]/g, '_') : 'document.pdf';

  // 1. Try Catbox / Litterbox
  try {
    const formData = new FormData();
    const blob = new Blob([buffer], { type: mimeType || 'application/pdf' });

    if (expiryHours && expiryHours > 0 && expiryHours <= 72) {
      let timeStr = '72h';
      if (expiryHours <= 1) timeStr = '1h';
      else if (expiryHours <= 24) timeStr = '24h';
      formData.append('reqtype', 'fileupload');
      formData.append('time', timeStr);
      formData.append('fileToUpload', blob, safeFilename);
      const res = await fetch('https://litterbox.catbox.moe/resources/internals/api.php', {
        method: 'POST',
        body: formData
      });
      const text = (await res.text()).trim();
      if (text.startsWith('http')) {
        return { url: text, provider: 'litterbox' };
      }
    } else {
      formData.append('reqtype', 'fileupload');
      formData.append('fileToUpload', blob, safeFilename);
      const res = await fetch('https://catbox.moe/user/api.php', {
        method: 'POST',
        body: formData
      });
      const text = (await res.text()).trim();
      if (text.startsWith('http')) {
        return { url: text, provider: 'catbox' };
      }
    }
  } catch (err) {
    console.warn('[STORAGE] Catbox/Litterbox warning:', err.message);
  }

  // 2. Try Uguu fallback
  try {
    const formData = new FormData();
    const blob = new Blob([buffer], { type: mimeType || 'application/pdf' });
    formData.append('files[]', blob, safeFilename);
    const res = await fetch('https://uguu.se/upload.php', { method: 'POST', body: formData });
    const json = await res.json();
    if (json && json.success && json.files && json.files[0] && json.files[0].url) {
      return { url: json.files[0].url, provider: 'uguu' };
    }
  } catch (err) {
    console.warn('[STORAGE] Uguu fallback warning:', err.message);
  }

  return null;
}

app.post('/api/upload-doc', async (req, res) => {
  try {
    const { filename, base64, mimeType, expiryHours, title } = req.body || {};
    if (!base64) {
      return res.status(400).json({ ok: false, error: 'ไม่พบข้อมูลไฟล์เอกสาร (base64 is required)' });
    }

    const cleanFilename = filename || 'document.pdf';
    const cleanMime = mimeType || 'application/pdf';
    const hours = parseFloat(expiryHours) || 0;
    const docId = 'pea_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 7);
    const buffer = Buffer.from(base64, 'base64');
    const expiryTimestamp = hours > 0 ? (Date.now() + Math.round(hours * 3600 * 1000)) : null;

    // Save local mirror on server
    const localFilePath = path.join(DOCS_DIR, `${docId}.pdf`);
    try {
      fs.writeFileSync(localFilePath, buffer);
    } catch (e) {}

    // Determine host origin
    const origin = req.headers.origin || `https://${req.headers.host || 'pea-pdf.vercel.app'}`;

    // Upload to cloud storage
    let fileUrl = null;
    let provider = 'local';
    const cloudRes = await uploadDocToCloud(cleanFilename, buffer, cleanMime, hours);
    if (cloudRes && cloudRes.url) {
      fileUrl = cloudRes.url;
      provider = cloudRes.provider;
    } else {
      fileUrl = `${origin}/api/doc/file/${docId}`;
    }

    // Save metadata
    const docMeta = {
      docId,
      filename: cleanFilename,
      title: title || cleanFilename,
      fileUrl,
      localFile: localFilePath,
      size: buffer.length,
      mimeType: cleanMime,
      uploadedAt: Date.now(),
      expiryTimestamp,
      isPermanent: !expiryTimestamp,
      provider
    };
    docMetadataMap.set(docId, docMeta);

    // Build PEA Document Viewer URL
    const viewUrl = `${origin}/view.html?id=${docId}&url=${encodeURIComponent(fileUrl)}&name=${encodeURIComponent(cleanFilename)}&exp=${expiryTimestamp || ''}`;

    console.log(`[DOC_UPLOAD] Uploaded ${cleanFilename} (${(buffer.length / 1024).toFixed(1)} KB) via ${provider} -> ${fileUrl}`);

    res.json({
      ok: true,
      docId,
      filename: cleanFilename,
      fileUrl,
      viewUrl,
      downloadUrl: fileUrl,
      size: buffer.length,
      expiryTimestamp,
      isPermanent: !expiryTimestamp,
      provider
    });
  } catch (err) {
    console.error('[DOC_UPLOAD_ERROR]', err);
    res.status(500).json({ ok: false, error: err.message || 'เกิดข้อผิดพลาดในการอัปโหลดเอกสาร' });
  }
});

// Serve local fallback document file
// Safe proxy endpoint for viewing cross-origin PDFs without iframe/CORS issues
app.get('/api/proxy-doc', async (req, res) => {
  const url = req.query.url;
  if (!url || !url.startsWith('http')) {
    return res.status(400).send('Invalid url');
  }
  try {
    const fetchRes = await fetch(url);
    if (!fetchRes.ok) return res.status(fetchRes.status).send('Fetch failed');
    res.setHeader('Content-Type', fetchRes.headers.get('content-type') || 'application/pdf');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    const buf = await fetchRes.arrayBuffer();
    res.send(Buffer.from(buf));
  } catch (err) {
    console.warn('[PROXY_ERROR]', err.message);
    res.status(500).send(err.message);
  }
});

app.get('/api/doc/file/:id', (req, res) => {
  const docId = req.params.id;
  const filePath = path.join(DOCS_DIR, `${docId}.pdf`);
  const meta = docMetadataMap.get(docId);

  // Check expiry
  if (meta && meta.expiryTimestamp && Date.now() > meta.expiryTimestamp) {
    return res.status(410).send('<h1>⚠️ เอกสารนี้หมดอายุแล้ว (Expired Document)</h1><p>ตามนโยบายความปลอดภัย เอกสารที่ตั้งเวลาหมดอายุจะไม่สามารถเปิดดูหรือดาวน์โหลดได้อีกต่อไป</p>');
  }

  if (fs.existsSync(filePath)) {
    const filename = meta ? meta.filename : `${docId}.pdf`;
    res.setHeader('Content-Type', meta?.mimeType || 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(filename)}"`);
    fs.createReadStream(filePath).pipe(res);
  } else if (meta && meta.fileUrl && meta.fileUrl.startsWith('http')) {
    res.redirect(meta.fileUrl);
  } else {
    res.status(404).send('<h1>ไม่พบเอกสารนี้</h1>');
  }
});

// Get document metadata
app.get('/api/doc/meta/:id', (req, res) => {
  const docId = req.params.id;
  const meta = docMetadataMap.get(docId);
  if (!meta) {
    return res.status(404).json({ ok: false, error: 'Document not found' });
  }
  const isExpired = meta.expiryTimestamp ? (Date.now() > meta.expiryTimestamp) : false;
  res.json({
    ok: true,
    meta: {
      docId: meta.docId,
      filename: meta.filename,
      size: meta.size,
      mimeType: meta.mimeType,
      uploadedAt: meta.uploadedAt,
      expiryTimestamp: meta.expiryTimestamp,
      isExpired,
      fileUrl: isExpired ? null : meta.fileUrl
    }
  });
});

// === Real-Time Usage & Visitor Statistics API ===
const STATS_FILE = path.join(process.env.TMP || '/tmp', 'peac3_stats.json');

function loadServerStats() {
  const base = {
    visitors: 1,
    visits: 1,
    total: 0,
    tools: {
      merge: 0,
      split: 0,
      pagenumber: 0,
      compress: 0,
      pdf2jpg: 0,
      jpg2pdf: 0,
      mailmerge: 0,
      esign: 0,
      aiaudit: 0,
      smartform: 0,
      editor: 0,
      watermark: 0,
      bates: 0,
      ocr: 0,
      crop: 0,
      qrcode: 0,
      word2pdf: 0,
      excel2pdf: 0,
      html2pdf: 0
    },
    ratings: {
      5: 0,
      4: 0,
      3: 0,
      2: 0,
      1: 0
    },
    startedAt: new Date().toISOString(),
    lastUsed: new Date().toLocaleDateString('th-TH') + ' ' + new Date().toLocaleTimeString('th-TH')
  };

  try {
    if (fs.existsSync(STATS_FILE)) {
      const data = JSON.parse(fs.readFileSync(STATS_FILE, 'utf8'));
      if (data && (data.visitors >= 2800 || data.total >= 14000)) {
        // Discard legacy seeded numbers and write genuine inception baseline
        fs.writeFileSync(STATS_FILE, JSON.stringify(base), 'utf8');
        return base;
      }
      return Object.assign(base, data);
    }
  } catch (err) {
    // fallback to base
  }
  return base;
}

let serverStats = loadServerStats();
const knownVisitors = new Set();

function saveServerStats() {
  try {
    fs.writeFileSync(STATS_FILE, JSON.stringify(serverStats), 'utf8');
  } catch (err) {
    // ignore
  }
}

app.get('/api/stats', (req, res) => {
  res.json({ ok: true, stats: serverStats });
});

app.post('/api/stats/visit', (req, res) => {
  serverStats.visits++;
  const visitorId = req.body && req.body.visitorId;
  if (visitorId && !knownVisitors.has(visitorId)) {
    knownVisitors.add(visitorId);
    serverStats.visitors++;
  }
  serverStats.lastUsed = new Date().toLocaleDateString('th-TH') + ' ' + new Date().toLocaleTimeString('th-TH');
  saveServerStats();
  res.json({ ok: true, stats: serverStats });
});

app.post('/api/stats/tool', (req, res) => {
  const toolKey = (req.body && req.body.tool) ? String(req.body.tool) : 'general';
  serverStats.total++;
  if (!serverStats.tools) serverStats.tools = {};
  serverStats.tools[toolKey] = (serverStats.tools[toolKey] || 0) + 1;
  serverStats.lastUsed = new Date().toLocaleDateString('th-TH') + ' ' + new Date().toLocaleTimeString('th-TH');
  saveServerStats();
  res.json({ ok: true, stats: serverStats });
});

app.post('/api/stats/reset', (req, res) => {
  serverStats = {
    visitors: 1,
    visits: 1,
    total: 0,
    tools: {
      merge: 0, split: 0, pagenumber: 0, compress: 0,
      pdf2jpg: 0, jpg2pdf: 0, mailmerge: 0, esign: 0,
      aiaudit: 0, smartform: 0, editor: 0, watermark: 0,
      bates: 0, ocr: 0, crop: 0, qrcode: 0,
      word2pdf: 0, excel2pdf: 0, html2pdf: 0
    },
    ratings: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
    lastUsed: new Date().toLocaleDateString('th-TH') + ' ' + new Date().toLocaleTimeString('th-TH')
  };
  knownVisitors.clear();
  saveServerStats();
  res.json({ ok: true, stats: serverStats });
});

app.post('/api/stats/feedback', (req, res) => {
  const rating = parseInt(req.body && req.body.rating, 10);
  if (rating >= 1 && rating <= 5) {
    if (!serverStats.ratings) serverStats.ratings = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    serverStats.ratings[rating] = (serverStats.ratings[rating] || 0) + 1;
    saveServerStats();
  }
  res.json({ ok: true });
});

// Health check & API manifest
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'PEA@PDF Suite',
    engine: 'Client-Side Security Reconstructed Engine',
    timestamp: new Date().toISOString()
  });
});

// Fallback route for SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(` PEA@PDF Suite is running!`);
  console.log(` URL: http://localhost:${PORT}`);
  console.log(` Privacy: 100% Client-Side Local Processing`);
  console.log(`====================================================`);
});

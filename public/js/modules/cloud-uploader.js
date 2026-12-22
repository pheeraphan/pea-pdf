/**
 * PEAC3@PDF - Direct Cloud Document Uploader
 * Handles direct-from-browser document hosting to bypass serverless payload limits.
 * Supports files of any size (up to 1GB) via multi-tier CORS-enabled cloud storage.
 */
(function(window) {
  'use strict';

  const CloudDocUploader = {
    /**
     * Upload a document directly to cloud storage and get viewing link
     * @param {File|Blob} file The file to upload
     * @param {number} expiryHours Expiration hours (0 for permanent)
     * @returns {Promise<Object>} Metadata with viewUrl and fileUrl
     */
    async upload(file, expiryHours = 0) {
      if (!file) throw new Error('ไม่พบไฟล์เอกสารสำหรับอัปโหลด');

      const fileName = file.name || 'document.pdf';
      const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
      const origin = window.location.origin || 'https://pea-pdf.vercel.app';
      const hours = parseFloat(expiryHours) || 0;
      const expiryTimestamp = hours > 0 ? (Date.now() + Math.round(hours * 3600 * 1000)) : null;

      let fileUrl = null;
      let provider = 'unknown';

      // 1. Try Litterbox Direct (High-speed CDN, CORS enabled, supports up to 1GB!)
      try {
        const formData = new FormData();
        formData.append('reqtype', 'fileupload');
        let timeStr = '72h';
        if (hours > 0 && hours <= 1) timeStr = '1h';
        else if (hours > 0 && hours <= 24) timeStr = '24h';
        formData.append('time', timeStr);
        formData.append('fileToUpload', file, safeName);

        const res = await fetch('https://litterbox.catbox.moe/resources/internals/api.php', {
          method: 'POST',
          body: formData
        });

        if (res.ok) {
          const text = (await res.text()).trim();
          if (text.startsWith('http')) {
            fileUrl = text;
            provider = 'litterbox';
          }
        }
      } catch (err) {
        console.warn('[UPLOADER] Litterbox direct attempt error:', err);
      }

      // 2. Try Filebin Direct (Streaming binary, CORS enabled, no size limits)
      if (!fileUrl) {
        try {
          const binId = 'pea_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 6);
          const res = await fetch(`https://filebin.net/${binId}/${safeName}`, {
            method: 'POST',
            headers: {
              'filename': safeName,
              'Content-Type': file.type || 'application/pdf'
            },
            body: file
          });

          if (res.status === 201) {
            fileUrl = `https://filebin.net/${binId}/${safeName}`;
            provider = 'filebin';
          }
        } catch (err) {
          console.warn('[UPLOADER] Filebin direct attempt error:', err);
        }
      }

      // 3. Fallback: If file is small (< 3 MB), try local server API
      if (!fileUrl && file.size < 3.5 * 1024 * 1024) {
        try {
          const base64 = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
              const res = reader.result;
              resolve(typeof res === 'string' ? res.split(',')[1] : '');
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });

          const res = await fetch('/api/upload-doc', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              filename: fileName,
              base64: base64,
              mimeType: file.type || 'application/pdf',
              expiryHours: hours
            })
          });

          if (res.ok) {
            const json = await res.json();
            if (json.ok && json.fileUrl) {
              fileUrl = json.fileUrl;
              provider = json.provider || 'server';
            }
          }
        } catch (err) {
          console.warn('[UPLOADER] Server upload fallback error:', err);
        }
      }

      if (!fileUrl) {
        throw new Error('ไม่สามารถนำเอกสารไปฝากบนคลาวด์ได้ กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ตแล้วลองใหม่อีกครั้ง');
      }

      const docId = 'pea_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 6);
      const viewUrl = `${origin}/view.html?id=${docId}&url=${encodeURIComponent(fileUrl)}&name=${encodeURIComponent(fileName)}&exp=${expiryTimestamp || ''}`;

      return {
        ok: true,
        docId,
        filename: fileName,
        fileUrl,
        viewUrl,
        downloadUrl: fileUrl,
        size: file.size,
        expiryTimestamp,
        isPermanent: !expiryTimestamp,
        provider
      };
    }
  };

  window.CloudDocUploader = CloudDocUploader;
})(window);

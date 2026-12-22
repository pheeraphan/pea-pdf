/**
 * PEAC3@PDF - Local History & Drafts Manager (Client-Side Storage)
 * Manages recent document drafts, edits, and download history locally on the user's computer.
 * Supports configurable retention limit (default 10) with automatic pruning of older records.
 * 100% Private - Stored in browser IndexedDB.
 */
(function (window) {
  'use strict';

  const DB_NAME = 'PEAC3_PDF_DB';
  const DB_VERSION = 1;
  const STORE_NAME = 'history_drafts';
  const STORAGE_KEY_MAX = 'peac3_history_max_limit';
  const DEFAULT_MAX_ITEMS = 10;

  const HistoryManager = {
    db: null,

    // Initialize IndexedDB
    async initDB() {
      if (this.db) return this.db;

      return new Promise((resolve, reject) => {
        if (!window.indexedDB) {
          console.warn('IndexedDB not supported, history disabled');
          resolve(null);
          return;
        }

        const request = window.indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
          const db = event.target.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
            store.createIndex('timestamp', 'timestamp', { unique: false });
          }
        };

        request.onsuccess = (event) => {
          this.db = event.target.result;
          this.updateBadges();
          resolve(this.db);
        };

        request.onerror = (event) => {
          console.error('IndexedDB error:', event.target.error);
          resolve(null);
        };
      });
    },

    // Get configurable maximum items limit (default 10)
    getMaxLimit() {
      const val = parseInt(localStorage.getItem(STORAGE_KEY_MAX), 10);
      return (Number.isInteger(val) && val >= 1 && val <= 100) ? val : DEFAULT_MAX_ITEMS;
    },

    // Set configurable maximum items limit and prune if needed
    async setMaxLimit(limit) {
      const num = Math.max(1, Math.min(100, parseInt(limit, 10) || DEFAULT_MAX_ITEMS));
      localStorage.setItem(STORAGE_KEY_MAX, num.toString());
      await this.pruneExcessDrafts();
      this.renderHistoryModalList();
      if (window.App && typeof window.App.showToast === 'function') {
        window.App.showToast(`ตั้งค่าเก็บประวัติล่าสุด ${num} รายการเรียบร้อยแล้ว`, 'success');
      }
    },

    // Save a document draft
    async saveDraft(draftData) {
      try {
        const db = await this.initDB();
        if (!db) return null;

        const id = draftData.id || ('draft_' + Date.now());
        const timestamp = draftData.timestamp || Date.now();
        const docTitle = draftData.docTitle || draftData.filename || 'เอกสารไม่มีชื่อ.pdf';
        const tool = draftData.tool || window.App?.activeTool || 'edit';

        // Format Thai date
        const d = new Date(timestamp);
        const thaiMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
        const formattedDate = `${d.getDate()} ${thaiMonths[d.getMonth()]} ${d.getFullYear() + 543} เวลา ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} น.`;

        // If thumbnail not provided, generate or use placeholder
        let thumbnail = draftData.thumbnail || null;
        if (!thumbnail && window.App?.editorState?.file) {
          const firstThumb = document.querySelector('#editor-page-card img')?.src;
          if (firstThumb && firstThumb.startsWith('data:')) {
            thumbnail = firstThumb;
          }
        }

        const record = {
          id,
          docTitle,
          tool,
          timestamp,
          formattedDate,
          pageCount: draftData.pageCount || draftData.totalPages || 1,
          thumbnail,
          pageEdits: draftData.pageEdits ? JSON.parse(JSON.stringify(draftData.pageEdits)) : null,
          fileBlob: draftData.fileBlob || null,
          fileArrayBuffer: draftData.fileArrayBuffer || null
        };

        await new Promise((resolve, reject) => {
          const tx = db.transaction([STORE_NAME], 'readwrite');
          const store = tx.objectStore(STORE_NAME);
          store.put(record);
          tx.oncomplete = resolve;
          tx.onerror = () => reject(tx.error);
        });

        // Automatically prune items beyond max limit
        await this.pruneExcessDrafts();
        this.updateBadges();

        return id;
      } catch (err) {
        console.error('Failed to save draft:', err);
        return null;
      }
    },

    // Get all drafts sorted by newest first
    async getAllDrafts() {
      const db = await this.initDB();
      if (!db) return [];

      return new Promise((resolve) => {
        try {
          const tx = db.transaction([STORE_NAME], 'readonly');
          const store = tx.objectStore(STORE_NAME);
          const request = store.getAll();

          request.onsuccess = () => {
            const list = request.result || [];
            list.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
            resolve(list);
          };

          request.onerror = () => resolve([]);
        } catch (e) {
          console.error(e);
          resolve([]);
        }
      });
    },

    // Prune excess drafts if count > maxLimit
    async pruneExcessDrafts() {
      const max = this.getMaxLimit();
      const all = await this.getAllDrafts();
      if (all.length <= max) return;

      const toDelete = all.slice(max);
      const db = await this.initDB();
      if (!db) return;

      const tx = db.transaction([STORE_NAME], 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      toDelete.forEach((item) => store.delete(item.id));

      await new Promise((resolve) => {
        tx.oncomplete = resolve;
        tx.onerror = resolve;
      });

      this.updateBadges();
    },

    // Delete single draft
    async deleteDraft(id) {
      const db = await this.initDB();
      if (!db) return;

      await new Promise((resolve) => {
        const tx = db.transaction([STORE_NAME], 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.delete(id);
        tx.oncomplete = resolve;
        tx.onerror = resolve;
      });

      this.updateBadges();
      this.renderHistoryModalList();
      if (window.App && typeof window.App.showToast === 'function') {
        window.App.showToast('ลบรายการประวัติเรียบร้อยแล้ว', 'info');
      }
    },

    // Clear all history drafts
    async clearAll() {
      if (!confirm('คุณแน่ใจหรือไม่ว่าต้องการล้างประวัติการแก้ไขและดราฟต์ทั้งหมดบนเครื่องนี้?')) return;

      const db = await this.initDB();
      if (!db) return;

      await new Promise((resolve) => {
        const tx = db.transaction([STORE_NAME], 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.clear();
        tx.oncomplete = resolve;
        tx.onerror = resolve;
      });

      this.updateBadges();
      this.renderHistoryModalList();
      if (window.App && typeof window.App.showToast === 'function') {
        window.App.showToast('ล้างประวัติทั้งหมดเรียบร้อยแล้ว', 'success');
      }
    },

    // Update badge counts in UI
    async updateBadges() {
      const drafts = await this.getAllDrafts();
      const count = drafts.length;

      const badgeHeader = document.getElementById('history-badge-count');
      if (badgeHeader) {
        badgeHeader.textContent = count;
        badgeHeader.style.display = count > 0 ? 'inline-block' : 'none';
      }

      const badgeEditor = document.getElementById('editor-history-count');
      if (badgeEditor) {
        badgeEditor.textContent = count;
      }
    },

    // Save current Editor Studio draft manually
    async saveCurrentEditorDraftManual() {
      if (!window.App?.editorState?.file) {
        window.App?.showToast('ไม่มีเอกสารที่กำลังแก้ไข', 'info');
        return;
      }
      window.App.saveCurrentPageDrawCanvas();
        window.App.syncCurrentPageOverlayItems?.();
      const docTitle = document.getElementById('editor-doc-title')?.value || window.App.editorState.file.name;
      
      const thumb = window.App.files?.[0]?.thumb || null;

      await this.saveDraft({
        tool: 'edit',
        docTitle,
        pageEdits: window.App.editorState.pageEdits,
        totalPages: window.App.editorState.totalPages,
        thumbnail: thumb,
        fileBlob: window.App.editorState.file
      });

      if (window.App?.showToast) {
        window.App.showToast(`บันทึกดราฟต์ "${docTitle}" ลงบนเครื่องเรียบร้อยแล้ว`, 'success');
      }
    },

    // Restore draft into Editor Studio to continue editing
    async restoreDraft(id) {
      const drafts = await this.getAllDrafts();
      const draft = drafts.find(d => d.id === id);
      if (!draft) {
        alert('ไม่พบข้อมูลดราฟต์นี้');
        return;
      }

      this.closeHistoryModal();

      if (!window.App) return;

      // Restore into Editor Studio
      if (draft.fileBlob) {
        window.App.editorState.pageEdits = draft.pageEdits ? JSON.parse(JSON.stringify(draft.pageEdits)) : {};
        await window.App.openEditorStudio(draft.fileBlob);
        const titleInput = document.getElementById('editor-doc-title');
        if (titleInput && draft.docTitle) {
          titleInput.value = draft.docTitle;
        }
        window.App.showToast(`โหลดดราฟต์ "${draft.docTitle}" กลับมาแก้ไขต่อเรียบร้อยแล้ว`, 'success');
      } else {
        window.App.showToast('ไม่พบไฟล์ต้นฉบับในดราฟต์นี้', 'error');
      }
    },

    // Download draft directly with file picker
    async downloadDraft(id) {
      const drafts = await this.getAllDrafts();
      const draft = drafts.find(d => d.id === id);
      if (!draft) return;

      if (draft.fileBlob) {
        const filename = draft.docTitle.endsWith('.pdf') ? draft.docTitle : `${draft.docTitle}.pdf`;
        if (window.App && typeof window.App.saveOrDownloadFile === 'function') {
          await window.App.saveOrDownloadFile(draft.fileBlob, filename);
        } else if (window.PDFEngine) {
          window.PDFEngine.downloadBlob(draft.fileBlob, filename);
        }
      } else {
        alert('ไม่พบไฟล์สำหรับดาวน์โหลด');
      }
    },

    // Open History Modal
    async openHistoryModal() {
      let modal = document.getElementById('history-modal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'history-modal';
        modal.className = 'history-modal-backdrop';
        modal.onclick = (e) => {
          if (e.target === modal) this.closeHistoryModal();
        };
        document.body.appendChild(modal);
      }

      const maxLimit = this.getMaxLimit();

      modal.innerHTML = `
        <div class="history-modal-dialog">
          <div class="history-modal-header">
            <div style="display:flex; align-items:center; gap:10px;">
              <span style="font-size:26px;">🕒</span>
              <div>
                <h3 style="margin:0; font-size:18px; font-weight:800; color:#3c096c;">ประวัติการแก้ไขและดราฟต์ล่าสุด (Local History &amp; Drafts)</h3>
                <p style="margin:2px 0 0; font-size:12.5px; color:#6b7280;">จัดเก็บบนเครื่องของคุณ 100% ปลอดภัย ไม่ส่งไฟล์ออกภายนอก</p>
              </div>
            </div>
            <button class="history-modal-close" onclick="HistoryManager.closeHistoryModal()" title="ปิด">✕</button>
          </div>

          <!-- Configuration Controls Strip -->
          <div class="history-config-strip">
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="font-size:13px; font-weight:700; color:#4c1d95;">⚙️ เก็บบันทึกประวัติล่าสุด:</span>
              <select id="history-max-select" class="history-select-limit" onchange="HistoryManager.setMaxLimit(this.value)">
                ${[5, 10, 15, 20, 30, 50].map(n => `<option value="${n}" ${n === maxLimit ? 'selected' : ''}>${n} ครั้งล่าสุด</option>`).join('')}
              </select>
              <span style="font-size:12px; color:#71717a;">(เมื่อเกินระบบจะลบค่าเก่าออกอัตโนมัติ เพื่อประหยัดความจำเครื่อง)</span>
            </div>
            <button type="button" class="btn-clear-history" onclick="HistoryManager.clearAll()">
              🗑️ ล้างประวัติทั้งหมด
            </button>
          </div>

          <!-- History Drafts List -->
          <div class="history-list-body" id="history-list-container">
            <div style="padding:40px; text-align:center; color:#94a3b8;">
              <div class="mini-spinner" style="margin:0 auto 10px;"></div>
              กำลังโหลดประวัติ...
            </div>
          </div>
        </div>
      `;

      modal.style.display = 'flex';
      setTimeout(() => modal.classList.add('is-open'), 10);
      await this.renderHistoryModalList();
    },

    // Render list items inside history modal
    async renderHistoryModalList() {
      const container = document.getElementById('history-list-container');
      if (!container) return;

      const drafts = await this.getAllDrafts();

      if (drafts.length === 0) {
        container.innerHTML = `
          <div class="history-empty-state">
            <div style="font-size:48px; margin-bottom:12px;">📄</div>
            <h4 style="margin:0 0 6px; font-size:16px; font-weight:700; color:#374151;">ยังไม่มีประวัติการแก้ไขหรือดราฟต์</h4>
            <p style="margin:0; font-size:13px; color:#6b7280; max-width:380px;">
              เมื่อคุณแก้ไขเอกสารในสตูดิโอ หรือประมวลผล PDF ระบบจะเซฟดราฟต์ไว้บนเครื่องของคุณอัตโนมัติ เพื่อให้กลับมาแก้ไขต่อได้ตลอดเวลา
            </p>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div class="history-cards-grid">
          ${drafts.map((d, idx) => `
            <div class="history-card" id="history-card-${d.id}">
              <div class="history-card-thumb-wrap">
                ${d.thumbnail ? `<img src="${d.thumbnail}" alt="หน้าตัวอย่าง">` : `<div class="history-thumb-placeholder">📄</div>`}
                <span class="history-card-order">#${idx + 1}</span>
              </div>
              <div class="history-card-info">
                <div class="history-card-title" title="${d.docTitle}">${d.docTitle}</div>
                <div class="history-card-time">📅 ${d.formattedDate}</div>
                <div class="history-card-badges">
                  <span class="history-pill-tool">${d.tool === 'edit' ? '✏️ แก้ไข PDF' : '📑 เอกสาร PDF'}</span>
                  <span class="history-pill-pages">${d.pageCount} หน้า</span>
                </div>
              </div>
              <div class="history-card-actions">
                <button type="button" class="btn-history-restore" onclick="HistoryManager.restoreDraft('${d.id}')" title="เปิดแก้ไขต่อในสตูดิโอ">
                  ✏️ แก้ไขต่อ
                </button>
                <button type="button" class="btn-history-dl" onclick="HistoryManager.downloadDraft('${d.id}')" title="เลือกที่เก็บและดาวน์โหลด">
                  ⬇️ ดาวน์โหลด
                </button>
                <button type="button" class="btn-history-del" onclick="HistoryManager.deleteDraft('${d.id}')" title="ลบรายการนี้">
                  ✕
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    },

    // Close History Modal
    closeHistoryModal() {
      const modal = document.getElementById('history-modal');
      if (modal) {
        modal.classList.remove('is-open');
        setTimeout(() => { modal.style.display = 'none'; }, 200);
      }
    }
  };

  // Initialize DB on load
  if (typeof window !== 'undefined') {
    window.HistoryManager = HistoryManager;
    document.addEventListener('DOMContentLoaded', () => {
      HistoryManager.initDB();
    });
  }
})(window);

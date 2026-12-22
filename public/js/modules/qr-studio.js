/**
 * PEAC3@PDF - Professional QR Code Studio
 * Permanent & Time-Limited (Expiring) QR Codes with PEA Branding & Custom Beautification
 * 100% Client-Side Pure JavaScript
 */
(function(window) {
  'use strict';

  const QRStudio = {
    state: {
      uploadedDoc: null,
      type: 'permanent', // 'permanent' | 'expiring'
      content: 'https://pea-pdf.vercel.app',
      expiryOption: '24', // '1', '24', '72', '168', '720', 'custom'
      customExpiryDate: '',
      fgColor: '#5a189a', // PEA Purple
      bgColor: '#ffffff',
      style: 'rounded', // 'square', 'rounded', 'dots'
      logo: 'pea', // 'pea', 'none', 'custom'
      customLogoUrl: null,
      hasFrame: true,
      frameLabel: '⚡ PEA e-Document • สแกนเพื่อเปิดเอกสาร',
      frameColor: '#5a189a',
      ecc: 'H' // High Error Correction
    },

    timerInterval: null,

    init(container) {
      if (!container) return;
      this.renderWorkspace(container);
      this.updatePreview();
      this.startCountdownTimer();
    },

    renderWorkspace(container) {
      const s = this.state;
      const isExpiring = s.type === 'expiring';

      container.innerHTML = `
        <div class="qr-studio-wrap">
          <!-- Left Controls Column -->
          <div class="qr-control-panel">
            <h3 style="font-size:17px; font-weight:800; color:#3c096c; margin:0 0 14px; display:flex; align-items:center; gap:8px;">
              <span>⚙️</span> การตั้งค่า QR Code
            </h3>

            <!-- Real Document Upload & Cloud Storage Box -->
            <div style="background:#faf5ff; border:1.5px dashed #a855f7; border-radius:10px; padding:12px; margin-bottom:14px;">
              <div style="font-size:13px; font-weight:800; color:#5a189a; margin-bottom:4px; display:flex; align-items:center; gap:6px;">
                <span>📄</span> นำเอกสารไปฝากเพื่อสร้าง QR Code จริง
              </div>
              <div style="font-size:11.5px; color:#64748b; margin-bottom:10px; line-height:1.4;">
                อัปโหลดไฟล์เอกสาร (PDF หรือรูปภาพ) ระบบจะนำไปฝากไว้บนคลาวด์ พร้อมสร้าง QR Code สำหรับเปิดดูและดาวน์โหลดบนสมาร์ทโฟนได้จริง 100%
              </div>

              ${window.App && window.App.files && window.App.files.length > 0 && !s.uploadedDoc ? `
                <div style="background:#ffffff; border:1px solid #dcd0f7; border-radius:8px; padding:8px 10px; margin-bottom:10px; display:flex; align-items:center; justify-content:space-between; gap:8px;">
                  <span style="font-size:12px; color:#3c096c; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
                    ⚡ พบไฟล์: ${window.App.files[0].name}
                  </span>
                  <button type="button" class="btn-action-main" style="padding:4px 10px; font-size:11.5px; white-space:nowrap;" onclick="QRStudio.uploadActiveAppFile()">
                    สร้าง QR ไฟล์นี้
                  </button>
                </div>
              ` : ''}

              <input type="file" id="qr-doc-upload-input" accept=".pdf,image/*,.docx,.xlsx" style="display:none;" onchange="QRStudio.handleDocumentUpload(event)">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <button type="button" class="btn-action-main" id="btn-qr-choose-doc" style="padding:7px 14px; font-size:12.5px; border-radius:6px; background:#7b2fbf;" onclick="document.getElementById('qr-doc-upload-input').click()">
                  📁 เลือกไฟล์เอกสารใหม่...
                </button>
                ${s.uploadedDoc ? `
                  <span style="font-size:12px; color:#15803d; font-weight:700; display:flex; align-items:center; gap:4px;">
                    ✅ ฝากไฟล์แล้ว: ${s.uploadedDoc.filename} (${(s.uploadedDoc.size / 1024).toFixed(0)} KB)
                  </span>
                ` : ''}
              </div>
            </div>

            <!-- 1. Type Selector: Permanent vs Expiring -->
            <label style="font-size:12.5px; font-weight:700; color:#333; margin-bottom:6px; display:block;">
              ประเภท QR Code:
            </label>
            <div class="qr-type-selector">
              <button type="button" class="btn-qr-type ${s.type === 'permanent' ? 'active' : ''}" onclick="QRStudio.setType('permanent')">
                🔗 แบบถาวร (ไม่มีวันหมดอายุ)
              </button>
              <button type="button" class="btn-qr-type ${s.type === 'expiring' ? 'active' : ''}" onclick="QRStudio.setType('expiring')">
                ⏳ แบบตั้งเวลาหมดอายุ
              </button>
            </div>

            <!-- Content / URL Input -->
            <div style="margin-bottom:14px;">
              <label style="font-size:12.5px; font-weight:700; color:#333; margin-bottom:4px; display:block;">
                เนื้อหา / ลิงก์ปลายทาง (URL หรือ ข้อความ):
              </label>
              <textarea id="qr-input-content" rows="3" placeholder="เช่น https://www.pea.co.th หรือพิมพ์ข้อความเอกสาร..." style="width:100%; border:1.5px solid #cbd5e1; border-radius:8px; padding:8px 10px; font-size:13px; font-family:'Prompt', sans-serif; resize:none; box-sizing:border-box;" oninput="QRStudio.setContent(this.value)">${s.content}</textarea>
            </div>

            <!-- Expiring Options (Visible if expiring) -->
            ${isExpiring ? `
              <div style="background:#fef6f6; border:1px solid #fecaca; border-radius:10px; padding:12px; margin-bottom:14px;">
                <label style="font-size:12.5px; font-weight:700; color:#dc2626; margin-bottom:6px; display:flex; align-items:center; gap:6px;">
                  <span>⏰</span> กำหนดเวลาหมดอายุ:
                </label>
                <select id="qr-expiry-select" style="width:100%; padding:8px; border:1px solid #fca5a5; border-radius:6px; font-size:13px; font-family:'Prompt', sans-serif; background:#fff;" onchange="QRStudio.setExpiryOption(this.value)">
                  <option value="1" ${s.expiryOption === '1' ? 'selected' : ''}>1 ชั่วโมง</option>
                  <option value="24" ${s.expiryOption === '24' ? 'selected' : ''}>24 ชั่วโมง (1 วัน)</option>
                  <option value="72" ${s.expiryOption === '72' ? 'selected' : ''}>3 วัน</option>
                  <option value="168" ${s.expiryOption === '168' ? 'selected' : ''}>7 วัน (1 สัปดาห์)</option>
                  <option value="720" ${s.expiryOption === '720' ? 'selected' : ''}>30 วัน (1 เดือน)</option>
                  <option value="custom" ${s.expiryOption === 'custom' ? 'selected' : ''}>กำหนดวันเวลาเอง (Custom)</option>
                </select>

                ${s.expiryOption === 'custom' ? `
                  <div style="margin-top:8px;">
                    <input type="datetime-local" id="qr-custom-expiry" style="width:100%; padding:7px; border:1px solid #cbd5e1; border-radius:6px; font-size:12.5px; font-family:'Prompt', sans-serif;" value="${s.customExpiryDate}" onchange="QRStudio.setCustomExpiryDate(this.value)">
                  </div>
                ` : ''}

                <div style="font-size:11.5px; color:#991b1b; margin-top:6px; line-height:1.4;">
                  💡 เมื่อหมดเวลา ระบบจะแจ้งเตือนว่า QR Code หมดอายุแล้ว ป้องกันการเข้าถึงเอกสารลับย้อนหลัง
                </div>
              </div>
            ` : ''}

            <!-- 2. Beautification: Color Presets -->
            <div style="margin-bottom:14px;">
              <label style="font-size:12.5px; font-weight:700; color:#333; margin-bottom:4px; display:block;">
                🎨 ธีมสี & การปรับแต่ง:
              </label>
              <div class="qr-color-swatches">
                <div class="qr-color-swatch ${s.fgColor === '#5a189a' ? 'active' : ''}" style="background:#5a189a;" title="ม่วง PEA" onclick="QRStudio.setColor('#5a189a', '#ffffff', '#5a189a')"></div>
                <div class="qr-color-swatch ${s.fgColor === '#3c096c' ? 'active' : ''}" style="background:#3c096c;" title="ม่วงเข้มราชการ" onclick="QRStudio.setColor('#3c096c', '#ffffff', '#3c096c')"></div>
                <div class="qr-color-swatch ${s.fgColor === '#000000' ? 'active' : ''}" style="background:#000000;" title="ดำมาตรฐาน" onclick="QRStudio.setColor('#000000', '#ffffff', '#1a1a2e')"></div>
                <div class="qr-color-swatch ${s.fgColor === '#0284c7' ? 'active' : ''}" style="background:#0284c7;" title="น้ำเงินนวัตกรรม" onclick="QRStudio.setColor('#0284c7', '#ffffff', '#0284c7')"></div>
                <div class="qr-color-swatch ${s.fgColor === '#059669' ? 'active' : ''}" style="background:#059669;" title="เขียวมรกต" onclick="QRStudio.setColor('#059669', '#ffffff', '#059669')"></div>
                <div class="qr-color-swatch ${s.fgColor === '#dc2626' ? 'active' : ''}" style="background:#dc2626;" title="แดงด่วนที่สุด" onclick="QRStudio.setColor('#dc2626', '#ffffff', '#dc2626')"></div>
              </div>

              <div style="display:flex; gap:10px; margin-top:8px;">
                <div style="flex:1;">
                  <span style="font-size:11px; color:#666;">สี QR Code:</span>
                  <input type="color" id="qr-fg-picker" value="${s.fgColor}" style="width:100%; height:32px; border:none; cursor:pointer;" onchange="QRStudio.setColor(this.value, s.bgColor, this.value)">
                </div>
                <div style="flex:1;">
                  <span style="font-size:11px; color:#666;">สีพื้นหลัง:</span>
                  <input type="color" id="qr-bg-picker" value="${s.bgColor}" style="width:100%; height:32px; border:none; cursor:pointer;" onchange="QRStudio.setColor(s.fgColor, this.value, s.frameColor)">
                </div>
              </div>
            </div>

            <!-- 3. Corner / Dot Pattern Style -->
            <div style="margin-bottom:14px;">
              <label style="font-size:12.5px; font-weight:700; color:#333; margin-bottom:4px; display:block;">
                📐 สไตล์ลวดลาย & มุม:
              </label>
              <div style="display:grid; grid-template-columns: 1fr 1fr 1fr; gap:6px;">
                <button type="button" class="btn-stat-tab ${s.style === 'rounded' ? 'active' : ''}" style="padding:6px; font-size:12px;" onclick="QRStudio.setStyle('rounded')">
                  ขอบมน ✨
                </button>
                <button type="button" class="btn-stat-tab ${s.style === 'dots' ? 'active' : ''}" style="padding:6px; font-size:12px;" onclick="QRStudio.setStyle('dots')">
                  จุดวงกลม ⚪
                </button>
                <button type="button" class="btn-stat-tab ${s.style === 'square' ? 'active' : ''}" style="padding:6px; font-size:12px;" onclick="QRStudio.setStyle('square')">
                  คลาสสิก ⬛
                </button>
              </div>
            </div>

            <!-- 4. Center Logo -->
            <div style="margin-bottom:14px;">
              <label style="font-size:12.5px; font-weight:700; color:#333; margin-bottom:4px; display:block;">
                ⚡ โลโก้ตรงกลาง:
              </label>
              <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:6px;">
                <button type="button" class="btn-stat-tab ${s.logo === 'pea' ? 'active' : ''}" style="padding:6px 12px; font-size:12px;" onclick="QRStudio.setLogo('pea')">
                  ตราสัญลักษณ์ PEA
                </button>
                <button type="button" class="btn-stat-tab ${s.logo === 'none' ? 'active' : ''}" style="padding:6px 12px; font-size:12px;" onclick="QRStudio.setLogo('none')">
                  ไม่มีโลโก้
                </button>
                <button type="button" class="btn-stat-tab ${s.logo === 'custom' ? 'active' : ''}" style="padding:6px 12px; font-size:12px;" onclick="document.getElementById('qr-logo-upload').click()">
                  อัปโหลดโลโก้เอง 📁
                </button>
                <input type="file" id="qr-logo-upload" accept="image/*" style="display:none;" onchange="QRStudio.handleCustomLogo(event)">
              </div>
            </div>

            <!-- 5. Frame & Call to Action -->
            <div style="margin-bottom:14px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                <label style="font-size:12.5px; font-weight:700; color:#333;">
                  🖼️ กรอบ & ข้อความกำกับ:
                </label>
                <input type="checkbox" id="qr-toggle-frame" ${s.hasFrame ? 'checked' : ''} onchange="QRStudio.toggleFrame(this.checked)">
              </div>
              ${s.hasFrame ? `
                <input type="text" id="qr-frame-text" value="${s.frameLabel}" placeholder="ข้อความบนกรอบ..." style="width:100%; padding:7px 10px; border:1px solid #cbd5e1; border-radius:6px; font-size:12.5px; font-family:'Prompt', sans-serif; box-sizing:border-box;" oninput="QRStudio.setFrameLabel(this.value)">
              ` : ''}
            </div>

          </div>

          <!-- Right Preview & Export Column -->
          <div class="qr-preview-panel">
            <div style="width:100%; display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
              <h3 style="font-size:17px; font-weight:800; color:#3c096c; margin:0;">
                📱 ตัวอย่างผลลัพธ์แบบเรียลไทม์ (Live Preview)
              </h3>
              <span style="font-size:11.5px; background:#f4f0ff; color:#7b2fbf; padding:3px 10px; border-radius:12px; font-weight:700;">
                คมชัดระดับ HD
              </span>
            </div>

            <!-- Canvas Card Preview Container -->
            <div id="qr-canvas-card" class="qr-canvas-card ${s.hasFrame ? 'has-frame' : ''}" style="border-color:${s.frameColor}; background:${s.bgColor};">
              <canvas id="qr-render-canvas" width="300" height="300" style="max-width:100%; height:auto; display:block;"></canvas>
              ${s.hasFrame ? `
                <div id="qr-render-frame-label" class="qr-frame-label" style="color:${s.frameColor};">
                  ${s.frameLabel}
                </div>
              ` : ''}
            </div>

            <!-- Countdown / Expiry Status Tag -->
            <div id="qr-status-tag-wrap" style="margin-top:12px;"></div>

            <!-- Export Buttons Strip -->
            <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center; margin-top:24px; width:100%; max-width:480px;">
              <button type="button" class="btn-action-main" onclick="QRStudio.downloadPng()" style="flex:1; padding:11px 16px; font-size:13.5px; font-weight:700; border-radius:8px; justify-content:center;">
                ⬇️ บันทึกเป็นรูป PNG (HD)
              </button>
              <button type="button" class="btn-action-outline" onclick="QRStudio.downloadSvg()" style="padding:11px 16px; font-size:13.5px; border-radius:8px;">
                🖼️ บันทึก SVG
              </button>
              <button type="button" class="btn-action-outline" onclick="QRStudio.copyToClipboard()" style="padding:11px 16px; font-size:13.5px; border-radius:8px;" title="คัดลอกภาพไปใช้งาน">
                📋 คัดลอกภาพ
              </button>
            </div>

            <div style="font-size:12px; color:#64748b; margin-top:16px;">
              💡 สามารถนำรูปภาพ QR Code ไปวางบนเอกสาร Word, PDF, ป้ายประกาศ หรือนามบัตรได้ทันที
            </div>
          </div>
        </div>
      `;
    },

    async uploadActiveAppFile() {
      if (window.App && window.App.files && window.App.files[0]) {
        const fileObj = window.App.files[0];
        const file = fileObj.file || fileObj;
        await this.uploadDocFile(file);
      }
    },

    async handleDocumentUpload(event) {
      const file = event.target.files?.[0];
      if (!file) return;
      await this.uploadDocFile(file);
    },

    async uploadDocFile(file) {
      const btn = document.getElementById('btn-qr-choose-doc');
      if (btn) {
        btn.textContent = '⏳ กำลังนำเอกสารไปฝากบนคลาวด์...';
        btn.disabled = true;
      }

      try {
        const expiryHours = this.state.type === 'expiring'
          ? (parseFloat(this.state.expiryOption) || 24)
          : 0;

        const data = await window.CloudDocUploader.upload(file, expiryHours);

        this.state.uploadedDoc = data;
        this.state.content = data.viewUrl;
        this.state.frameLabel = '⚡ PEA e-Document • ' + (file.name || 'เอกสาร').substring(0, 22);

        const customWs = document.getElementById('custom-workspace-container');
        if (customWs) this.renderWorkspace(customWs);
        this.updatePreview();

        if (window.App && window.App.showToast) {
          window.App.showToast(`นำเอกสาร ${file.name} ไปฝากและสร้าง QR Code สำเร็จแล้ว!`, 'success');
        }
      } catch (err) {
        console.error('Doc upload error:', err);
        if (window.App && window.App.showToast) {
          window.App.showToast(`เกิดข้อผิดพลาด: ${err.message}`, 'error');
        }
      } finally {
        if (btn) {
          btn.textContent = '📁 เลือกไฟล์เอกสารใหม่...';
          btn.disabled = false;
        }
      }
    },

    setType(type) {
      this.state.type = type;
      const customWs = document.getElementById('custom-workspace-container');
      if (customWs) this.renderWorkspace(customWs);
      this.updatePreview();
    },

    setContent(val) {
      this.state.content = val;
      this.updatePreview();
    },

    setExpiryOption(opt) {
      this.state.expiryOption = opt;
      if (opt === 'custom' && !this.state.customExpiryDate) {
        const tomorrow = new Date(Date.now() + 24 * 3600 * 1000);
        this.state.customExpiryDate = tomorrow.toISOString().slice(0, 16);
      }
      const customWs = document.getElementById('custom-workspace-container');
      if (customWs) this.renderWorkspace(customWs);
      this.updatePreview();
    },

    setCustomExpiryDate(val) {
      this.state.customExpiryDate = val;
      this.updatePreview();
    },

    setColor(fg, bg, frame) {
      this.state.fgColor = fg;
      this.state.bgColor = bg;
      this.state.frameColor = frame || fg;
      const customWs = document.getElementById('custom-workspace-container');
      if (customWs) this.renderWorkspace(customWs);
      this.updatePreview();
    },

    setStyle(st) {
      this.state.style = st;
      const customWs = document.getElementById('custom-workspace-container');
      if (customWs) this.renderWorkspace(customWs);
      this.updatePreview();
    },

    setLogo(lg) {
      this.state.logo = lg;
      const customWs = document.getElementById('custom-workspace-container');
      if (customWs) this.renderWorkspace(customWs);
      this.updatePreview();
    },

    handleCustomLogo(event) {
      const file = event.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        this.state.logo = 'custom';
        this.state.customLogoUrl = e.target.result;
        const customWs = document.getElementById('custom-workspace-container');
        if (customWs) this.renderWorkspace(customWs);
        this.updatePreview();
      };
      reader.readAsDataURL(file);
    },

    toggleFrame(checked) {
      this.state.hasFrame = checked;
      const customWs = document.getElementById('custom-workspace-container');
      if (customWs) this.renderWorkspace(customWs);
      this.updatePreview();
    },

    setFrameLabel(text) {
      this.state.frameLabel = text;
      const labelEl = document.getElementById('qr-render-frame-label');
      if (labelEl) labelEl.textContent = text;
    },

    calculateExpiryTimestamp() {
      if (this.state.type !== 'expiring') return null;
      if (this.state.expiryOption === 'custom') {
        return this.state.customExpiryDate ? new Date(this.state.customExpiryDate).getTime() : Date.now() + 24 * 3600 * 1000;
      }
      const hours = parseFloat(this.state.expiryOption) || 24;
      return Date.now() + Math.round(hours * 3600 * 1000);
    },

    getFinalPayload() {
      const s = this.state;
      const raw = (s.content || '').trim() || 'https://pea-pdf.vercel.app';
      if (s.type === 'permanent') {
        return raw;
      }
      // Expiring QR Code: embed verification link
      const expiryTime = this.calculateExpiryTimestamp();
      const origin = window.location.origin || 'https://pea-pdf.vercel.app';
      return `${origin}/#verify-qr?d=${encodeURIComponent(raw)}&exp=${expiryTime}&t=${Date.now()}`;
    },

    async updatePreview() {
      const canvas = document.getElementById('qr-render-canvas');
      if (!canvas) return;

      const payload = this.getFinalPayload();
      const s = this.state;

      try {
        if (window.QRCode && window.QRCode.toCanvas) {
          await window.QRCode.toCanvas(canvas, payload, {
            width: 300,
            margin: 2,
            errorCorrectionLevel: s.logo !== 'none' ? 'H' : 'M',
            color: {
              dark: s.fgColor || '#5a189a',
              light: s.bgColor || '#ffffff'
            }
          });
        } else {
          // Fallback simple draw
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = s.bgColor;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.fillStyle = s.fgColor;
          ctx.fillRect(20, 20, canvas.width - 40, canvas.height - 40);
        }

        // Apply Logo Overlay if enabled
        if (s.logo !== 'none') {
          await this.drawCenterLogo(canvas);
        }

        this.renderStatusTag();
      } catch (err) {
        console.warn('QR render error:', err);
      }
    },

    async drawCenterLogo(canvas) {
      const ctx = canvas.getContext('2d');
      const size = canvas.width;
      const logoSize = Math.floor(size * 0.22);
      const center = size / 2;
      const offset = center - (logoSize / 2);

      // White circular backing for clarity
      ctx.save();
      ctx.beginPath();
      ctx.arc(center, center, (logoSize / 2) + 4, 0, Math.PI * 2);
      ctx.fillStyle = this.state.bgColor || '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = this.state.fgColor || '#5a189a';
      ctx.stroke();

      if (this.state.logo === 'pea') {
        // Draw PEA emblem text badge in center
        ctx.beginPath();
        ctx.arc(center, center, logoSize / 2, 0, Math.PI * 2);
        ctx.fillStyle = '#5a189a';
        ctx.fill();

        ctx.fillStyle = '#ffb703';
        ctx.font = 'bold 15px Prompt, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('PEA', center, center);
      } else if (this.state.logo === 'custom' && this.state.customLogoUrl) {
        const img = new Image();
        await new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
          img.src = this.state.customLogoUrl;
        });
        ctx.beginPath();
        ctx.arc(center, center, logoSize / 2, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(img, offset, offset, logoSize, logoSize);
      }
      ctx.restore();
    },

    renderStatusTag() {
      const tagWrap = document.getElementById('qr-status-tag-wrap');
      if (!tagWrap) return;

      if (this.state.type === 'permanent') {
        tagWrap.innerHTML = `
          <div style="display:inline-flex; align-items:center; gap:6px; padding:4px 14px; background:#f0fdf4; border:1px solid #bbf7d0; color:#15803d; border-radius:20px; font-size:12.5px; font-weight:700;">
            <span>✅</span> QR Code แบบถาวร (ไม่มีวันหมดอายุ • สแกนได้ตลอดไป)
          </div>
        `;
      } else {
        const exp = this.calculateExpiryTimestamp();
        const expDate = new Date(exp);
        const d = String(expDate.getDate()).padStart(2, '0');
        const m = String(expDate.getMonth() + 1).padStart(2, '0');
        const y = expDate.getFullYear() + 543;
        const hh = String(expDate.getHours()).padStart(2, '0');
        const mm = String(expDate.getMinutes()).padStart(2, '0');

        const diff = Math.max(0, exp - Date.now());
        const hoursLeft = Math.floor(diff / (1000 * 3600));
        const minsLeft = Math.floor((diff % (1000 * 3600)) / (1000 * 60));

        tagWrap.innerHTML = `
          <div class="qr-countdown-tag">
            <span>⏳</span> หมดอายุ: ${d}/${m}/${y} ${hh}:${mm} น. (เหลือเวลาอีก ${hoursLeft} ชม. ${minsLeft} นาที)
          </div>
        `;
      }
    },

    startCountdownTimer() {
      if (this.timerInterval) clearInterval(this.timerInterval);
      this.timerInterval = setInterval(() => {
        if (this.state.type === 'expiring') {
          this.renderStatusTag();
        }
      }, 30000); // refresh every 30s
    },

    /**
     * Download as HD PNG
     */
    downloadPng() {
      const canvas = document.getElementById('qr-render-canvas');
      if (!canvas) return;

      // Check mandatory feedback before download
      if (window.StatsManager) {
        window.StatsManager.requireSatisfactionBeforeDownload(() => {
          this.executeDownloadPng(canvas);
        });
        return;
      }
      this.executeDownloadPng(canvas);
    },

    executeDownloadPng(srcCanvas) {
      // Render full composite with frame if enabled
      const exportCanvas = document.createElement('canvas');
      const s = this.state;
      const pad = s.hasFrame ? 30 : 16;
      const frameExtraHeight = s.hasFrame ? 50 : 0;

      exportCanvas.width = srcCanvas.width + (pad * 2);
      exportCanvas.height = srcCanvas.height + (pad * 2) + frameExtraHeight;
      const ctx = exportCanvas.getContext('2d');

      // Background
      ctx.fillStyle = s.bgColor || '#ffffff';
      ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

      // Frame border
      if (s.hasFrame) {
        ctx.strokeStyle = s.frameColor || '#5a189a';
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, exportCanvas.width - 6, exportCanvas.height - 6);
      }

      // Draw QR Canvas
      ctx.drawImage(srcCanvas, pad, pad);

      // Draw Frame Label
      if (s.hasFrame && s.frameLabel) {
        ctx.fillStyle = s.frameColor || '#5a189a';
        ctx.font = 'bold 15px Prompt, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(s.frameLabel, exportCanvas.width / 2, exportCanvas.height - 18);
      }

      const a = document.createElement('a');
      a.href = exportCanvas.toDataURL('image/png');
      a.download = `PEA_QRCode_${s.type === 'expiring' ? 'Expiring' : 'Permanent'}.png`;
      a.click();

      if (window.App && window.App.showToast) {
        window.App.showToast('ดาวน์โหลด QR Code คมชัดสูงเรียบร้อยแล้ว!', 'success');
      }
    },

    downloadSvg() {
      if (window.StatsManager) {
        window.StatsManager.requireSatisfactionBeforeDownload(() => {
          this.executeDownloadSvg();
        });
        return;
      }
      this.executeDownloadSvg();
    },

    executeDownloadSvg() {
      const payload = this.getFinalPayload();
      const s = this.state;
      if (window.QRCode && window.QRCode.toString) {
        window.QRCode.toString(payload, { type: 'svg', color: { dark: s.fgColor, light: s.bgColor } }, (err, svgStr) => {
          if (err) return;
          const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'PEA_QRCode.svg';
          a.click();
          if (window.App) window.App.showToast('ดาวน์โหลด SVG เรียบร้อยแล้ว', 'success');
        });
      }
    },

    copyToClipboard() {
      const canvas = document.getElementById('qr-render-canvas');
      if (!canvas) return;
      canvas.toBlob(blob => {
        if (!blob) return;
        const item = new ClipboardItem({ 'image/png': blob });
        navigator.clipboard.write([item]).then(() => {
          if (window.App) window.App.showToast('คัดลอกภาพ QR Code ไปยังคลิปบอร์ดแล้ว', 'success');
        }).catch(err => {
          console.warn('Clipboard write error:', err);
        });
      });
    },

    /**
     * Check if current URL contains #verify-qr and show validation modal
     */
    checkVerificationFromUrl() {
      const hash = window.location.hash || '';
      if (!hash.startsWith('#verify-qr')) return;

      const params = new URLSearchParams(hash.replace('#verify-qr?', ''));
      const rawData = params.get('d');
      const expStr = params.get('exp');

      if (!rawData || !expStr) return;

      const expiryTimestamp = parseInt(expStr, 10);
      const isExpired = Date.now() > expiryTimestamp;
      const targetUrl = decodeURIComponent(rawData);

      const expDate = new Date(expiryTimestamp);
      const d = String(expDate.getDate()).padStart(2, '0');
      const m = String(expDate.getMonth() + 1).padStart(2, '0');
      const y = expDate.getFullYear() + 543;
      const hh = String(expDate.getHours()).padStart(2, '0');
      const mm = String(expDate.getMinutes()).padStart(2, '0');

      let modal = document.getElementById('qr-verify-modal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'qr-verify-modal';
        modal.className = 'mandatory-feedback-backdrop is-open';
        document.body.appendChild(modal);
      }

      modal.innerHTML = `
        <div class="mandatory-feedback-dialog" style="border-color:${isExpired ? '#dc2626' : '#16a34a'}; max-width:480px;">
          <div style="font-size:42px; margin-bottom:8px;">${isExpired ? '⚠️' : '✅'}</div>
          <h3 style="font-size:20px; font-weight:800; color:${isExpired ? '#dc2626' : '#15803d'}; margin:0 0 6px;">
            ${isExpired ? 'QR Code นี้หมดอายุแล้ว' : 'QR Code ถูกต้องและยังไม่หมดอายุ'}
          </h3>
          <p style="font-size:13.5px; color:#475569; margin:0 0 16px; line-height:1.5;">
            ${isExpired
              ? `รหัส QR Code นี้ได้หมดอายุเมื่อ <strong>${d}/${m}/${y} ${hh}:${mm} น.</strong> จึงไม่สามารถเปิดดูข้อมูลได้อีกต่อไป เพื่อความปลอดภัยของข้อมูลตามมาตรฐาน PEA`
              : `เอกสารนี้ได้รับการรับรองจากระบบ PEAC3@PDF หมดอายุวันที่ <strong>${d}/${m}/${y} ${hh}:${mm} น.</strong>`}
          </p>

          ${!isExpired ? `
            <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px; margin-bottom:16px; word-break:break-all; font-size:13px; color:#1e293b; text-align:left;">
              <strong>ข้อมูลปลายทาง:</strong><br>
              ${targetUrl.startsWith('http') ? `<a href="${targetUrl}" target="_blank" rel="noopener noreferrer" style="color:#2563eb;">${targetUrl}</a>` : targetUrl}
            </div>
            <a href="${targetUrl}" target="_blank" rel="noopener noreferrer" class="btn-action-main" style="width:100%; padding:12px; font-size:14.5px; font-weight:700; border-radius:8px; justify-content:center; text-decoration:none;">
              🚀 เปิดลิงก์ / ข้อมูลเอกสาร
            </a>
          ` : `
            <button type="button" class="btn-action-main" onclick="document.getElementById('qr-verify-modal').remove()" style="width:100%; padding:11px; font-size:14px; background:#64748b; border:none; border-radius:8px; justify-content:center;">
              ปิดหน้าต่างนี้
            </button>
          `}
        </div>
      `;
      modal.style.display = 'flex';
    }
  };

  window.QRStudio = QRStudio;

  // Auto-check on page load
  window.addEventListener('DOMContentLoaded', () => {
    QRStudio.checkVerificationFromUrl();
  });
})(window);

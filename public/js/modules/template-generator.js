/**
 * PEAC3Craft PDF Studio - Visual PDF Template & Excel Batch Mail-Merge Studio
 * Visual Drag-and-Drop Variable Mapping, Real-time Live Preview, Barcode & QR Code Generation,
 * 1-Click Multi-Record PDF/ZIP Generator & Reusable Template Library.
 */
(function(window) {
  'use strict';

  const TemplateGenerator = {
    state: {
      pdfFile: null,
      pdfBytes: null,
      pdfDoc: null,
      totalPages: 1,
      currentPage: 1,
      pageViewport: null,
      zoomScale: 1.0,

      // Excel data
      excelFile: null,
      excelData: [],     // Array of row objects [{ 'ชื่อ': 'สมชาย', 'ยอด': '1500' }, ...]
      excelHeaders: [],  // Array of column names ['ลำดับ', 'ชื่อ', 'ยอด']
      activeRecordIndex: 0,

      // Template fields / variables placed on canvas
      fields: [], // [{ id, type, label, mappedColumn, page, x, y, width, height, fontSize, fontColor, fontFamily, bold, align, isGlobal, imageDataUrl }]
      selectedFieldId: null,

      // Dragging state
      isDraggingField: false,
      dragFieldId: null,
      dragStartX: 0,
      dragStartY: 0,
      fieldOrigX: 0,
      fieldOrigY: 0,

      // Watermark
      watermarkText: '',
      watermarkColor: 'rgba(90, 24, 154, 0.12)',
      watermarkAngle: -35,
      watermarkSize: 42,
      enableWatermark: false,

      // Saved templates
      savedTemplates: []
    },

    init() {
      try {
        const raw = localStorage.getItem('peac3_pdf_templates');
        if (raw) {
          this.state.savedTemplates = JSON.parse(raw);
        }
      } catch (e) {
        console.warn('Failed to load saved templates:', e);
      }
    },

    /**
     * Launch the Template Generator Studio UI in the workspace
     */
    async launch(pdfFile = null) {
      this.init();
      const customWs = document.getElementById('custom-workspace-container');
      const stagingBox = document.getElementById('staging-box');
      const fileGrid = document.getElementById('file-grid');

      if (fileGrid) fileGrid.style.display = 'none';
      if (stagingBox) {
        stagingBox.classList.add('active');
        stagingBox.classList.add('full-width');
      }
      if (customWs) {
        customWs.style.display = 'block';
        customWs.innerHTML = this.renderStudioHTML();
      }

      this.bindStudioEvents();

      if (pdfFile) {
        await this.loadPdfTemplate(pdfFile);
      }
    },

    renderStudioHTML() {
      const escape = (s) => (s ? String(s).replace(/"/g, '&quot;') : '');
      return `
        <div class="template-studio-wrapper" style="width:100%; display:flex; flex-direction:column; gap:16px; font-family:'Prompt', sans-serif;">
          <!-- Top Control Header -->
          <div class="template-studio-header" style="background:#ffffff; border:1px solid #e0d6f5; border-radius:12px; padding:16px 20px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; box-shadow:0 2px 8px rgba(90, 24, 154, 0.05);">
            <div style="display:flex; align-items:center; gap:12px;">
              <span style="font-size:22px;">⚡</span>
              <div>
                <h3 style="margin:0; font-size:17px; font-weight:800; color:#3c096c;">
                  ระบบสร้างเอกสาร PDF อัตโนมัติจาก Excel (Mail Merge & Template Studio)
                </h3>
                <p style="margin:2px 0 0; font-size:12.5px; color:#555577;">
                  นำเข้า PDF ต้นแบบ วางตำแหน่งตัวแปรแบบ Visual เชื่อมข้อมูล Excel และสร้างเอกสารจำนวนมากในคลิกเดียว
                </p>
              </div>
            </div>

            <!-- Action Buttons Strip -->
            <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
              <button type="button" class="btn-action-outline" onclick="TemplateGenerator.openTemplateLibrary()" style="padding:7px 14px; font-size:13px; font-weight:600; border-color:#7b2fbf; color:#7b2fbf;">
                📂 คลังแม่แบบที่บันทึกไว้
              </button>
              <button type="button" class="btn-action-outline" onclick="TemplateGenerator.saveCurrentTemplatePrompt()" style="padding:7px 14px; font-size:13px; font-weight:600;">
                💾 บันทึกแม่แบบนี้
              </button>
              <button type="button" class="btn-action-main" onclick="TemplateGenerator.triggerBatchGenerate()" style="padding:8px 18px; font-size:13.5px; font-weight:700; background:linear-gradient(135deg, #7b2fbf, #5a189a); color:#fff; border-radius:8px;">
                ⚡ สร้าง PDF จาก Excel ทั้งหมด
              </button>
            </div>
          </div>

          <!-- Studio Main 3-Column Layout -->
          <div style="display:grid; grid-template-columns: 280px 1fr 320px; gap:16px; align-items:start;" id="template-studio-grid">
            
            <!-- LEFT PANEL: Data Sources & Fields Toolbox -->
            <div style="background:#ffffff; border:1px solid #e0d6f5; border-radius:12px; padding:16px; display:flex; flex-direction:column; gap:16px; box-shadow:0 2px 8px rgba(90, 24, 154, 0.04);">
              
              <!-- 1. PDF Template Source -->
              <div>
                <div style="font-size:13.5px; font-weight:700; color:#3c096c; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center;">
                  <span>1. เอกสารแม่แบบ (PDF)</span>
                  <span id="tpl-pdf-status" style="font-size:11px; padding:2px 6px; border-radius:4px; background:#f4f0ff; color:#7b2fbf;">ยังไม่เลือก</span>
                </div>
                <input type="file" id="tpl-pdf-input" accept=".pdf" style="display:none;" onchange="TemplateGenerator.handlePdfUpload(event)">
                <button type="button" class="btn-action-outline" style="width:100%; padding:8px; font-size:12.5px;" onclick="document.getElementById('tpl-pdf-input').click()">
                  📁 นำเข้าไฟล์ PDF แม่แบบ
                </button>
              </div>

              <!-- 2. Excel Data Source -->
              <div style="border-top:1px dashed #e0d6f5; padding-top:14px;">
                <div style="font-size:13.5px; font-weight:700; color:#3c096c; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center;">
                  <span>2. ข้อมูลจาก Excel / CSV</span>
                  <span id="tpl-excel-status" style="font-size:11px; padding:2px 6px; border-radius:4px; background:#f4f0ff; color:#7b2fbf;">0 แถว</span>
                </div>
                <input type="file" id="tpl-excel-input" accept=".xlsx,.xls,.csv" style="display:none;" onchange="TemplateGenerator.handleExcelUpload(event)">
                <button type="button" class="btn-action-outline" style="width:100%; padding:8px; font-size:12.5px;" onclick="document.getElementById('tpl-excel-input').click()">
                  📊 นำเข้าไฟล์ Excel (.xlsx / .csv)
                </button>

                <!-- Excel Columns List -->
                <div id="tpl-columns-box" style="margin-top:10px; max-height:160px; overflow-y:auto; display:none; background:#f9f7ff; border:1px solid #ebdfff; border-radius:6px; padding:8px;">
                  <div style="font-size:11.5px; font-weight:600; color:#5a189a; margin-bottom:6px;">คอลัมน์ที่ตรวจพบ (คลิกเพื่อเพิ่มตัวแปร):</div>
                  <div id="tpl-columns-list" style="display:flex; flex-direction:column; gap:4px;"></div>
                </div>
              </div>

              <!-- 3. Add Object Toolbox -->
              <div style="border-top:1px dashed #e0d6f5; padding-top:14px;">
                <div style="font-size:13.5px; font-weight:700; color:#3c096c; margin-bottom:10px;">
                  3. เพิ่มองค์ประกอบลงในเอกสาร
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                  <button type="button" class="btn-pill-sm" onclick="TemplateGenerator.addNewField('text')" style="padding:8px; font-size:12px; justify-content:center;">
                    📝 ข้อความ / ตัวแปร
                  </button>
                  <button type="button" class="btn-pill-sm" onclick="TemplateGenerator.addNewField('barcode')" style="padding:8px; font-size:12px; justify-content:center;">
                    📶 บาร์โค้ด (128)
                  </button>
                  <button type="button" class="btn-pill-sm" onclick="TemplateGenerator.addNewField('qrcode')" style="padding:8px; font-size:12px; justify-content:center;">
                    🔲 QR Code
                  </button>
                  <button type="button" class="btn-pill-sm" onclick="document.getElementById('tpl-img-input').click()" style="padding:8px; font-size:12px; justify-content:center;">
                    🖼️ โลโก้ / ลายเซ็น
                  </button>
                </div>
                <input type="file" id="tpl-img-input" accept="image/*" style="display:none;" onchange="TemplateGenerator.handleImageUpload(event)">
              </div>

              <!-- 4. Watermark Settings -->
              <div style="border-top:1px dashed #e0d6f5; padding-top:14px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                  <span style="font-size:13px; font-weight:700; color:#3c096c;">🛡️ ลายน้ำความปลอดภัย</span>
                  <label style="cursor:pointer; display:flex; align-items:center; gap:4px; font-size:12px;">
                    <input type="checkbox" id="tpl-watermark-toggle" onchange="TemplateGenerator.toggleWatermark(this.checked)"> เปิดใช้
                  </label>
                </div>
                <input type="text" id="tpl-watermark-text" placeholder="เช่น สำนักงาน / องค์กร" value="PEAC3Craft PDF Studio" class="form-input" style="font-size:12px; padding:6px 10px; width:100%; border-radius:6px; border:1px solid #cbd5e1;" oninput="TemplateGenerator.updateWatermarkText(this.value)">
              </div>
            </div>

            <!-- CENTER PANEL: Visual Interactive Canvas & Record Navigator -->
            <div style="background:#ffffff; border:1px solid #e0d6f5; border-radius:12px; padding:16px; display:flex; flex-direction:column; gap:12px; box-shadow:0 2px 8px rgba(90, 24, 154, 0.04);">
              
              <!-- Live Record & Page Stepper Bar -->
              <div style="display:flex; justify-content:space-between; align-items:center; background:#f4f0ff; border:1px solid #e0d6f5; border-radius:8px; padding:8px 14px; flex-wrap:wrap; gap:8px;">
                <!-- Page Navigator -->
                <div style="display:flex; align-items:center; gap:8px;">
                  <button type="button" class="btn-pill-sm" onclick="TemplateGenerator.changePage(-1)">◀ หน้าก่อน</button>
                  <span id="tpl-page-display" style="font-size:13px; font-weight:700; color:#3c096c;">หน้า 1 / 1</span>
                  <button type="button" class="btn-pill-sm" onclick="TemplateGenerator.changePage(1)">หน้าถัดไป ▶</button>
                </div>

                <!-- Record Stepper (Live Preview from Excel) -->
                <div style="display:flex; align-items:center; gap:8px;">
                  <span style="font-size:12.5px; font-weight:600; color:#555577;">👁️ ตัวอย่างข้อมูลแถว:</span>
                  <button type="button" class="btn-pill-sm" onclick="TemplateGenerator.changeRecord(-1)">◀</button>
                  <span id="tpl-record-display" style="font-size:13px; font-weight:800; color:#7b2fbf; background:#ffffff; padding:2px 10px; border-radius:6px; border:1px solid #cbd5e1;">แถว 1</span>
                  <button type="button" class="btn-pill-sm" onclick="TemplateGenerator.changeRecord(1)">▶</button>
                  <button type="button" class="btn-repreview-pulse" style="padding:3px 10px; font-size:12px; margin-left:4px;" onclick="TemplateGenerator.rePreview()">🔄 กดพรีวิวซ้ำ</button>
                </div>

                <!-- Canvas Zoom Controls -->
                <div style="display:flex; align-items:center; gap:4px;">
                  <button type="button" class="btn-pill-sm" onclick="TemplateGenerator.zoomCanvas(-0.1)" title="ย่อ">-</button>
                  <span id="tpl-zoom-display" style="font-size:11.5px; font-weight:600; min-width:38px; text-align:center;">100%</span>
                  <button type="button" class="btn-pill-sm" onclick="TemplateGenerator.zoomCanvas(0.1)" title="ขยาย">+</button>
                </div>
              </div>

              <!-- Interactive PDF Stage Container -->
              <div id="tpl-canvas-wrapper" style="position:relative; width:100%; min-height:550px; max-height:75vh; overflow:auto; background:#475569; border-radius:8px; display:flex; justify-content:center; padding:20px;">
                <div id="tpl-stage-container" style="position:relative; background:#ffffff; box-shadow:0 8px 30px rgba(0,0,0,0.3); border-radius:4px; transform-origin:top center;">
                  <!-- Background rendered PDF Canvas -->
                  <canvas id="tpl-bg-canvas" style="display:block;"></canvas>
                  <!-- Overlay for Draggable Objects -->
                  <div id="tpl-overlay-layer" style="position:absolute; top:0; left:0; width:100%; height:100%; pointer-events:auto;"></div>
                </div>
              </div>

              <!-- Status Hint -->
              <div style="display:flex; justify-content:space-between; align-items:center; font-size:12px; color:#64748b; padding:0 4px;">
                <span>💡 <strong>คำแนะนำ:</strong> คลิกเพื่อเลือก หรือลากเมาส์เพื่อย้ายตำแหน่งของตัวแปรบนหน้ากระดาษ</span>
                <span id="tpl-field-count">0 ตัวแปรในเอกสาร</span>
              </div>
            </div>

            <!-- RIGHT PANEL: Field Property Inspector & Mapping -->
            <div style="background:#ffffff; border:1px solid #e0d6f5; border-radius:12px; padding:16px; display:flex; flex-direction:column; gap:16px; box-shadow:0 2px 8px rgba(90, 24, 154, 0.04);" id="tpl-inspector-panel">
              <div style="font-size:14px; font-weight:700; color:#3c096c; border-bottom:1px solid #ebdfff; padding-bottom:8px;">
                ⚙️ คุณสมบัติตัวแปรที่เลือก (Properties)
              </div>

              <div id="tpl-inspector-content">
                <div style="text-align:center; padding:40px 10px; color:#8e8e93; font-size:13px;">
                  คลิกเลือกตัวแปรบนเอกสาร<br>เพื่อแก้ไขตำแหน่ง ขนาด หรือ Map กับคอลัมน์ Excel
                </div>
              </div>

              <!-- Action Buttons -->
              <div style="border-top:1px dashed #e0d6f5; padding-top:14px; display:flex; flex-direction:column; gap:8px;">
                <button type="button" class="btn-action-outline" onclick="TemplateGenerator.directPrintPreview()" style="width:100%; padding:8px; font-size:13px; font-weight:600;">
                  🖨️ สั่งพิมพ์ตัวอย่างหน้านี้
                </button>
                <button type="button" class="btn-action-outline" onclick="TemplateGenerator.downloadCurrentPreviewPdf()" style="width:100%; padding:8px; font-size:13px; font-weight:600;">
                  📥 ดาวน์โหลดเฉพาะแถวปัจจุบัน (.pdf)
                </button>
              </div>
            </div>

          </div>

          <!-- Batch Generation Progress Modal -->
          <div id="tpl-batch-modal" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.6); z-index:99999; justify-content:center; align-items:center;">
            <div style="background:#ffffff; border-radius:14px; padding:28px; width:90%; max-width:480px; box-shadow:0 20px 40px rgba(0,0,0,0.25); text-align:center;">
              <div style="font-size:40px; margin-bottom:12px;">⚡</div>
              <h3 id="tpl-batch-title" style="margin:0 0 8px; font-size:18px; color:#3c096c;">กำลังสร้างเอกสาร PDF อัตโนมัติ...</h3>
              <p id="tpl-batch-desc" style="font-size:13.5px; color:#555577; margin-bottom:20px;">ประมวลผลข้อมูลแถวที่ 1 จากทั้งหมด 0 แถว</p>
              
              <div style="background:#f1f5f9; border-radius:8px; height:12px; overflow:hidden; margin-bottom:16px;">
                <div id="tpl-batch-bar" style="background:linear-gradient(90deg, #7b2fbf, #ffb703); width:0%; height:100%; transition:width 0.15s ease;"></div>
              </div>

              <div id="tpl-batch-actions" style="display:none; gap:10px; justify-content:center;">
                <button type="button" class="btn-action-main" id="tpl-btn-download-merged" style="padding:10px 18px; font-size:13px;">📥 ดาวน์โหลดไฟล์รวม (.pdf)</button>
                <button type="button" class="btn-action-outline" id="tpl-btn-download-zip" style="padding:10px 18px; font-size:13px;">📦 ดาวน์โหลดแยกไฟล์ (.zip)</button>
              </div>
            </div>
          </div>
        </div>
      `;
    },

    bindStudioEvents() {
      // Bind overlay mouse events for dragging fields
      const overlay = document.getElementById('tpl-overlay-layer');
      if (overlay) {
        overlay.addEventListener('mousedown', (e) => this.handlePointerDown(e));
        window.addEventListener('mousemove', (e) => this.handlePointerMove(e));
        window.addEventListener('mouseup', (e) => this.handlePointerUp(e));
      }
    },

    async loadPdfTemplate(file) {
      this.state.pdfFile = file;
      const statusEl = document.getElementById('tpl-pdf-status');
      if (statusEl) {
        statusEl.textContent = file.name.slice(0, 16) + '...';
        statusEl.style.background = '#dcfce7';
        statusEl.style.color = '#15803d';
      }

      const ab = await file.arrayBuffer();
      this.state.pdfBytes = ab;

      // Load using PDF.js for rendering
      const loadingTask = window.pdfjsLib.getDocument({ data: ab.slice(0) });
      this.state.pdfDoc = await loadingTask.promise;
      this.state.totalPages = this.state.pdfDoc.numPages;
      this.state.currentPage = 1;

      await this.renderCurrentPdfPage();
    },

    async renderCurrentPdfPage() {
      if (!this.state.pdfDoc) return;
      const page = await this.state.pdfDoc.getPage(this.state.currentPage);
      const viewport = page.getViewport({ scale: 1.5 });
      this.state.pageViewport = viewport;

      const canvas = document.getElementById('tpl-bg-canvas');
      const stage = document.getElementById('tpl-stage-container');
      if (!canvas || !stage) return;

      canvas.width = viewport.width;
      canvas.height = viewport.height;
      stage.style.width = `${viewport.width}px`;
      stage.style.height = `${viewport.height}px`;

      const ctx = canvas.getContext('2d');
      await page.render({ canvasContext: ctx, viewport }).promise;

      // Update page display
      const pageDisp = document.getElementById('tpl-page-display');
      if (pageDisp) {
        pageDisp.textContent = `หน้า ${this.state.currentPage} / ${this.state.totalPages}`;
      }

      this.renderOverlayObjects();
    },

    handlePdfUpload(event) {
      const file = event.target.files?.[0];
      if (file) this.loadPdfTemplate(file);
    },

    async handleExcelUpload(event) {
      const file = event.target.files?.[0];
      if (!file) return;

      try {
        const ab = await file.arrayBuffer();
        if (!window.XLSX) {
          throw new Error('XLSX library not loaded yet');
        }

        const wb = window.XLSX.read(ab, { type: 'array' });
        const firstSheetName = wb.SheetNames[0];
        const sheet = wb.Sheets[firstSheetName];
        const jsonData = window.XLSX.utils.sheet_to_json(sheet, { defval: '' });

        if (jsonData.length === 0) {
          alert('ไฟล์ Excel ไม่มีข้อมูลแถว');
          return;
        }

        this.state.excelFile = file;
        this.state.excelData = jsonData;
        this.state.excelHeaders = Object.keys(jsonData[0] || {});
        this.state.activeRecordIndex = 0;

        const statusEl = document.getElementById('tpl-excel-status');
        if (statusEl) {
          statusEl.textContent = `${jsonData.length} แถว (${this.state.excelHeaders.length} คอลัมน์)`;
          statusEl.style.background = '#dcfce7';
          statusEl.style.color = '#15803d';
        }

        // Render detected columns pill list
        const colBox = document.getElementById('tpl-columns-box');
        const colList = document.getElementById('tpl-columns-list');
        if (colBox && colList) {
          colBox.style.display = 'block';
          colList.innerHTML = this.state.excelHeaders.map(col => `
            <div style="display:flex; justify-content:space-between; align-items:center; background:#ffffff; border:1px solid #cbd5e1; border-radius:4px; padding:4px 8px; font-size:12px; cursor:pointer;" onclick="TemplateGenerator.addFieldFromColumn('${col}')">
              <span style="font-weight:600; color:#1e293b;">📄 ${col}</span>
              <span style="color:#7b2fbf; font-weight:700;">+ เพิ่ม</span>
            </div>
          `).join('');
        }

        this.updateRecordDisplay();
        this.renderOverlayObjects();

        if (window.App && window.App.showToast) {
          window.App.showToast(`นำเข้า Excel สำเร็จ ${jsonData.length} แถว`, 'success');
        }
      } catch (err) {
        alert('เกิดข้อผิดพลาดในการอ่านไฟล์ Excel: ' + err.message);
      }
    },

    addFieldFromColumn(columnName) {
      this.addNewField('text', {
        label: `{{${columnName}}}`,
        mappedColumn: columnName
      });
    },

    addNewField(type, preset = {}) {
      const id = 'field_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
      const newField = {
        id,
        type: type || 'text',
        label: preset.label || (type === 'barcode' ? '{{รหัสบาร์โค้ด}}' : (type === 'qrcode' ? '{{รหัสคิวอาร์}}' : '{{ข้อความใหม่}}')),
        mappedColumn: preset.mappedColumn || '',
        page: this.state.currentPage,
        x: 60,
        y: 80 + (this.state.fields.length % 10) * 35,
        width: type === 'barcode' ? 180 : (type === 'qrcode' ? 90 : 160),
        height: type === 'barcode' ? 50 : (type === 'qrcode' ? 90 : 32),
        fontSize: 16,
        fontColor: '#1e293b',
        fontFamily: 'Sarabun',
        bold: false,
        align: 'left',
        isGlobal: false,
        imageDataUrl: preset.imageDataUrl || null,
        ...preset
      };

      this.state.fields.push(newField);
      this.state.selectedFieldId = id;
      this.renderOverlayObjects();
      this.renderInspector();
    },

    handleImageUpload(event) {
      const file = event.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        this.addNewField('image', {
          label: '🖼️ รูปภาพ/โลโก้/ลายเซ็น',
          imageDataUrl: e.target.result,
          width: 120,
          height: 60
        });
      };
      reader.readAsDataURL(file);
    },

    /**
     * Render draggable and selectable HTML objects over the PDF canvas
     */
    renderOverlayObjects() {
      const overlay = document.getElementById('tpl-overlay-layer');
      if (!overlay) return;
      overlay.innerHTML = '';

      const countEl = document.getElementById('tpl-field-count');
      if (countEl) countEl.textContent = `${this.state.fields.length} ตัวแปรในเอกสาร`;

      // Draw Watermark if enabled
      if (this.state.enableWatermark && this.state.watermarkText) {
        const wmDiv = document.createElement('div');
        wmDiv.style.position = 'absolute';
        wmDiv.style.top = '40%';
        wmDiv.style.left = '10%';
        wmDiv.style.width = '80%';
        wmDiv.style.textAlign = 'center';
        wmDiv.style.fontSize = `${this.state.watermarkSize}px`;
        wmDiv.style.fontWeight = '900';
        wmDiv.style.color = this.state.watermarkColor;
        wmDiv.style.transform = `rotate(${this.state.watermarkAngle}deg)`;
        wmDiv.style.pointerEvents = 'none';
        wmDiv.style.userSelect = 'none';
        wmDiv.textContent = this.state.watermarkText;
        overlay.appendChild(wmDiv);
      }

      const activeRecord = this.state.excelData[this.state.activeRecordIndex] || {};

      this.state.fields.forEach(field => {
        // Filter by page (unless global)
        if (!field.isGlobal && field.page !== this.state.currentPage) {
          return;
        }

        const isSelected = (field.id === this.state.selectedFieldId);
        const el = document.createElement('div');
        el.className = `tpl-field-box ${isSelected ? 'selected' : ''}`;
        el.dataset.id = field.id;

        el.style.position = 'absolute';
        el.style.left = `${field.x}px`;
        el.style.top = `${field.y}px`;
        el.style.width = `${field.width}px`;
        el.style.height = `${field.height}px`;
        el.style.cursor = 'move';
        el.style.zIndex = isSelected ? '100' : '10';

        // Styling based on selection
        el.style.border = isSelected ? '2px solid #7b2fbf' : '1.5px dashed #cbd5e1';
        el.style.background = isSelected ? 'rgba(123, 47, 191, 0.08)' : 'rgba(255, 255, 255, 0.75)';
        el.style.borderRadius = '4px';
        el.style.boxSizing = 'border-box';
        el.style.padding = '2px 6px';
        el.style.overflow = 'hidden';

        // Resolve value from Excel row
        let displayVal = field.label;
        if (field.mappedColumn && activeRecord[field.mappedColumn] !== undefined) {
          displayVal = String(activeRecord[field.mappedColumn]);
        }

        if (field.type === 'text') {
          el.style.fontSize = `${field.fontSize || 16}px`;
          el.style.fontFamily = `"${field.fontFamily || 'Sarabun'}", sans-serif`;
          el.style.color = field.fontColor || '#1e293b';
          el.style.fontWeight = field.bold ? '700' : '400';
          el.style.textAlign = field.align || 'left';
          el.style.display = 'flex';
          el.style.alignItems = 'center';
          el.innerHTML = `<span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; width:100%;">${displayVal}</span>`;
        } else if (field.type === 'barcode') {
          const barcodeDataUrl = window.BarcodeQR ? window.BarcodeQR.generateBarcode(displayVal, { width: field.width, height: field.height }) : '';
          el.innerHTML = `<img src="${barcodeDataUrl}" style="width:100%; height:100%; object-fit:contain; pointer-events:none;">`;
        } else if (field.type === 'qrcode') {
          const qrDataUrl = window.BarcodeQR ? window.BarcodeQR.generateQRCode(displayVal, field.width) : '';
          el.innerHTML = `<img src="${qrDataUrl}" style="width:100%; height:100%; object-fit:contain; pointer-events:none;">`;
        } else if (field.type === 'image' && field.imageDataUrl) {
          el.innerHTML = `<img src="${field.imageDataUrl}" style="width:100%; height:100%; object-fit:contain; pointer-events:none;">`;
        }

        // Add badge tag in top-right corner if selected
        if (isSelected) {
          const tag = document.createElement('div');
          tag.style.position = 'absolute';
          tag.style.top = '-18px';
          tag.style.left = '0';
          tag.style.background = '#7b2fbf';
          tag.style.color = '#ffffff';
          tag.style.fontSize = '10px';
          tag.style.fontWeight = '700';
          tag.style.padding = '1px 6px';
          tag.style.borderRadius = '3px';
          tag.textContent = field.mappedColumn ? `🔗 ${field.mappedColumn}` : field.label;
          el.appendChild(tag);
        }

        overlay.appendChild(el);
      });
    },

    handlePointerDown(e) {
      const target = e.target.closest('.tpl-field-box');
      if (!target) {
        this.state.selectedFieldId = null;
        this.renderOverlayObjects();
        this.renderInspector();
        return;
      }

      const id = target.dataset.id;
      const field = this.state.fields.find(f => f.id === id);
      if (!field) return;

      this.state.selectedFieldId = id;
      this.state.isDraggingField = true;
      this.state.dragFieldId = id;
      this.state.dragStartX = e.clientX;
      this.state.dragStartY = e.clientY;
      this.state.fieldOrigX = field.x;
      this.state.fieldOrigY = field.y;

      this.renderOverlayObjects();
      this.renderInspector();
    },

    handlePointerMove(e) {
      if (!this.state.isDraggingField || !this.state.dragFieldId) return;
      const field = this.state.fields.find(f => f.id === this.state.dragFieldId);
      if (!field) return;

      const dx = e.clientX - this.state.dragStartX;
      const dy = e.clientY - this.state.dragStartY;

      field.x = Math.max(0, Math.round(this.state.fieldOrigX + dx));
      field.y = Math.max(0, Math.round(this.state.fieldOrigY + dy));

      // Fast reposition without full re-render
      const el = document.querySelector(`.tpl-field-box[data-id="${field.id}"]`);
      if (el) {
        el.style.left = `${field.x}px`;
        el.style.top = `${field.y}px`;
      }
    },

    handlePointerUp() {
      if (this.state.isDraggingField) {
        this.state.isDraggingField = false;
        this.state.dragFieldId = null;
        this.renderInspector();
      }
    },

    renderInspector() {
      const panel = document.getElementById('tpl-inspector-content');
      if (!panel) return;

      const field = this.state.fields.find(f => f.id === this.state.selectedFieldId);
      if (!field) {
        panel.innerHTML = `
          <div style="text-align:center; padding:40px 10px; color:#8e8e93; font-size:13px;">
            คลิกเลือกตัวแปรบนเอกสาร<br>เพื่อแก้ไขตำแหน่ง ขนาด หรือ Map กับคอลัมน์ Excel
          </div>
        `;
        return;
      }

      const columnsOptions = this.state.excelHeaders.map(col => `
        <option value="${col}" ${field.mappedColumn === col ? 'selected' : ''}>${col}</option>
      `).join('');

      panel.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:12px; font-size:12.5px;">
          <!-- Field Label -->
          <div>
            <label style="font-weight:600; color:#475569; display:block; margin-bottom:4px;">ชื่อตัวแปร / ข้อความกำกับ</label>
            <input type="text" class="form-input" style="width:100%; padding:6px; border-radius:6px; border:1px solid #cbd5e1;" value="${field.label}" oninput="TemplateGenerator.updateActiveField({ label: this.value })">
          </div>

          <!-- Mapped Excel Column -->
          <div>
            <label style="font-weight:700; color:#7b2fbf; display:block; margin-bottom:4px;">📊 เชื่อมกับคอลัมน์ Excel (Data Binding)</label>
            <select class="form-select" style="width:100%; padding:6px; border-radius:6px; border:1px solid #7b2fbf; background:#f4f0ff; font-weight:600;" onchange="TemplateGenerator.updateActiveField({ mappedColumn: this.value })">
              <option value="">-- ไม่ได้ผูกกับ Excel (ใช้ข้อความคงที่) --</option>
              ${columnsOptions}
            </select>
          </div>

          <!-- Typography (If Text) -->
          ${field.type === 'text' ? `
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
              <div>
                <label style="font-weight:600; color:#475569; display:block; margin-bottom:4px;">ฟอนต์</label>
                <select class="form-select" style="width:100%; padding:5px; border-radius:4px; border:1px solid #cbd5e1;" onchange="TemplateGenerator.updateActiveField({ fontFamily: this.value })">
                  <option value="Sarabun" ${field.fontFamily === 'Sarabun' ? 'selected' : ''}>TH Sarabun</option>
                  <option value="Prompt" ${field.fontFamily === 'Prompt' ? 'selected' : ''}>Prompt</option>
                  <option value="Kanit" ${field.fontFamily === 'Kanit' ? 'selected' : ''}>Kanit</option>
                  <option value="Chakra Petch" ${field.fontFamily === 'Chakra Petch' ? 'selected' : ''}>Chakra Petch</option>
                </select>
              </div>
              <div>
                <label style="font-weight:600; color:#475569; display:block; margin-bottom:4px;">ขนาดตัวอักษร (pt)</label>
                <input type="number" min="8" max="72" value="${field.fontSize || 16}" style="width:100%; padding:5px; border-radius:4px; border:1px solid #cbd5e1;" onchange="TemplateGenerator.updateActiveField({ fontSize: parseInt(this.value, 10) })">
              </div>
            </div>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
              <div>
                <label style="font-weight:600; color:#475569; display:block; margin-bottom:4px;">สีข้อความ</label>
                <input type="color" value="${field.fontColor || '#1e293b'}" style="width:100%; height:32px; border:none; cursor:pointer;" onchange="TemplateGenerator.updateActiveField({ fontColor: this.value })">
              </div>
              <div>
                <label style="font-weight:600; color:#475569; display:block; margin-bottom:4px;">การจัดวาง</label>
                <select class="form-select" style="width:100%; padding:5px; border-radius:4px; border:1px solid #cbd5e1;" onchange="TemplateGenerator.updateActiveField({ align: this.value })">
                  <option value="left" ${field.align === 'left' ? 'selected' : ''}>ชิดซ้าย</option>
                  <option value="center" ${field.align === 'center' ? 'selected' : ''}>กึ่งกลาง</option>
                  <option value="right" ${field.align === 'right' ? 'selected' : ''}>ชิดขวา</option>
                </select>
              </div>
            </div>
          ` : ''}

          <!-- Size Width & Height -->
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            <div>
              <label style="font-weight:600; color:#475569; display:block; margin-bottom:4px;">ความกว้าง (W)</label>
              <input type="number" value="${field.width}" style="width:100%; padding:5px; border-radius:4px; border:1px solid #cbd5e1;" onchange="TemplateGenerator.updateActiveField({ width: parseInt(this.value, 10) })">
            </div>
            <div>
              <label style="font-weight:600; color:#475569; display:block; margin-bottom:4px;">ความสูง (H)</label>
              <input type="number" value="${field.height}" style="width:100%; padding:5px; border-radius:4px; border:1px solid #cbd5e1;" onchange="TemplateGenerator.updateActiveField({ height: parseInt(this.value, 10) })">
            </div>
          </div>

          <!-- Global Object Option -->
          <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; padding:8px;">
            <label style="display:flex; align-items:center; gap:8px; cursor:pointer; font-weight:600; color:#334155;">
              <input type="checkbox" ${field.isGlobal ? 'checked' : ''} onchange="TemplateGenerator.updateActiveField({ isGlobal: this.checked })">
              แสดงซ้ำทุกหน้า (Global Object)
            </label>
          </div>

          <!-- Delete Field Button -->
          <button type="button" class="btn-action-outline" style="color:#ef4444; border-color:#fca5a5; padding:6px; margin-top:8px;" onclick="TemplateGenerator.deleteField('${field.id}')">
            🗑️ ลบตัวแปรนี้
          </button>
        </div>
      `;
    },

    updateActiveField(updates) {
      if (!this.state.selectedFieldId) return;
      const field = this.state.fields.find(f => f.id === this.state.selectedFieldId);
      if (!field) return;
      Object.assign(field, updates);
      this.renderOverlayObjects();
    },

    deleteField(id) {
      this.state.fields = this.state.fields.filter(f => f.id !== id);
      if (this.state.selectedFieldId === id) this.state.selectedFieldId = null;
      this.renderOverlayObjects();
      this.renderInspector();
    },

    changePage(delta) {
      const newPage = this.state.currentPage + delta;
      if (newPage >= 1 && newPage <= this.state.totalPages) {
        this.state.currentPage = newPage;
        this.renderCurrentPdfPage();
      }
    },

    changeRecord(delta) {
      if (this.state.excelData.length === 0) return;
      const newIdx = this.state.activeRecordIndex + delta;
      if (newIdx >= 0 && newIdx < this.state.excelData.length) {
        this.state.activeRecordIndex = newIdx;
        this.updateRecordDisplay();
        this.renderOverlayObjects();
      }
    },

    updateRecordDisplay() {
      const disp = document.getElementById('tpl-record-display');
      if (disp) {
        const total = this.state.excelData.length;
        disp.textContent = total > 0 ? `แถว ${this.state.activeRecordIndex + 1} / ${total}` : 'แถว 1';
      }
    },

    zoomCanvas(delta) {
      this.state.zoomScale = Math.min(2.0, Math.max(0.4, this.state.zoomScale + delta));
      const stage = document.getElementById('tpl-stage-container');
      const disp = document.getElementById('tpl-zoom-display');
      if (stage) stage.style.transform = `scale(${this.state.zoomScale})`;
      if (disp) disp.textContent = `${Math.round(this.state.zoomScale * 100)}%`;
    },

    toggleWatermark(enabled) {
      this.state.enableWatermark = enabled;
      this.renderOverlayObjects();
    },

    updateWatermarkText(text) {
      this.state.watermarkText = text;
      this.renderOverlayObjects();
    },

    /**
     * 1-Click Batch Document Generator
     * Generates a PDF for every row in Excel with mapped variables, barcodes, and QRs
     */
    async triggerBatchGenerate() {
      if (!this.state.pdfBytes) {
        alert('กรุณานำเข้าไฟล์ PDF แม่แบบก่อน');
        return;
      }
      if (this.state.excelData.length === 0) {
        alert('กรุณานำเข้าไฟล์ Excel ที่มีข้อมูลอย่างน้อย 1 แถว');
        return;
      }

      const modal = document.getElementById('tpl-batch-modal');
      const bar = document.getElementById('tpl-batch-bar');
      const desc = document.getElementById('tpl-batch-desc');
      const actions = document.getElementById('tpl-batch-actions');

      if (modal) modal.style.display = 'flex';
      if (bar) bar.style.width = '0%';
      if (actions) actions.style.display = 'none';

      const totalRows = this.state.excelData.length;
      const { PDFDocument, rgb, StandardFonts } = window.PDFLib;

      // Zip container
      const zip = new window.JSZip();
      // Merged PDF container
      const mergedPdfDoc = await PDFDocument.create();

      for (let r = 0; r < totalRows; r++) {
        const row = this.state.excelData[r];
        if (desc) desc.textContent = `กำลังสร้างเอกสารแถวที่ ${r + 1} จากทั้งหมด ${totalRows} แถว...`;
        if (bar) bar.style.width = `${Math.round(((r + 1) / totalRows) * 100)}%`;

        // Render one record PDF
        const recordPdfBytes = await this.renderSingleRecordPDF(row);
        const recordPdfDoc = await PDFDocument.load(recordPdfBytes);

        // Add to merged document
        const copiedPages = await mergedPdfDoc.copyPages(recordPdfDoc, recordPdfDoc.getPageIndices());
        copiedPages.forEach(page => mergedPdfDoc.addPage(page));

        // Add to zip with nice name
        const idCol = this.state.excelHeaders[0] || 'id';
        const nameCol = this.state.excelHeaders.find(h => /ชื่อ|name/i.test(h)) || this.state.excelHeaders[1] || 'item';
        const filename = `เอกสาร_${row[idCol] || (r + 1)}_${row[nameCol] || ''}.pdf`.replace(/[/\\?%*:|"<>]/g, '_');
        zip.file(filename, recordPdfBytes);

        // Allow UI to update
        if (r % 5 === 0) {
          await new Promise(res => setTimeout(res, 10));
        }
      }

      if (desc) desc.textContent = `สร้างเอกสารสำเร็จครบถ้วนทั้ง ${totalRows} ฉบับ! เลือกรูปแบบการดาวน์โหลดได้เลย`;
      if (actions) actions.style.display = 'flex';

      // Bind download buttons with mandatory feedback gate
      document.getElementById('tpl-btn-download-merged').onclick = async () => {
        const mergedBytes = await mergedPdfDoc.save();
        const blob = new Blob([mergedBytes], { type: 'application/pdf' });
        const filename = `เอกสารรวม_${this.state.pdfFile?.name.replace(/\.pdf$/i, '')}_${totalRows}ชุด.pdf`;
        if (window.StatsManager) {
          window.StatsManager.requireSatisfactionBeforeDownload(() => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            a.click();
          });
        } else {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          a.click();
        }
      };

      document.getElementById('tpl-btn-download-zip').onclick = async () => {
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        const filename = `ชุดเอกสาร_${totalRows}_ไฟล์.zip`;
        if (window.StatsManager) {
          window.StatsManager.requireSatisfactionBeforeDownload(() => {
            const url = URL.createObjectURL(zipBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            a.click();
          });
        } else {
          const url = URL.createObjectURL(zipBlob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          a.click();
        }
      };
    },

    rePreview() {
      this.renderOverlayObjects();
      this.renderInspector();
      if (window.App && window.App.showToast) {
        window.App.showToast('อัปเดตและพรีวิวตัวอย่างข้อมูลเรียบร้อยแล้ว', 'info');
      }
    },

    /**
     * Render single PDF with merged data row
     */
    async renderSingleRecordPDF(row) {
      const { PDFDocument, rgb, degrees } = window.PDFLib;
      const pdfDoc = await PDFDocument.load(this.state.pdfBytes.slice(0));
      const pages = pdfDoc.getPages();

      // Viewport scale factor (HTML stage is scaled by 1.5)
      const scaleFactor = 1 / 1.5;

      for (let pIdx = 0; pIdx < pages.length; pIdx++) {
        const pageNum = pIdx + 1;
        const page = pages[pIdx];
        const { height: pageHeight } = page.getSize();

        // Watermark
        if (this.state.enableWatermark && this.state.watermarkText) {
          page.drawText(this.state.watermarkText, {
            x: 80,
            y: pageHeight / 2,
            size: this.state.watermarkSize,
            color: rgb(0.35, 0.09, 0.6),
            opacity: 0.12,
            rotate: degrees(this.state.watermarkAngle)
          });
        }

        // Draw fields for this page
        for (const field of this.state.fields) {
          if (!field.isGlobal && field.page !== pageNum) continue;

          let val = field.label;
          if (field.mappedColumn && row[field.mappedColumn] !== undefined) {
            val = String(row[field.mappedColumn]);
          }

          // PDF coordinates (origin at bottom-left)
          const pdfX = field.x * scaleFactor;
          const pdfY = pageHeight - (field.y * scaleFactor) - (field.height * scaleFactor);
          const pdfW = field.width * scaleFactor;
          const pdfH = field.height * scaleFactor;

          if (field.type === 'text') {
            page.drawText(val, {
              x: pdfX,
              y: pdfY + 4,
              size: (field.fontSize || 16) * scaleFactor,
              color: rgb(0.12, 0.16, 0.23)
            });
          } else if (field.type === 'barcode' && window.BarcodeQR) {
            const dataUrl = window.BarcodeQR.generateBarcode(val, { width: field.width, height: field.height });
            const imgBytes = await fetch(dataUrl).then(r => r.arrayBuffer());
            const img = await pdfDoc.embedPng(imgBytes);
            page.drawImage(img, { x: pdfX, y: pdfY, width: pdfW, height: pdfH });
          } else if (field.type === 'qrcode' && window.BarcodeQR) {
            const dataUrl = window.BarcodeQR.generateQRCode(val, field.width);
            const imgBytes = await fetch(dataUrl).then(r => r.arrayBuffer());
            const img = await pdfDoc.embedPng(imgBytes);
            page.drawImage(img, { x: pdfX, y: pdfY, width: pdfW, height: pdfH });
          } else if (field.type === 'image' && field.imageDataUrl) {
            const imgBytes = await fetch(field.imageDataUrl).then(r => r.arrayBuffer());
            const img = field.imageDataUrl.includes('image/png') ? await pdfDoc.embedPng(imgBytes) : await pdfDoc.embedJpg(imgBytes);
            page.drawImage(img, { x: pdfX, y: pdfY, width: pdfW, height: pdfH });
          }
        }
      }

      return await pdfDoc.save();
    },

    async downloadCurrentPreviewPdf() {
      const activeRecord = this.state.excelData[this.state.activeRecordIndex] || {};
      const pdfBytes = await this.renderSingleRecordPDF(activeRecord);
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ตัวอย่าง_${this.state.pdfFile?.name || 'เอกสาร'}.pdf`;
      a.click();
    },

    async directPrintPreview() {
      const activeRecord = this.state.excelData[this.state.activeRecordIndex] || {};
      const pdfBytes = await this.renderSingleRecordPDF(activeRecord);
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const iframe = document.createElement('iframe');
      iframe.style.display = 'none';
      iframe.src = url;
      document.body.appendChild(iframe);
      iframe.onload = () => {
        iframe.contentWindow.print();
      };
    },

    // Save current template configuration to LocalStorage
    saveCurrentTemplatePrompt() {
      const name = prompt('กรุณาตั้งชื่อแม่แบบนี้เพื่อบันทึกไว้ใช้งานซ้ำในอนาคต:', this.state.pdfFile ? `แม่แบบ_${this.state.pdfFile.name.replace(/\.pdf$/i, '')}` : 'แม่แบบเอกสารใหม่');
      if (!name) return;

      const templateObj = {
        id: 'tpl_' + Date.now(),
        name,
        date: new Date().toLocaleDateString('th-TH'),
        fields: this.state.fields,
        watermarkText: this.state.watermarkText,
        enableWatermark: this.state.enableWatermark
      };

      this.state.savedTemplates.push(templateObj);
      localStorage.setItem('peac3_pdf_templates', JSON.stringify(this.state.savedTemplates));
      if (window.App && window.App.showToast) {
        window.App.showToast(`บันทึกแม่แบบ "${name}" เรียบร้อยแล้ว`, 'success');
      }
    },

    openTemplateLibrary() {
      if (this.state.savedTemplates.length === 0) {
        alert('ยังไม่มีแม่แบบที่บันทึกไว้ คุณสามารถจัดวางตัวแปรแล้วกด "บันทึกแม่แบบนี้" ได้ทันที');
        return;
      }

      const listStr = this.state.savedTemplates.map((t, idx) => `
        ${idx + 1}. ${t.name} (${t.fields?.length || 0} ตัวแปร - บันทึกเมื่อ ${t.date})
      `).join('\n');

      const choice = prompt(`เลือกแม่แบบที่ต้องการโหลด (ระบุหมายเลข 1-${this.state.savedTemplates.length}):\n\n${listStr}`);
      const index = parseInt(choice, 10) - 1;
      if (!isNaN(index) && this.state.savedTemplates[index]) {
        const tpl = this.state.savedTemplates[index];
        this.state.fields = JSON.parse(JSON.stringify(tpl.fields || []));
        this.state.watermarkText = tpl.watermarkText || '';
        this.state.enableWatermark = !!tpl.enableWatermark;
        this.renderOverlayObjects();
        this.renderInspector();
        if (window.App && window.App.showToast) {
          window.App.showToast(`โหลดแม่แบบ "${tpl.name}" เรียบร้อยแล้ว`, 'success');
        }
      }
    }
  };

  window.TemplateGenerator = TemplateGenerator;
})(window);

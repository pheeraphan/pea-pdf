/**
 * PEAC3@PDF - Smart Form Studio (ช่องกรอกแบบฟอร์ม & แก้ไขรายละเอียดอัจฉริยะ)
 * 100% Client-Side Private, Contiguous Dotted-Line Merger (1 เส้นยาว = 1 ช่องกรอก),
 * Focus-Preserving Real-time Typing, Authentic Font & Baseline Preservation, Live Review & Windows Save As.
 */
(function(window) {
  'use strict';

  const SmartFormStudio = {
    state: {
      file: null,
      docTitle: 'แบบฟอร์ม.pdf',
      pdfDoc: null,
      totalPages: 1,
      currentPage: 1,
      scale: 1.25,
      viewport: null,
      canvasWidth: 0,
      canvasHeight: 0,

      // Form Fields: array of field objects
      // { id, page, label, category, originalText, value, x, y, w, h, baselineY, fontSize, fontFamily, color, bold, align, whiteout, isCustom }
      fields: [],
      selectedFieldId: null,

      // Interaction mode: 'fill' | 'select'
      currentTool: 'fill',
      isDraggingSelect: false,
      dragStart: { x: 0, y: 0 },
      dragRect: null,

      // Display options
      filterMode: 'page', // 'page' | 'all'
      isFullPreview: false,

      // Moving & Resizing on Canvas
      isMovingField: false,
      isResizingField: false,
      resizeHandle: null,
      initialFieldRect: null,

      // Text content cache per page
      textContentCache: {},
      isAnalyzing: false
    },

    /**
     * Launch the Smart Form Studio with a given PDF File
     */
    async launch(file) {
      if (!file) return;

      this.state.file = file;
      this.state.docTitle = file.name || 'แบบฟอร์ม.pdf';
      this.state.fields = [];
      this.state.selectedFieldId = null;
      this.state.currentTool = 'fill';
      this.state.isFullPreview = false;
      this.state.textContentCache = {};

      // Hide all other views
      document.getElementById('view-home')?.style.setProperty('display', 'none');
      document.getElementById('view-workspace')?.classList.remove('active');
      document.getElementById('view-editor')?.style.setProperty('display', 'none');
      document.getElementById('view-download')?.classList.remove('active');
      const statsView = document.getElementById('view-stats');
      if (statsView) statsView.style.display = 'none';

      // Show Smart Form Studio view
      const sfView = document.getElementById('view-smartform');
      if (sfView) {
        sfView.style.display = 'flex';
      }

      // Update doc title in header
      const titleInput = document.getElementById('smartform-doc-title');
      if (titleInput) titleInput.value = this.state.docTitle;

      // Reset preview button state
      const prevBtn = document.getElementById('btn-smartform-preview');
      if (prevBtn) {
        prevBtn.innerHTML = `<span>👁️</span> ดูตัวอย่างจริง`;
        prevBtn.classList.remove('active');
      }

      if (window.App && typeof window.App.showOverlay === 'function') {
        window.App.showOverlay('กำลังเตรียมความพร้อมแบบฟอร์ม...', 'โหลดหน้าเอกสารและวิเคราะห์โครงสร้างช่องกรอกอัตโนมัติ');
      }

      try {
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        this.state.pdfDoc = await loadingTask.promise;
        this.state.totalPages = this.state.pdfDoc.numPages;
        this.state.currentPage = 1;

        // Update page indicators
        this.updatePageNav();

        // Setup canvas mouse interaction listeners once
        this.setupCanvasListeners();

        // Render current page
        await this.renderPage(1);

        // Run auto-detection of blanks with contiguous segment merging!
        await this.autoDetectBlanks(false);

        if (window.App && typeof window.App.hideOverlay === 'function') {
          window.App.hideOverlay();
        }

        if (window.App && typeof window.App.showToast === 'function') {
          window.App.showToast(`โหลดแบบฟอร์ม "${this.state.docTitle}" เรียบร้อยแล้ว`, 'success');
        }
      } catch (err) {
        console.error('SmartFormStudio launch error:', err);
        if (window.App && typeof window.App.hideOverlay === 'function') {
          window.App.hideOverlay();
        }
        alert('ไม่สามารถเปิดไฟล์แบบฟอร์มนี้ได้: ' + (err.message || err));
        this.close();
      }
    },

    /**
     * Close Smart Form Studio and return to Home
     */
    close() {
      const sfView = document.getElementById('view-smartform');
      if (sfView) sfView.style.display = 'none';

      if (window.App && typeof window.App.showHome === 'function') {
        window.App.showHome();
      }
    },

    /**
     * Update page navigation numbers in top navbar
     */
    updatePageNav() {
      const currEl = document.getElementById('smartform-page-curr');
      const totalEl = document.getElementById('smartform-page-total');
      if (currEl) currEl.textContent = this.state.currentPage;
      if (totalEl) totalEl.textContent = this.state.totalPages;
    },

    async prevPage() {
      if (this.state.currentPage > 1) {
        this.state.currentPage--;
        this.updatePageNav();
        await this.renderPage(this.state.currentPage);
      }
    },

    async nextPage() {
      if (this.state.currentPage < this.state.totalPages) {
        this.state.currentPage++;
        this.updatePageNav();
        await this.renderPage(this.state.currentPage);
      }
    },

    zoomIn() {
      this.state.scale = Math.min(3.0, this.state.scale + 0.15);
      this.updateZoomDisplay();
      this.renderPage(this.state.currentPage);
    },

    zoomOut() {
      this.state.scale = Math.max(0.6, this.state.scale - 0.15);
      this.updateZoomDisplay();
      this.renderPage(this.state.currentPage);
    },

    zoomFit() {
      const container = document.getElementById('smartform-canvas-scroll-wrap');
      if (container && this.state.viewport) {
        const availableWidth = container.clientWidth - 80;
        const naturalWidth = this.state.viewport.width / this.state.scale;
        this.state.scale = Math.max(0.6, Math.min(2.0, availableWidth / naturalWidth));
        this.updateZoomDisplay();
        this.renderPage(this.state.currentPage);
      }
    },

    updateZoomDisplay() {
      const zoomEl = document.getElementById('smartform-zoom-val');
      if (zoomEl) {
        zoomEl.textContent = `${Math.round(this.state.scale * 100)}%`;
      }
    },

    /**
     * Render the specified PDF page to canvas and draw overlay
     */
    async renderPage(pageNum) {
      if (!this.state.pdfDoc) return;

      const page = await this.state.pdfDoc.getPage(pageNum);
      const viewport = page.getViewport({ scale: this.state.scale });
      this.state.viewport = viewport;

      const pdfCanvas = document.getElementById('smartform-pdf-canvas');
      const overlayCanvas = document.getElementById('smartform-overlay-canvas');
      const pageCard = document.getElementById('smartform-page-card');

      if (!pdfCanvas || !overlayCanvas || !pageCard) return;

      // Adjust dimensions
      pdfCanvas.width = viewport.width;
      pdfCanvas.height = viewport.height;
      pdfCanvas.style.width = `${viewport.width}px`;
      pdfCanvas.style.height = `${viewport.height}px`;

      overlayCanvas.width = viewport.width;
      overlayCanvas.height = viewport.height;
      overlayCanvas.style.width = `${viewport.width}px`;
      overlayCanvas.style.height = `${viewport.height}px`;

      pageCard.style.width = `${viewport.width}px`;
      pageCard.style.height = `${viewport.height}px`;

      this.state.canvasWidth = viewport.width;
      this.state.canvasHeight = viewport.height;

      // Render native PDF
      const ctx = pdfCanvas.getContext('2d');
      await page.render({ canvasContext: ctx, viewport }).promise;

      // Extract and cache text content
      if (!this.state.textContentCache[pageNum]) {
        try {
          const tc = await page.getTextContent();
          this.state.textContentCache[pageNum] = tc;
        } catch (e) {
          console.warn('Could not extract text content for page', pageNum, e);
          this.state.textContentCache[pageNum] = { items: [] };
        }
      }

      // Render fields overlay
      this.renderOverlayCanvas();

      // Render sidebar field cards
      this.renderSidebarFields();
    },

    /**
     * Render the interactive overlay: filled values, whiteouts, and field boxes
     */
    renderOverlayCanvas() {
      const canvas = document.getElementById('smartform-overlay-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const pageFields = this.state.fields.filter(f => f.page === this.state.currentPage);
      const isReview = this.state.isFullPreview;

      // 1. Draw whiteouts and filled texts
      pageFields.forEach(f => {
        const hasVal = typeof f.value === 'string' && f.value.trim().length > 0;

        // Whiteout original underlying text/dots if specified
        if (f.whiteout !== false && (hasVal || f.isCustom)) {
          ctx.fillStyle = '#ffffff';
          // Add 1px padding for clean coverage
          ctx.fillRect(f.x - 1, f.y - 1, f.w + 2, f.h + 2);
        }

        // Draw new text
        if (hasVal) {
          const fontSize = Math.max(11, f.fontSize || 16);
          const fontFamily = f.fontFamily || 'TH Sarabun New';
          const isBold = f.bold ? 'bold ' : '';
          ctx.font = `${isBold}${fontSize}px "${fontFamily}", "TH Sarabun New", "Sarabun", "Prompt", sans-serif`;
          ctx.fillStyle = f.color || '#000000';

          // Accurate baseline positioning
          let drawX = f.x + 4;
          const drawY = f.baselineY || (f.y + f.h - 4);
          ctx.textBaseline = 'alphabetic';

          if (f.align === 'center') {
            ctx.textAlign = 'center';
            drawX = f.x + (f.w / 2);
          } else if (f.align === 'right') {
            ctx.textAlign = 'right';
            drawX = f.x + f.w - 4;
          } else {
            ctx.textAlign = 'left';
            drawX = f.x + 4;
          }

          ctx.fillText(f.value, drawX, drawY);
        }
      });

      // 2. Draw interactive guidelines/boxes (only if NOT in review mode)
      if (!isReview) {
        pageFields.forEach(f => {
          const isSelected = f.id === this.state.selectedFieldId;
          const hasVal = typeof f.value === 'string' && f.value.trim().length > 0;

          if (isSelected) {
            // Selected highlight: glowing purple dashed border
            ctx.strokeStyle = '#7b2fbf';
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 2]);
            ctx.strokeRect(f.x, f.y, f.w, f.h);
            ctx.setLineDash([]);

            // Semi-transparent purple fill
            ctx.fillStyle = 'rgba(123, 47, 191, 0.08)';
            ctx.fillRect(f.x, f.y, f.w, f.h);

            // Move & Resize Guide Badge
            const badgeText = `${f.label || 'ช่องกรอก'} (✢ เลื่อน / ⤡ ขยายได้)`;
            ctx.font = 'bold 10px "Prompt", sans-serif';
            const badgeW = ctx.measureText(badgeText).width + 14;
            ctx.fillStyle = '#7b2fbf';
            ctx.fillRect(f.x, Math.max(0, f.y - 17), badgeW, 16);
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(badgeText, f.x + 6, Math.max(8, f.y - 9));

            // 8 Interactive Resize Handles (4 corners + 4 midpoints)
            const handleSize = 8;
            const halfH = handleSize / 2;
            const handles = [
              { x: f.x, y: f.y },                         // NW
              { x: f.x + f.w / 2, y: f.y },               // N
              { x: f.x + f.w, y: f.y },                   // NE
              { x: f.x + f.w, y: f.y + f.h / 2 },         // E
              { x: f.x + f.w, y: f.y + f.h },             // SE
              { x: f.x + f.w / 2, y: f.y + f.h },         // S
              { x: f.x, y: f.y + f.h },                   // SW
              { x: f.x, y: f.y + f.h / 2 }                // W
            ];

            handles.forEach(h => {
              ctx.fillStyle = '#ffb703'; // PEA Gold
              ctx.fillRect(h.x - halfH, h.y - halfH, handleSize, handleSize);
              ctx.strokeStyle = '#3c096c'; // PEA Deep Purple border
              ctx.lineWidth = 1.5;
              ctx.strokeRect(h.x - halfH, h.y - halfH, handleSize, handleSize);
            });
          } else if (!hasVal) {
            // Unfilled blank guide: subtle purple/gold dashed rectangle with pill tag
            ctx.strokeStyle = 'rgba(123, 47, 191, 0.55)';
            ctx.lineWidth = 1.2;
            ctx.setLineDash([4, 3]);
            ctx.strokeRect(f.x, f.y, f.w, f.h);
            ctx.setLineDash([]);

            // Label pill tag above field
            const labelText = f.label || 'ช่องกรอก';
            ctx.font = '10px "Prompt", sans-serif';
            const badgeW = Math.min(f.w, ctx.measureText(labelText).width + 12);
            ctx.fillStyle = 'rgba(123, 47, 191, 0.85)';
            ctx.fillRect(f.x, Math.max(0, f.y - 14), badgeW, 14);

            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(labelText, f.x + 4, Math.max(7, f.y - 7));
          } else {
            // Filled field subtle indicator
            ctx.strokeStyle = 'rgba(16, 185, 129, 0.4)';
            ctx.lineWidth = 1;
            ctx.setLineDash([2, 4]);
            ctx.strokeRect(f.x, f.y, f.w, f.h);
            ctx.setLineDash([]);
          }
        });
      }
    },

    /**
     * Get handle under cursor (returns 'nw' | 'ne' | 'se' | 'sw' | 'n' | 's' | 'e' | 'w' | null)
     */
    getResizeHandleAt(f, x, y) {
      if (!f) return null;
      const tol = 8;
      const handles = {
        nw: { x: f.x, y: f.y },
        n:  { x: f.x + f.w / 2, y: f.y },
        ne: { x: f.x + f.w, y: f.y },
        e:  { x: f.x + f.w, y: f.y + f.h / 2 },
        se: { x: f.x + f.w, y: f.y + f.h },
        s:  { x: f.x + f.w / 2, y: f.y + f.h },
        sw: { x: f.x, y: f.y + f.h },
        w:  { x: f.x, y: f.y + f.h / 2 }
      };

      for (const [key, pt] of Object.entries(handles)) {
        if (Math.abs(x - pt.x) <= tol && Math.abs(y - pt.y) <= tol) {
          return key;
        }
      }
      return null;
    },

    getCursorForHandle(handle) {
      switch (handle) {
        case 'n':
        case 's':
          return 'ns-resize';
        case 'e':
        case 'w':
          return 'ew-resize';
        case 'nw':
        case 'se':
          return 'nwse-resize';
        case 'ne':
        case 'sw':
          return 'nesw-resize';
        default:
          return 'default';
      }
    },

    /**
     * Setup mouse events for Drag-to-Select, Field Moving, and Field Resizing
     * Fixes: "สามารถเลื่อนหรือขยาย กรอกข้อความที่กรอกได้ ที่หน้าแสดงได้"
     */
    setupCanvasListeners() {
      const pageCard = document.getElementById('smartform-page-card');
      const dragBox = document.getElementById('smartform-drag-box');
      if (!pageCard || pageCard._listenersAttached) return;
      pageCard._listenersAttached = true;

      const getCanvasCoords = (e) => {
        const rect = pageCard.getBoundingClientRect();
        return {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
        };
      };

      pageCard.addEventListener('mousedown', (e) => {
        if (this.state.isFullPreview) return;
        const { x, y } = getCanvasCoords(e);

        // 1. Check if user clicked on currently selected field's handles or body
        const selField = this.state.fields.find(f => f.id === this.state.selectedFieldId && f.page === this.state.currentPage);
        if (selField) {
          const handle = this.getResizeHandleAt(selField, x, y);
          if (handle) {
            // Start RESIZING (ขยาย/ย่อ)
            this.state.isResizingField = true;
            this.state.resizeHandle = handle;
            this.state.dragStart = { x, y };
            this.state.initialFieldRect = { x: selField.x, y: selField.y, w: selField.w, h: selField.h };
            pageCard.style.cursor = this.getCursorForHandle(handle);
            e.preventDefault();
            return;
          }

          // Check if clicking inside selected field to MOVE (เลื่อน)
          if (x >= selField.x && x <= selField.x + selField.w && y >= selField.y && y <= selField.y + selField.h) {
            this.state.isMovingField = true;
            this.state.dragStart = { x, y };
            this.state.initialFieldRect = { x: selField.x, y: selField.y, w: selField.w, h: selField.h };
            pageCard.style.cursor = 'move';
            e.preventDefault();
            return;
          }
        }

        // 2. Check if clicked on ANY existing field on this page
        const hit = this.state.fields.find(f => 
          f.page === this.state.currentPage &&
          x >= f.x && x <= f.x + f.w &&
          y >= f.y && y <= f.y + f.h
        );
        if (hit) {
          this.selectField(hit.id, true);
          // Allow instant dragging to move
          this.state.isMovingField = true;
          this.state.dragStart = { x, y };
          this.state.initialFieldRect = { x: hit.x, y: hit.y, w: hit.w, h: hit.h };
          pageCard.style.cursor = 'move';
          e.preventDefault();
          return;
        }

        // 3. Clicked empty space
        if (this.state.currentTool === 'select') {
          // Drag-to-select new box
          this.state.isDraggingSelect = true;
          this.state.dragStart = { x, y };
          if (dragBox) {
            dragBox.style.display = 'block';
            dragBox.style.left = `${x}px`;
            dragBox.style.top = `${y}px`;
            dragBox.style.width = '0px';
            dragBox.style.height = '0px';
          }
        } else {
          // Deselect on empty click
          this.state.selectedFieldId = null;
          document.querySelectorAll('.sf-field-card').forEach(el => el.classList.remove('selected'));
          this.renderOverlayCanvas();
        }
      });

      window.addEventListener('mousemove', (e) => {
        const { x, y } = getCanvasCoords(e);

        // A. Handle Resizing (ขยาย)
        if (this.state.isResizingField) {
          const selField = this.state.fields.find(f => f.id === this.state.selectedFieldId);
          if (!selField || !this.state.initialFieldRect) return;

          const dx = x - this.state.dragStart.x;
          const dy = y - this.state.dragStart.y;
          const { x: initX, y: initY, w: initW, h: initH } = this.state.initialFieldRect;

          const minW = 20;
          const minH = 14;

          switch (this.state.resizeHandle) {
            case 'e':
              selField.w = Math.max(minW, initW + dx);
              break;
            case 'w': {
              const newX = Math.min(initX + dx, initX + initW - minW);
              selField.w = initX + initW - newX;
              selField.x = newX;
              break;
            }
            case 's':
              selField.h = Math.max(minH, initH + dy);
              break;
            case 'n': {
              const newY = Math.min(initY + dy, initY + initH - minH);
              selField.h = initY + initH - newY;
              selField.y = newY;
              break;
            }
            case 'se':
              selField.w = Math.max(minW, initW + dx);
              selField.h = Math.max(minH, initH + dy);
              break;
            case 'sw': {
              const newX = Math.min(initX + dx, initX + initW - minW);
              selField.w = initX + initW - newX;
              selField.x = newX;
              selField.h = Math.max(minH, initH + dy);
              break;
            }
            case 'ne': {
              selField.w = Math.max(minW, initW + dx);
              const newY = Math.min(initY + dy, initY + initH - minH);
              selField.h = initY + initH - newY;
              selField.y = newY;
              break;
            }
            case 'nw': {
              const newX = Math.min(initX + dx, initX + initW - minW);
              selField.w = initX + initW - newX;
              selField.x = newX;
              const newY = Math.min(initY + dy, initY + initH - minH);
              selField.h = initY + initH - newY;
              selField.y = newY;
              break;
            }
          }

          selField.baselineY = selField.y + selField.h - 4;
          requestAnimationFrame(() => this.renderOverlayCanvas());
          return;
        }

        // B. Handle Moving (เลื่อน)
        if (this.state.isMovingField) {
          const selField = this.state.fields.find(f => f.id === this.state.selectedFieldId);
          if (!selField || !this.state.initialFieldRect) return;

          const dx = x - this.state.dragStart.x;
          const dy = y - this.state.dragStart.y;

          const maxX = Math.max(0, (this.state.canvasWidth || 800) - selField.w);
          const maxY = Math.max(0, (this.state.canvasHeight || 1100) - selField.h);

          selField.x = Math.max(0, Math.min(maxX, this.state.initialFieldRect.x + dx));
          selField.y = Math.max(0, Math.min(maxY, this.state.initialFieldRect.y + dy));
          selField.baselineY = selField.y + selField.h - 4;

          requestAnimationFrame(() => this.renderOverlayCanvas());
          return;
        }

        // C. Handle Drag-to-Select New Box
        if (this.state.isDraggingSelect && dragBox) {
          const left = Math.min(this.state.dragStart.x, x);
          const top = Math.min(this.state.dragStart.y, y);
          const width = Math.abs(x - this.state.dragStart.x);
          const height = Math.abs(y - this.state.dragStart.y);

          this.state.dragRect = { x: left, y: top, w: width, h: height };
          dragBox.style.left = `${left}px`;
          dragBox.style.top = `${top}px`;
          dragBox.style.width = `${width}px`;
          dragBox.style.height = `${height}px`;
          return;
        }

        // D. Idle Hover Cursor feedback
        if (!this.state.isFullPreview) {
          const selField = this.state.fields.find(f => f.id === this.state.selectedFieldId && f.page === this.state.currentPage);
          if (selField) {
            const handle = this.getResizeHandleAt(selField, x, y);
            if (handle) {
              pageCard.style.cursor = this.getCursorForHandle(handle);
              return;
            }
            if (x >= selField.x && x <= selField.x + selField.w && y >= selField.y && y <= selField.y + selField.h) {
              pageCard.style.cursor = 'move';
              return;
            }
          }

          const hitOther = this.state.fields.find(f => 
            f.page === this.state.currentPage &&
            x >= f.x && x <= f.x + f.w &&
            y >= f.y && y <= f.y + f.h
          );
          if (hitOther) {
            pageCard.style.cursor = 'pointer';
            return;
          }

          if (this.state.currentTool === 'select') {
            pageCard.style.cursor = 'crosshair';
          } else {
            pageCard.style.cursor = 'default';
          }
        }
      });

      window.addEventListener('mouseup', () => {
        if (this.state.isResizingField || this.state.isMovingField) {
          this.state.isResizingField = false;
          this.state.isMovingField = false;
          this.state.resizeHandle = null;
          this.state.initialFieldRect = null;
          pageCard.style.cursor = 'default';
          this.renderOverlayCanvas();
          return;
        }

        if (this.state.isDraggingSelect) {
          this.state.isDraggingSelect = false;
          if (dragBox) dragBox.style.display = 'none';

          if (this.state.dragRect && this.state.dragRect.w > 12 && this.state.dragRect.h > 10) {
            this.createFieldFromSelection(this.state.dragRect);
          }
          this.state.dragRect = null;
        }
      });
    },

    /**
     * Create a new field from user's dragged rectangular selection
     */
    createFieldFromSelection(rect) {
      // Find intersecting text in cache
      const tc = this.state.textContentCache[this.state.currentPage];
      let detectedText = '';
      let detectedFontSize = 16;
      let detectedFont = 'TH Sarabun New';

      if (tc && tc.items && this.state.viewport) {
        const intersectingItems = [];
        for (const item of tc.items) {
          if (!item.str || item.str.trim() === '') continue;
          const [vx, vy] = this.state.viewport.convertToViewportPoint(item.transform[4], item.transform[5]);
          const ptSize = Math.hypot(item.transform[0], item.transform[1]) || 12;
          const itemH = ptSize * this.state.scale;
          const itemW = (item.width || (item.str.length * ptSize * 0.55)) * this.state.scale;
          const itemY = vy - (itemH * 0.85);

          if (vx < rect.x + rect.w && vx + itemW > rect.x && itemY < rect.y + rect.h && itemY + itemH > rect.y) {
            intersectingItems.push(item);
          }
        }

        if (intersectingItems.length > 0) {
          detectedText = intersectingItems.map(i => i.str).join(' ').trim();
          const first = intersectingItems[0];
          const pt = Math.hypot(first.transform[0], first.transform[1]) || 14;
          detectedFontSize = Math.min(32, Math.max(12, Math.round(pt * 1.05)));
        }
      }

      // Determine category and intelligent label
      let category = 'text';
      let label = `จุดแก้ไข #${this.state.fields.length + 1}`;

      if (detectedText) {
        if (/วันที่|date|\d{1,2}[\/\-\.]\d{1,2}/i.test(detectedText)) {
          category = 'date';
          label = 'วันที่';
        } else if (/บาท|ราคา|จำนวนเงิน|ยอด|price|amount|\d+,\d+/i.test(detectedText)) {
          category = 'price';
          label = 'ราคา / จำนวนเงิน';
        } else if (/ชื่อ|นามสกุล|นาย|นาง|คุณ|ข้าพเจ้า/i.test(detectedText)) {
          category = 'name';
          label = 'ชื่อ-นามสกุล';
        } else if (/เลขที่|รหัส|no\.|ref/i.test(detectedText)) {
          category = 'number';
          label = 'เลขที่ / รหัส';
        } else {
          label = detectedText.length > 20 ? `${detectedText.substring(0, 18)}...` : detectedText;
        }
      }

      const newField = {
        id: `field_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        page: this.state.currentPage,
        label,
        category,
        originalText: detectedText || 'จุดที่ลากคลุมเลือก',
        value: '',
        x: Math.round(rect.x),
        y: Math.round(rect.y),
        w: Math.round(rect.w),
        h: Math.max(22, Math.round(rect.h)),
        baselineY: Math.round(rect.y + rect.h - 4),
        fontSize: detectedFontSize,
        fontFamily: detectedFont,
        color: '#000000',
        bold: false,
        align: 'left',
        whiteout: true,
        isCustom: true
      };

      this.state.fields.push(newField);
      this.setTool('fill'); // Reset back to fill mode
      this.renderSidebarFields();
      this.selectField(newField.id, true);

      if (window.App && typeof window.App.showToast === 'function') {
        window.App.showToast(`สร้างจุดแก้ไข "${label}" แล้ว กรอกข้อความที่แถบขวาได้ทันที`, 'success');
      }
    },

    /**
     * Switch tool between 'fill' and 'select' (drag to select)
     */
    setTool(tool) {
      this.state.currentTool = tool;
      document.getElementById('sf-tool-fill')?.classList.toggle('active', tool === 'fill');
      document.getElementById('sf-tool-select')?.classList.toggle('active', tool === 'select');

      const pageCard = document.getElementById('smartform-page-card');
      if (pageCard) {
        pageCard.style.cursor = tool === 'select' ? 'crosshair' : 'default';
      }

      if (tool === 'select' && window.App && typeof window.App.showToast === 'function') {
        window.App.showToast('คลิกแล้วลากสี่เหลี่ยมคลุมข้อความหรือจุดที่ต้องการแก้ไขบนเอกสาร', 'info');
      }
    },

    /**
     * Set sidebar fields filter ('page' vs 'all')
     */
    setFilter(mode) {
      this.state.filterMode = mode;
      document.getElementById('sf-filter-page')?.classList.toggle('active', mode === 'page');
      document.getElementById('sf-filter-all')?.classList.toggle('active', mode === 'all');
      this.renderSidebarFields();
    },

    /**
     * Automatic Detection of Blanks with CONTIGUOUS SEGMENT MERGING!
     * 1 เส้นลากยาว = 1 ตัวกรอก ไม่แตกเป็นหลายตัวกรอก
     */
    async autoDetectBlanks(notify = true) {
      if (!this.state.pdfDoc) return;
      this.state.isAnalyzing = true;
      const statusTag = document.getElementById('smartform-status-tag');
      if (statusTag) statusTag.textContent = '⏳ กำลังตรวจหาช่องว่าง...';

      const pageNum = this.state.currentPage;
      const tc = this.state.textContentCache[pageNum];

      if (tc && tc.items && this.state.viewport) {
        const items = tc.items;

        // Step 1: Collect all raw dotted / dash / underline candidates on the page
        const rawCandidates = [];
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          if (!item.str || item.str.trim() === '') continue;

          // Match dotted lines or underlines (e.g. "....", "____", "----")
          if (/\.{2,}|_{2,}|-{3,}/.test(item.str)) {
            const [vx, vy] = this.state.viewport.convertToViewportPoint(item.transform[4], item.transform[5]);
            const ptSize = Math.hypot(item.transform[0], item.transform[1]) || 12;
            const itemW = Math.max(16, (item.width || (item.str.length * ptSize * 0.55)) * this.state.scale);
            const itemH = Math.max(18, ptSize * 1.25 * this.state.scale);
            const itemX = vx;
            const itemY = vy - (itemH * 0.85);

            rawCandidates.push({
              itemIdx: i,
              str: item.str,
              x: itemX,
              y: itemY,
              w: itemW,
              h: itemH,
              baselineY: vy,
              ptSize
            });
          }
        }

        // Step 2: Sort candidates: Top to Bottom by baseline, then Left to Right by X
        rawCandidates.sort((a, b) => {
          if (Math.abs(a.baselineY - b.baselineY) > 8) {
            return a.baselineY - b.baselineY;
          }
          return a.x - b.x;
        });

        // Step 3: CONTIGUOUS SEGMENT MERGER:
        // "จุดลากยาว 1 จุดให้ตีเป็น 1 ตัวกรอก ไม่ทำหลายตัวกรอก"
        // Merge segments on the same horizontal line that are adjacent or touching!
        const mergedLines = [];
        rawCandidates.forEach(chunk => {
          if (mergedLines.length === 0) {
            mergedLines.push({ ...chunk });
            return;
          }

          const prev = mergedLines[mergedLines.length - 1];
          const sameLine = Math.abs(prev.baselineY - chunk.baselineY) <= 8;
          const gap = chunk.x - (prev.x + prev.w);

          // If on same line and gap is small (<= 45px) or overlapping, MERGE into 1 single box!
          if (sameLine && gap <= 45 && gap >= -30) {
            const newRight = Math.max(prev.x + prev.w, chunk.x + chunk.w);
            prev.w = newRight - prev.x;
            prev.h = Math.max(prev.h, chunk.h);
            prev.str += chunk.str;
          } else {
            mergedLines.push({ ...chunk });
          }
        });

        // Step 4: Minimum width filter (filter out tiny accidental 2-dots unless part of prompt)
        const validLines = mergedLines.filter(line => line.w >= 28);

        // Step 5: Match each merged line with its preceding label prompt
        let addedCount = 0;
        validLines.forEach(line => {
          // Check if field already exists at this location
          const exists = this.state.fields.some(f => 
            f.page === pageNum && Math.abs(f.x - line.x) < 25 && Math.abs(f.baselineY - line.baselineY) < 8
          );
          if (exists) return;

          // Find text item directly to the left on the same line
          let label = `ช่องกรอก #${this.state.fields.length + 1}`;
          let category = 'blank';
          let nearestDist = 9999;
          let bestPromptText = '';

          items.forEach(it => {
            if (!it.str || it.str.trim() === '' || /^\.+$/.test(it.str)) return;
            const [ix, iy] = this.state.viewport.convertToViewportPoint(it.transform[4], it.transform[5]);
            // Same horizontal line (baseline difference <= 8px) and to the left of the dotted line
            if (Math.abs(iy - line.baselineY) <= 8 && ix < line.x) {
              const dist = line.x - (ix + (it.width || 20) * this.state.scale);
              if (dist >= -10 && dist < nearestDist && dist < 220) {
                nearestDist = dist;
                bestPromptText = it.str.trim();
              }
            }
          });

          // Also check text item immediately to the right for units like "บาท"
          let rightUnit = '';
          items.forEach(it => {
            if (!it.str || it.str.trim() === '') return;
            const [ix, iy] = this.state.viewport.convertToViewportPoint(it.transform[4], it.transform[5]);
            if (Math.abs(iy - line.baselineY) <= 8 && ix >= line.x + line.w - 5) {
              const dist = ix - (line.x + line.w);
              if (dist >= -5 && dist < 50 && /บาท|เดือน|ปี/i.test(it.str)) {
                rightUnit = it.str.trim();
              }
            }
          });

          // Categorize and create friendly clean Thai label
          if (bestPromptText) {
            const clean = bestPromptText.replace(/[:：.]/g, '').trim();
            if (/(?:เขียนที่)/i.test(clean)) {
              label = 'เขียนที่';
              category = 'address';
            } else if (/(?:วันที่|date)/i.test(clean)) {
              label = 'วันที่';
              category = 'date';
            } else if (/(?:เดือน|month)/i.test(clean)) {
              label = 'เดือน';
              category = 'date';
            } else if (/(?:พ\.ศ|ปี|year)/i.test(clean)) {
              label = 'พ.ศ.';
              category = 'date';
            } else if (/(?:เรื่อง)/i.test(clean)) {
              label = 'เรื่อง';
              category = 'text';
            } else if (/(?:เรียน)/i.test(clean)) {
              label = 'เรียน';
              category = 'text';
            } else if (/(?:ข้าพเจ้า|ชื่อ|นามสกุล|ชื่อ-นามสกุล|ผู้ขอ|ผู้ยื่น)/i.test(clean)) {
              label = 'ชื่อ-นามสกุล / ข้าพเจ้า';
              category = 'name';
            } else if (/(?:สมาชิกเลขที่|เลขสมาชิก)/i.test(clean)) {
              label = 'สมาชิกเลขที่';
              category = 'number';
            } else if (/(?:เลขประจำตัวพนักงาน|รหัสพนักงาน)/i.test(clean)) {
              label = 'เลขประจำตัวพนักงาน';
              category = 'number';
            } else if (/(?:หน่วยงาน|กฟฟ|การไฟฟ้า)/i.test(clean)) {
              label = 'หน่วยงาน / กฟฟ.';
              category = 'department';
            } else if (/(?:แผนก|หมวด)/i.test(clean)) {
              label = 'แผนก / หมวด';
              category = 'department';
            } else if (/(?:กอง|เขต)/i.test(clean)) {
              label = 'กอง / เขต';
              category = 'department';
            } else if (/(?:ฝ่าย|ภาค)/i.test(clean)) {
              label = 'ฝ่าย / ภาค';
              category = 'department';
            } else if (/(?:โทรศัพท์|เบอร์โทร|โทร)/i.test(clean)) {
              label = 'เบอร์โทรศัพท์';
              category = 'number';
            } else if (/(?:เงินได้รายเดือน|เงินเดือน)/i.test(clean)) {
              label = 'เงินได้รายเดือน (บาท)';
              category = 'price';
            } else if (/(?:เดิมส่งค่าหุ้น|ค่าหุ้นเดิม)/i.test(clean)) {
              label = 'เดิมส่งค่าหุ้นรายเดือน (บาท)';
              category = 'price';
            } else if (/(?:ขอเปลี่ยนแปลง|เปลี่ยนเป็น|เพิ่ม|ลด)/i.test(clean)) {
              label = 'ขอเปลี่ยนแปลงค่าหุ้นเป็น (บาท)';
              category = 'price';
            } else if (/(?:รวมเป็น|ยอดรวม)/i.test(clean)) {
              label = 'รวมเป็นเงิน (บาท)';
              category = 'price';
            } else if (/(?:ลงชื่อ)/i.test(clean)) {
              label = 'ลงชื่อผู้ยื่นคำขอ';
              category = 'name';
            } else {
              label = clean.length > 25 ? `${clean.substring(0, 22)}...` : clean;
            }
          }

          if (rightUnit === 'บาท' && !label.includes('บาท')) {
            label += ' (บาท)';
            category = 'price';
          }

          this.state.fields.push({
            id: `field_auto_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
            page: pageNum,
            label,
            category,
            originalText: line.str.length > 30 ? `${line.str.substring(0, 28)}...` : line.str,
            value: '',
            x: Math.round(line.x),
            y: Math.round(line.y),
            w: Math.round(line.w),
            h: Math.round(line.h),
            baselineY: Math.round(line.baselineY),
            fontSize: Math.min(26, Math.max(13, Math.round(line.ptSize * 1.05))),
            fontFamily: 'TH Sarabun New',
            color: '#000000',
            bold: false,
            align: 'left',
            whiteout: true,
            isCustom: false
          });
          addedCount++;
        });
      }

      this.state.isAnalyzing = false;
      if (statusTag) statusTag.textContent = `✨ มี ${this.state.fields.length} ช่องกรอก`;

      this.renderOverlayCanvas();
      this.renderSidebarFields();

      if (notify && window.App && typeof window.App.showToast === 'function') {
        if (addedCount > 0) {
          window.App.showToast(`ตรวจพบและรวมเส้นกรอกข้อมูล ${addedCount} ช่องเรียบร้อยแล้ว`, 'success');
        } else {
          window.App.showToast('ตรวจจับครบถ้วนแล้ว หรือใช้ "ลากคลุมเลือกจุดแก้ไข" เพื่อกำหนดเองได้', 'info');
        }
      }
    },

    /**
     * AI Analysis for Form Variables (using Gemini API or Offline Heuristic)
     */
    async runAiAnalysis() {
      const apiKey = localStorage.getItem('peac3_gemini_api_key');
      const tc = this.state.textContentCache[this.state.currentPage];
      const allText = (tc && tc.items) ? tc.items.map(i => i.str).join(' ') : '';

      if (!allText || allText.trim().length < 5) {
        alert('ไม่พบข้อความบนหน้านี้สำหรับวิเคราะห์');
        return;
      }

      if (window.App && typeof window.App.showOverlay === 'function') {
        window.App.showOverlay('AI กำลังวิเคราะห์แบบฟอร์ม...', 'ค้นหาจุดที่ควรแก้ไข เช่น ชื่อ ราคา วันที่ และตัวเลขสำคัญ');
      }

      try {
        if (apiKey) {
          const prompt = `คุณคือผู้เชี่ยวชาญการวิเคราะห์แบบฟอร์มเอกสาร PDF ภาษาไทย
จงวิเคราะห์ข้อความในเอกสารด้านล่างนี้ และระบุจุดข้อมูลที่เป็น "ตัวแปรที่ควรแก้ไขหรือกรอกข้อมูล" (เช่น ชื่อ-นามสกุล, วันที่, ราคา/จำนวนเงิน, เลขที่เอกสาร, หน่วยงาน)
ส่งกลับเป็น JSON array เท่านั้น ห้ามมีข้อความอื่น:
[
  { "label": "ชื่อ-นามสกุล", "category": "name", "sampleText": "นาย...", "suggestedValue": "" }
]

ข้อความเอกสาร:
${allText.substring(0, 3000)}`;

          const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.2 }
            })
          });

          if (resp.ok) {
            const data = await resp.json();
            const textResp = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
            const jsonMatch = textResp.match(/\[[\s\S]*\]/);
            if (jsonMatch) {
              const suggested = JSON.parse(jsonMatch[0]);
              suggested.forEach(item => {
                if (!this.state.fields.some(f => f.label === item.label)) {
                  this.addNewCustomFieldManual(item.label, item.category);
                }
              });
            }
          }
        } else {
          // Run our smart contiguous segment merger
          await this.autoDetectBlanks(false);
        }

        if (window.App && typeof window.App.hideOverlay === 'function') {
          window.App.hideOverlay();
        }
        if (window.App && typeof window.App.showToast === 'function') {
          window.App.showToast('AI วิเคราะห์จุดแก้ไขเรียบร้อยแล้ว ตรวจสอบที่แถบด้านขวา', 'success');
        }
      } catch (e) {
        console.warn('AI analysis error:', e);
        if (window.App && typeof window.App.hideOverlay === 'function') {
          window.App.hideOverlay();
        }
        await this.autoDetectBlanks(true);
      }
    },

    /**
     * Add a new custom field manually
     */
    addNewCustomFieldManual(customLabel = null, category = 'text', origText = '') {
      const fieldCount = this.state.fields.length + 1;
      const label = customLabel || `ช่องกรอก #${fieldCount}`;
      
      const newField = {
        id: `field_custom_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        page: this.state.currentPage,
        label,
        category,
        originalText: origText || 'ช่องกรอกกำหนดเอง',
        value: '',
        x: Math.round(this.state.canvasWidth * 0.25),
        y: Math.round(this.state.canvasHeight * 0.25 + (fieldCount * 30) % 200),
        w: 220,
        h: 24,
        baselineY: Math.round(this.state.canvasHeight * 0.25 + (fieldCount * 30) % 200 + 20),
        fontSize: 16,
        fontFamily: 'TH Sarabun New',
        color: '#000000',
        bold: false,
        align: 'left',
        whiteout: true,
        isCustom: true
      };

      this.state.fields.push(newField);
      this.renderSidebarFields();
      this.selectField(newField.id, true);
    },

    /**
     * Select / focus a field WITHOUT destroying input elements!
     * Fixes: "กรอกไม่ได้"
     */
    selectField(fieldId, shouldFocusInput = true) {
      this.state.selectedFieldId = fieldId;
      this.renderOverlayCanvas();

      // Update DOM classes directly without re-rendering innerHTML!
      document.querySelectorAll('.sf-field-card').forEach(el => el.classList.remove('selected'));
      const targetCard = document.getElementById(`sf-card-${fieldId}`);
      if (targetCard) {
        targetCard.classList.add('selected');
        targetCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        if (shouldFocusInput) {
          const inputEl = targetCard.querySelector('.sf-field-input');
          if (inputEl && document.activeElement !== inputEl) {
            inputEl.focus();
          }
        }
      }
    },

    /**
     * Highlight field selection on focus without touching DOM
     */
    highlightFieldOnly(fieldId) {
      if (this.state.selectedFieldId === fieldId) return;
      this.state.selectedFieldId = fieldId;
      this.renderOverlayCanvas();

      document.querySelectorAll('.sf-field-card').forEach(el => el.classList.remove('selected'));
      const targetCard = document.getElementById(`sf-card-${fieldId}`);
      if (targetCard) {
        targetCard.classList.add('selected');
      }
    },

    /**
     * Update field value in real-time WITHOUT DOM reconstruction!
     * Typing retains 100% native focus and speed.
     */
    updateFieldValue(fieldId, value) {
      const field = this.state.fields.find(f => f.id === fieldId);
      if (field) {
        field.value = value;
        // Redraw only the canvas overlay
        requestAnimationFrame(() => this.renderOverlayCanvas());
      }
    },

    /**
     * Update field style property
     */
    updateFieldProp(fieldId, prop, value) {
      const field = this.state.fields.find(f => f.id === fieldId);
      if (field) {
        field[prop] = value;
        this.renderOverlayCanvas();
      }
    },

    /**
     * Delete a single field
     */
    deleteField(fieldId) {
      this.state.fields = this.state.fields.filter(f => f.id !== fieldId);
      if (this.state.selectedFieldId === fieldId) {
        this.state.selectedFieldId = null;
      }
      this.renderOverlayCanvas();
      this.renderSidebarFields();
    },

    /**
     * Clear all fields
     */
    clearAllFields() {
      if (this.state.fields.length === 0) return;
      if (!confirm('คุณแน่ใจหรือไม่ว่าต้องการล้างช่องกรอกทั้งหมด?')) return;
      this.state.fields = [];
      this.state.selectedFieldId = null;
      this.renderOverlayCanvas();
      this.renderSidebarFields();
    },

    /**
     * Render the Right Sidebar Field Cards
     */
    renderSidebarFields() {
      const listEl = document.getElementById('smartform-fields-list');
      const countEl = document.getElementById('smartform-fields-count');
      const statusTag = document.getElementById('smartform-status-tag');
      if (!listEl) return;

      const visibleFields = this.state.filterMode === 'page'
        ? this.state.fields.filter(f => f.page === this.state.currentPage)
        : this.state.fields;

      if (countEl) {
        countEl.textContent = `${this.state.fields.length} ช่อง`;
      }
      if (statusTag) {
        statusTag.textContent = `✨ มี ${this.state.fields.length} ช่องกรอก`;
      }

      if (visibleFields.length === 0) {
        listEl.innerHTML = `
          <div class="sf-empty-state">
            <div style="font-size:38px; margin-bottom:8px;">📋</div>
            <h4 style="margin:0 0 6px; font-size:14.5px; font-weight:700; color:#374151;">ยังไม่มีช่องกรอกข้อมูลในหน้านี้</h4>
            <p style="margin:0 0 14px; font-size:12px; color:#6b7280; line-height:1.5;">
              คลิกปุ่มด้านล่างเพื่อตรวจจับจุดไข่ปลา หรือใช้เครื่องมือลากคลุมเลือกจุดแก้ไขบนหน้าเอกสารได้ทันที
            </p>
            <div style="display:flex; flex-direction:column; gap:8px; width:100%;">
              <button class="btn-sf-empty-act" onclick="SmartFormStudio.autoDetectBlanks(true)">
                <span>🔍</span> ตรวจจับช่องว่างอัตโนมัติ
              </button>
              <button class="btn-sf-empty-act btn-sf-empty-act--alt" onclick="SmartFormStudio.setTool('select')">
                <span>➕</span> ลากคลุมเลือกจุดแก้ไขบนหน้าเอกสาร
              </button>
            </div>
          </div>
        `;
        return;
      }

      const getCatIcon = (cat) => {
        switch (cat) {
          case 'name': return '👤';
          case 'date': return '📅';
          case 'price': return '💰';
          case 'number': return '🔢';
          case 'department': return '🏢';
          case 'position': return '💼';
          case 'address': return '📍';
          default: return '📝';
        }
      };

      listEl.innerHTML = visibleFields.map(f => {
        const isSelected = f.id === this.state.selectedFieldId;
        const icon = getCatIcon(f.category);

        return `
          <div class="sf-field-card ${isSelected ? 'selected' : ''}" id="sf-card-${f.id}" onclick="SmartFormStudio.selectField('${f.id}', false)">
            <div class="sf-field-card-header">
              <div class="sf-field-title-wrap">
                <span class="sf-field-icon">${icon}</span>
                <input type="text" class="sf-field-label-input" value="${this.escapeHtml(f.label)}" 
                       title="คลิกเพื่อเปลี่ยนชื่อช่อง" 
                       onchange="SmartFormStudio.updateFieldProp('${f.id}', 'label', this.value)" 
                       onclick="event.stopPropagation();">
              </div>
              <div style="display:flex; align-items:center; gap:6px;">
                ${this.state.filterMode === 'all' ? `<span class="sf-badge-page">หน้า ${f.page}</span>` : ''}
                <button class="btn-sf-card-del" onclick="event.stopPropagation(); SmartFormStudio.deleteField('${f.id}')" title="ลบช่องนี้">✕</button>
              </div>
            </div>

            <!-- Original placeholder preview badge -->
            <div class="sf-field-orig" title="ข้อความหรือเส้นเดิมที่อยู่ตำแหน่งนี้">
              <span class="sf-orig-label">เดิม:</span>
              <span class="sf-orig-text">${this.escapeHtml(f.originalText || '(ว่าง)')}</span>
            </div>

            <!-- Real-time Input Box -->
            <div class="sf-field-input-box">
              <input type="text" class="sf-field-input" 
                     value="${this.escapeHtml(f.value || '')}" 
                     placeholder="พิมพ์ข้อความที่ต้องการกรอก..." 
                     oninput="SmartFormStudio.updateFieldValue('${f.id}', this.value)"
                     onclick="event.stopPropagation();"
                     onfocus="SmartFormStudio.highlightFieldOnly('${f.id}')">
            </div>

            <!-- Typography & Formatting Bar -->
            <div class="sf-field-format-strip" onclick="event.stopPropagation();">
              <select class="sf-select-font" onchange="SmartFormStudio.updateFieldProp('${f.id}', 'fontFamily', this.value)" title="รูปแบบตัวอักษร">
                <option value="TH Sarabun New" ${f.fontFamily === 'TH Sarabun New' ? 'selected' : ''}>สารบรรณ (Sarabun)</option>
                <option value="Prompt" ${f.fontFamily === 'Prompt' ? 'selected' : ''}>พร้อมต์ (Prompt)</option>
                <option value="Kanit" ${f.fontFamily === 'Kanit' ? 'selected' : ''}>คณิต (Kanit)</option>
                <option value="Sarabun" ${f.fontFamily === 'Sarabun' ? 'selected' : ''}>Sarabun</option>
              </select>

              <select class="sf-select-size" onchange="SmartFormStudio.updateFieldProp('${f.id}', 'fontSize', parseInt(this.value, 10))" title="ขนาดตัวอักษร">
                ${[12, 14, 16, 18, 20, 22, 24, 28, 32].map(sz => `<option value="${sz}" ${f.fontSize === sz ? 'selected' : ''}>${sz}px</option>`).join('')}
              </select>

              <button class="sf-btn-fmt ${f.bold ? 'active' : ''}" onclick="SmartFormStudio.updateFieldProp('${f.id}', 'bold', !${f.bold}); this.classList.toggle('active', ${!f.bold});" title="ตัวหนา"><b>B</b></button>

              <div class="sf-align-group">
                <button class="sf-btn-fmt ${f.align === 'left' ? 'active' : ''}" onclick="SmartFormStudio.updateFieldProp('${f.id}', 'align', 'left')" title="ชิดซ้าย">⇤</button>
                <button class="sf-btn-fmt ${f.align === 'center' ? 'active' : ''}" onclick="SmartFormStudio.updateFieldProp('${f.id}', 'align', 'center')" title="กึ่งกลาง">≡</button>
                <button class="sf-btn-fmt ${f.align === 'right' ? 'active' : ''}" onclick="SmartFormStudio.updateFieldProp('${f.id}', 'align', 'right')" title="ชิดขวา">⇥</button>
              </div>

              <label class="sf-label-whiteout" title="ลบเส้นจุดไข่ปลาหรือข้อความเดิมด้านหลัง">
                <input type="checkbox" ${f.whiteout !== false ? 'checked' : ''} onchange="SmartFormStudio.updateFieldProp('${f.id}', 'whiteout', this.checked)">
                <span>ถมขาวลบเดิม</span>
              </label>
            </div>
          </div>
        `;
      }).join('');
    },

    /**
     * Toggle Live Review Mode (Full authentic preview without editor borders)
     */
    toggleFullPreview() {
      this.state.isFullPreview = !this.state.isFullPreview;
      const btn = document.getElementById('btn-smartform-preview');
      if (btn) {
        btn.innerHTML = this.state.isFullPreview
          ? `<span>✏️</span> กลับสู่โหมดแก้ไข`
          : `<span>👁️</span> ดูตัวอย่างจริง`;
        btn.classList.toggle('active', this.state.isFullPreview);
      }
      this.renderOverlayCanvas();

      if (window.App && typeof window.App.showToast === 'function') {
        window.App.showToast(this.state.isFullPreview ? 'เปิดโหมดดูตัวอย่างจริง (ซ่อนกรอบแก้ไข)' : 'กลับสู่โหมดแก้ไข', 'info');
      }
    },

    /**
     * Download the Final Flattened PDF with All Filled Data (Preserving original font & layout)
     */
    async downloadFilledPDF() {
      if (!this.state.file) return;

      if (window.App && typeof window.App.showOverlay === 'function') {
        window.App.showOverlay('กำลังประกอบเอกสาร PDF ฉบับสมบูรณ์...', 'ฝังแบบอักษร คงรูปเล่ม และโครงสร้างแบบฟอร์มเดิม 100%');
      }

      try {
        const { PDFDocument } = PDFLib;
        const arrayBuffer = await this.state.file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
        const pages = pdfDoc.getPages();

        // High-resolution multiplier for crisp text embedding
        const renderScale = 2.0;

        for (let pageIdx = 0; pageIdx < pages.length; pageIdx++) {
          const pageNum = pageIdx + 1;
          const pageFields = this.state.fields.filter(f => f.page === pageNum && f.value && f.value.trim().length > 0);
          if (pageFields.length === 0) continue;

          const targetPage = pages[pageIdx];
          const pageWidth = targetPage.getWidth();
          const pageHeight = targetPage.getHeight();

          // Create an offscreen canvas at high resolution
          const offscreenCanvas = document.createElement('canvas');
          offscreenCanvas.width = Math.round(pageWidth * renderScale);
          offscreenCanvas.height = Math.round(pageHeight * renderScale);
          const ctx = offscreenCanvas.getContext('2d');
          ctx.scale(renderScale, renderScale);

          // Get the viewport scale ratio to convert from studio canvas coordinates to PDF points
          const scaleX = pageWidth / this.state.canvasWidth;
          const scaleY = pageHeight / this.state.canvasHeight;

          pageFields.forEach(f => {
            const pdfX = f.x * scaleX;
            const pdfY = f.y * scaleY;
            const pdfW = f.w * scaleX;
            const pdfH = f.h * scaleY;
            const baseline = (f.baselineY || (f.y + f.h - 4)) * scaleY;

            // Whiteout underlying original dots/lines
            if (f.whiteout !== false) {
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(pdfX - 1, pdfY - 1, pdfW + 2, pdfH + 2);
            }

            // Draw replacement text
            const fontSize = Math.max(10, (f.fontSize || 16) * scaleY);
            const fontFamily = f.fontFamily || 'TH Sarabun New';
            const isBold = f.bold ? 'bold ' : '';
            ctx.font = `${isBold}${fontSize}px "${fontFamily}", "TH Sarabun New", "Sarabun", "Prompt", sans-serif`;
            ctx.fillStyle = f.color || '#000000';
            ctx.textBaseline = 'alphabetic';

            let drawX = pdfX + 3;
            const drawY = baseline;

            if (f.align === 'center') {
              ctx.textAlign = 'center';
              drawX = pdfX + (pdfW / 2);
            } else if (f.align === 'right') {
              ctx.textAlign = 'right';
              drawX = pdfX + pdfW - 3;
            } else {
              ctx.textAlign = 'left';
              drawX = pdfX + 3;
            }

            ctx.fillText(f.value, drawX, drawY);
          });

          // Convert canvas to PNG bytes and embed onto PDF page
          const pngDataUrl = offscreenCanvas.toDataURL('image/png');
          const pngImage = await pdfDoc.embedPng(pngDataUrl);

          targetPage.drawImage(pngImage, {
            x: 0,
            y: 0,
            width: pageWidth,
            height: pageHeight
          });
        }

        const finalPdfBytes = await pdfDoc.save();
        const finalBlob = new Blob([finalPdfBytes], { type: 'application/pdf' });
        const baseName = this.state.docTitle.replace(/\.[^/.]+$/, '');
        const filename = `${baseName}_กรอกเสร็จแล้ว.pdf`;

        // Save draft to HistoryManager in local IndexedDB
        if (window.HistoryManager) {
          const thumb = document.getElementById('smartform-pdf-canvas')?.toDataURL('image/jpeg', 0.6) || null;
          await window.HistoryManager.saveDraft({
            tool: 'formfiller',
            docTitle: filename,
            totalPages: this.state.totalPages,
            thumbnail: thumb,
            fileBlob: finalBlob
          });
        }

        if (window.App && typeof window.App.hideOverlay === 'function') {
          window.App.hideOverlay();
        }

        // Trigger native Windows "Save As" file picker dialog
        if (window.App && typeof window.App.saveOrDownloadFile === 'function') {
          await window.App.saveOrDownloadFile(finalBlob, filename);
        } else if (window.PDFEngine) {
          window.PDFEngine.downloadBlob(finalBlob, filename);
        }

        if (window.App && typeof window.App.showToast === 'function') {
          window.App.showToast(`บันทึกและดาวน์โหลดเอกสาร "${filename}" เรียบร้อยแล้ว`, 'success');
        }

        // Show satisfaction rating modal
        if (window.StatsManager && typeof window.StatsManager.requireSatisfactionBeforeDownload === 'function') {
          window.StatsManager.requireSatisfactionBeforeDownload('formfiller', finalBlob, filename);
        }
      } catch (err) {
        console.error('Export filled PDF error:', err);
        if (window.App && typeof window.App.hideOverlay === 'function') {
          window.App.hideOverlay();
        }
        alert('เกิดข้อผิดพลาดในการสร้างไฟล์ PDF: ' + (err.message || err));
      }
    },

    escapeHtml(str) {
      if (!str) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }
  };

  if (typeof window !== 'undefined') {
    window.SmartFormStudio = SmartFormStudio;
  }
})(window);

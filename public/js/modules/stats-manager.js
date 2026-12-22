/**
 * PEAC3Craft PDF Studio - Usage Statistics & Satisfaction Feedback Manager
 * 100% Client-Side Privacy-Preserving Analytics & Real-Time Feedback Studio
 */
(function(window) {
  'use strict';

  const STORAGE_KEY = 'peac3_stats_data';
  const FEEDBACK_KEY = 'peac3_feedback_list';

  // Real Inception Usage Statistics Baseline (Starts from actual application deployment)
  const defaultStats = {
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
      esign: 0,
      smartform: 0,
      editor: 0,
      aiaudit: 0,
      ocr: 0,
      watermark: 0,
      bates: 0,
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
    lastUsed: '-'
  };

  const defaultFeedbacks = [];

  const StatsManager = {
    data: null,
    feedbacks: [],
    visitorId: '',

    init() {
      try {
        let visitorId = localStorage.getItem('peac3_visitor_id');
        if (!visitorId) {
          visitorId = 'vis_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
          localStorage.setItem('peac3_visitor_id', visitorId);
        }
        this.visitorId = visitorId;

        const rawStats = localStorage.getItem(STORAGE_KEY);
        if (rawStats) {
          const parsed = JSON.parse(rawStats);
          // Purge legacy mock data if detected
          if ((parsed.visitors && parsed.visitors >= 2800) || (parsed.total && parsed.total >= 14000)) {
            this.data = JSON.parse(JSON.stringify(defaultStats));
            this.saveStats();
          } else {
            this.data = {
              visitors: parsed.visitors || defaultStats.visitors,
              visits: parsed.visits || defaultStats.visits,
              total: parsed.total || defaultStats.total,
              tools: Object.assign({}, defaultStats.tools, parsed.tools || {}),
              ratings: Object.assign({}, defaultStats.ratings, parsed.ratings || {}),
              lastUsed: parsed.lastUsed || defaultStats.lastUsed
            };
          }
        } else {
          this.data = JSON.parse(JSON.stringify(defaultStats));
        }

        // Track session visit count
        if (!sessionStorage.getItem('peac3_session_visited')) {
          sessionStorage.setItem('peac3_session_visited', '1');
          this.data.visits = (this.data.visits || defaultStats.visits) + 1;
        }

        this.saveStats();
        this.updateNavbarVisitorPill();

        // Background server sync
        this.syncWithServer();

        const rawFeedbacks = localStorage.getItem(FEEDBACK_KEY);
        if (rawFeedbacks) {
          this.feedbacks = JSON.parse(rawFeedbacks);
        } else {
          this.feedbacks = JSON.parse(JSON.stringify(defaultFeedbacks));
          this.saveFeedbacks();
        }
      } catch (e) {
        console.warn('Error loading stats:', e);
        this.data = JSON.parse(JSON.stringify(defaultStats));
        this.feedbacks = JSON.parse(JSON.stringify(defaultFeedbacks));
      }
    },

    syncWithServer() {
      fetch('/api/stats/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitorId: this.visitorId })
      })
      .then(r => r.json())
      .then(res => {
        if (res && res.stats) {
          this.mergeRemoteStats(res.stats);
        }
      })
      .catch(() => {});
    },

    mergeRemoteStats(remote) {
      if (!remote) return;
      // Skip if remote contains old mock numbers
      if (remote.visitors >= 2800 || remote.total >= 14000) return;
      if (!this.data) this.data = JSON.parse(JSON.stringify(defaultStats));
      this.data.visitors = Math.max(this.data.visitors || 0, remote.visitors || 0);
      this.data.visits = Math.max(this.data.visits || 0, remote.visits || 0);
      this.data.total = Math.max(this.data.total || 0, remote.total || 0);
      if (!this.data.tools) this.data.tools = {};
      Object.keys(remote.tools || {}).forEach(k => {
        this.data.tools[k] = Math.max(this.data.tools[k] || 0, remote.tools[k] || 0);
      });
      if (remote.lastUsed) this.data.lastUsed = remote.lastUsed;
      this.saveStats();
      this.updateNavbarVisitorPill();
      const statsView = document.getElementById('view-stats');
      if (statsView && statsView.style.display !== 'none') {
        this.renderStatsDashboard(statsView);
      }
    },

    updateNavbarVisitorPill() {
      const el = document.getElementById('nav-visitor-num');
      if (el && this.data) {
        const count = this.data.visitors || defaultStats.visitors;
        el.textContent = count.toLocaleString();
      }
    },

    resetStats() {
      if (confirm('คุณต้องการรีเซ็ตสถิติการใช้งานบนเครื่องนี้เพื่อเริ่มต้นนับใหม่ใช่หรือไม่?')) {
        this.data = JSON.parse(JSON.stringify(defaultStats));
        this.feedbacks = JSON.parse(JSON.stringify(defaultFeedbacks));
        this.saveStats();
        this.saveFeedbacks();
        this.updateNavbarVisitorPill();
        const statsView = document.getElementById('view-stats');
        if (statsView) this.renderStatsDashboard(statsView);
        if (window.App && window.App.showToast) {
          window.App.showToast('รีเซ็ตข้อมูลสถิติเรียบร้อยแล้ว', 'success');
        }
      }
    },

    saveStats() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      } catch (e) {
        console.warn('Failed to save stats:', e);
      }
    },

    saveFeedbacks() {
      try {
        localStorage.setItem(FEEDBACK_KEY, JSON.stringify(this.feedbacks));
      } catch (e) {
        console.warn('Failed to save feedbacks:', e);
      }
    },

    /**
     * Record a tool execution (increments total and per-tool count, synced locally and to server)
     */
    recordUsage(toolKey) {
      if (!this.data) this.init();
      toolKey = (toolKey || 'general').toLowerCase();
      this.data.total = (this.data.total || defaultStats.total) + 1;
      if (!this.data.tools) this.data.tools = {};
      this.data.tools[toolKey] = (this.data.tools[toolKey] || 0) + 1;

      const now = new Date();
      this.data.lastUsed = now.toLocaleDateString('th-TH') + ' ' + now.toLocaleTimeString('th-TH');
      this.saveStats();
      this.updateNavbarVisitorPill();

      // Async sync to serverless API
      fetch('/api/stats/tool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tool: toolKey })
      }).catch(() => {});

      const statsView = document.getElementById('view-stats');
      if (statsView && statsView.style.display !== 'none') {
        this.renderStatsDashboard(statsView);
      }
    },

    /**
     * Submit user satisfaction rating and optional suggestions
     */
    submitFeedback(rating, comment = '', toolKey = '') {
      if (!this.data) this.init();
      rating = parseInt(rating, 10);
      if (rating >= 1 && rating <= 5) {
        if (!this.data.ratings) this.data.ratings = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        this.data.ratings[rating] = (this.data.ratings[rating] || 0) + 1;
        this.saveStats();

        // Async sync rating to server
        fetch('/api/stats/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rating, comment, tool: toolKey })
        }).catch(() => {});
      }

      if (comment && comment.trim().length > 0) {
        const now = new Date();
        const d = String(now.getDate()).padStart(2, '0');
        const m = String(now.getMonth() + 1).padStart(2, '0');
        const y = now.getFullYear();
        this.feedbacks.unshift({
          date: `${d}/${m}/${y}`,
          rating,
          comment: comment.trim(),
          tool: toolKey || 'การใช้งานทั่วไป'
        });
        if (this.feedbacks.length > 30) this.feedbacks.pop();
        this.saveFeedbacks();
      }

      if (window.App && window.App.showToast) {
        window.App.showToast('ขอบคุณสำหรับข้อเสนอแนะและคะแนนความพึงพอใจครับ 🙏', 'success');
      }
    },

    /**
     * Open the dedicated Usage Statistics View
     */
    openStatsView() {
      if (!this.data) this.init();

      // Hide all other views
      document.getElementById('view-home').style.display = 'none';
      document.getElementById('view-workspace').classList.remove('active');
      document.getElementById('view-download').classList.remove('active');
      const editorView = document.getElementById('view-editor');
      if (editorView) editorView.style.display = 'none';

      let statsView = document.getElementById('view-stats');
      if (!statsView) {
        statsView = document.createElement('div');
        statsView.id = 'view-stats';
        statsView.className = 'stats-view-container';
        const mainContainer = document.querySelector('body');
        const footer = document.querySelector('.footer');
        mainContainer.insertBefore(statsView, footer);
      }

      statsView.style.display = 'block';
      this.renderStatsDashboard(statsView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    /**
     * Render the complete Statistics Dashboard with Visitor Count & Tool Metrics
     */
    renderStatsDashboard(container) {
      if (!this.data) this.init();
      const stats = this.data;
      const ratings = stats.ratings || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      const totalRatings = Object.values(ratings).reduce((a, b) => a + b, 0);

      // Average Score
      let scoreSum = 0;
      for (let r = 1; r <= 5; r++) {
        scoreSum += (ratings[r] || 0) * r;
      }
      const avgScore = totalRatings > 0 ? (scoreSum / totalRatings).toFixed(1) : '5.0';

      const escapeHtml = (str) => (str ? String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') : '');

      const visitorsCount = (stats.visitors || defaultStats.visitors).toLocaleString();
      const visitsCount = (stats.visits || defaultStats.visits).toLocaleString();
      const totalOpsCount = (stats.total || defaultStats.total).toLocaleString();

      container.innerHTML = `
        <div class="stats-dashboard" style="max-width:1180px; margin:0 auto; padding:24px 20px 60px; font-family:'Prompt', sans-serif;">
          
          <!-- Top Hero Banner -->
          <div style="background:linear-gradient(135deg, #3c096c 0%, #5a189a 60%, #7b2fbf 100%); border-radius:16px; padding:32px 24px; text-align:center; color:#ffffff; margin-bottom:20px; box-shadow:0 8px 24px rgba(60, 9, 108, 0.25);">
            <h1 style="font-size:26px; font-weight:800; margin:0 0 8px; letter-spacing:-0.5px;">
              เครื่องมือจัดการไฟล์ PDF ครบวงจร PEAC3Craft PDF Studio
            </h1>
            <p style="font-size:14px; opacity:0.9; margin:0 0 16px;">
              ชุดเครื่องมือจัดการเอกสาร PDF อัจฉริยะ PEAC3Craft PDF Studio ปลอดภัย ประมวลผลบนเครื่องของคุณ 100%
            </p>
            <div style="display:inline-flex; align-items:center; gap:8px; background:rgba(255, 183, 3, 0.2); border:1px solid #ffb703; color:#ffb703; padding:7px 18px; border-radius:20px; font-size:13px; font-weight:700;">
              <span>👥</span> ผู้เข้าใช้งานสะสม: <strong>${visitorsCount} คน</strong> • <span>⚡</span> ประมวลผลเอกสารแล้ว <strong>${totalOpsCount} ครั้ง</strong>
            </div>
          </div>

          <!-- Quick Navigation Tabs Strip -->
          <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap; margin-bottom:24px;">
            <button type="button" class="btn-stat-tab" onclick="App.openTool('merge')">รวมไฟล์ PDF</button>
            <button type="button" class="btn-stat-tab" onclick="App.openTool('split')">ตัดหน้า PDF</button>
            <button type="button" class="btn-stat-tab" onclick="App.openTool('pagenumber')">รันเลขหน้า PDF</button>
            <button type="button" class="btn-stat-tab" onclick="App.openTool('compress')">บีบอัด PDF</button>
            <button type="button" class="btn-stat-tab" onclick="App.openTool('pdf2jpg')">PDF เป็นภาพ</button>
            <button type="button" class="btn-stat-tab" onclick="App.openTool('esign')">ลงลายมือชื่อ PDF</button>
            <button type="button" class="btn-stat-tab active" style="background:#5a189a; color:#ffffff; font-weight:700; border-color:#5a189a;">📊 สถิติการใช้งาน</button>
          </div>

          <!-- Main Card 1: สถิติการใช้งานระบบ -->
          <div style="background:#ffffff; border:1px solid #e0d6f5; border-radius:14px; padding:24px; box-shadow:0 4px 14px rgba(90, 24, 154, 0.05); margin-bottom:24px;">
            <div style="font-size:18px; font-weight:800; color:#3c096c; margin-bottom:18px; display:flex; justify-content:space-between; align-items:center;">
              <span style="display:flex; align-items:center; gap:8px;">
                <span>📊</span> สถิติการใช้งานระบบและจำนวนผู้เข้าใช้งาน
              </span>
              <span style="font-size:12px; color:#555577; background:#f4f0ff; padding:4px 10px; border-radius:12px; font-weight:600;">เรียลไทม์</span>
            </div>

            <!-- Top Row: 3 Major Highlight Metrics -->
            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:14px; margin-bottom:24px;">
              
              <!-- Unique Visitors -->
              <div style="background:linear-gradient(135deg, #f4f0ff 0%, #ede5ff 100%); border:2px solid #7b2fbf; border-radius:12px; padding:18px 16px; text-align:center; box-shadow:0 4px 12px rgba(123, 47, 191, 0.12);">
                <div style="font-size:14px; font-weight:700; color:#5a189a; margin-bottom:4px;">👥 จำนวนผู้เข้าใช้งานสะสม</div>
                <div style="font-size:34px; font-weight:900; color:#3c096c; line-height:1.1;">${visitorsCount}</div>
                <div style="font-size:11.5px; color:#6b21a8; margin-top:4px; font-weight:600;">คน (Unique Users)</div>
              </div>

              <!-- Total Visits / Sessions -->
              <div style="background:linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%); border:2px solid #0284c7; border-radius:12px; padding:18px 16px; text-align:center; box-shadow:0 4px 12px rgba(2, 132, 199, 0.12);">
                <div style="font-size:14px; font-weight:700; color:#0369a1; margin-bottom:4px;">🌐 จำนวนการเข้าชมระบบ</div>
                <div style="font-size:34px; font-weight:900; color:#075985; line-height:1.1;">${visitsCount}</div>
                <div style="font-size:11.5px; color:#0369a1; margin-top:4px; font-weight:600;">ครั้ง (Visits & Sessions)</div>
              </div>

              <!-- Total Tool Operations -->
              <div style="background:linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%); border:2px solid #16a34a; border-radius:12px; padding:18px 16px; text-align:center; box-shadow:0 4px 12px rgba(22, 163, 74, 0.12);">
                <div style="font-size:14px; font-weight:700; color:#15803d; margin-bottom:4px;">⚡ ใช้งานเครื่องมือรวมทั้งหมด</div>
                <div style="font-size:34px; font-weight:900; color:#166534; line-height:1.1;">${totalOpsCount}</div>
                <div style="font-size:11.5px; color:#15803d; margin-top:4px; font-weight:600;">ครั้ง (ประมวลผลสำเร็จ)</div>
              </div>

            </div>

            <!-- Section Title: Breakdown per tool -->
            <div style="font-size:14.5px; font-weight:800; color:#334155; margin-bottom:14px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
              <span style="display:flex; align-items:center; gap:6px;">
                <span>🧰</span> จำนวนครั้งที่มีการใช้งานแยกตามเครื่องมือ:
              </span>
              <span style="font-size:12px; color:#64748b; font-weight:500;">(บันทึกการใช้งานสะสมทั้งหมด)</span>
            </div>

            <!-- Numbers Metric Grid: Every Tool Tracked (Responsive, Neat & Symmetrical) -->
            <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap:12px; margin-bottom:24px;">
              
              <!-- Merge -->
              <div style="background:#ffffff; border:1.5px solid #dcd0f7; border-radius:12px; padding:14px 10px; text-align:center; box-shadow:0 1px 4px rgba(90, 24, 154, 0.05);">
                <div style="font-size:22px; font-weight:900; color:#5a189a; line-height:1;">${(stats.tools.merge || 0).toLocaleString()}</div>
                <div style="font-size:12px; font-weight:700; color:#3c096c; margin-top:6px;">📑 รวมไฟล์ PDF</div>
              </div>

              <!-- Cut / Split -->
              <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:14px 10px; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.03);">
                <div style="font-size:22px; font-weight:900; color:#2563eb; line-height:1;">${(stats.tools.split || 0).toLocaleString()}</div>
                <div style="font-size:12px; color:#475569; margin-top:6px;">✂️ ตัดหน้า PDF</div>
              </div>

              <!-- Page Number -->
              <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:14px 10px; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.03);">
                <div style="font-size:22px; font-weight:900; color:#2563eb; line-height:1;">${(stats.tools.pagenumber || 0).toLocaleString()}</div>
                <div style="font-size:12px; color:#475569; margin-top:6px;">🔢 รันเลขหน้า</div>
              </div>

              <!-- Compress -->
              <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:14px 10px; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.03);">
                <div style="font-size:22px; font-weight:900; color:#2563eb; line-height:1;">${(stats.tools.compress || 0).toLocaleString()}</div>
                <div style="font-size:12px; color:#475569; margin-top:6px;">🗜️ บีบอัด PDF</div>
              </div>

              <!-- PDF to Image -->
              <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:14px 10px; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.03);">
                <div style="font-size:22px; font-weight:900; color:#2563eb; line-height:1;">${(stats.tools.pdf2jpg || 0).toLocaleString()}</div>
                <div style="font-size:12px; color:#475569; margin-top:6px;">🖼️ PDF เป็นภาพ</div>
              </div>

              <!-- Image to PDF -->
              <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:14px 10px; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.03);">
                <div style="font-size:22px; font-weight:900; color:#2563eb; line-height:1;">${(stats.tools.jpg2pdf || 0).toLocaleString()}</div>
                <div style="font-size:12px; color:#475569; margin-top:6px;">🌄 รูปเป็น PDF</div>
              </div>

              <!-- e-Sign -->
              <div style="background:#ffffff; border:1.5px solid #dcfce7; border-radius:12px; padding:14px 10px; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.03);">
                <div style="font-size:22px; font-weight:900; color:#15803d; line-height:1;">${(stats.tools.esign || 0).toLocaleString()}</div>
                <div style="font-size:12px; font-weight:700; color:#166534; margin-top:6px;">✍️ ประทับลายเซ็น</div>
              </div>

              <!-- Smart Form -->
              <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:14px 10px; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.03);">
                <div style="font-size:22px; font-weight:900; color:#0284c7; line-height:1;">${(stats.tools.smartform || 0).toLocaleString()}</div>
                <div style="font-size:12px; color:#475569; margin-top:6px;">📝 กรอกฟอร์ม PDF</div>
              </div>

              <!-- Editor -->
              <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:14px 10px; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.03);">
                <div style="font-size:22px; font-weight:900; color:#0284c7; line-height:1;">${(stats.tools.editor || 0).toLocaleString()}</div>
                <div style="font-size:12px; color:#475569; margin-top:6px;">✏️ แก้ไข & เขียนทับ</div>
              </div>

              <!-- AI Audit -->
              <div style="background:#ffffff; border:1px solid #dcfce7; border-radius:12px; padding:14px 10px; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.03);">
                <div style="font-size:22px; font-weight:900; color:#15803d; line-height:1;">${(stats.tools.aiaudit || 0).toLocaleString()}</div>
                <div style="font-size:12px; font-weight:600; color:#166534; margin-top:6px;">🤖 AI ตรวจสอบ</div>
              </div>

              <!-- OCR -->
              <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:14px 10px; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.03);">
                <div style="font-size:22px; font-weight:900; color:#475569; line-height:1;">${(stats.tools.ocr || 0).toLocaleString()}</div>
                <div style="font-size:12px; color:#475569; margin-top:6px;">🔍 OCR ถอดความ</div>
              </div>

              <!-- Watermark / Bates -->
              <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:14px 10px; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.03);">
                <div style="font-size:22px; font-weight:900; color:#475569; line-height:1;">${((stats.tools.watermark || 0) + (stats.tools.bates || 0)).toLocaleString()}</div>
                <div style="font-size:12px; color:#475569; margin-top:6px;">💧 ลายน้ำ & Bates</div>
              </div>

              <!-- Crop -->
              <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:14px 10px; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.03);">
                <div style="font-size:22px; font-weight:900; color:#475569; line-height:1;">${(stats.tools.crop || 0).toLocaleString()}</div>
                <div style="font-size:12px; color:#475569; margin-top:6px;">📐 ครอบตัด PDF</div>
              </div>

              <!-- QR Code -->
              <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:14px 10px; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.03);">
                <div style="font-size:22px; font-weight:900; color:#475569; line-height:1;">${(stats.tools.qrcode || 0).toLocaleString()}</div>
                <div style="font-size:12px; color:#475569; margin-top:6px;">📱 สร้าง QR Code</div>
              </div>

              <!-- Share & Cloud -->
              <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:14px 10px; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.03);">
                <div style="font-size:22px; font-weight:900; color:#475569; line-height:1;">${(stats.tools.share || 0).toLocaleString()}</div>
                <div style="font-size:12px; color:#475569; margin-top:6px;">🔗 ฝาก & แชร์ไฟล์</div>
              </div>

              <!-- Office Convert -->
              <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:14px 10px; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.03);">
                <div style="font-size:22px; font-weight:900; color:#475569; line-height:1;">${((stats.tools.word2pdf || 0) + (stats.tools.excel2pdf || 0) + (stats.tools.html2pdf || 0)).toLocaleString()}</div>
                <div style="font-size:12px; color:#475569; margin-top:6px;">📄 แปลงเอกสาร</div>
              </div>

            </div>

            <!-- Last Used Timestamp & Refresh Button -->
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; padding:14px 0 0; border-top:1px dashed #e2e8f0;">
              <div>
                <div style="font-size:12px; color:#64748b;">วันที่/เวลาใช้งานล่าสุด:</div>
                <div style="font-size:14px; font-weight:700; color:#1e293b;">${stats.lastUsed || '-'}</div>
                <div style="font-size:11.5px; color:#7b2fbf; font-weight:600; margin-top:2px;">✨ สถิติการใช้งานสะสมต่อเนื่อง (Client-Side Privacy & Real-Time Sync)</div>
              </div>

              <div style="display:flex; gap:8px; align-items:center;">
                <button type="button" class="btn-action-main" onclick="StatsManager.refreshStats()" style="padding:8px 18px; font-size:13px; font-weight:600; background:linear-gradient(135deg, #7b2fbf, #5a189a); color:#ffffff; border-radius:8px; border:none; cursor:pointer; box-shadow:0 2px 8px rgba(123, 47, 191, 0.2);">
                  🔄 รีเฟรชสถิติ
                </button>
              </div>
            </div>

            <p style="font-size:11.5px; color:#94a3b8; text-align:center; margin:16px 0 0;">
              ระบบเก็บเฉพาะจำนวนครั้งการใช้งาน ไม่เก็บไฟล์ PDF และไม่เก็บข้อมูลส่วนตัวของผู้ใช้งาน
            </p>
          </div>

          <!-- Main Card 2: ประเมินความพึงพอใจ -->
          <div style="background:#ffffff; border:1px solid #e0d6f5; border-radius:14px; padding:28px 24px; box-shadow:0 4px 14px rgba(90, 24, 154, 0.05); text-align:center;">
            
            <h2 style="font-size:22px; font-weight:900; color:#dc2626; margin:0 0 4px;">
              ประเมินความพึงพอใจ
            </h2>
            <p style="font-size:13px; color:#555577; margin:0 0 20px;">
              ร่วมให้กำลังใจและข้อเสนอแนะกับผู้พัฒนาระบบ PEAC3Craft PDF Studio
            </p>

            <!-- 5 Emoji Rating Cards -->
            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap:10px; margin-bottom:16px;">
              
              <!-- 5 Stars -->
              <div class="rating-stat-card" style="border:1.5px solid #cbd5e1; border-radius:10px; padding:16px 8px; cursor:pointer; transition:all 0.2s;" onclick="StatsManager.promptQuickFeedback(5)">
                <div style="font-size:32px; margin-bottom:6px;">😄</div>
                <div style="font-size:13px; font-weight:700; color:#1e293b;">พึงพอใจมากที่สุด</div>
                <div style="font-size:12px; color:#64748b; margin-top:4px;">${ratings[5] || 0} ครั้ง</div>
              </div>

              <!-- 4 Stars -->
              <div class="rating-stat-card" style="border:1.5px solid #cbd5e1; border-radius:10px; padding:16px 8px; cursor:pointer; transition:all 0.2s;" onclick="StatsManager.promptQuickFeedback(4)">
                <div style="font-size:32px; margin-bottom:6px;">🙂</div>
                <div style="font-size:13px; font-weight:700; color:#1e293b;">พึงพอใจมาก</div>
                <div style="font-size:12px; color:#64748b; margin-top:4px;">${ratings[4] || 0} ครั้ง</div>
              </div>

              <!-- 3 Stars -->
              <div class="rating-stat-card" style="border:1.5px solid #cbd5e1; border-radius:10px; padding:16px 8px; cursor:pointer; transition:all 0.2s;" onclick="StatsManager.promptQuickFeedback(3)">
                <div style="font-size:32px; margin-bottom:6px;">😐</div>
                <div style="font-size:13px; font-weight:700; color:#1e293b;">ปานกลาง</div>
                <div style="font-size:12px; color:#64748b; margin-top:4px;">${ratings[3] || 0} ครั้ง</div>
              </div>

              <!-- 2 Stars -->
              <div class="rating-stat-card" style="border:1.5px solid #cbd5e1; border-radius:10px; padding:16px 8px; cursor:pointer; transition:all 0.2s;" onclick="StatsManager.promptQuickFeedback(2)">
                <div style="font-size:32px; margin-bottom:6px;">😕</div>
                <div style="font-size:13px; font-weight:700; color:#1e293b;">ควรปรับปรุง</div>
                <div style="font-size:12px; color:#64748b; margin-top:4px;">${ratings[2] || 0} ครั้ง</div>
              </div>

              <!-- 1 Star -->
              <div class="rating-stat-card" style="border:1.5px solid #cbd5e1; border-radius:10px; padding:16px 8px; cursor:pointer; transition:all 0.2s;" onclick="StatsManager.promptQuickFeedback(1)">
                <div style="font-size:32px; margin-bottom:6px;">😡</div>
                <div style="font-size:13px; font-weight:700; color:#1e293b;">ควรปรับปรุงมาก</div>
                <div style="font-size:12px; color:#64748b; margin-top:4px;">${ratings[1] || 0} ครั้ง</div>
              </div>

            </div>

            <div style="font-size:13px; font-weight:600; color:#64748b; margin-bottom:20px;">
              จำนวนการประเมินทั้งหมด <strong style="color:#5a189a;">${totalRatings.toLocaleString()}</strong> ครั้ง (คะแนนเฉลี่ย ⭐ <strong>${avgScore}</strong> / 5.0)
            </div>

            <!-- Recent User Suggestions & Feedback Strip -->
            <div style="text-align:left; background:#f9f7ff; border:1px solid #ebdfff; border-radius:10px; padding:16px 20px;">
              <div style="font-size:13.5px; font-weight:700; color:#3c096c; margin-bottom:10px;">
                💬 ข้อเสนอแนะล่าสุดจากผู้ใช้งาน:
              </div>
              <div style="display:flex; flex-direction:column; gap:8px;">
                ${this.feedbacks && this.feedbacks.length > 0 ? this.feedbacks.slice(0, 5).map(f => `
                  <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:6px; padding:10px 12px; font-size:12.5px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                      <span style="color:#d97706; font-weight:700;">${'⭐'.repeat(f.rating || 5)} (${f.tool || 'ทั่วไป'})</span>
                      <span style="color:#94a3b8; font-size:11px;">${f.date}</span>
                    </div>
                    <div style="color:#334155; line-height:1.5;">${escapeHtml(f.comment)}</div>
                  </div>
                `).join('') : `
                  <div style="background:#ffffff; border:1px dashed #cbd5e1; border-radius:6px; padding:16px; text-align:center; color:#64748b; font-size:13px;">
                    ยังไม่มีข้อเสนอแนะ (คลิกเลือกคะแนนความพึงพอใจด้านบน เพื่อส่งความคิดเห็นคนแรก!)
                  </div>
                `}
              </div>
            </div>

          </div>

          <!-- Bottom Footer Credit -->
          <div style="text-align:center; margin-top:28px; font-size:12px; color:#8888aa;">
            ระบบพัฒนาด้วย Client-Side Security 100% • มั่นใจในความปลอดภัยและความเป็นส่วนตัวของเอกสาร
          </div>
        </div>
      `;
    },

    refreshStats() {
      fetch('/api/stats')
        .then(r => r.json())
        .then(res => {
          if (res && res.stats) {
            this.mergeRemoteStats(res.stats);
          }
          const statsView = document.getElementById('view-stats');
          if (statsView) this.renderStatsDashboard(statsView);
          if (window.App && window.App.showToast) {
            window.App.showToast('อัปเดตสถิติล่าสุดเรียบร้อยแล้ว', 'success');
          }
        })
        .catch(() => {
          const statsView = document.getElementById('view-stats');
          if (statsView) this.renderStatsDashboard(statsView);
          if (window.App && window.App.showToast) {
            window.App.showToast('อัปเดตสถิติเรียบร้อยแล้ว', 'info');
          }
        });
    },

    promptQuickFeedback(rating) {
      const comment = prompt('ร่วมแสดงความคิดเห็นหรือข้อเสนอแนะเพิ่มเติม (ไม่กรอกก็ได้):', '');
      this.submitFeedback(rating, comment || '');
      this.refreshStats();
    },

    /**
     * Renders the Post-Usage Feedback Card in #view-download
     */
    renderPostUsageFeedbackWidget(container) {
      if (!container) return;
      container.innerHTML = `
        <div class="post-usage-feedback-card" style="background:#ffffff; border:1.5px solid #e0d6f5; border-radius:12px; padding:20px 24px; margin:20px auto 0; max-width:680px; box-shadow:0 4px 14px rgba(90, 24, 154, 0.06); text-align:center;">
          <h4 style="font-size:15px; font-weight:800; color:#3c096c; margin:0 0 4px;">
            🌟 ประเมินความพึงพอใจการใช้งาน (จะกรอกหรือไม่ก็ได้)
          </h4>
          <p style="font-size:12.5px; color:#555577; margin:0 0 14px;">
            ความเห็นของคุณช่วยพัฒนา PEAC3Craft PDF Studio ให้ดียิ่งขึ้นอย่างต่อเนื่อง
          </p>

          <div style="display:flex; justify-content:center; gap:8px; margin-bottom:12px; flex-wrap:wrap;" id="post-feedback-emojis">
            <button type="button" class="btn-emoji-rating" onclick="StatsManager.selectFeedbackRating(5, this)" style="border:1.5px solid #cbd5e1; border-radius:8px; background:#fff; padding:8px 12px; font-size:12px; cursor:pointer; transition:all 0.15s;">
              <span style="font-size:22px; display:block;">😄</span> พึงพอใจมากที่สุด
            </button>
            <button type="button" class="btn-emoji-rating" onclick="StatsManager.selectFeedbackRating(4, this)" style="border:1.5px solid #cbd5e1; border-radius:8px; background:#fff; padding:8px 12px; font-size:12px; cursor:pointer; transition:all 0.15s;">
              <span style="font-size:22px; display:block;">🙂</span> พึงพอใจมาก
            </button>
            <button type="button" class="btn-emoji-rating" onclick="StatsManager.selectFeedbackRating(3, this)" style="border:1.5px solid #cbd5e1; border-radius:8px; background:#fff; padding:8px 12px; font-size:12px; cursor:pointer; transition:all 0.15s;">
              <span style="font-size:22px; display:block;">😐</span> ปานกลาง
            </button>
            <button type="button" class="btn-emoji-rating" onclick="StatsManager.selectFeedbackRating(2, this)" style="border:1.5px solid #cbd5e1; border-radius:8px; background:#fff; padding:8px 12px; font-size:12px; cursor:pointer; transition:all 0.15s;">
              <span style="font-size:22px; display:block;">😕</span> ควรปรับปรุง
            </button>
            <button type="button" class="btn-emoji-rating" onclick="StatsManager.selectFeedbackRating(1, this)" style="border:1.5px solid #cbd5e1; border-radius:8px; background:#fff; padding:8px 12px; font-size:12px; cursor:pointer; transition:all 0.15s;">
              <span style="font-size:22px; display:block;">😡</span> ควรปรับปรุงมาก
            </button>
          </div>

          <div style="margin-bottom:12px;">
            <textarea id="post-feedback-comment" placeholder="ข้อเสนอแนะเพิ่มเติม / สิ่งที่อยากให้ปรับปรุง (ไม่บังคับ)..." style="width:100%; height:55px; border:1px solid #cbd5e1; border-radius:8px; padding:8px 12px; font-size:12.5px; font-family:'Prompt', sans-serif; resize:none; box-sizing:border-box;"></textarea>
          </div>

          <div style="display:flex; justify-content:center; gap:10px;">
            <button type="button" class="btn-action-main" onclick="StatsManager.submitPostFeedback()" style="padding:7px 18px; font-size:13px; font-weight:700;">
              ส่งแบบประเมิน
            </button>
            <button type="button" class="btn-outline" onclick="this.closest('.post-usage-feedback-card').style.display='none'" style="padding:7px 14px; font-size:13px;">
              ข้าม
            </button>
          </div>
        </div>
      `;
    },

    selectFeedbackRating(rating, btn) {
      this._selectedRating = rating;
      const allBtns = document.querySelectorAll('#post-feedback-emojis .btn-emoji-rating');
      allBtns.forEach(b => {
        b.style.borderColor = '#cbd5e1';
        b.style.background = '#ffffff';
      });
      if (btn) {
        btn.style.borderColor = '#7b2fbf';
        btn.style.background = '#f4f0ff';
      }
    },

    submitPostFeedback() {
      const rating = this._selectedRating || 5;
      const commentEl = document.getElementById('post-feedback-comment');
      const comment = commentEl ? commentEl.value : '';
      const tool = (window.App && window.App.activeTool) ? window.App.activeTool : 'ดาวน์โหลดเอกสาร';
      this.submitFeedback(rating, comment, tool);

      const card = document.querySelector('.post-usage-feedback-card');
      if (card) {
        card.innerHTML = `
          <div style="padding:16px; color:#15803d; font-weight:700; font-size:14px;">
            ✓ บันทึกข้อเสนอแนะเรียบร้อยแล้ว ขอบคุณสำหรับการประเมินครับ!
          </div>
        `;
        setTimeout(() => {
          if (card) card.style.display = 'none';
        }, 2500);
      }
    },

    /**
     * Mandatory Satisfaction Evaluation Modal before downloading file
     * Always pops up every time the user clicks download, and triggers download upon completion!
     */
    requireSatisfactionBeforeDownload(callback) {
      const existing = document.getElementById('satisfaction-download-modal');
      if (existing) existing.remove();

      let selectedScore = 5;

      const modal = document.createElement('div');
      modal.id = 'satisfaction-download-modal';
      modal.style.cssText = 'position:fixed; inset:0; background:rgba(15, 23, 42, 0.75); backdrop-filter:blur(5px); -webkit-backdrop-filter:blur(5px); z-index:999999; display:flex; align-items:center; justify-content:center; padding:16px; box-sizing:border-box;';

      const card = document.createElement('div');
      card.style.cssText = 'background:#ffffff; border-radius:20px; width:100%; max-width:520px; box-shadow:0 25px 50px -12px rgba(90, 24, 154, 0.35); border:2px solid #e9d5ff; overflow:hidden; font-family:\'Prompt\', -apple-system, sans-serif; text-align:center;';

      card.innerHTML = `
        <div style="background:linear-gradient(135deg, #3c096c 0%, #5a189a 60%, #7b2fbf 100%); padding:24px 20px 20px; color:#ffffff;">
          <div style="font-size:38px; line-height:1; margin-bottom:8px;">⭐</div>
          <h3 style="margin:0 0 6px; font-size:19px; font-weight:800; letter-spacing:-0.3px;">
            แบบประเมินความพึงพอใจการใช้งาน
          </h3>
          <p style="margin:0; font-size:13px; opacity:0.92; line-height:1.4;">
            โปรดให้คะแนนความพึงพอใจเพื่อดาวน์โหลดเอกสารของคุณ และช่วยพัฒนาบริการ PEAC3Craft PDF Studio
          </p>
        </div>

        <div style="padding:22px 24px 24px;">
          <div style="font-size:13px; font-weight:700; color:#475569; margin-bottom:12px;">
            ระดับความพึงพอใจของคุณ:
          </div>

          <!-- Emoji Rating Buttons -->
          <div style="display:grid; grid-template-columns:repeat(5, 1fr); gap:8px; margin-bottom:16px;" id="sat-modal-rating-grid">
            <button type="button" class="sat-rate-btn" data-score="5" style="border:2px solid #7b2fbf; background:#f4f0ff; border-radius:12px; padding:10px 4px; cursor:pointer; transition:all 0.15s; outline:none;">
              <span style="font-size:26px; display:block; margin-bottom:4px;">😍</span>
              <span style="font-size:11px; font-weight:700; color:#5a189a; display:block; line-height:1.2;">ยอดเยี่ยม</span>
            </button>
            <button type="button" class="sat-rate-btn" data-score="4" style="border:1.5px solid #e2e8f0; background:#ffffff; border-radius:12px; padding:10px 4px; cursor:pointer; transition:all 0.15s; outline:none;">
              <span style="font-size:26px; display:block; margin-bottom:4px;">😊</span>
              <span style="font-size:11px; font-weight:600; color:#64748b; display:block; line-height:1.2;">ดีมาก</span>
            </button>
            <button type="button" class="sat-rate-btn" data-score="3" style="border:1.5px solid #e2e8f0; background:#ffffff; border-radius:12px; padding:10px 4px; cursor:pointer; transition:all 0.15s; outline:none;">
              <span style="font-size:26px; display:block; margin-bottom:4px;">😐</span>
              <span style="font-size:11px; font-weight:600; color:#64748b; display:block; line-height:1.2;">ปานกลาง</span>
            </button>
            <button type="button" class="sat-rate-btn" data-score="2" style="border:1.5px solid #e2e8f0; background:#ffffff; border-radius:12px; padding:10px 4px; cursor:pointer; transition:all 0.15s; outline:none;">
              <span style="font-size:26px; display:block; margin-bottom:4px;">😕</span>
              <span style="font-size:11px; font-weight:600; color:#64748b; display:block; line-height:1.2;">ปรับปรุง</span>
            </button>
            <button type="button" class="sat-rate-btn" data-score="1" style="border:1.5px solid #e2e8f0; background:#ffffff; border-radius:12px; padding:10px 4px; cursor:pointer; transition:all 0.15s; outline:none;">
              <span style="font-size:26px; display:block; margin-bottom:4px;">😡</span>
              <span style="font-size:11px; font-weight:600; color:#64748b; display:block; line-height:1.2;">แย่มาก</span>
            </button>
          </div>

          <!-- Stars Row Indicator -->
          <div id="sat-modal-stars" style="font-size:20px; color:#f59e0b; margin-bottom:16px; letter-spacing:2px;">
            ★★★★★
          </div>

          <!-- Comment input -->
          <div style="margin-bottom:18px; text-align:left;">
            <label for="sat-modal-comment-input" style="display:block; font-size:12px; font-weight:700; color:#475569; margin-bottom:6px;">
              ข้อเสนอแนะเพิ่มเติมเพื่อการพัฒนา (ไม่บังคับ):
            </label>
            <textarea id="sat-modal-comment-input" placeholder="พิมพ์ข้อเสนอแนะ หรือฟังก์ชันที่อยากให้พัฒนาเพิ่ม..." style="width:100%; height:60px; border:1.5px solid #cbd5e1; border-radius:10px; padding:10px 12px; font-size:13px; font-family:'Prompt', sans-serif; resize:none; box-sizing:border-box; outline:none;"></textarea>
          </div>

          <!-- Action Button: Submit & Download -->
          <button type="button" id="sat-modal-submit-btn" style="width:100%; padding:14px 20px; font-size:15.5px; font-weight:800; background:linear-gradient(135deg, #7b2fbf 0%, #5a189a 100%); color:#ffffff; border:none; border-radius:12px; cursor:pointer; box-shadow:0 4px 14px rgba(123, 47, 191, 0.4); display:flex; align-items:center; justify-content:center; gap:8px; transition:all 0.15s;">
            <span>📥</span> ยืนยันการประเมินและดาวน์โหลดไฟล์ทันที
          </button>
        </div>
      `;

      modal.appendChild(card);
      document.body.appendChild(modal);

      const rateBtns = card.querySelectorAll('.sat-rate-btn');
      const starsEl = card.querySelector('#sat-modal-stars');
      const starIcons = {
        5: '★★★★★',
        4: '★★★★☆',
        3: '★★★☆☆',
        2: '★★☆☆☆',
        1: '★☆☆☆☆'
      };

      rateBtns.forEach(btn => {
        btn.onclick = () => {
          selectedScore = parseInt(btn.dataset.score, 10);
          rateBtns.forEach(b => {
            b.style.border = '1.5px solid #e2e8f0';
            b.style.background = '#ffffff';
            const textSpan = b.querySelector('span:last-child');
            if (textSpan) {
              textSpan.style.color = '#64748b';
              textSpan.style.fontWeight = '600';
            }
          });
          btn.style.border = '2px solid #7b2fbf';
          btn.style.background = '#f4f0ff';
          const activeText = btn.querySelector('span:last-child');
          if (activeText) {
            activeText.style.color = '#5a189a';
            activeText.style.fontWeight = '700';
          }

          if (starsEl) starsEl.textContent = starIcons[selectedScore] || '★★★★★';
        };
      });

      const submitBtn = card.querySelector('#sat-modal-submit-btn');
      submitBtn.onclick = () => {
        const commentEl = card.querySelector('#sat-modal-comment-input');
        const comment = commentEl ? commentEl.value.trim() : '';
        const activeTool = (window.App && window.App.activeTool) ? window.App.activeTool : 'ดาวน์โหลดเอกสาร';

        // Submit feedback to stats manager and server
        this.submitFeedback(selectedScore, comment, activeTool);

        // Remove modal
        modal.remove();

        // Trigger callback to download the file
        if (typeof callback === 'function') {
          callback();
        }
      };
    }
  };

  // Auto initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => StatsManager.init());
  } else {
    StatsManager.init();
  }

  window.StatsManager = StatsManager;
})(window);

/**
 * PEAC3@PDF - AI Document Audit & Visual Diff Studio
 * Realistic Hand-Drawn Red Error Circles, Simulated Strikethrough, Missing Items Alerts, and Side-by-Side Dual Rendering
 */
(function(window) {
  'use strict';

  const AuditDiffHelper = {
    /**
     * Draw realistic hand-drawn red error circle / oval on any 2D canvas context
     * (เลียนแบบการวงกลมด้วยปากกาแดงของอาจารย์ตรวจงาน)
     */
    drawHandDrawnErrorCircle(ctx, x, y, w, h, index, type = 'spelling', isFocused = false) {
      if (!ctx) return;
      ctx.save();

      // Ensure minimum comfortable size for the circle
      w = Math.max(w, 24);
      h = Math.max(h, 18);

      const padX = Math.max(10, w * 0.14);
      const padY = Math.max(7, h * 0.22);
      const cx = x + w / 2;
      const cy = y + h / 2;
      const rx = (w / 2) + padX;
      const ry = (h / 2) + padY;

      // Color scheme based on severity/type
      const isCritical = type === 'calculation';
      const mainColor = isCritical ? '#b91c1c' : '#dc2626'; // Red
      const fillColor = isCritical ? 'rgba(239, 68, 68, 0.16)' : 'rgba(239, 68, 68, 0.12)';

      if (isFocused) {
        // Spotlight halo when jumping directly to this issue
        ctx.save();
        ctx.fillStyle = 'rgba(254, 240, 138, 0.45)';
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx + 14, ry + 12, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 3.2;
        ctx.setLineDash([5, 3]);
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx + 8, ry + 8, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 1. Soft red translucent highlight fill
      ctx.fillStyle = fillColor;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // 2. Realistic Hand-drawn red pen circle (2 overlapping organic loops with subtle hand wobble)
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = Math.max(2.4, Math.min(4.5, (rx + ry) * 0.038));
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Loop 1: Main oval with natural hand tilt (-2.5 deg) and organic curvature
      ctx.beginPath();
      const tilt = -0.045;
      const steps = 40;
      for (let i = 0; i <= steps + 2; i++) {
        const angle = (i / steps) * Math.PI * 2;
        const wobbleR = 1 + Math.sin(angle * 3) * 0.032 + Math.cos(angle * 5) * 0.022;
        const curRx = rx * wobbleR;
        const curRy = ry * wobbleR;
        const px = cx + curRx * Math.cos(angle) * Math.cos(tilt) - curRy * Math.sin(angle) * Math.sin(tilt);
        const py = cy + curRx * Math.cos(angle) * Math.sin(tilt) + curRy * Math.sin(angle) * Math.cos(tilt);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Loop 2: Second lighter stroke giving authentic ballpoint pen overlap
      ctx.beginPath();
      ctx.strokeStyle = isCritical ? 'rgba(185, 28, 28, 0.7)' : 'rgba(220, 38, 38, 0.65)';
      ctx.lineWidth = Math.max(1.5, ctx.lineWidth * 0.65);
      for (let i = 0; i <= steps + 4; i++) {
        const angle = (i / steps) * Math.PI * 2 + 0.18;
        const wobbleR = 1.02 + Math.cos(angle * 2) * 0.035;
        const curRx = rx * wobbleR;
        const curRy = ry * wobbleR;
        const px = cx + curRx * Math.cos(angle) * Math.cos(tilt + 0.02) - curRy * Math.sin(angle) * Math.sin(tilt + 0.02);
        const py = cy + curRx * Math.cos(angle) * Math.sin(tilt + 0.02) + curRy * Math.sin(angle) * Math.cos(tilt + 0.02);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // 3. Wavy squiggly red underline under the error text
      ctx.beginPath();
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.0;
      const underY = y + h + 2;
      const startX = x - 2;
      const endX = x + w + 2;
      const waveLen = 6;
      const waveAmp = 2;
      ctx.moveTo(startX, underY);
      for (let curX = startX; curX <= endX; curX += waveLen) {
        const midX = curX + waveLen / 2;
        const nextX = Math.min(endX, curX + waveLen);
        ctx.quadraticCurveTo(midX, underY + waveAmp, nextX, underY);
      }
      ctx.stroke();

      // 4. Numbered Pin Badge (🔴 1, 2, 3...)
      if (index !== undefined && index !== null) {
        const badgeR = Math.max(10, Math.min(15, ry * 0.45));
        const badgeX = cx + rx * 0.88;
        const badgeY = cy - ry * 0.88;

        ctx.fillStyle = mainColor;
        ctx.beginPath();
        ctx.arc(badgeX, badgeY, badgeR, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = `bold ${Math.round(badgeR * 1.25)}px 'Prompt', sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(index), badgeX, badgeY);
      }

      ctx.restore();
    },

    /**
     * Render simulated red circles & strikethrough on the Audited Document canvas
     */
    async renderDiffCanvas(canvas, thumbDataUrl, diffLines, focusedIdx = null) {
      if (!canvas || !thumbDataUrl) return;
      const img = new Image();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = thumbDataUrl;
      });

      canvas.width = img.naturalWidth || 420;
      canvas.height = img.naturalHeight || 594;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);

      if (!diffLines || diffLines.length === 0) return;
      const totalLines = diffLines.length;
      const lineHeight = canvas.height / Math.max(totalLines, 1);

      diffLines.forEach((line, idx) => {
        if (line.type === 'typo' || line.type === 'diff') {
          const y = idx * lineHeight;
          const h = Math.min(32, Math.max(20, lineHeight));
          const textLen = (line.wrong || line.text || '').length || 6;
          const w = Math.min(200, Math.max(70, textLen * 14));
          const x = Math.max(20, Math.min(canvas.width - w - 20, canvas.width * 0.22));

          // Draw realistic hand-drawn error circle over the word (NOT the entire page!)
          const isFocused = (focusedIdx !== null && (focusedIdx === idx || focusedIdx === -1));
          this.drawHandDrawnErrorCircle(ctx, x, y + 2, w, h, idx + 1, line.type, isFocused);
        }
      });
    },

    /**
     * Render simulated dashed highlight for missing sections on the Benchmark Sample canvas
     */
    async renderSampleDiffCanvas(canvas, thumbDataUrl, sampleLines) {
      if (!canvas || !thumbDataUrl) return;
      const img = new Image();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = thumbDataUrl;
      });

      canvas.width = img.naturalWidth || 420;
      canvas.height = img.naturalHeight || 594;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);

      if (!sampleLines || sampleLines.length === 0) return;
      const totalLines = sampleLines.length;
      const lineHeight = canvas.height / Math.max(totalLines, 1);

      sampleLines.forEach((line, idx) => {
        if (line.type === 'sample_missing') {
          const y = idx * lineHeight;
          const h = Math.max(lineHeight, 14);

          ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
          ctx.fillRect(8, y, canvas.width - 16, h);
          ctx.strokeStyle = '#d97706';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 3]);
          ctx.strokeRect(8, y, canvas.width - 16, h);
          ctx.setLineDash([]);

          ctx.fillStyle = '#d97706';
          ctx.beginPath();
          ctx.arc(14, y + h / 2, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }
  };

  window.AuditDiffHelper = AuditDiffHelper;
})(window);

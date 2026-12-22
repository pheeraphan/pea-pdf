/**
 * PEAC3@PDF - Interactive High-Resolution Zoom Preview Controller
 * Smooth Mouse-Wheel Zooming, Grab-to-Pan, Touch Pinch, and Zoom Control Buttons
 */
(function(window) {
  'use strict';

  const ZoomPreviewHelper = {
    state: {
      scale: 1.0,
      isPanning: false,
      startX: 0,
      startY: 0,
      translateX: 0,
      translateY: 0
    },

    init() {
      const wrapper = document.getElementById('zoompreview-canvas-wrapper');
      const canvas = document.getElementById('zoompreview-canvas');
      if (!wrapper || !canvas || wrapper._enhancedBound) return;
      wrapper._enhancedBound = true;

      // Mouse Wheel Zoom
      wrapper.addEventListener('wheel', (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.15 : 0.87;
        this.applyZoom(this.state.scale * factor, e.clientX, e.clientY);
      }, { passive: false });

      // Mouse Drag-to-Pan when zoomed in
      wrapper.addEventListener('mousedown', (e) => {
        if (this.state.scale <= 1.05) return;
        this.state.isPanning = true;
        this.state.startX = e.clientX - this.state.translateX;
        this.state.startY = e.clientY - this.state.translateY;
        wrapper.style.cursor = 'grabbing';
      });

      window.addEventListener('mousemove', (e) => {
        if (!this.state.isPanning) return;
        this.state.translateX = e.clientX - this.state.startX;
        this.state.translateY = e.clientY - this.state.startY;
        this.updateTransform();
      });

      window.addEventListener('mouseup', () => {
        if (this.state.isPanning) {
          this.state.isPanning = false;
          wrapper.style.cursor = this.state.scale > 1.05 ? 'grab' : 'zoom-in';
        }
      });
    },

    applyZoom(newScale) {
      this.state.scale = Math.min(5.0, Math.max(0.4, newScale));
      if (this.state.scale <= 1.05) {
        this.state.translateX = 0;
        this.state.translateY = 0;
      }
      this.updateTransform();
    },

    updateTransform() {
      const canvas = document.getElementById('zoompreview-canvas');
      const wrapper = document.getElementById('zoompreview-canvas-wrapper');
      if (!canvas) return;

      canvas.style.transform = `translate(${this.state.translateX}px, ${this.state.translateY}px) scale(${this.state.scale})`;
      canvas.style.transformOrigin = 'center center';
      canvas.style.transition = this.state.isPanning ? 'none' : 'transform 0.1s ease';

      if (wrapper) {
        wrapper.style.cursor = this.state.scale > 1.05 ? (this.state.isPanning ? 'grabbing' : 'grab') : 'zoom-in';
      }

      const percentEl = document.getElementById('zoompreview-scale-percent');
      if (percentEl) {
        percentEl.textContent = `${Math.round(this.state.scale * 100)}%`;
      }
    },

    zoomIn() {
      this.applyZoom(this.state.scale * 1.25);
    },

    zoomOut() {
      this.applyZoom(this.state.scale / 1.25);
    },

    zoomReset() {
      this.state.scale = 1.0;
      this.state.translateX = 0;
      this.state.translateY = 0;
      this.updateTransform();
    }
  };

  window.ZoomPreviewHelper = ZoomPreviewHelper;
})(window);

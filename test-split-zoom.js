const { spawn } = require('child_process');
const path = require('path');
const os = require('os');
const fs = require('fs');

async function testSplitAndZoom() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const tmpDir = path.join(os.tmpdir(), 'chrome-test-' + Date.now());
  fs.mkdirSync(tmpDir, { recursive: true });

  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9222',
    `--user-data-dir=${tmpDir}`,
    '--disable-gpu',
    '--no-sandbox',
    'http://localhost:3000'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const listRes = await fetch('http://127.0.0.1:9222/json');
    const tabs = await listRes.json();
    const pageTab = tabs.find(t => t.type === 'page' || t.url.includes('3000')) || tabs[0];
    const wsUrl = pageTab.webSocketDebuggerUrl;

    const ws = new WebSocket(wsUrl);
    let id = 1;
    const callbacks = new Map();

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.method === 'Runtime.consoleAPICalled') {
        console.log(`[CONSOLE ${msg.params.type}]`, msg.params.args.map(a => a.value || a.description || JSON.stringify(a)).join(' '));
      }
      if (msg.id && callbacks.has(msg.id)) {
        callbacks.get(msg.id)(msg.result);
        callbacks.delete(msg.id);
      }
    };

    await new Promise(resolve => ws.onopen = resolve);

    function send(method, params = {}) {
      return new Promise((resolve) => {
        const msgId = id++;
        callbacks.set(msgId, resolve);
        ws.send(JSON.stringify({ id: msgId, method, params }));
      });
    }

    await send('Runtime.enable');
    await send('Page.enable');
    await new Promise(r => setTimeout(r, 1000));

    console.log('--- STARTING COMPREHENSIVE SPLIT & ZOOM TEST ---');

    const testRes = await send('Runtime.evaluate', {
      expression: `
        (async () => {
          try {
            // 1. Open Split tool
            App.openTool('split');

            // 2. Create a 5-page PDF with clear content
            const { PDFDocument, rgb, StandardFonts } = window.PDFLib;
            const pdfDoc = await PDFDocument.create();
            const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

            for (let i = 1; i <= 5; i++) {
              const p = pdfDoc.addPage([595, 842]);
              p.drawText('PEA DOCUMENT PAGE ' + i, { x: 50, y: 780, size: 24, font, color: rgb(0.35, 0.09, 0.6) });
              p.drawRectangle({ x: 50, y: 700, width: 495, height: 40, color: rgb(0.9, 0.9 + (i*0.01), 0.95) });
              p.drawText('Sample text on page ' + i + ' of 5', { x: 60, y: 715, size: 14, font, color: rgb(0.2, 0.2, 0.2) });
            }
            const pdfBytes = await pdfDoc.save();
            const file = new File([pdfBytes], '99. รหัสศูนย์ต้นทุน.pdf', { type: 'application/pdf' });

            // 3. Upload file
            await App.handleFilesAdded([file]);

            // Wait 2 seconds for pre-rendering
            await new Promise(r => setTimeout(r, 2000));

            const initialRangeCardsCount = document.querySelectorAll('.range-visual-card').length;
            const initialSidebarRanges = document.querySelectorAll('.range-item-box').length;

            // 4. Test Add Range button
            App.addSplitRange();
            App.updateSplitRange(0, 'from', 1);
            App.updateSplitRange(0, 'to', 2);
            App.updateSplitRange(1, 'from', 3);
            App.updateSplitRange(1, 'to', 5);

            const updatedRangeCardsCount = document.querySelectorAll('.range-visual-card').length;

            // 5. Test Zoom Preview Lightbox
            console.log('Opening zoom preview for page 3...');
            await App.openZoomPreview(0, 3);
            await new Promise(r => setTimeout(r, 500));

            const zoomModal = document.getElementById('zoompreview');
            const zoomVisible = (zoomModal.style.display !== 'none');
            const zoomTitle = document.getElementById('zoompreview-title').textContent;
            const zoomPageInfo = document.getElementById('zoompreview-page-info').textContent;
            const zoomCanvas = document.getElementById('zoompreview-canvas');
            const zoomCanvasWidth = zoomCanvas.width;
            const zoomCanvasHeight = zoomCanvas.height;

            // Test zoom navigation
            App.changeZoomPage(1); // Go to page 4
            await new Promise(r => setTimeout(r, 500));
            const zoomTitlePage4 = document.getElementById('zoompreview-title').textContent;

            // Close zoom
            App.closeZoomPreview();
            const zoomClosed = (zoomModal.style.display === 'none');

            // 6. Test Switch Tab to 'extract' (หน้า)
            App.setSplitTab('extract');
            const extractCardsCount = document.querySelectorAll('.extract-page-card').length;

            // 7. Test Select Pages
            App.setSplitExtractMode('select');
            App.splitState.selectedPages.clear();
            App.toggleExtractPage(1);
            App.toggleExtractPage(3);
            App.toggleExtractPage(5);

            const selectedExtractCards = document.querySelectorAll('.extract-page-card.selected').length;
            const extractInputVal = App.splitState.extractPagesInput;

            // 8. Test Split Execution (Ranges)
            const rangeConfig = {
              mode: 'ranges',
              ranges: [{ from: 1, to: 2 }, { from: 3, to: 5 }],
              mergeAfter: false
            };
            const splitResults = await PDFEngine.splitPDF(file, rangeConfig);

            // 9. Test Split Execution (Merge ranges into one)
            const mergeConfig = {
              mode: 'ranges',
              ranges: [{ from: 1, to: 2 }, { from: 4, to: 5 }],
              mergeAfter: true
            };
            const mergeResults = await PDFEngine.splitPDF(file, mergeConfig);

            return {
              success: true,
              totalPages: App.files[0].totalPages,
              initialRangeCardsCount,
              initialSidebarRanges,
              updatedRangeCardsCount,
              zoomTest: {
                zoomVisible,
                zoomTitle,
                zoomPageInfo,
                zoomCanvasWidth,
                zoomCanvasHeight,
                zoomTitlePage4,
                zoomClosed
              },
              extractTabTest: {
                extractCardsCount,
                selectedExtractCards,
                extractInputVal
              },
              splitExecutionTest: {
                splitFilesCount: splitResults.length,
                splitFileNames: splitResults.map(r => r.filename),
                mergeFilesCount: mergeResults.length,
                mergeFileName: mergeResults[0]?.filename
              }
            };
          } catch (e) {
            console.error('Test error:', e);
            return { error: e.message, stack: e.stack };
          }
        })()
      `,
      awaitPromise: true,
      returnByValue: true
    });

    console.log('\nTEST RESULT SUMMARY:');
    console.log(JSON.stringify(testRes.result.value, null, 2));

  } finally {
    chrome.kill();
  }
}

testSplitAndZoom();

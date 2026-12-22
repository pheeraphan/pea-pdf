const { execSync } = require('child_process');
const fs = require('fs');

const testHtml = `
<!DOCTYPE html>
<html>
<head>
  <script src="/js/vendor/pdf-lib.min.js"></script>
  <script src="/js/vendor/pdf.min.js"></script>
  <script src="/js/pdf-engine.js"></script>
</head>
<body>
  <div id="output">Running...</div>
  <script>
    function log(msg) {
      console.log(msg);
      fetch('/api/log?msg=' + encodeURIComponent(msg)).catch(()=>{});
    }

    window.onerror = function(msg, url, line, col, err) {
      log('WINDOW_ERROR: ' + msg + ' at ' + line + ':' + col);
    };

    window.onunhandledrejection = function(e) {
      log('UNHANDLED_REJECTION: ' + (e.reason ? e.reason.message || e.reason : 'unknown'));
    };

    async function runTest() {
      try {
        log('STEP 1: Starting test');
        log('STEP 2: PDFLib is ' + typeof PDFLib);
        log('STEP 3: pdfjsLib is ' + typeof pdfjsLib);
        log('STEP 4: workerSrc is ' + (window.pdfjsLib ? window.pdfjsLib.GlobalWorkerOptions.workerSrc : 'none'));

        const doc = await PDFLib.PDFDocument.create();
        const page = doc.addPage([300, 400]);
        page.drawText('Test Real Content');
        const bytes = await doc.save();
        const file = new File([bytes], 'test.pdf', { type: 'application/pdf' });

        log('STEP 5: Calling renderPageThumbnail...');
        const res = await PDFEngine.renderPageThumbnail(file);
        log('STEP 6: Completed! DataURL length: ' + (res && res.dataUrl ? res.dataUrl.length : 0));
        log('STEP 7: Total pages: ' + (res ? res.totalPages : 0));
        document.getElementById('output').textContent = 'DONE: ' + (res && res.dataUrl ? res.dataUrl.length : 0);
      } catch (e) {
        log('STEP_CATCH_ERROR: ' + e.message + ' | ' + e.stack);
        document.getElementById('output').textContent = 'ERROR: ' + e.message;
      }
    }
    runTest();
  </script>
</body>
</html>
`;

fs.writeFileSync('public/test-render.html', testHtml);
console.log('test-render.html updated with logger');

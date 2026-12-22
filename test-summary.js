const { spawn } = require('child_process');

async function testSummary() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9237',
    '--no-sandbox',
    '--disable-gpu',
    'http://localhost:3000'
  ]);

  await new Promise(r => setTimeout(r, 4000));

  try {
    const listRes = await fetch('http://127.0.0.1:9237/json');
    const tabs = await listRes.json();
    const pageTab = tabs.find(t => t.url.includes('localhost:3000')) || tabs[0];
    const wsUrl = pageTab.webSocketDebuggerUrl;

    const ws = new WebSocket(wsUrl);
    let id = 1;
    const callbacks = new Map();

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && callbacks.has(msg.id)) {
        callbacks.get(msg.id)(msg.result);
        callbacks.delete(msg.id);
      }
    };

    await new Promise(r => ws.onopen = r);

    function send(method, params = {}) {
      return new Promise((resolve) => {
        const msgId = id++;
        callbacks.set(msgId, resolve);
        ws.send(JSON.stringify({ id: msgId, method, params }));
      });
    }

    const test = await send('Runtime.evaluate', {
      expression: `
        (async () => {
          App.openTool('aipdf');

          const { PDFDocument } = PDFLib;
          const pdfDoc = await PDFDocument.create();
          const page = pdfDoc.addPage([500, 500]);
          page.drawText('PEA Nakhon Pathom Substation 13 Project Report', { x: 50, y: 400, size: 14 });
          page.drawText('Contact supervisor 081-944-2735 นายประพันธ์ พรหมณกูล', { x: 50, y: 350, size: 12 });
          const bytes = await pdfDoc.save();
          const file = new File([bytes], 'report.pdf', { type: 'application/pdf' });

          await App.initAIPdfMode(file);

          const input = document.getElementById('aipdf-chat-input');
          input.value = 'เอกสารนี้บอกอะไรบ้าง';
          await App.sendAIPdfMessage();
          await new Promise(r => setTimeout(r, 600));

          const bubbles = Array.from(document.querySelectorAll('.chat-bubble--ai')).map(b => b.innerText);
          return bubbles[bubbles.length - 1];
        })()
      `,
      awaitPromise: true,
      returnByValue: true
    });

    console.log('Result:\n', test.result.value);

  } finally {
    chrome.kill();
  }
}

testSummary();

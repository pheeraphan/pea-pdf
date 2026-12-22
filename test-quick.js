const { spawn } = require('child_process');

async function testQuick() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9236',
    '--no-sandbox',
    '--disable-gpu',
    'http://localhost:3000'
  ]);

  await new Promise(r => setTimeout(r, 4000));

  try {
    const listRes = await fetch('http://127.0.0.1:9236/json');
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
          page.drawText('PEA Report Substation', { x: 50, y: 400, size: 14 });
          const bytes = await pdfDoc.save();
          const file = new File([bytes], 'report.pdf', { type: 'application/pdf' });

          await App.initAIPdfMode(file);

          const input = document.getElementById('aipdf-chat-input');
          input.value = 'สวัสดี';
          await App.sendAIPdfMessage();
          await new Promise(r => setTimeout(r, 600));

          const bubbles = Array.from(document.querySelectorAll('.chat-bubble--ai')).map(b => b.innerText);
          return {
            bubbles,
            count: bubbles.length
          };
        })()
      `,
      awaitPromise: true,
      returnByValue: true
    });

    console.log('Result:', JSON.stringify(test.result.value, null, 2));

  } finally {
    chrome.kill();
  }
}

testQuick();

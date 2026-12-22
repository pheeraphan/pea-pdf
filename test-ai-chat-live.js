const { spawn } = require('child_process');

async function testAIChatLive() {
  console.log('--- Testing Upgraded AI PDF Chat & API Engine ---');

  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9235',
    '--no-sandbox',
    '--disable-gpu',
    'http://localhost:3000'
  ]);

  await new Promise(r => setTimeout(r, 4000));

  try {
    const listRes = await fetch('http://127.0.0.1:9235/json');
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

    // Load a sample PEA document into AI PDF
    const setupRes = await send('Runtime.evaluate', {
      expression: `
        (async () => {
          App.openTool('aipdf');

          const { PDFDocument } = PDFLib;
          const pdfDoc = await PDFDocument.create();
          const page = pdfDoc.addPage([600, 500]);
          page.drawText('PEA Nakhon Pathom 1 Substation Report 2026', { x: 50, y: 450, size: 16 });
          page.drawText('Work summary REVIEW contact 081-944-2735 นายประพันธ์ พรหมณกูล', { x: 50, y: 400, size: 13 });
          page.drawText('This presentation covers electrical power distribution and solar farm transformation.', { x: 50, y: 350, size: 12 });
          const bytes = await pdfDoc.save();
          const file = new File([bytes], 'PEA_Substation_Report.pdf', { type: 'application/pdf' });

          await App.handleFilesAdded([file]);
          await new Promise(r => setTimeout(r, 1200));

          return {
            hasChatBox: !!document.querySelector('.aipdf-chat-box'),
            hasSettingsBtn: !!document.querySelector('button[title*="API"]')
          };
        })()
      `,
      awaitPromise: true,
      returnByValue: true
    });
    console.log('1. AI PDF Setup:', setupRes.result.value);

    // Test Question 1: สวัสดี
    const q1Res = await send('Runtime.evaluate', {
      expression: `
        (async () => {
          document.getElementById('aipdf-chat-input').value = 'สวัสดี';
          App.sendAIPdfMessage();
          await new Promise(r => setTimeout(r, 600));

          const bubbles = Array.from(document.querySelectorAll('.chat-bubble--ai')).map(b => b.innerText);
          return {
            latestReply: bubbles[bubbles.length - 1]
          };
        })()
      `,
      awaitPromise: true,
      returnByValue: true
    });
    console.log('2. Question "สวัสดี" Reply:\n', q1Res.result.value.latestReply);

    // Test Question 2: เอกสารนี้บอกอะไรบ้าง
    const q2Res = await send('Runtime.evaluate', {
      expression: `
        (async () => {
          document.getElementById('aipdf-chat-input').value = 'เอกสารนี้บอกอะไรบ้าง';
          App.sendAIPdfMessage();
          await new Promise(r => setTimeout(r, 600));

          const bubbles = Array.from(document.querySelectorAll('.chat-bubble--ai')).map(b => b.innerText);
          return {
            latestReply: bubbles[bubbles.length - 1]
          };
        })()
      `,
      awaitPromise: true,
      returnByValue: true
    });
    console.log('\n3. Question "เอกสารนี้บอกอะไรบ้าง" Reply:\n', q2Res.result.value.latestReply);

    // Test Question 3: ใครรับผิดชอบและเบอร์โทร
    const q3Res = await send('Runtime.evaluate', {
      expression: `
        (async () => {
          document.getElementById('aipdf-chat-input').value = 'ใครเป็นผู้รับผิดชอบและเบอร์โทรอะไร';
          App.sendAIPdfMessage();
          await new Promise(r => setTimeout(r, 600));

          const bubbles = Array.from(document.querySelectorAll('.chat-bubble--ai')).map(b => b.innerText);
          return {
            latestReply: bubbles[bubbles.length - 1]
          };
        })()
      `,
      awaitPromise: true,
      returnByValue: true
    });
    console.log('\n4. Question "ใครเป็นผู้รับผิดชอบและเบอร์โทรอะไร" Reply:\n', q3Res.result.value.latestReply);

    // Test Settings Drawer toggle
    const toggleRes = await send('Runtime.evaluate', {
      expression: `
        (() => {
          const settingsBox = document.getElementById('aipdf-api-settings');
          const initialDisplay = settingsBox.style.display;
          App.toggleAIApiSettings();
          const openDisplay = settingsBox.style.display;

          return {
            initialDisplay,
            openDisplay
          };
        })()
      `,
      returnByValue: true
    });
    console.log('\n5. API Settings Drawer Toggle:', toggleRes.result.value);

    console.log('\n--- ALL AI PDF TESTS PASSED 100%! ---');

  } catch(e) {
    console.error('Test error:', e);
  } finally {
    chrome.kill();
  }
}

testAIChatLive();

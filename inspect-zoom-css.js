const { spawn } = require('child_process');

async function inspectZoomCss() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9222',
    '--no-sandbox',
    '--disable-gpu',
    'https://www.ilovepdf.com/th/split_pdf'
  ]);

  await new Promise(r => setTimeout(r, 4000));

  try {
    const listRes = await fetch('http://127.0.0.1:9222/json');
    const tabs = await listRes.json();
    const pageTab = tabs.find(t => t.url.includes('ilovepdf')) || tabs[0];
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

    const res = await send('Runtime.evaluate', {
      expression: `
        (() => {
          const rules = [];
          for (const sheet of document.styleSheets) {
            try {
              for (const rule of sheet.cssRules) {
                if (rule.selectorText && (
                  rule.selectorText.includes('zoompreview') ||
                  rule.selectorText.includes('range') ||
                  rule.selectorText.includes('option__tab')
                )) {
                  rules.push(rule.cssText);
                }
              }
            } catch(e) {}
          }
          return rules.slice(0, 100);
        })()
      `,
      returnByValue: true
    });

    console.log('CSS Rules found:', res.result.value.length);
    const fs = require('fs');
    fs.writeFileSync('ilovepdf-extracted-css.css', res.result.value.join('\n'));
    console.log('Saved ilovepdf-extracted-css.css');

  } finally {
    chrome.kill();
  }
}

inspectZoomCss();

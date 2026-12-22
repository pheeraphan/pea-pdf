const { spawn } = require('child_process');

async function inspectEditor() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9231',
    '--no-sandbox',
    '--disable-gpu',
    'https://smallpdf.com/th/edit-pdf#r=annotate'
  ]);

  await new Promise(r => setTimeout(r, 6000));

  try {
    const listRes = await fetch('http://127.0.0.1:9231/json');
    const tabs = await listRes.json();
    const pageTab = tabs.find(t => t.url.includes('smallpdf')) || tabs[0];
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

    const data = await send('Runtime.evaluate', {
      expression: `
        (() => {
          // Check toolbar buttons, structure, classes
          const toolbarItems = [];
          document.querySelectorAll('button, [role="button"], [class*="tool"], [class*="button"]').forEach(btn => {
            const text = btn.innerText.trim();
            const title = btn.getAttribute('title') || btn.getAttribute('aria-label') || '';
            const svg = btn.querySelector('svg');
            if (text || title) {
              toolbarItems.push({
                text,
                title,
                hasSvg: !!svg,
                className: btn.className
              });
            }
          });

          return {
            title: document.title,
            url: window.location.href,
            toolbarItems: toolbarItems.slice(0, 50)
          };
        })()
      `,
      returnByValue: true
    });

    console.log('Result:', JSON.stringify(data.result.value, null, 2));

  } catch(e) {
    console.error('Error:', e);
  } finally {
    chrome.kill();
  }
}

inspectEditor();

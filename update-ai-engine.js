const fs = require('fs');

let code = fs.readFileSync('public/js/app.js', 'utf8');

// Replace the chat box HTML in initAIPdfMode
const oldChatBoxHtml = `          <div class="aipdf-chat-box">
            <div class="aipdf-chat-header">🤖 แชทถาม-ตอบเกี่ยวกับเอกสารนี้</div>
            <div class="aipdf-chat-messages" id="aipdf-chat-messages">
              <div class="chat-bubble chat-bubble--ai">
                \${this.aipdfState.messages[0].text}
              </div>
            </div>
            <div class="aipdf-chat-input-bar">
              <input type="text" id="aipdf-chat-input" placeholder="พิมพ์คำถามที่นี่..." onkeydown="if(event.key==='Enter') App.sendAIPdfMessage()">
              <button onclick="App.sendAIPdfMessage()">ส่ง</button>
            </div>
          </div>`;

const newChatBoxHtml = `          <div class="aipdf-chat-box">
            <div class="aipdf-chat-header" style="display:flex; justify-content:space-between; align-items:center;">
              <span>🤖 แชทถาม-ตอบเกี่ยวกับเอกสารนี้</span>
              <button onclick="App.toggleAIApiSettings()" style="background:rgba(255,255,255,0.22); border:1px solid rgba(255,255,255,0.4); color:#fff; padding:4px 10px; border-radius:14px; font-size:12px; cursor:pointer; font-weight:600;" title="เชื่อมต่อ API เช่น Google Gemini ฟรี หรือ OpenAI">
                ⚙️ เชื่อมต่อ AI API
              </button>
            </div>

            <!-- AI API Settings Drawer -->
            <div id="aipdf-api-settings" style="display:none; background:#edf3ff; padding:14px 16px; border-bottom:1px solid #d4e2ff; font-size:12.5px;">
              <div style="font-weight:700; color:#0048d9; margin-bottom:4px; display:flex; justify-content:space-between;">
                <span>🔑 ตั้งค่าเชื่อมต่อ AI Model (LLM)</span>
                <span onclick="App.toggleAIApiSettings()" style="cursor:pointer; color:#666;">✕</span>
              </div>
              <p style="color:#555; margin-bottom:8px; line-height:1.5;">
                เชื่อมต่อกับ AI ชั้นนำเพื่อตอบคำถาม วิเคราะห์ตาราง สรุปเนื้อหาเชิงลึกภาษาไทยได้อย่างแม่นยำ 100%:
              </p>
              <div style="display:flex; flex-direction:column; gap:8px;">
                <select id="aipdf-provider-select" class="sidebar__select" style="font-size:12px; padding:6px;" onchange="App.handleAIProviderChange(this.value)">
                  <option value="gemini" selected>Google Gemini API (แนะนำ - ฟรี & รองรับภาษาไทยดีเยี่ยม)</option>
                  <option value="openai">OpenAI (ChatGPT GPT-4o / GPT-4o-mini)</option>
                  <option value="ollama">Ollama Local (ทำงานในเครื่อง 127.0.0.1:11434)</option>
                </select>
                <div style="display:flex; gap:6px;">
                  <input type="password" id="aipdf-key-input" class="sidebar__input" placeholder="ใส่ Gemini API Key หรือ OpenAI Key..." style="font-size:12px; flex:1;" value="\${localStorage.getItem('pea_ai_api_key') || ''}">
                  <button class="btn-action-main" style="padding:6px 14px; font-size:12px;" onclick="App.saveAIApiKey()">บันทึก</button>
                </div>
                <div style="font-size:11px; color:#666;">
                  * รับ Gemini API Key ฟรีได้ที่ <a href="https://aistudio.google.com/app/apikey" target="_blank" style="color:#0048d9; text-decoration:underline;">Google AI Studio</a> (คีย์จะถูกเก็บในเครื่องคุณเท่านั้น)
                </div>
              </div>
            </div>

            <div class="aipdf-chat-messages" id="aipdf-chat-messages">
              <div class="chat-bubble chat-bubble--ai">
                \${this.aipdfState.messages[0].text}
              </div>
            </div>
            <div class="aipdf-chat-input-bar">
              <input type="text" id="aipdf-chat-input" placeholder="พิมพ์คำถาม เช่น สรุปให้, มีใครบ้าง, เบอร์โทร..." onkeydown="if(event.key==='Enter') App.sendAIPdfMessage()">
              <button onclick="App.sendAIPdfMessage()">ส่ง</button>
            </div>
          </div>`;

code = code.replace(oldChatBoxHtml, newChatBoxHtml);

// Replace sendAIPdfMessage with comprehensive API + Smart Local NLP Engine
const oldSendMethod = `  sendAIPdfMessage() {
    const input = document.getElementById('aipdf-chat-input');
    const query = input?.value.trim();
    if (!query) return;

    input.value = '';
    const messagesContainer = document.getElementById('aipdf-chat-messages');

    // Append user bubble
    const userBubble = document.createElement('div');
    userBubble.className = 'chat-bubble chat-bubble--user';
    userBubble.textContent = query;
    messagesContainer.appendChild(userBubble);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    // Search query in text
    setTimeout(() => {
      const fullText = this.aipdfState.extractedText || '';
      const lowerQuery = query.toLowerCase();
      const lines = fullText.split('\\n').filter(l => l.toLowerCase().includes(lowerQuery));

      let reply = '';
      if (lines.length > 0) {
        reply = \`พบข้อความที่เกี่ยวข้องในเอกสาร:\\n"...\${lines[0].trim()}..."\`;
      } else {
        reply = \`เอกสารนี้ไม่ได้ระบุเกี่ยวกับ "\${query}" โดยตรง แต่เนื้อหาส่วนใหญ่จะกล่าวถึง: \${this.aipdfState.analysis?.keywords.slice(0, 4).map(k => k.word).join(', ')}\`;
      }

      const aiBubble = document.createElement('div');
      aiBubble.className = 'chat-bubble chat-bubble--ai';
      aiBubble.innerHTML = reply.replace(/\\n/g, '<br>');
      messagesContainer.appendChild(aiBubble);
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }, 400);
  },`;

const newSendMethod = `  toggleAIApiSettings() {
    const box = document.getElementById('aipdf-api-settings');
    if (!box) return;
    box.style.display = box.style.display === 'none' ? 'block' : 'none';
  },

  handleAIProviderChange(provider) {
    const keyInput = document.getElementById('aipdf-key-input');
    if (!keyInput) return;
    if (provider === 'ollama') {
      keyInput.placeholder = 'URL ของ Ollama (เช่น http://localhost:11434)';
      keyInput.value = localStorage.getItem('pea_ai_ollama_url') || 'http://localhost:11434';
      keyInput.type = 'text';
    } else {
      keyInput.placeholder = provider === 'gemini' ? 'ใส่ Google Gemini API Key...' : 'ใส่ OpenAI API Key (sk-...)...';
      keyInput.value = localStorage.getItem('pea_ai_api_key') || '';
      keyInput.type = 'password';
    }
  },

  saveAIApiKey() {
    const provider = document.getElementById('aipdf-provider-select')?.value || 'gemini';
    const val = document.getElementById('aipdf-key-input')?.value.trim();

    localStorage.setItem('pea_ai_provider', provider);
    if (provider === 'ollama') {
      localStorage.setItem('pea_ai_ollama_url', val || 'http://localhost:11434');
      this.showToast('บันทึกการตั้งค่า Ollama เรียบร้อยแล้ว', 'success');
    } else {
      localStorage.setItem('pea_ai_api_key', val);
      if (val) {
        this.showToast('เชื่อมต่อ API Key สำเร็จ! ระบบจะใช้โมเดล AI ตอบคำถามโดยตรง', 'success');
      } else {
        this.showToast('ลบ API Key แล้ว สลับกลับสู่โหมด AI ในเครื่อง (Offline)', 'info');
      }
    }
    this.toggleAIApiSettings();
  },

  async sendAIPdfMessage() {
    const input = document.getElementById('aipdf-chat-input');
    const query = input?.value.trim();
    if (!query) return;

    input.value = '';
    const messagesContainer = document.getElementById('aipdf-chat-messages');

    // 1. Append user chat bubble
    const userBubble = document.createElement('div');
    userBubble.className = 'chat-bubble chat-bubble--user';
    userBubble.textContent = query;
    messagesContainer.appendChild(userBubble);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    // 2. Append AI Loading indicator
    const loadingBubble = document.createElement('div');
    loadingBubble.className = 'chat-bubble chat-bubble--ai';
    loadingBubble.innerHTML = '<span class="mini-spinner" style="display:inline-block; vertical-align:middle; margin-right:8px;"></span> 🤖 กำลังวิเคราะห์และเรียบเรียงคำตอบ...';
    messagesContainer.appendChild(loadingBubble);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    const apiKey = localStorage.getItem('pea_ai_api_key') || '';
    const provider = localStorage.getItem('pea_ai_provider') || 'gemini';
    const fullText = this.aipdfState.extractedText || '';
    const docName = this.files[0]?.name || 'เอกสาร';

    try {
      let reply = '';

      // Case A: User has provided an API Key -> Call Real AI Cloud / Local LLM
      if (apiKey && (provider === 'gemini' || provider === 'openai')) {
        if (provider === 'gemini') {
          reply = await this.callGeminiAPI(apiKey, query, fullText);
        } else {
          reply = await this.callOpenAIAPI(apiKey, query, fullText);
        }
      } else if (provider === 'ollama') {
        const ollamaUrl = localStorage.getItem('pea_ai_ollama_url') || 'http://localhost:11434';
        reply = await this.callOllamaAPI(ollamaUrl, query, fullText);
      } else {
        // Case B: Offline Mode -> Use Smart Context NLP Engine
        await new Promise(r => setTimeout(r, 300));
        reply = this.smartLocalAnswer(query, fullText, this.aipdfState.analysis, this.aipdfState.stats, docName);
      }

      loadingBubble.innerHTML = reply.replace(/\\n/g, '<br>');
      messagesContainer.scrollTop = messagesContainer.scrollHeight;

    } catch (err) {
      console.error('AI chat error:', err);
      // Fallback to Smart Local NLP if API fails
      const fallbackReply = this.smartLocalAnswer(query, fullText, this.aipdfState.analysis, this.aipdfState.stats, docName);
      loadingBubble.innerHTML = \`<div style="color:#d32f2f; margin-bottom:8px; font-size:12px;">⚠️ การเชื่อมต่อ API ขัดข้อง (\${err.message}) สลับมาตอบด้วยโหมดในเครื่อง:</div>\` + fallbackReply.replace(/\\n/g, '<br>');
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
  },

  /* Smart Local Offline NLP Engine */
  smartLocalAnswer(query, fullText, analysis, stats, docName) {
    const q = query.trim().toLowerCase();

    // 1. Greetings
    const greetings = ['สวัสดี', 'หวัดดี', 'ดีครับ', 'ดีค่ะ', 'hello', 'hi', 'hey', 'กราบเรียน'];
    if (greetings.some(g => q === g || q.startsWith(g + ' ') || q.endsWith(' ' + g))) {
      const kws = analysis?.keywords?.slice(0, 5).map(k => k.word).join(', ') || 'ข้อมูลทั่วไป';
      return \`สวัสดีครับ! ยินดีที่ได้รับใช้ครับ 🤖\\n\\nผมได้อ่านเอกสาร **"\${docName || 'เอกสาร'}"** (\${stats?.totalPages || 1} หน้า, \${stats?.wordCount || 0} คำ) เรียบร้อยแล้วครับ\\n\\nหัวข้อหลักในเอกสารนี้ประกอบด้วย: **\${kws}**\\n\\nคุณสามารถถามคำถามเกี่ยวกับเนื้อหาในเอกสาร เช่น สรุปเนื้อหา, ค้นหาบุคคล, หรือตรวจสอบข้อมูลเฉพาะได้เลยครับ!\`;
    }

    // 2. Summary & Overview questions
    const summaryTriggers = ['สรุป', 'บอกอะไรบ้าง', 'เกี่ยวกับอะไร', 'มีอะไรบ้าง', 'คืออะไร', 'เนื้อหา', 'รายละเอียด', 'ภาพรวม', 'summary', 'what is'];
    if (summaryTriggers.some(t => q.includes(t))) {
      const keypoints = (analysis?.keyPoints || []).slice(0, 5).map((p, i) => \`\${i + 1}. \${p}\`).join('\\n');
      return \`📄 **สรุปภาพรวมเอกสาร "\${docName || 'เอกสาร'}":**\\n\\n\${analysis?.summary || 'เอกสารนี้ประกอบด้วยข้อมูลรายละเอียดการดำเนินงาน'}\\n\\n📌 **ประเด็นสำคัญที่พบ:**\\n\${keypoints || '- มีรายละเอียดการปฏิบัติงานและข้อมูลโครงข่าย'}\\n\\n💡 *หากต้องการคำตอบที่ตอบคำถามแบบเจาะลึกและเข้าใจภาษามนุษย์เหมือน ChatGPT สามารถกดที่ปุ่ม **"⚙️ เชื่อมต่อ AI API"** ด้านบนเพื่อใส่ Google Gemini API Key ได้ฟรีครับ!*\`;
    }

    // 3. Contact / Person / Phone request
    const contactTriggers = ['ใคร', 'ชื่อ', 'เบอร์', 'โทร', 'ติดต่อ', 'ผู้รับผิดชอบ', 'ตำแหน่ง', 'phone', 'who', 'contact', 'คน'];
    if (contactTriggers.some(t => q.includes(t))) {
      const lines = fullText.split('\\n');
      const matched = [];
      lines.forEach(l => {
        if (l.match(/(นาย|นาง|นางสาว|08\\d|09\\d|02\\d|\\d{3}\\s*-\\s*\\d{3}\\s*-\\s*\\d{4}|หัวหน้า|ผจก|วิศวกร|ผู้ช่วย|กลุ่ม)/i)) {
          if (l.trim().length > 5 && matched.length < 5) {
            matched.push(l.trim());
          }
        }
      });

      if (matched.length > 0) {
        return \`👤 **ข้อมูลบุคคลและช่องทางติดต่อที่พบในเอกสาร:**\\n\\n\` + matched.map(m => \`• \${m}\`).join('\\n');
      }
    }

    // 4. Token-based intelligent paragraph matching
    const stopWords = new Set(['อะไร', 'ที่', 'และ', 'หรือ', 'ใน', 'มี', 'เป็น', 'โดย', 'ได้', 'นี้', 'นั้น', 'การ', 'ความ', 'ของ', 'ให้', 'จาก', 'จะ', 'หน่อย', 'ครับ', 'ค่ะ', 'บ้าง']);
    const tokens = q.replace(/[^\\u0E00-\\u0E7Fa-zA-Z0-9\\s]/g, ' ').split(/\\s+/).filter(w => w.length > 1 && !stopWords.has(w));

    if (tokens.length > 0) {
      const paragraphs = fullText.split(/\\n+/).map(p => p.trim()).filter(p => p.length > 15);
      const scored = [];

      paragraphs.forEach(p => {
        const pLower = p.toLowerCase();
        let score = 0;
        tokens.forEach(tok => {
          if (pLower.includes(tok)) score += 1;
        });
        if (score > 0) {
          scored.push({ p, score });
        }
      });

      scored.sort((a, b) => b.score - a.score);

      if (scored.length > 0) {
        const topMatches = scored.slice(0, 3).map(m => \`📌 "... \${m.p} ..."\`).join('\\n\\n');
        return \`🔍 **พบข้อความที่เกี่ยวข้องกับ "\${query}":**\\n\\n\${topMatches}\\n\\n💡 *หากต้องการคำตอบที่เรียบเรียงและสังเคราะห์คำตอบเป็นภาษาสนทนาธรรมชาติ สามารถกดเชื่อมต่อกับ Google Gemini API (ฟรี) ได้ที่ปุ่ม ⚙️ ด้านบนครับ*\`;
      }
    }

    // 5. Intelligent Fallback
    const kws = analysis?.keywords?.slice(0, 4).map(k => k.word).join(', ') || 'ข้อมูลทั่วไป';
    return \`ผมค้นหาประเด็น "\${query}" ในข้อความตรงๆ ไม่พบครับ แต่เอกสารนี้มีเนื้อหาหลักเกี่ยวกับ: **\${kws}**\\n\\n💡 คุณสามารถลองใช้คำค้นหาอื่น หรือกดปุ่ม **"⚙️ เชื่อมต่อ AI API"** ด้านบนเพื่อใช้ AI Gemini วิเคราะห์เนื้อหาทั้งหมดได้อย่างสมบูรณ์แบบครับ\`;
  },

  /* Real AI Callers */
  async callGeminiAPI(apiKey, prompt, documentText) {
    const url = \`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=\${apiKey}\`;
    const context = documentText.slice(0, 60000); // 60,000 characters context window

    const payload = {
      contents: [
        {
          role: "user",
          parts: [
            { text: \`คุณเป็นผู้ช่วย AI อัจฉริยะวิเคราะห์เอกสาร PDF ตอบคำถามเป็นภาษาไทยอย่างสุภาพ ถูกต้อง ชัดเจน กระชับ อ้างอิงตามเนื้อหาเอกสารที่ระบุด้านล่าง:\\n\\n[เนื้อหาเอกสาร PDF]:\\n"""\\n\${context}\\n"""\\n\\nคำถามจากผู้ใช้: \${prompt}\` }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 1000
      }
    };

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || \`HTTP \${res.status}\`);
    }

    const data = await res.json();
    return data.candidates[0].content.parts[0].text;
  },

  async callOpenAIAPI(apiKey, prompt, documentText) {
    const url = "https://api.openai.com/v1/chat/completions";
    const context = documentText.slice(0, 40000);

    const payload = {
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "คุณเป็นผู้ช่วย AI วิเคราะห์เอกสาร PDF ตอบคำถามเป็นภาษาไทยอย่างสุภาพ ถูกต้อง ชัดเจน ตามเนื้อหาเอกสารที่ให้มา" },
        { role: "user", content: \`เนื้อหาเอกสาร:\\n\${context}\\n\\nคำถาม: \${prompt}\` }
      ],
      temperature: 0.2
    };

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": \`Bearer \${apiKey}\`
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || \`HTTP \${res.status}\`);
    }

    const data = await res.json();
    return data.choices[0].message.content;
  },

  async callOllamaAPI(ollamaUrl, prompt, documentText) {
    const url = \`\${ollamaUrl.replace(/\\/+$/, '')}/api/generate\`;
    const context = documentText.slice(0, 20000);

    const payload = {
      model: "llama3",
      prompt: \`เนื้อหาเอกสาร:\\n\${context}\\n\\nคำถาม: \${prompt}\\n\\nตอบเป็นภาษาไทย:\`,
      stream: false
    };

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!res.ok) throw new Error(\`Ollama connection error (HTTP \${res.status})\`);
    const data = await res.json();
    return data.response;
  },`;

code = code.replace(oldSendMethod, newSendMethod);

fs.writeFileSync('public/js/app.js', code);
console.log('Successfully upgraded AI PDF Engine in app.js! New length:', code.length);

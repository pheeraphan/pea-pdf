function smartLocalAnswer(query, fullText, analysis, stats, docName) {
  const q = query.trim().toLowerCase();

  // 1. Greeting
  const greetings = ['สวัสดี', 'หวัดดี', 'ดีครับ', 'ดีค่ะ', 'hello', 'hi', 'hey'];
  if (greetings.some(g => q === g || q.startsWith(g + ' ') || q.endsWith(' ' + g))) {
    const kws = analysis?.keywords?.slice(0, 5).map(k => k.word).join(', ') || 'ข้อมูลทั่วไป';
    return `สวัสดีครับ! ยินดีที่ได้รับใช้ครับ 🤖\n\nผมได้อ่านเอกสาร **"${docName || 'เอกสาร'}"** (${stats?.totalPages || 1} หน้า, ${stats?.wordCount || 0} คำ) เรียบร้อยแล้วครับ\n\nหัวข้อหลักในเอกสารนี้ประกอบด้วย: **${kws}**\n\nคุณสามารถถามคำถามเกี่ยวกับเนื้อหาในเอกสาร เช่น สรุปเนื้อหา, ค้นหาบุคคล, หรือตรวจสอบข้อมูลเฉพาะได้เลยครับ!`;
  }

  // 2. Summary request
  const summaryTriggers = ['สรุป', 'บอกอะไรบ้าง', 'เกี่ยวกับอะไร', 'มีอะไรบ้าง', 'คืออะไร', 'เนื้อหา', 'รายละเอียด', 'ภาพรวม', 'summary', 'what is'];
  if (summaryTriggers.some(t => q.includes(t))) {
    const keypoints = (analysis?.keyPoints || []).slice(0, 4).map((p, i) => `${i + 1}. ${p}`).join('\n');
    return `📄 **สรุปภาพรวมเอกสาร "${docName || 'เอกสาร'}":**\n\n${analysis?.summary || 'เอกสารนี้ประกอบด้วยข้อมูลรายละเอียดการดำเนินงาน'}\n\n📌 **ประเด็นสำคัญที่พบ:**\n${keypoints || '- มีรายละเอียดการปฏิบัติงานและข้อมูลโครงข่าย'}\n\n💡 *ต้องการค้นหาประเด็นไหนเพิ่มเติม พิมพ์ถามได้เลยครับ หรือกดปุ่ม ⚙️ เพื่อเชื่อมต่อ Gemini API สำหรับการตอบคำถามขั้นสูง*`;
  }

  // 3. Contact / Person / Phone request
  const contactTriggers = ['ใคร', 'ชื่อ', 'เบอร์', 'โทร', 'ติดต่อ', 'ผู้รับผิดชอบ', 'ตำแหน่ง', 'phone', 'who', 'contact'];
  if (contactTriggers.some(t => q.includes(t))) {
    // Find lines with names or phones
    const lines = fullText.split('\n');
    const matched = [];
    lines.forEach(l => {
      if (l.match(/(นาย|นาง|นางสาว|08\d|09\d|02\d|\d{3}\s*-\s*\d{3}\s*-\s*\d{4}|หัวหน้า|ผจก|วิศวกร|ผู้ช่วย)/i)) {
        if (l.trim().length > 5 && matched.length < 5) {
          matched.push(l.trim());
        }
      }
    });

    if (matched.length > 0) {
      return `👤 **ข้อมูลบุคคลและช่องทางติดต่อที่พบในเอกสาร:**\n\n` + matched.map(m => `• ${m}`).join('\n');
    }
  }

  // 4. Token-based paragraph matching
  const stopWords = new Set(['อะไร', 'ที่', 'และ', 'หรือ', 'ใน', 'มี', 'เป็น', 'โดย', 'ได้', 'นี้', 'นั้น', 'การ', 'ความ', 'ของ', 'ให้', 'จาก', 'จะ', 'หน่อย', 'ครับ', 'ค่ะ', 'บ้าง']);
  const tokens = q.replace(/[^\u0E00-\u0E7Fa-zA-Z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length > 1 && !stopWords.has(w));

  if (tokens.length > 0) {
    const paragraphs = fullText.split(/\n+/).map(p => p.trim()).filter(p => p.length > 15);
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
      const topMatches = scored.slice(0, 3).map(m => `📌 "...${m.p}..."`).join('\n\n');
      return `🔍 **พบข้อความที่เกี่ยวข้องกับ "${query}":**\n\n${topMatches}\n\n💡 *หากต้องการคำตอบที่เรียบเรียงเป็นภาษาพูดธรรมชาติ แนะนำให้เชื่อมต่อกับ Google Gemini API ได้ที่ปุ่ม ⚙️ ด้านบนครับ*`;
    }
  }

  // Fallback
  const kws = analysis?.keywords?.slice(0, 4).map(k => k.word).join(', ') || 'ข้อมูลทั่วไป';
  return `ผมค้นหาประเด็น "${query}" ในข้อความตรงๆ ไม่พบครับ แต่เอกสารนี้มีเนื้อหาหลักเกี่ยวกับ: **${kws}**\n\n💡 คุณสามารถลองใช้คำค้นหาอื่น หรือกดปุ่ม **"⚙️ เชื่อมต่อ API"** ด้านบนเพื่อใช้ AI Gemini วิเคราะห์เนื้อหาทั้งหมดได้อย่างสมบูรณ์แบบครับ`;
}

// Test with user's questions
const sampleText = `
PEA Nakhon Pathom 1 Substation Nakhon Pathom 2 Substation Nakhon Pathom 3 Substation Nakhon Pathom 4 (Temporary) Substation Sam Phran 5 (Temporary) Substation PROVINCIAL ELECTRICITY AUTHORITY
Work summary REVIEW 081 - 944 - 2735 นายประพันธ์ พรหมณกูล Operational Program Highlights Nakhon Pathom 1 Substation PEA PROVINCIAL ELECTRICITY AUTHORITY
`;

const analysis = {
  summary: 'รายงานผลการปฏิบัติงานของสถานีไฟฟ้าในสังกัด PEA นครปฐม และความก้าวหน้าโครงการระบบไฟฟ้า',
  keyPoints: [
    'การดำเนินงานของสถานีไฟฟ้านครปฐม 1, 2, 3, 4 และสามพราน 5',
    'การพัฒนาระบบ Unmanned Substation และความมั่นคงด้านพลังงาน'
  ],
  keywords: [{ word: 'substation', count: 10 }, { word: 'pea', count: 8 }, { word: 'nakhon', count: 6 }, { word: 'pathom', count: 6 }]
};

console.log('--- TEST 1: สวัสดี ---');
console.log(smartLocalAnswer('สวัสดี', sampleText, analysis, { totalPages: 62, wordCount: 4996 }, 'นำเสนอหน่วยปฏิบัติการ.pdf'));

console.log('\n--- TEST 2: เอกสารนี้บอกอะไรบ้าง ---');
console.log(smartLocalAnswer('เอกสารนี้บอกอะไรบ้าง', sampleText, analysis, { totalPages: 62, wordCount: 4996 }, 'นำเสนอหน่วยปฏิบัติการ.pdf'));

console.log('\n--- TEST 3: ใครรับผิดชอบและเบอร์โทรอะไร ---');
console.log(smartLocalAnswer('ใครรับผิดชอบและเบอร์โทรอะไร', sampleText, analysis, { totalPages: 62, wordCount: 4996 }, 'นำเสนอหน่วยปฏิบัติการ.pdf'));

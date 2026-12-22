/**
 * PEAC3Craft PDF Studio - AI Assistant & Gemini Multi-Key Pool Manager
 * มนุษย์สายฟ้า พลังจัดการเอกสารอัจฉริยะ (PEAC3Craft PDF Studio)
 * Designed & Developed by: นายพีรพันธ์ พราหมณกุล ผจฟ.2 กปบ. (ก3)
 * 100% Client-Side Privacy: All API keys stored in browser localStorage ONLY
 * Features: Multi-Key Free Tier Pool, Auto-Rotation on Rate Limit (429/Quota), Primary Key Selection
 */
(function(window) {
  'use strict';

  const STORAGE_KEY_POOL = 'peac3_gemini_api_keys';
  const STORAGE_KEY_API = 'pea_ai_api_key';
  const STORAGE_KEY_GEMINI_ALIAS = 'gemini_api_key';

  // Comprehensive Knowledge Base about PEAC3Craft PDF Studio
  const KNOWLEDGE_BASE = [
    {
      keywords: ['ผู้พัฒนา', 'คนทำ', 'ใครสร้าง', 'คนจัดทำ', 'ผู้จัดทำ', 'ติดต่อ', 'ผู้ดูแล', 'พัฒนาโดย', 'พีรพันธ์'],
      answer: `⚡ **ข้อมูลผู้พัฒนาระบบ PEAC3Craft PDF Studio (มนุษย์สายฟ้า)**\n\n• **ออกแบบและพัฒนาระบบ โดย:** นายพีรพันธ์ พราหมณกุล ผจฟ.2 กปบ. (ก3)\n• **ชื่อระบบ:** PEAC3Craft PDF Studio • มนุษย์สายฟ้า พลังจัดการเอกสารอัจฉริยะ\n• **วัตถุประสงค์:** พัฒนาชุดเครื่องมือจัดการไฟล์ PDF ระดับพรีเมียม 50+ เครื่องมือ ให้ผู้ใช้งานทั่วไปและหน่วยงานใช้งานได้ฟรี สะดวก รวดเร็ว และปลอดภัยสูงสุดตามมาตรฐานความมั่นคงปลอดภัยสารสนเทศ 100% Client-Side`
    },
    {
      keywords: ['ปลอดภัย', 'ความปลอดภัย', 'ข้อมูลรั่ว', 'เซิร์ฟเวอร์', 'ความเป็นส่วนตัว', 'privacy', 'เก็บไฟล์'],
      answer: `🔒 **ความปลอดภัยและความเป็นส่วนตัว 100% (Client-Side Security)**\n\n• **ประมวลผลบนเครื่องของคุณเท่านั้น:** ระบบทำงานผ่าน WebAssembly และ JavaScript บนเบราว์เซอร์ของผู้ใช้โดยตรง\n• **ไม่มีการอัปโหลดไฟล์:** ไฟล์เอกสาร PDF ของคุณจะไม่ถูกส่งไปยังเซิร์ฟเวอร์ภายนอกใดๆ ทั้งสิ้น\n• **API Key ปลอดภัย:** หากคุณใส่ Gemini API Key รหัสจะถูกบันทึกไว้ในเบราว์เซอร์ของเครื่องคุณเอง (Local Storage) เท่านั้น ไม่มีการส่งหรือแชร์ไปที่อื่นเด็ดขาดครับ`
    },
    {
      keywords: ['api', 'gemini', 'ใส่ api', 'ตั้งค่า api', 'ขอ api', 'คีย์', 'key', 'ai studio', 'หลายคีย์', 'วนลูป', 'ลิมิต'],
      answer: `🔑 **ระบบ Multi-Key Pool & วิธีขอ Google Gemini API Key (ฟรี 100%)**\n\n1. เข้าไปที่ [Google AI Studio (aistudio.google.com)](https://aistudio.google.com/app/apikey) และล็อกอินด้วย Google Account (สามารถใช้ได้หลายบัญชีจีเมล)\n2. กดปุ่ม **"Create API Key"** เพื่อสร้างคีย์ใหม่ฟรี\n3. คัดลอกรหัสที่ขึ้นต้นด้วย \`AIzaSy...\`\n4. กดปุ่ม **"✨ Gemini API"** ด้านบน แล้ววางคีย์ลงไปแล้วกด **"+"**\n\n💡 **ระบบหมุนวนคีย์อัตโนมัติ (Auto-Rotator):** คุณสามารถใส่ได้หลายคีย์จากหลายบัญชีอีเมล เมื่อคีย์ใดติดลิมิต Free Tier (15 RPM) ระบบจะหมุนไปใช้คีย์ถัดไปให้อัตโนมัติทันทีครับ!`
    },
    {
      keywords: ['ocr', 'ถอดข้อความ', 'สแกนข้อความ', 'แก้ข้อความ', 'ฟอนต์', 'สารบรรณ', 'sarabun', 'แก้คำผิด', 'ตำแหน่ง', 'เคลื่อน'],
      answer: `🔍 **วิธีใช้งานระบบ OCR & แก้ไขข้อความใน PDF (Visual OCR Studio)**\n\n1. ไปที่เมนู **"ถอดข้อความ OCR"** หรือคลิกการ์ดเครื่องมือ OCR\n2. อัปโหลดไฟล์ PDF ระบบจะวิเคราะห์โครงสร้างพิกัดตัวอักษรและวางข้อความตรงตำแหน่งเดิมอย่างแม่นยำด้วยฟอนต์ราชการไทย (**TH Sarabun New**)\n3. **คลิกเลือกข้อความ** ที่ต้องการแก้ไขบนหน้ากระดาษ หรือเลือกจากแผงรายการด้านขวา\n4. พิมพ์แก้ไขคำผิด ปรับขนาดตัวอักษร (**A+ / A-**), เปลี่ยนฟอนต์ภาษาไทย เช่น **TH Sarabun New, Prompt, Kanit, Chakra Petch** หรือปรับสี/ตัวหนา/ตัวเอียง\n5. ระบบมี **Auto Whiteout** บังข้อความเดิมให้อัตโนมัติเมื่อพิมพ์แก้ไข\n6. สามารถกด **"คัดลอกทั้งหมด"**, ส่งออกเป็น **Word (.doc)**, **TXT** หรือกด **"ดาวน์โหลด PDF"** ได้ทันทีครับ`
    },
    {
      keywords: ['รวมไฟล์', 'รวม pdf', 'merge', 'ลากเรียง', 'ต่อไฟล์'],
      answer: `📑 **วิธีรวมไฟล์ PDF (Merge PDF)**\n\n1. เลือกเมนู **"รวม PDF"**\n2. อัปโหลดไฟล์ PDF ได้พร้อมกันหลายๆ ไฟล์ หรือกดเพิ่มไฟล์เพิ่มเติมได้เรื่อยๆ โดยไฟล์เดิมจะไม่หาย\n3. **การจัดเรียงลำดับ:** สามารถใช้เมาส์ **คลิกลากย้ายการ์ดหน้าเอกสาร (Drag & Drop)** เพื่อสลับลำดับหน้าได้ทันทีโดยไม่ต้องกดปุ่ม\n4. **การลบหน้าที่ไม่ต้องการ:** สามารถคลิกที่เครื่องหมายติ๊กถูกบนหน้าเอกสาร เพื่อเลือกหน้าที่จะนำไปรวม หรือตัดหน้าที่ไม่ต้องการออกได้เลย\n5. กดปุ่ม **"รวมไฟล์ PDF"** เพื่อดาวน์โหลดไฟล์ผลลัพธ์ทันที`
    },
    {
      keywords: ['แยกไฟล์', 'ตัดหน้า', 'split', 'แยกหน้า', 'extract', 'แบ่งหน้า'],
      answer: `✂️ **วิธีตัดและแยกหน้า PDF (Split / Extract PDF)**\n\n1. เลือกเมนู **"ตัดหน้า PDF"** หรือ **"แยก PDF"**\n2. อัปโหลดไฟล์ PDF ของคุณ\n3. เลือกลักษณะการแยก:\n   • **แยกทุกหน้า (Split All):** บันทึกแยกเป็น 1 หน้าต่อ 1 ไฟล์ บรรจุในไฟล์ ZIP\n   • **แยกตามช่วงหน้า (Page Range):** ระบุช่วงหน้า เช่น \`1-5, 8, 10-12\`\n   • **ดึงเฉพาะหน้าที่เลือก (Extract Pages):** ติ๊กเลือกเฉพาะหน้าที่ต้องการ\n4. กดปุ่มยืนยันเพื่อดาวน์โหลดไฟล์ได้ทันทีครับ`
    },
    {
      keywords: ['ครอบตัด', 'crop', 'ตัดขอบ', 'visual crop', 'ตัดขอบขาว'],
      answer: `📐 **วิธีใช้งาน Visual Crop Studio (ครอบตัด PDF)**\n\n1. เลือกเมนู **"ครอบตัด PDF"**\n2. อัปโหลดไฟล์ PDF ระบบจะแสดงหน้าตัวอย่างขนาดใหญ่\n3. ใช้เมาส์ลากกรอบครอบตัดสีม่วง-ทอง เพื่อกำหนดขอบเขตหน้าที่ต้องการเก็บไว้\n4. สามารถเลือกนำกรอบตัดนี้ไปใช้กับ **หน้าปัจจุบัน** หรือ **ทุกหน้าในเอกสาร**\n5. กดปุ่ม **"ครอบตัด PDF ทันที"** เพื่อดาวน์โหลดไฟล์ที่ตัดขอบเรียบร้อยแล้ว`
    },
    {
      keywords: ['เซ็นชื่อ', 'ลงชื่อ', 'ลายเซ็น', 'esign', 'sign', 'ตราประทับ', 'ประทับตรา'],
      answer: `✍️ **วิธีลงลายมือชื่อและประทับตรา (E-Sign Studio)**\n\n1. เลือกเมนู **"ลงชื่อ PDF"** (E-Sign)\n2. อัปโหลดเอกสารที่ต้องการลงนาม\n3. เลือกลักษณะลายเซ็น:\n   • **วาดลายเซ็น (Draw):** ใช้นิ้วมือหรือเมาส์วาดลายเซ็นสด\n   • **พิมพ์ชื่อ (Type):** พิมพ์ชื่อแล้วเลือกฟอนต์ลายมือ\n   • **อัปโหลดภาพ (Upload Image):** อัปโหลดรูปลายเซ็นที่มีพื้นหลังโปร่งใส (PNG)\n   • **ตราประทับ PEA:** ประทับตราหน่วยงาน หรือตรา "สำเนาถูกต้อง"\n4. ลากวางตำแหน่ง ปรับขยายขนาดบนหน้าเอกสาร แล้วกด **"ดาวน์โหลด PDF"**`
    },
    {
      keywords: ['บีบอัด', 'ลดขนาด', 'compress', 'ไฟล์ใหญ่', 'ย่อขนาด'],
      answer: `🗜️ **วิธีบีบอัดไฟล์ PDF (Compress PDF)**\n\n1. เลือกเมนู **"บีบอัด PDF"**\n2. อัปโหลดไฟล์ PDF ที่ต้องการลดขนาด\n3. เลือกระดับการบีบอัด:\n   • **แนะนำ (Recommended):** ลดขนาดได้สูง คุณภาพเอกสารยังคงคมชัดสวยงาม\n   • **บีบอัดสูงสุด (Extreme):** เหมาะสำหรับส่งอีเมลที่จำกัดขนาดไฟล์\n   • **รักษาคุณภาพสูง (High Quality):** บีบอัดเล็กน้อย เน้นความคมชัดของภาพ\n4. กด **"บีบอัดไฟล์ PDF"** และดาวน์โหลดไฟล์ใหม่`
    },
    {
      keywords: ['word', 'แปลงเป็น word', 'pdf to word', 'pdf เป็น word'],
      answer: `📘 **วิธีแปลง PDF เป็น Word (.doc)**\n\n1. เลือกเมนู **"PDF เป็น Word"** ในหมวดแปลงไฟล์\n2. อัปโหลดไฟล์ PDF ระบบจะสกัดข้อความ ย่อหน้า และจัดรูปเล่ม\n3. กดปุ่ม **"แปลงเป็น Word"** เพื่อรับไฟล์เอกสาร .doc ที่สามารถเปิดแก้ไขต่อใน Microsoft Word ได้ทันทีครับ`
    },
    {
      keywords: ['excel', 'แปลงเป็น excel', 'pdf to excel', 'pdf เป็น excel', 'ตาราง'],
      answer: `📗 **วิธีแปลง PDF เป็น Excel (.xlsx)**\n\n1. เลือกเมนู **"PDF เป็น Excel"**\n2. อัปโหลดเอกสาร PDF ที่มีตารางข้อมูลหรือตัวเลข\n3. ระบบจะแยกแถวและคอลัมน์ให้อัตโนมัติและสร้างเป็นไฟล์สเปรดชีต Excel (.xlsx) เพื่อนำไปคำนวณต่อได้สะดวก`
    },
    {
      keywords: ['รูปภาพ', 'jpg', 'png', 'pdf เป็นภาพ', 'ภาพเป็น pdf'],
      answer: `🖼️ **การแปลงระหว่าง PDF และรูปภาพ**\n\n• **PDF เป็น JPG/PNG:** เลือกเมนู "PDF เป็น JPG" เพื่อเรนเดอร์ทุกหน้าของ PDF เป็นภาพความละเอียดสูง 300 DPI สามารถดาวน์โหลดแยกภาพหรือดาวน์โหลดเป็นไฟล์ ZIP ได้\n• **JPG เป็น PDF:** เลือกเมนู "ภาพเป็น PDF" เพื่อนำรูปถ่ายหลายๆ รูปรวมเป็นเอกสาร PDF เล่มเดียว`
    },
    {
      keywords: ['qr code', 'barcode', 'สร้าง qr', 'คิวอาร์'],
      answer: `📱 **ระบบสร้าง QR Code & Barcode Studio**\n\n1. เลือกเมนู **"สร้าง QR Code"** จากแถบเมนูด้านบน\n2. เลือกว่าจะสร้าง QR Code จาก URL เว็บไซต์, ข้อความ, พิกัด GPS, เบอร์โทร หรือสร้าง Barcode มาตรฐาน (Code128, EAN-13)\n3. ปรับแต่งสี ใส่โลโก้ PEA และดาวน์โหลดเป็นไฟล์ PNG, SVG หรือบันทึกใส่ลงใน PDF ได้ทันที`
    },
    {
      keywords: ['ตรวจเอกสาร', 'ai ตรวจ', 'audit', 'ตรวจคำผิด', 'ตรวจจัดวาง'],
      answer: `🤖 **ระบบ AI ตรวจสอบเอกสาร (AI Document Audit)**\n\n1. เลือกเมนู **"AI ตรวจสอบเอกสาร"**\n2. อัปโหลดเอกสารฉบับตรวจเทียบ (Audit Doc) และฉบับตัวอย่างอ้างอิง (Sample Doc)\n3. ระบบจะเปรียบเทียบแบบเจาะลึกคำต่อคำ ทุกบรรทัด พร้อมตรวจสอบการจัดวางตำแหน่ง ข้อความที่ขาดหายหรือผิดเพี้ยน\n4. แสดงผลต่างแบบ Visual Canvas Diff ไฮไลต์จุดผิดพลาดให้เห็นชัดเจน`
    },
    {
      keywords: ['รีเซ็ต', 'สถิติ', 'นับไปเรื่อย', 'ยอดใช้งาน'],
      answer: `📊 **ระบบสถิติการใช้งาน**\n\n• ระบบสถิติได้รับการตั้งค่าให้ **นับการใช้งานสะสมต่อเนื่องไปเรื่อยๆ** โดยไม่มีการรีเซ็ตกลับเป็นศูนย์\n• ข้อมูลสถิติถูกเก็บไว้เฉพาะในเครื่องของคุณ ไม่มีการส่งข้อมูลส่วนตัวหรือไฟล์ออกไปภายนอกครับ`
    }
  ];

  const AIAssistant = {
    isOpen: false,
    messages: [],

    init() {
      this.initSplashScreen();
      this.initKeyPool();
      this.initApiStatus();
      this.initChatWidget();
    },

    // 1. Initial Splash Screen (Matches reference image 3)
    initSplashScreen() {
      const splash = document.getElementById('app-splash-screen');
      if (!splash) return;

      const hideSplash = () => {
        splash.classList.add('is-hidden');
        setTimeout(() => {
          if (splash.parentNode) splash.parentNode.removeChild(splash);
        }, 700);
      };

      const minDisplayTime = 1300;
      const startTime = Date.now();

      const onReady = () => {
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, minDisplayTime - elapsed);
        setTimeout(hideSplash, remaining);
      };

      if (document.readyState === 'complete') {
        onReady();
      } else {
        window.addEventListener('load', onReady);
        setTimeout(onReady, 3000);
      }
    },

    // 2. Gemini Multi-Key Pool Manager (Matching Reference Screenshot 2)
    initKeyPool() {
      try {
        let keys = this.getKeys();
        // Migrate legacy single key if pool is empty
        if (keys.length === 0) {
          const legacyKey = localStorage.getItem(STORAGE_KEY_API) || localStorage.getItem(STORAGE_KEY_GEMINI_ALIAS);
          if (legacyKey && legacyKey.trim()) {
            keys = [{
              id: 'k_' + Date.now(),
              key: legacyKey.trim(),
              addedAt: Date.now(),
              isPrimary: true
            }];
            this.saveKeys(keys);
          }
        }
      } catch (e) {
        console.warn('Error initializing key pool:', e);
      }
    },

    getKeys() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY_POOL);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch (e) {}
      return [];
    },

    saveKeys(keys) {
      try {
        localStorage.setItem(STORAGE_KEY_POOL, JSON.stringify(keys));
        const primary = keys.find(k => k.isPrimary) || keys[0];
        if (primary && primary.key) {
          localStorage.setItem(STORAGE_KEY_API, primary.key);
          localStorage.setItem(STORAGE_KEY_GEMINI_ALIAS, primary.key);
        } else {
          localStorage.removeItem(STORAGE_KEY_API);
          localStorage.removeItem(STORAGE_KEY_GEMINI_ALIAS);
        }
      } catch (e) {
        console.warn('Failed to save key pool:', e);
      }
      this.updateApiIndicators();
    },

    getApiKey() {
      const keys = this.getKeys();
      const primary = keys.find(k => k.isPrimary) || keys[0];
      return primary ? primary.key : (localStorage.getItem(STORAGE_KEY_API) || '');
    },

    maskKey(key) {
      if (!key || key.length < 10) return '••••••••';
      const start = key.slice(0, 8);
      const end = key.slice(-4);
      return `${start}***${end}`;
    },

    addKey(keyStr) {
      const clean = (keyStr || '').trim();
      if (!clean) return false;
      if (clean.length < 10) {
        if (window.App && window.App.showToast) {
          window.App.showToast('รูปแบบ API Key ไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง', 'error');
        }
        return false;
      }

      const keys = this.getKeys();
      if (keys.some(k => k.key === clean)) {
        if (window.App && window.App.showToast) {
          window.App.showToast('คีย์นี้มีอยู่ในระบบแล้ว', 'info');
        }
        return false;
      }

      const newKey = {
        id: 'k_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        key: clean,
        addedAt: Date.now(),
        isPrimary: keys.length === 0
      };

      keys.push(newKey);
      this.saveKeys(keys);
      this.renderKeysModalContent();

      if (window.App && window.App.showToast) {
        window.App.showToast(`เพิ่ม Gemini API Key เรียบร้อยแล้ว (มีทั้งหมด ${keys.length} คีย์)`, 'success');
      }
      return true;
    },

    removeKey(id) {
      let keys = this.getKeys();
      const target = keys.find(k => k.id === id);
      if (!target) return;

      if (!confirm(`ต้องการลบ Key ${this.maskKey(target.key)} ออกจากเครื่องนี้ใช่หรือไม่?`)) {
        return;
      }

      keys = keys.filter(k => k.id !== id);
      if (target.isPrimary && keys.length > 0) {
        keys[0].isPrimary = true;
      }

      this.saveKeys(keys);
      this.renderKeysModalContent();

      if (window.App && window.App.showToast) {
        window.App.showToast('ลบ Key เรียบร้อยแล้ว', 'info');
      }
    },

    setPrimaryKey(id) {
      const keys = this.getKeys();
      keys.forEach(k => {
        k.isPrimary = (k.id === id);
      });
      this.saveKeys(keys);
      this.renderKeysModalContent();

      if (window.App && window.App.showToast) {
        window.App.showToast('ตั้งเป็นคีย์หลัก (PRIMARY) เรียบร้อยแล้ว', 'success');
      }
    },

    promptEditKey(id) {
      const keys = this.getKeys();
      const target = keys.find(k => k.id === id);
      if (!target) return;

      const updated = prompt('แก้ไข Gemini API Key:', target.key);
      if (updated === null) return;
      const clean = updated.trim();
      if (!clean) {
        this.removeKey(id);
        return;
      }

      target.key = clean;
      this.saveKeys(keys);
      this.renderKeysModalContent();

      if (window.App && window.App.showToast) {
        window.App.showToast('แก้ไข API Key เรียบร้อยแล้ว', 'success');
      }
    },

    // Auto-Rotator: Advance to next key when rate limit / quota is encountered
    rotateToNextKey() {
      const keys = this.getKeys();
      if (keys.length <= 1) return this.getApiKey();

      const currentIndex = keys.findIndex(k => k.isPrimary);
      const nextIndex = (currentIndex + 1) % keys.length;

      keys.forEach((k, idx) => {
        k.isPrimary = (idx === nextIndex);
      });

      this.saveKeys(keys);
      const newKey = keys[nextIndex].key;
      console.log(`[AIAssistant] Rotated to next key in pool: ${this.maskKey(newKey)} (${nextIndex + 1}/${keys.length})`);
      return newKey;
    },

    initApiStatus() {
      this.updateApiIndicators();
    },

    updateApiIndicators() {
      const keys = this.getKeys();
      const hasKey = keys.length > 0;

      // Header dot
      const headerDot = document.getElementById('header-api-status-dot');
      if (headerDot) {
        headerDot.className = 'api-status-dot ' + (hasKey ? 'active' : 'inactive');
        headerDot.title = hasKey 
          ? `Gemini Multi-Key พร้อมใช้งาน (${keys.length} คีย์)` 
          : 'ยังไม่ได้ใส่ Gemini API Key';
      }

      // Chat widget status
      const chatStatus = document.getElementById('ai-assistant-provider-tag');
      if (chatStatus) {
        chatStatus.innerHTML = hasKey 
          ? `<span style="color:#10b981;">🟢 Gemini Multi-Key (${keys.length})</span>` 
          : '<span style="color:#ffb703;">⚡ โหมดในเครื่อง (Offline)</span>';
      }
    },

    openModal() {
      const modal = document.getElementById('gemini-api-modal');
      if (!modal) return;
      this.renderKeysModalContent();
      modal.style.display = 'flex';
      const input = document.getElementById('gemini-new-key-input');
      if (input) {
        input.value = '';
        input.focus();
      }
    },

    closeModal() {
      const modal = document.getElementById('gemini-api-modal');
      if (modal) modal.style.display = 'none';
      this.updateApiIndicators();
    },

    renderKeysModalContent() {
      const keys = this.getKeys();
      const titleEl = document.getElementById('gemini-modal-title-count');
      const container = document.getElementById('gemini-keys-list-container');
      if (titleEl) {
        titleEl.textContent = `Gemini API Keys (${keys.length})`;
      }

      if (!container) return;

      if (keys.length === 0) {
        container.innerHTML = `
          <div style="padding:24px 16px; text-align:center; color:#94a3b8; font-size:13px; background:#1e1e2d; border-radius:12px; border:1px dashed rgba(255,255,255,0.1);">
            <div style="font-size:24px; margin-bottom:6px;">🔑</div>
            ยังไม่มี API Key ในระบบ<br>กรุณาวาง Key จาก Google AI Studio ที่ช่องด้านล่างเพื่อเพิ่ม
          </div>
        `;
        return;
      }

      container.innerHTML = keys.map((k) => `
        <div class="gemini-key-card ${k.isPrimary ? 'is-primary' : ''}">
          <div class="gemini-key-info" onclick="AIAssistant.setPrimaryKey('${k.id}')" title="${k.isPrimary ? 'คีย์นี้กำลังใช้งานอยู่ (Primary)' : 'คลิกเพื่อเลือกใช้คีย์นี้เป็น Primary'}">
            <div class="gemini-key-masked">${this.maskKey(k.key)}</div>
            ${k.isPrimary 
              ? '<div class="gemini-key-primary-badge">PRIMARY — ใช้งานอยู่</div>' 
              : '<div class="gemini-key-set-primary-hint">คลิกเพื่อสลับมาใช้คีย์นี้</div>'}
          </div>
          <div class="gemini-key-actions">
            <button type="button" class="btn-key-edit" onclick="AIAssistant.promptEditKey('${k.id}')" title="แก้ไข Key">✏️</button>
            <button type="button" class="btn-key-delete" onclick="AIAssistant.removeKey('${k.id}')" title="ลบ Key">🗑️</button>
          </div>
        </div>
      `).join('');
    },

    addKeyFromInput() {
      const input = document.getElementById('gemini-new-key-input');
      if (!input) return;
      const val = input.value.trim();
      if (!val) return;
      if (this.addKey(val)) {
        input.value = '';
      }
    },

    // 3. AI Assistant Chat Widget
    initChatWidget() {
      this.messages = [
        {
          role: 'assistant',
          text: `สวัสดีครับ! ผมคือ **PEAC3 AI Assistant** ผู้ช่วยตอบคำถามการใช้งานระบบ **PEAC3@PDF** (ออกแบบและพัฒนาโดย นายพีรพันธ์ พราหมณกุล ผจฟ.2 กปบ. (ก3))\n\nยินดีแนะนำการใช้งานเครื่องมือทั้ง 50 รายการ เช่น วิธีตัด-รวมไฟล์, การใช้ OCR แก้ไขข้อความ, การลงลายมือชื่อ E-Sign หรือการตั้งค่าความปลอดภัยครับ สอบถามได้เลยครับ!`
        }
      ];
      this.renderMessages();
      this.renderSuggestionChips();
    },

    toggleChat() {
      this.isOpen = !this.isOpen;
      const widget = document.getElementById('ai-assistant-widget');
      const floatBtn = document.getElementById('btn-floating-ai-assistant');
      if (!widget) return;

      if (this.isOpen) {
        widget.style.display = 'flex';
        if (floatBtn) floatBtn.classList.add('active');
        const input = document.getElementById('ai-assistant-input');
        if (input) input.focus();
        this.scrollToBottom();
      } else {
        widget.style.display = 'none';
        if (floatBtn) floatBtn.classList.remove('active');
      }
    },

    renderSuggestionChips() {
      const chipsContainer = document.getElementById('ai-assistant-chips');
      if (!chipsContainer) return;

      const suggestions = [
        { label: '🔍 วิธีใช้ OCR แก้ไขข้อความ', query: 'วิธีใช้งาน OCR ถอดและแก้ไขข้อความใน PDF ทำอย่างไร?' },
        { label: '✂️ วิธีตัดและรวมไฟล์', query: 'วิธีรวมไฟล์ PDF และลากสลับหน้าทำอย่างไร?' },
        { label: '✍️ วิธีลงลายมือชื่อ E-Sign', query: 'วิธีเซ็นชื่อและลงลายมือชื่อใน PDF ทำอย่างไร?' },
        { label: '🔒 ไฟล์ของฉันปลอดภัยไหม?', query: 'ไฟล์ PDF ที่ใช้งานในระบบนี้ปลอดภัยไหม มีการอัปโหลดไปไหนไหม?' },
        { label: '🔑 วิธีใส่หลาย API Key วนลูป', query: 'ระบบใส่ Gemini API Key ได้หลายคีย์เพื่อวนลูปใช้งานฟรีทำงานอย่างไร?' }
      ];

      chipsContainer.innerHTML = suggestions.map(s => `
        <button type="button" class="ai-chip" onclick="AIAssistant.askQuick('${s.query.replace(/'/g, "\\'")}')">
          ${s.label}
        </button>
      `).join('');
    },

    askQuick(query) {
      const input = document.getElementById('ai-assistant-input');
      if (input) {
        input.value = query;
        this.sendMessage();
      }
    },

    renderMessages() {
      const container = document.getElementById('ai-assistant-messages');
      if (!container) return;

      container.innerHTML = this.messages.map(m => {
        const isUser = m.role === 'user';
        const formattedText = this.formatMarkdown(m.text);
        return `
          <div class="ai-msg ${isUser ? 'ai-msg--user' : 'ai-msg--assistant'}">
            ${!isUser ? '<div class="ai-msg-avatar">🤖</div>' : ''}
            <div class="ai-msg-bubble">
              <div class="ai-msg-text">${formattedText}</div>
            </div>
          </div>
        `;
      }).join('');

      this.scrollToBottom();
    },

    appendMessage(role, text) {
      this.messages.push({ role, text });
      this.renderMessages();
    },

    scrollToBottom() {
      const container = document.getElementById('ai-assistant-messages');
      if (container) {
        setTimeout(() => {
          container.scrollTop = container.scrollHeight;
        }, 50);
      }
    },

    showTyping() {
      const container = document.getElementById('ai-assistant-messages');
      if (!container) return;
      const typingEl = document.createElement('div');
      typingEl.id = 'ai-typing-indicator';
      typingEl.className = 'ai-msg ai-msg--assistant';
      typingEl.innerHTML = `
        <div class="ai-msg-avatar">🤖</div>
        <div class="ai-msg-bubble" style="background:#f4f0ff; border:1px solid #e0d6f5;">
          <div class="ai-typing-dots">
            <span></span><span></span><span></span>
          </div>
        </div>
      `;
      container.appendChild(typingEl);
      this.scrollToBottom();
    },

    hideTyping() {
      const typingEl = document.getElementById('ai-typing-indicator');
      if (typingEl && typingEl.parentNode) {
        typingEl.parentNode.removeChild(typingEl);
      }
    },

    async sendMessage() {
      const input = document.getElementById('ai-assistant-input');
      if (!input) return;
      const query = input.value.trim();
      if (!query) return;

      input.value = '';
      this.appendMessage('user', query);
      this.showTyping();

      try {
        const keys = this.getKeys();
        let reply = '';

        if (keys.length > 0) {
          // Attempt Multi-Key pool with auto-rotation
          try {
            reply = await this.callGeminiApi(query);
          } catch (apiErr) {
            console.warn('Gemini API call failed, falling back to Knowledge Base:', apiErr);
            reply = this.matchKnowledgeBase(query) + `\n\n*(หมายเหตุ: ทุก Key ในระบบติดลิมิตหรือขัดข้องชั่วคราว: ${apiErr.message} จึงตอบด้วยฐานความรู้ภายใน)*`;
          }
        } else {
          // Use intelligent built-in Knowledge Base
          reply = this.matchKnowledgeBase(query);
          reply += `\n\n💡 *เคล็ดลับ: คุณสามารถใส่ Google Gemini API Key ได้หลายคีย์เพื่อวนลูปใช้งานฟรีไม่ติดลิมิต (กดปุ่ม 🔑 ด้านบนครับ)*`;
        }

        this.hideTyping();
        this.appendMessage('assistant', reply);
      } catch (err) {
        this.hideTyping();
        this.appendMessage('assistant', 'ขออภัยครับ เกิดข้อผิดพลาดในการประมวลผลคำตอบ กรุณาลองใหม่อีกครั้ง');
      }
    },

    // Multi-Key Caller with Automatic Loop / Rotation on 429/403/Quota Limit
    async callGeminiApi(userPrompt) {
      const keys = this.getKeys();
      if (keys.length === 0) {
        throw new Error('ยังไม่มี API Key ในระบบ');
      }

      const systemInstruction = `คุณเป็น AI ผู้ช่วยตอบคำถามประจำเว็บแอปพลิเคชัน "PEAC3Craft PDF Studio" (มนุษย์สายฟ้า ชุดเครื่องมือจัดการไฟล์ PDF ครบวงจร 50+ เครื่องมือ)
ข้อมูลสำคัญเกี่ยวกับระบบ:
- ออกแบบและพัฒนาระบบ โดย: นายพีรพันธ์ พราหมณกุล ผจฟ.2 กปบ. (ก3)
- ความปลอดภัยและความเป็นส่วนตัว: ประมวลผลแบบ Client-Side 100% บนเบราว์เซอร์ของผู้ใช้ ไฟล์ไม่มีการอัปโหลดไปที่เซิร์ฟเวอร์ภายนอกใดๆ ทั้งสิ้น ปลอดภัยสูงสุดตามมาตรฐานสารสนเทศ
- ฟังก์ชันเด่น:
  1. Organize: รวม PDF (Merge แบบลากวาง Drag & Drop, ติ๊กลบหน้า), ตัดหน้า (Split ทุกหน้า/ตามช่วง), จัดเรียงหน้า, หมุนหน้า, ครอบตัด PDF (Visual Crop Studio)
  2. Edit & OCR: สตูดิโอ OCR ถอดและแก้ไขข้อความบนหน้า PDF โดยตรง (Visual OCR Studio) วางตำแหน่งตรงกับต้นฉบับด้วยฟอนต์ TH Sarabun New คลิกเลือกข้อความ แก้คำผิด ปรับขนาด A+/A- เปลี่ยนฟอนต์ไทย (TH Sarabun New, Prompt, Kanit, Chakra Petch, Mitr) บังข้อความเดิมด้วยไวท์เอาต์อัตโนมัติ ส่งออกเป็น Word/TXT/PDF
  3. Sign & Stamp: ลงลายมือชื่อ E-Sign (วาด, พิมพ์, อัปโหลดรูปภาพ), ประทับตรา PEA, ใส่ลายน้ำ
  4. Optimize & Security: บีบอัด PDF, ล็อกรหัสผ่าน AES, ปลดล็อก, ปิดทับข้อความลับ (Redact)
  5. Convert: PDF เป็น Word (.doc), PDF เป็น Excel (.xlsx), PDF เป็น JPG/PNG, และแปลง Word, Excel, PPT, รูปภาพ, TXT, CSV เป็น PDF
  6. AI & Tools: ระบบ Multi-Key API Pool หมุนวนคีย์อัตโนมัติไม่ติดลิมิต Free Tier, AI ตรวจสอบเอกสาร (AI Document Audit), สถิติการใช้งานสะสมต่อเนื่อง, สร้าง QR Code / Barcode Studio, เปิดและแก้ไขไฟล์ Word, Excel & เอกสาร (Office Editor)
- นโยบาย API Key: Google Gemini API Key ทั้งหมดจะถูกบันทึกไว้ในเบราว์เซอร์ของผู้ใช้เท่านั้น (Local Storage) ไม่ส่งไปที่ใด
- น้ำเสียง: สุภาพ มืออาชีพ เป็นกันเอง ภาษาไทย กระชับ มีการจัดหัวข้อและ bullet points ชัดเจน ตอบตรงประเด็น`;

      const recentHistory = this.messages.slice(-6).map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));

      const payload = {
        contents: [
          ...recentHistory,
          {
            role: 'user',
            parts: [{ text: `[บริบทระบบ]: ${systemInstruction}\n\n[คำถามของผู้ใช้]: ${userPrompt}` }]
          }
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 1200
        }
      };

      const models = ['gemini-1.5-flash', 'gemini-2.0-flash', 'gemini-1.5-pro'];
      let lastErr = null;

      // Loop through available keys in the pool if rate limit is hit
      const maxKeyAttempts = Math.max(1, keys.length);

      for (let attempt = 0; attempt < maxKeyAttempts; attempt++) {
        const currentKey = this.getApiKey();

        for (const m of models) {
          try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${currentKey}`;
            const res = await fetch(url, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            });

            if (res.ok) {
              const data = await res.json();
              const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
              if (text) return text;
            } else {
              const errJson = await res.json().catch(() => ({}));
              lastErr = new Error(errJson.error?.message || `HTTP ${res.status}`);

              // If Rate Limit (429) or Quota exhausted (403), break model loop and rotate key!
              const isQuotaOrLimit = res.status === 429 || res.status === 403 || (errJson.error?.message || '').includes('RESOURCE_EXHAUSTED');
              if (isQuotaOrLimit) {
                console.warn(`[AIAssistant] Key ${this.maskKey(currentKey)} hit rate limit. Attempting key rotation...`);
                break;
              }
            }
          } catch (e) {
            lastErr = e;
          }
        }

        // If we have more keys to try, rotate to the next key in the pool!
        if (keys.length > 1 && attempt < maxKeyAttempts - 1) {
          const nextKey = this.rotateToNextKey();
          if (window.App && window.App.showToast) {
            window.App.showToast(`🔄 คีย์ติดลิมิต หมุนวนไปใช้ Key ถัดไปอัตโนมัติ (${attempt + 2}/${keys.length})`, 'info');
          }
          continue;
        }
      }

      throw lastErr || new Error('ไม่สามารถตอบกลับจาก Gemini API ได้');
    },

    // Intelligent Fallback Knowledge Base matcher
    matchKnowledgeBase(query) {
      const q = (query || '').toLowerCase().trim();

      for (const item of KNOWLEDGE_BASE) {
        const matches = item.keywords.some(kw => q.includes(kw.toLowerCase()));
        if (matches) {
          return item.answer;
        }
      }

      return `ผมยินดีให้คำแนะนำเกี่ยวกับการใช้งาน **PEAC3@PDF** ครับ!\n\nระบบนี้มี 50 เครื่องมือจัดการ PDF โดยคุณสามารถเลือกใช้งานได้จากแถบเมนูด้านบน หรือคลิกที่การ์ดเครื่องมือบนหน้าแรก เช่น:\n\n• 📑 **รวมหรือแยกไฟล์:** ไปที่เมนู "รวม PDF" หรือ "ตัดหน้า PDF"\n• 🔍 **แก้ไขข้อความ / สแกน OCR:** ไปที่เมนู "ถอดข้อความ OCR" ปรับฟอนต์ TH Sarabun New ตรงตำแหน่งเดิม\n• ✍️ **ลงชื่อในเอกสาร:** ไปที่เมนู "ลงชื่อ PDF"\n• 🗜️ **บีบอัดลดขนาดไฟล์:** ไปที่เมนู "บีบอัด PDF"\n• 📘 **แปลงไฟล์:** ไปที่เมนู "PDF เป็น Word" หรือ "PDF เป็น Excel"\n\nหากต้องการทราบขั้นตอนการใช้เครื่องมือใด สามารถพิมพ์ถามชื่อเครื่องมือได้เลยครับ!`;
    },

    formatMarkdown(text) {
      if (!text) return '';
      let escaped = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

      escaped = escaped.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      escaped = escaped.replace(/\*(.*?)\*/g, '<em>$1</em>');
      escaped = escaped.replace(/`(.*?)`/g, '<code class="ai-inline-code">$1</code>');
      escaped = escaped.replace(/^\s*[•\-]\s+(.*)$/gm, '<li class="ai-list-item">$1</li>');
      escaped = escaped.replace(/(<li class="ai-list-item">.*?<\/li>)+/gs, '<ul class="ai-bullet-list">$&</ul>');
      escaped = escaped.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" style="color:#7b2fbf; text-decoration:underline; font-weight:600;">$1</a>');
      escaped = escaped.replace(/\n\n/g, '<div class="ai-para-gap"></div>');
      escaped = escaped.replace(/\n/g, '<br>');

      return escaped;
    }
  };

  // Expose to window
  window.AIAssistant = AIAssistant;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => AIAssistant.init());
  } else {
    AIAssistant.init();
  }

})(window);

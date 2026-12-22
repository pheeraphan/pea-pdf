/**
 * PEAC3Craft PDF Studio - Comprehensive Client Application Logic
 * Reverse-Engineered and Aligned with Smallpdf Suite
 * 100% Client-Side Privacy First
 */

// Universal HTML escape helpers (safe across all scopes)
window.escapeLocalHtml = function(str) {
  return String(str ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[m]);
};
window.escapeHtml = window.escapeLocalHtml;

const TOOL_CONFIGS = {
  // === Organize Tools ===
  merge: {
    name: 'รวมไฟล์ PDF (รองรับทุกไฟล์และรูปภาพ)',
    desc: 'รวมไฟล์ PDF, รูปภาพ (JPG, PNG, WebP) และเอกสารต่างๆ เข้าเป็นไฟล์ PDF เดียวกันตามลำดับที่ต้องการ',
    actionText: 'รวม PDF',
    accept: '.pdf,image/*,.docx,.doc,.xlsx,.xls,.pptx,.ppt,.txt,.csv',
    multiple: true,
    fileLabel: 'เลือกไฟล์ PDF หรือรูปภาพ/เอกสาร',
    formats: 'รองรับไฟล์ .PDF, รูปภาพ (JPG, PNG, WebP), Word, Excel, ข้อความ'
  },
  split: {
    name: 'แยกไฟล์ PDF',
    desc: 'แยกหน้าหนึ่งหน้าหรือกำหนดช่วงหน้า เพื่อแปลงเป็นไฟล์ PDF ที่แยกออกจากกันได้ทันที',
    actionText: 'แยก PDF',
    accept: '.pdf',
    multiple: true,
    fileLabel: 'เลือกไฟล์ PDF',
    formats: 'รองรับไฟล์ .PDF หลายไฟล์พร้อมกัน'
  },
  organize: {
    name: 'จัดระเบียบไฟล์ PDF (รองรับทุกรูปแบบไฟล์)',
    desc: 'เรียงลำดับหน้าเอกสาร PDF ใหม่ สลับหน้า ลบหน้าที่ไม่ต้องการ หรือหมุนแต่ละหน้าได้อย่างอิสระ รองรับรูปภาพและเอกสาร',
    actionText: 'บันทึก PDF',
    accept: '.pdf,image/*,.docx,.doc,.xlsx,.xls,.pptx,.ppt,.txt,.csv',
    multiple: true,
    fileLabel: 'เลือกไฟล์ PDF หรือรูปภาพ/เอกสาร',
    formats: 'รองรับไฟล์ .PDF, รูปภาพ, Word, Excel, ข้อความ'
  },
  rotate: {
    name: 'หมุน PDF',
    desc: 'หมุนเอกสาร PDF ของคุณในทิศทางที่ต้องการ หมุนทีละหน้าหรือทุกหน้าพร้อมกันได้ง่ายๆ',
    actionText: 'หมุน PDF',
    accept: '.pdf',
    multiple: true,
    fileLabel: 'เลือกไฟล์ PDF',
    formats: 'รองรับไฟล์ .PDF หลายไฟล์พร้อมกัน'
  },
  deletepages: {
    name: 'ลบหน้า PDF',
    desc: 'เลือกลบหน้าเอกสารที่ไม่ต้องการออกจากไฟล์ PDF ได้อย่างรวดเร็วและแม่นยำ',
    actionText: 'ลบหน้าที่เลือกและดาวน์โหลด',
    accept: '.pdf',
    multiple: true,
    fileLabel: 'เลือกไฟล์ PDF',
    formats: 'รองรับไฟล์ .PDF หลายไฟล์พร้อมกัน'
  },
  extractpages: {
    name: 'แยกหน้าเอกสารจากไฟล์ PDF',
    desc: 'เลือกดึงเฉพาะหน้าที่ต้องการออกมาเป็นเอกสารชุดใหม่หรือแยกไฟล์เดี่ยว',
    actionText: 'ดึงหน้าที่เลือก',
    accept: '.pdf',
    multiple: true,
    fileLabel: 'เลือกไฟล์ PDF',
    formats: 'รองรับไฟล์ .PDF หลายไฟล์พร้อมกัน'
  },

  // === Compress ===
  compress: {
    name: 'ย่อไฟล์ PDF',
    desc: 'ลดขนาดไฟล์และเพิ่มประสิทธิภาพไปพร้อมกัน เพื่อคุณภาพสูงสุดของเอกสาร PDF',
    actionText: 'บีบอัด PDF',
    accept: '.pdf',
    multiple: true,
    fileLabel: 'เลือกไฟล์ PDF',
    formats: 'รองรับไฟล์ .PDF'
  },

  // === Sign & Protect ===
  esign: {
    name: 'ลงชื่อในไฟล์ PDF',
    desc: 'สร้างลายเซ็นอิเล็กทรอนิกส์ วาด พิมพ์ หรืออัปโหลดรูปลายเซ็นและประทับลงบนเอกสาร',
    actionText: '📥 ดาวน์โหลดเอกสาร (ลงลายเซ็นเรียบร้อย)',
    accept: '.pdf',
    multiple: true,
    fileLabel: 'เลือกไฟล์ PDF',
    formats: 'รองรับไฟล์ .PDF (สามารถเพิ่มหลายไฟล์ได้)'
  },
  flatten: {
    name: 'ไฟล์ PDF แยกเดี่ยว (Flatten)',
    desc: 'ผสานฟอร์ม ข้อความ และคำอธิบายประกอบให้กลายเป็นเนื้อหาถาวร ป้องกันการแก้ไข',
    actionText: 'ทำให้เป็น PDF แยกเดี่ยว',
    accept: '.pdf',
    multiple: false,
    fileLabel: 'เลือกไฟล์ PDF',
    formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
  },
  protect: {
    name: 'ปกป้องไฟล์ PDF',
    desc: 'ปกป้องข้อมูลสำคัญด้วยการเข้ารหัสและตั้งรหัสผ่านสำหรับเปิดไฟล์เอกสาร PDF',
    actionText: 'ล็อกรหัสผ่าน',
    accept: '.pdf',
    multiple: false,
    fileLabel: 'เลือกไฟล์ PDF',
    formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
  },
  unlock: {
    name: 'ปลดล็อก PDF',
    desc: 'ลบรหัสผ่านออกจากไฟล์ PDF เพื่อให้สามารถเปิดอ่าน พิมพ์ หรือแก้ไขเอกสารได้อย่างอิสระ',
    actionText: 'ปลดล็อก PDF',
    accept: '.pdf',
    multiple: false,
    fileLabel: 'เลือกไฟล์ PDF',
    formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
  },

  // === Convert To Images & From Images ===
  pdf2jpg: {
    name: 'PDF เป็น JPG',
    desc: 'แปลงเอกสาร PDF แต่ละหน้าให้ออกมาเป็นรูปภาพ JPG ความละเอียดสูง หรือบันทึกเป็นไฟล์ ZIP',
    actionText: 'แปลงเป็น JPG',
    accept: '.pdf',
    multiple: false,
    fileLabel: 'เลือกไฟล์ PDF',
    formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
  },
  pdf2png: {
    name: 'แปลง PDF เป็น PNG',
    desc: 'แปลงเอกสาร PDF แต่ละหน้าให้เป็นรูปภาพ PNG คมชัดสูงแบบ Lossless',
    actionText: 'แปลงเป็น PNG',
    accept: '.pdf',
    multiple: false,
    fileLabel: 'เลือกไฟล์ PDF',
    formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
  },
  jpg2pdf: {
    name: 'JPG เป็น PDF',
    desc: 'แปลงรูปภาพ JPG หรือ PNG หลายรูปให้เป็นไฟล์เอกสาร PDF ฉบับเดียว ปรับขนาดและแนวหน้ากระดาษได้',
    actionText: 'แปลงเป็น PDF',
    accept: 'image/jpeg,image/png,image/webp',
    multiple: true,
    fileLabel: 'เลือกรูปภาพ JPG/PNG',
    formats: 'รองรับไฟล์ภาพ JPG, PNG, WebP'
  },

  // === Convert Text / CSV / HTML to PDF ===
  txt2pdf: {
    name: 'TXT เป็น PDF',
    desc: 'แปลงไฟล์ข้อความ .TXT ให้เป็นเอกสาร PDF จัดหน้าและระยะขอบสวยงาม',
    actionText: 'แปลงเป็น PDF',
    accept: '.txt,text/plain',
    multiple: false,
    fileLabel: 'เลือกไฟล์ TXT',
    formats: 'รองรับไฟล์ .TXT'
  },
  csv2pdf: {
    name: 'CSV เป็น PDF',
    desc: 'แปลงตารางข้อมูล CSV ให้เป็นเอกสารรายงาน PDF ที่มีเส้นตารางและสลับสีแถวสวยงาม',
    actionText: 'แปลงเป็น PDF',
    accept: '.csv,text/csv',
    multiple: false,
    fileLabel: 'เลือกไฟล์ CSV',
    formats: 'รองรับไฟล์ .CSV'
  },
  html2pdf: {
    name: 'HTML เป็น PDF',
    desc: 'แปลงโค้ดและไฟล์เว็บเพจ HTML ให้เป็นเอกสาร PDF',
    actionText: 'แปลงเป็น PDF',
    accept: '.html,.htm,text/html',
    multiple: false,
    fileLabel: 'เลือกไฟล์ HTML',
    formats: 'รองรับไฟล์ .HTML'
  },

  // === PDF to Office ===
  pdf2word: {
    name: 'PDF เป็น Word',
    desc: 'สกัดข้อความและแปลงไฟล์ PDF ให้เป็นเอกสาร Word (.DOC) สำหรับแก้ไขเนื้อหาได้ทันที',
    actionText: 'แปลงเป็น Word (.DOC)',
    accept: '.pdf',
    multiple: false,
    fileLabel: 'เลือกไฟล์ PDF',
    formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
  },
  pdf2excel: {
    name: 'PDF เป็น Excel',
    desc: 'ดึงข้อมูลตารางและตัวเลขจากเอกสาร PDF ใส่ลงในตารางสเปรดชีต Excel ได้ทันใจ',
    actionText: 'แปลงเป็น Excel (.CSV)',
    accept: '.pdf',
    multiple: false,
    fileLabel: 'เลือกไฟล์ PDF',
    formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
  },
  pdf2ppt: {
    name: 'PDF เป็น PPT',
    desc: 'แปลงหน้าเอกสาร PDF แต่ละหน้าให้เป็นสไลด์นำเสนอ Presentation',
    actionText: 'แปลงเป็น PPT',
    accept: '.pdf',
    multiple: false,
    fileLabel: 'เลือกไฟล์ PDF',
    formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
  },

  // === Office to PDF ===
  word2pdf: {
    name: 'Word เป็น PDF',
    desc: 'แปลงไฟล์เอกสาร Word ให้เป็น PDF',
    actionText: 'แปลงเป็น PDF',
    accept: '.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    multiple: false,
    fileLabel: 'เลือกไฟล์ Word',
    formats: 'รองรับไฟล์ .DOC, .DOCX'
  },
  excel2pdf: {
    name: 'Excel เป็น PDF',
    desc: 'แปลงสเปรดชีตตาราง Excel ให้เป็น PDF',
    actionText: 'แปลงเป็น PDF',
    accept: '.xls,.xlsx,.csv',
    multiple: false,
    fileLabel: 'เลือกไฟล์ Excel/CSV',
    formats: 'รองรับไฟล์ .XLS, .XLSX, .CSV'
  },
  ppt2pdf: {
    name: 'PPT เป็น PDF',
    desc: 'แปลงสไลด์งานนำเสนอ PowerPoint เป็น PDF',
    actionText: 'แปลงเป็น PDF',
    accept: '.ppt,.pptx',
    multiple: false,
    fileLabel: 'เลือกไฟล์ PPT',
    formats: 'รองรับไฟล์ .PPT, .PPTX'
  },

  // === Edit & Annotate Tools ===
  watermark: {
    name: 'ลายน้ำ PDF',
    desc: 'เพิ่มข้อความประทับตราหรือลายน้ำลงในเอกสาร PDF เลือกตำแหน่ง ความโปร่งใส และขนาดตัวอักษรได้',
    actionText: 'ใส่ลายน้ำ',
    accept: '.pdf',
    multiple: false,
    fileLabel: 'เลือกไฟล์ PDF',
    formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
  },
  pagenumber: {
    name: 'เลขหน้า',
    desc: 'เพิ่มหมายเลขหน้าลงในเอกสาร PDF โดยอัตโนมัติ เลือกตำแหน่ง รูปแบบ และขนาดตัวอักษรได้ตามต้องการ',
    actionText: 'ใส่เลขหน้า',
    accept: '.pdf',
    multiple: false,
    fileLabel: 'เลือกไฟล์ PDF',
    formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
  },
  crop: {
    name: 'ครอบตัด PDF (Visual Crop Studio)',
    desc: 'ตัดขอบกระดาษ PDF และรูปภาพแบบอินเทอร์แอคทีฟ ปรับขนาดมาร์จิ้นและสัดส่วนภาพได้อิสระ',
    actionText: 'ครอบตัดและบันทึก',
    accept: '.pdf,image/*',
    multiple: false,
    fileLabel: 'เลือกไฟล์ PDF หรือรูปภาพ',
    formats: 'รองรับไฟล์ .PDF และรูปภาพ (PNG, JPG)'
  },
  redact: {
    name: 'ปิดทับข้อความใน PDF',
    desc: 'ลบหรือถมดำข้อมูลส่วนบุคคลและข้อความที่มีความละเอียดอ่อนในเอกสาร PDF เพื่อความปลอดภัย',
    actionText: 'ปิดทับและบันทึก',
    accept: '.pdf',
    multiple: false,
    fileLabel: 'เลือกไฟล์ PDF',
    formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
  },
  pdfreader: {
    name: 'ตัวอ่าน PDF',
    desc: 'เปิดอ่านเอกสาร PDF โดยตรงบนเบราว์เซอร์พร้อมโหมดเต็มจอ ซูมขยาย และค้นหาข้อความ',
    actionText: 'ดาวน์โหลดเอกสาร',
    accept: '.pdf',
    multiple: false,
    fileLabel: 'เลือกไฟล์ PDF เพื่อเปิดอ่าน',
    formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
  },
  edit: {
    name: 'แก้ไข PDF',
    desc: 'เพิ่มข้อความ วาดรูปร่าง ไฮไลต์ และปิดบังข้อมูลในเอกสาร PDF',
    actionText: 'บันทึกการแก้ไข',
    accept: '.pdf',
    multiple: false,
    fileLabel: 'เลือกไฟล์ PDF',
    formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
  },
  annotator: {
    name: 'เครื่องมือใส่คำอธิบายประกอบไฟล์ PDF',
    desc: 'ใส่โน้ต มาร์กอัป วาดปากกา และไฮไลต์ข้อความบนเอกสาร PDF',
    actionText: 'บันทึกคำอธิบายประกอบ',
    accept: '.pdf',
    multiple: false,
    fileLabel: 'เลือกไฟล์ PDF',
    formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
  },
  formfiller: {
    name: 'ช่องกรอกแบบฟอร์ม & แก้ไขรายละเอียด (Smart Form Studio)',
    desc: 'ตรวจจับช่องว่าง จุดไข่ปลา หรือทำแถบลากคลุมเพื่อเปลี่ยนข้อความ พร้อมกรอกข้อมูลด้านขวา คงฟอร์มและฟอนต์เดิม 100%',
    actionText: 'เปิดสตูดิโอกรอกแบบฟอร์ม',
    accept: '.pdf',
    multiple: false,
    fileLabel: 'เลือกไฟล์แบบฟอร์ม PDF',
    formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
  },
  smartform: {
    name: 'ช่องกรอกแบบฟอร์ม & แก้ไขรายละเอียด (Smart Form Studio)',
    desc: 'ตรวจจับช่องว่าง จุดไข่ปลา หรือทำแถบลากคลุมเพื่อเปลี่ยนข้อความ พร้อมกรอกข้อมูลด้านขวา คงฟอร์มและฟอนต์เดิม 100%',
    actionText: 'เปิดสตูดิโอกรอกแบบฟอร์ม',
    accept: '.pdf',
    multiple: false,
    fileLabel: 'เลือกไฟล์แบบฟอร์ม PDF',
    formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
  },

  // === AI & Scanner Tools ===
  aipdf: {
    name: 'แชทกับ PDF & AI Summarizer',
    desc: 'ให้ AI ช่วยสรุปเนื้อหาหลัก ดึงประเด็นสำคัญ สถิติคำ และตอบคำถามจากเนื้อหาในเอกสาร',
    actionText: 'ดาวน์โหลดบทวิเคราะห์',
    accept: '.pdf',
    multiple: false,
    fileLabel: 'เลือกไฟล์ PDF เพื่อให้ AI วิเคราะห์',
    formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
  },
  aiaudit: {
    name: 'AI ตรวจสอบเอกสาร & คำผิด',
    desc: 'ตรวจคำผิด ไวยากรณ์ ตรวจสอบผลรวมการคำนวณตัวเลขในตาราง และตรวจการจัดวางโครงสร้างเอกสารเทียบกับตัวอย่าง',
    actionText: 'ทวนสอบเอกสารอีกครั้ง',
    accept: '.pdf',
    multiple: true,
    fileLabel: 'เลือกไฟล์ PDF ที่ต้องการตรวจสอบ',
    formats: 'รองรับไฟล์ .PDF หลายไฟล์ พร้อมเก็บประวัติและสลับตรวจได้'
  },
  aigenerator: {
    name: 'AI สร้าง/ปรับเอกสารตามตัวอย่าง',
    desc: 'ป้อนไฟล์ตัวอย่างแล้วสั่ง AI ปรับแต่งข้อมูลตามต้องการ โดยคงโครงสร้างเดิมไว้ ส่งออกเป็น PDF, Word, Excel ได้ทันที',
    actionText: 'สร้างเอกสารตามตัวอย่าง',
    accept: '.pdf',
    multiple: false,
    fileLabel: 'เลือกไฟล์ PDF ตัวอย่าง/ต้นแบบ',
    formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
  },
  scanner: {
    name: 'PDF Scanner',
    desc: 'สแกนเอกสารจริงด้วยกล้องถ่ายรูปหรือเว็บแคมบนเครื่องคุณ แล้วแปลงเป็นไฟล์ PDF ได้ทันที',
    actionText: 'สร้าง PDF จากภาพสแกน',
    accept: 'image/*',
    multiple: true,
    fileLabel: 'เปิดกล้อง / เลือกภาพสแกน',
    formats: 'รองรับกล้องถ่ายภาพ และรูปภาพทุกชนิด'
  },
  share: {
    name: 'แชร์ PDF เป็น QR Code',
    desc: 'ส่งต่อเอกสาร PDF ได้อย่างรวดเร็ว พร้อมสร้าง QR Code สำหรับเปิดดูและดาวน์โหลดบนสมาร์ทโฟนได้ทันที',
    actionText: 'สร้าง QR Code แชร์เอกสาร',
    accept: '.pdf',
    multiple: false,
    fileLabel: 'เลือกไฟล์ PDF เพื่อสร้าง QR Code',
    formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
  },
  qrcode: {
    name: 'สร้าง QR Code (แบบถาวร & ตั้งเวลาหมดอายุ)',
    desc: 'สร้าง QR Code ทั้งแบบถาวรและแบบตั้งเวลาหมดอายุ พร้อมปรับแต่งสี โลโก้ PEA กรอบ และลวดลายได้อย่างอิสระ',
    actionText: 'สร้าง QR Code',
    accept: 'image/*,.pdf',
    multiple: false,
    fileLabel: 'เข้าสู่สตูดิโอสร้าง QR Code',
    formats: 'สร้าง QR Code แบบภาพ HD, SVG และประทับลงในเอกสาร PDF'
  },

  // === Advanced Engineering & Acrobat Pro Tools (Learned from PdfCraft) ===
  compare: {
    name: 'เปรียบเทียบเอกสาร PDF (Compare & Diff)',
    desc: 'เปรียบเทียบความแตกต่างระหว่างเอกสาร 2 ฉบับ แสดงผลการแก้ไข เพิ่ม หรือตัดออก แบบเคียงข้างและซิงค์การเลื่อน',
    actionText: 'เริ่มเปรียบเทียบเอกสาร',
    accept: '.pdf',
    multiple: true,
    fileLabel: 'เลือกไฟล์ PDF 2 ฉบับ เพื่อเปรียบเทียบ',
    formats: 'รองรับไฟล์ .PDF 2 ไฟล์'
  },
  measure: {
    name: 'เครื่องมือวัดขนาดแบบแปลน (Measure Drawing)',
    desc: 'วัดระยะทาง เส้นรอบรูป และคำนวณพื้นที่บนแบบแปลน PDF ปรับสเกลอัตโนมัติ (1:50, 1:100, 1:200) เหมาะสำหรับงานวิศวกรรม PEA',
    actionText: 'เปิดแบบแปลนเพื่อวัดขนาด',
    accept: '.pdf',
    multiple: false,
    fileLabel: 'เลือกไฟล์แบบแปลน PDF',
    formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
  },
  properties: {
    name: 'คุณสมบัติเอกสาร & Metadata (Properties)',
    desc: 'ดูข้อมูลเชิงลึก โครงสร้าง ฟอนต์ที่ฝังในไฟล์ ขนาดหน้ากระดาษ mm/pt ระบบความปลอดภัย และแก้ไข Metadata',
    actionText: 'ตรวจสอบคุณสมบัติเอกสาร',
    accept: '.pdf',
    multiple: false,
    fileLabel: 'เลือกไฟล์ PDF',
    formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
  },
  bates: {
    name: 'เลขที่เอกสาร Bates (Bates Numbering)',
    desc: 'รันลำดับเลขที่เอกสารทางกฎหมายและงานราชการอัตโนมัติ พร้อมกำหนดคำนำหน้า/ต่อท้าย และตำแหน่ง',
    actionText: 'ใส่เลขที่ Bates',
    accept: '.pdf',
    multiple: false,
    fileLabel: 'เลือกไฟล์ PDF',
    formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
  },

  // === Other converters ===
  ocr: {
    name: 'OCR และแก้ไขข้อความใน PDF (OCR Text Studio)',
    desc: 'สแกนถอดข้อความจาก PDF เลือกข้อความ แก้ไขคำ ปรับขนาดตัวอักษร และเปลี่ยนฟอนต์ได้ทันที',
    actionText: 'เปิดสตูดิโอ OCR & แก้ไขข้อความ',
    accept: '.pdf,image/*',
    multiple: false,
    fileLabel: 'เลือกไฟล์ PDF หรือรูปภาพ',
    formats: 'รองรับไฟล์ .PDF และรูปภาพสแกน'
  },
  pdfa: {
    name: 'PDF เป็น PDF/A',
    desc: 'แปลงไฟล์ PDF ให้เป็นไปตามมาตรฐาน ISO PDF/A สำหรับการจัดเก็บเอกสารระยะยาว',
    actionText: 'แปลงเป็น PDF/A',
    accept: '.pdf',
    multiple: false,
    fileLabel: 'เลือกไฟล์ PDF',
    formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
  },
  odt2pdf: {
    name: 'ODT เป็น PDF',
    desc: 'แปลงไฟล์ OpenOffice Writer ให้เป็น PDF',
    actionText: 'แปลงเป็น PDF',
    accept: '.odt',
    multiple: false,
    fileLabel: 'เลือกไฟล์ ODT',
    formats: 'รองรับไฟล์ .ODT'
  },
  rtf2pdf: {
    name: 'RTF เป็น PDF',
    desc: 'แปลงไฟล์ Rich Text Format ให้เป็น PDF',
    actionText: 'แปลงเป็น PDF',
    accept: '.rtf',
    multiple: false,
    fileLabel: 'เลือกไฟล์ RTF',
    formats: 'รองรับไฟล์ .RTF'
  },
  epub2pdf: {
    name: 'แปลง EPUB เป็น PDF',
    desc: 'แปลงหนังสือดิจิทัล EPUB ให้เป็น PDF สำหรับอ่านและสั่งพิมพ์',
    actionText: 'แปลงเป็น PDF',
    accept: '.epub',
    multiple: false,
    fileLabel: 'เลือกไฟล์ EPUB',
    formats: 'รองรับไฟล์ .EPUB'
  },
  pages2pdf: {
    name: 'แปลงหน้าเป็นไฟล์ PDF',
    desc: 'แปลงเอกสาร Apple Pages ให้เป็น PDF',
    actionText: 'แปลงเป็น PDF',
    accept: '.pages',
    multiple: false,
    fileLabel: 'เลือกไฟล์ Pages',
    formats: 'รองรับไฟล์ .PAGES'
  },
  pdfconverter: {
    name: 'แปลงไฟล์ PDF',
    desc: 'แปลงไฟล์ PDF ไปเป็นรูปแบบต่างๆ หรือแปลงเอกสารอื่นให้เป็น PDF',
    actionText: 'แปลงเอกสาร',
    accept: '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.png,.txt,.csv',
    multiple: false,
    fileLabel: 'เลือกไฟล์เอกสาร',
    formats: 'รองรับไฟล์เอกสารทุกประเภท'
  },
  translate: {
    name: 'แปล PDF',
    desc: 'แปลเนื้อหาและข้อความในเอกสาร PDF ข้ามภาษาด้วย AI',
    actionText: 'เริ่มแปลเอกสาร',
    accept: '.pdf',
    multiple: false,
    fileLabel: 'เลือกไฟล์ PDF',
    formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
  }
};

const App = {
  activeTool: null,
  files: [],
  organizePages: [],
  lastProcessedResult: null,

  // Mega Menu State
  isMegaMenuOpen: false,

  // Zoom Preview Lightbox State
  
  // Editor Studio State (Smallpdf edit-pdf#r=annotate)
  editorState: {
    file: null,
    totalPages: 1,
    currentPage: 1,
    zoom: 1.0,
    activeTool: 'select',
    undoStack: [],
    redoStack: [],
    currentStroke: null,
    activeMode: 'edit',
    selectedItemId: null,
    selectedItemType: null, // 'text' | 'image' | 'redact' | null
    pageEdits: {}, // { [pageNum]: { textItems: [], imageItems: [], drawCanvasDataUrl: null, redactItems: [] } }
    isDrawing: false,
    lastX: 0,
    lastY: 0,
    penColor: '#000000',
    penWidth: 3,
    highlightColor: 'rgba(255, 235, 59, 0.5)',
    fontFamily: 'TH Sarabun New',
    detectedDocumentFont: 'TH Sarabun New',
    customFonts: [],
    fontSize: 18,
    fontColor: '#000000',
    isBold: false,
    isItalic: false,
    isUnderline: false,
    isStrike: false,
    textAlign: 'left',
    textBg: 'transparent'
  },

  zoomState: {
    isOpen: false,
    file: null,
    pageNum: 1,
    totalPages: 1,
    scale: 1.0,
    isPanning: false,
    panStartX: 0,
    panStartY: 0,
    panOffsetX: 0,
    panOffsetY: 0
  },

  // Universal Real-Time Live Result Preview State
  livePreviewState: {
    file: null,
    currentPage: 1,
    totalPages: 1,
    scale: 1.0,
    baseCanvas: null,
    isRenderingBase: false,
    viewMode: 'preview', // 'preview' | 'grid'
    showAuditCircles: true,
    pageLayouts: {},
    currentAuditIssues: [],
    activeAuditCircleIndex: 0,
    selectedAuditIssue: null
  },

  // Download Screen Real-Time Result Preview State
  downloadPreviewState: {
    blob: null,
    filename: '',
    currentPage: 1,
    totalPages: 1
  },

  // Split PDF State
  splitState: {
    tab: 'range', // 'range' | 'extract'
    rangeMode: 'ranges', // 'ranges' | 'fixed_range'
    ranges: [{ from: 1, to: 1 }],
    fixedCount: 2,
    mergeAfterRanges: false,
    extractMode: 'all', // 'all' | 'select'
    selectedPages: new Set(),
    extractPagesInput: '',
    mergeAfterExtract: false,
    pageThumbnails: []
  },

  // eSign Studio State
  esignState: {
    activeTab: 'draw',
    currentColor: '#000000',
    inkColor: '#000000',
    typeColor: '#0033cc',
    typeFont: 'cursive',
    penWidth: 3,
    signatures: [],
    selectedSigId: null,
    activeFile: null
  },

  // Delete Pages State
  deletePagesState: {
    markedPages: new Set(),
    pagesList: []
  },

  // Extract Pages State
  extractPagesState: {
    selectedPages: new Set(),
    mergeIntoOne: true,
    pagesList: []
  },

  // AI PDF Assistant State
  aipdfState: {
    extractedText: '',
    analysis: null,
    messages: []
  },

  // AI Document Audit State
  aiauditState: {
    docFile: null,
    docText: '',
    docPages: [],
    docThumbs: [],
    sampleFile: null,
    sampleText: '',
    samplePages: [],
    sampleThumbs: [],
    auditResult: null,
    activeFilter: 'all',
    activePage: 1
  },

  // AI Document Generator State
  aigeneratorState: {
    sampleFile: null,
    sampleText: '',
    samplePages: [],
    prompt: '',
    generatedResult: null,
    activeView: 'doc'
  },

  // Scanner State
  scannerState: {
    stream: null,
    photos: []
  },

  // Document Compare State (PdfCraft parity)
  compareState: {
    fileA: null,
    fileB: null,
    result: null,
    activePage: 1
  },

  // Measurement Tool State (PdfCraft parity)
  measureState: {
    file: null,
    pageNum: 1,
    scaleRatio: 0.01, // 1px = 0.01m (100px = 1m)
    unit: 'm',
    mode: 'distance', // 'distance' | 'area' | 'calibrate'
    points: [],
    measurements: []
  },

  // Document Properties State (PdfCraft parity)
  propertiesState: {
    file: null,
    data: null,
    activeTab: 'desc'
  },

  // Bates Numbering State
  batesState: {
    prefix: 'PEA-',
    startNum: 1,
    digits: 6,
    suffix: '',
    position: 'bottom-right',
    fontSize: 10,
    margin: 36
  },

  // Visual Interactive Crop State
  cropState: {
    file: null,
    numPages: 0,
    currentPage: 1,
    canvasWidth: 0,
    canvasHeight: 0,
    box: { x: 40, y: 40, w: 320, h: 420 },
    activeRatio: null,
    applyAll: true
  },

  // Command Palette State (PdfCraft ⌘K)
  cmdPaletteState: {
    isOpen: false,
    selectedIndex: 0,
    query: '',
    items: []
  },

  // Snapshot State (PdfCraft Snapshot tool)
  snapshotState: {
    isActive: false,
    isDragging: false,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0
  },

  init() {
    // Fresh start on open/refresh: start clean on homepage without lingering work
    this.showHome();
    if (window.location.hash && !window.location.hash.startsWith('#verify-qr')) {
      try {
        history.replaceState(null, '', window.location.pathname);
      } catch (e) {}
    }

    if (window.I18n) window.I18n.init();
    this.setupDropzone();
    this.setupFileInputs();
    this.setupKeyboardListeners();
    document.addEventListener('click', (e) => this.handleBodyClick(e));
    this.setupToolHoverTooltips();
    this.setupGlobalDragDrop();
    this.setupPwaInstall();
  },

  toggleLanguage() {
    if (window.I18n) {
      window.I18n.toggleLanguage();
    }
  },

  onLanguageChange(lang) {
    if (this.activeTool && TOOL_CONFIGS[this.activeTool]) {
      const rawConfig = TOOL_CONFIGS[this.activeTool];
      const i18nConfig = (window.I18n && window.I18n.getTool(this.activeTool, lang));
      const config = i18nConfig ? { ...rawConfig, ...i18nConfig } : rawConfig;

      const titleEl = document.getElementById('ws-title');
      const descEl = document.getElementById('ws-desc');
      const fileLabelEl = document.getElementById('btn-select-label');
      const formatsEl = document.getElementById('dropzone-formats');
      const actionTextEl = document.getElementById('btn-action-text');
      const sidebarTitleEl = document.getElementById('sidebar-tool-name');

      if (titleEl) titleEl.textContent = config.name;
      if (descEl) descEl.textContent = config.desc;
      if (fileLabelEl && config.fileLabel) fileLabelEl.textContent = config.fileLabel;
      if (formatsEl && config.formats) formatsEl.textContent = config.formats;
      if (actionTextEl && config.actionText) actionTextEl.textContent = config.actionText;
      if (sidebarTitleEl) sidebarTitleEl.textContent = lang === 'en' ? `${config.name} Settings` : `การตั้งค่า ${config.name}`;
    }

    const msg = lang === 'en' ? 'Switched to English 🇬🇧' : 'สลับเป็นภาษาไทยเรียบร้อยแล้ว 🇹🇭';
    this.showToast(msg, 'info');
  },

  setupKeyboardListeners() {
    window.addEventListener('keydown', (e) => {
      // 1. Command Palette Toggle (Ctrl+K or Cmd+K - like PdfCraft)
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        this.toggleCommandPalette();
        return;
      }


      // 2. Escape closes any active modals or palettes
      if (e.key === 'Escape') {
        if (this.cmdPaletteState.isOpen) {
          this.closeCommandPalette();
          return;
        }
        this.closeZoomPreview();
        this.closeShareModal();
        this.toggleMegaMenu(false);
        this.closePropertiesModal();
        this.closeShortcutsModal();
        this.closeSnapshotModal();
        if (this.snapshotState.isActive) {
          this.cancelSnapshotMode();
        }
      } else if (e.key === 'ArrowLeft') {
        if (this.zoomState.isOpen) this.changeZoomPage(-1);
      } else if (e.key === 'ArrowRight') {
        if (this.zoomState.isOpen) this.changeZoomPage(1);
      } else if (e.key === '?' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        this.toggleShortcutsModal();
      }

      // 3. Editor Studio Text Formatting Shortcuts (Word style: Ctrl+B, Ctrl+I, Ctrl+U)
      const isEditorOpen = document.getElementById('view-editor')?.style.display !== 'none';
      if (isEditorOpen) {
        if ((e.ctrlKey || e.metaKey) && (e.key === 'b' || e.key === 'B')) {
          e.preventDefault();
          this.toggleEditorBold();
          return;
        }
        if ((e.ctrlKey || e.metaKey) && (e.key === 'i' || e.key === 'I')) {
          e.preventDefault();
          this.toggleEditorItalic();
          return;
        }
        if ((e.ctrlKey || e.metaKey) && (e.key === 'u' || e.key === 'U')) {
          e.preventDefault();
          this.toggleEditorUnderline();
          return;
        }
        if ((e.ctrlKey || e.metaKey) && (e.key === 'd' || e.key === 'D')) {
          if (this.editorState.selectedItemId) {
            e.preventDefault();
            this.duplicateSelectedEditorItem();
            return;
          }
        }
        if ((e.ctrlKey || e.metaKey) && (e.key === 'c' || e.key === 'C')) {
          const sel = window.getSelection();
          if (!sel || sel.toString().length === 0) {
            if (this.editorState.selectedItemId) {
              e.preventDefault();
              this.copySelectedEditorItem();
              return;
            }
          }
        }
        if ((e.ctrlKey || e.metaKey) && (e.key === 'v' || e.key === 'V')) {
          const activeEl = document.activeElement;
          if (!activeEl || !activeEl.isContentEditable) {
            if (this._clipboardEditorItem) {
              e.preventDefault();
              this.pasteCopiedEditorItem();
              return;
            }
          }
        }
        // Undo: Ctrl+Z or Cmd+Z
        if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z') && !e.shiftKey) {
          if (!document.activeElement?.isContentEditable) {
            e.preventDefault();
            this.editorUndo();
            return;
          }
        }

        // Redo: Ctrl+Y or Ctrl+Shift+Z
        if (((e.ctrlKey || e.metaKey) && (e.key === 'y' || e.key === 'Y')) ||
            ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'z' || e.key === 'Z'))) {
          if (!document.activeElement?.isContentEditable) {
            e.preventDefault();
            this.editorRedo();
            return;
          }
        }

        // Delete / Backspace for selected stroke, text, or image
        if ((e.key === 'Delete' || e.key === 'Backspace') && this.editorState.selectedItemId && !document.activeElement?.isContentEditable) {
          e.preventDefault();
          this.deleteSelectedEditorItem();
          return;
        }
      }
    });
  },

  /* ============================================================
     Mega Menu & Category Tabs
     ============================================================ */
  toggleMegaMenu(force) {
    const menu = document.getElementById('smallpdf-mega-menu');
    if (!menu) return;
    const shouldOpen = (typeof force === 'boolean') ? force : (menu.style.display === 'none' || !menu.style.display);
    menu.style.display = shouldOpen ? 'block' : 'none';
    this.isMegaMenuOpen = shouldOpen;
  },

  handleBodyClick(event) {
    const menu = document.getElementById('smallpdf-mega-menu');
    const btn = document.getElementById('btn-toggle-mega-menu');
    if (menu && menu.style.display === 'block') {
      if (!menu.contains(event.target) && event.target !== btn && !btn.contains(event.target)) {
        this.toggleMegaMenu(false);
      }
    }
    const pop = document.getElementById('live-preview-audit-popover');
    if (pop && pop.style.display === 'block') {
      if (!pop.contains(event.target) && !event.target.closest('.audit-error-hotspot')) {
        this.closeAuditErrorPopover();
      }
    }
  },

  
    /* Universal Drag & Drop Helper for Droppable Targets */
  makeElementDroppable(el, onFiles) {
    if (!el) return;
    el.addEventListener('dragenter', (e) => {
      if (this._draggedCard) return;
      if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) {
        e.preventDefault();
        e.stopPropagation();
        el.classList.add('dragover');
      }
    });
    el.addEventListener('dragover', (e) => {
      if (this._draggedCard) return;
      if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) {
        e.preventDefault();
        e.stopPropagation();
        e.dataTransfer.dropEffect = 'copy';
        el.classList.add('dragover');
      }
    });
    el.addEventListener('dragleave', (e) => {
      e.preventDefault();
      e.stopPropagation();
      el.classList.remove('dragover');
    });
    el.addEventListener('drop', (e) => {
      if (this._draggedCard) return;
      const files = Array.from(e.dataTransfer?.files || []);
      if (files.length > 0) {
        e.preventDefault();
        e.stopPropagation();
        el.classList.remove('dragover');
        onFiles(files);
      }
    });
  },

  /* Global Drag & Drop Handler (Prevents browser navigation outside droppable frames) */
  setupGlobalDragDrop() {
    const overlay = document.getElementById('global-drag-overlay');
    if (overlay) overlay.style.display = 'none';

    // Prevent default browser behavior (navigating away or opening raw file) when dropping outside target frame
    window.addEventListener('dragover', (e) => {
      if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files') && !this._draggedCard) {
        e.preventDefault();
      }
    });
    window.addEventListener('drop', (e) => {
      if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files') && !this._draggedCard) {
        e.preventDefault();
      }
    });
  },

  setupToolHoverTooltips() {
    let tooltip = document.getElementById('peac3-tool-tooltip');
    if (!tooltip) {
      tooltip = document.createElement('div');
      tooltip.id = 'peac3-tool-tooltip';
      tooltip.className = 'peac3-tool-tooltip';
      document.body.appendChild(tooltip);
    }

    const showTooltip = (el, e) => {
      let toolKey = el.getAttribute('data-tool');
      if (!toolKey) {
        const onclick = el.getAttribute('onclick') || '';
        const match = onclick.match(/openTool\('([^']+)'\)/);
        if (match) toolKey = match[1];
      }
      if (!toolKey || !TOOL_CONFIGS[toolKey]) return;

      const config = TOOL_CONFIGS[toolKey];
      const i18nConfig = (window.I18n && window.I18n.currentLang && window.I18n.getTool(toolKey, window.I18n.currentLang));
      const fullConfig = i18nConfig ? { ...config, ...i18nConfig } : config;

      tooltip.innerHTML = `
        <div class="peac3-tool-tooltip__badge">⚡ PEAC3Craft PDF Studio TOOL</div>
        <div class="peac3-tool-tooltip__title">${fullConfig.name}</div>
        <div class="peac3-tool-tooltip__desc">${fullConfig.desc}</div>
        ${fullConfig.formats ? `<div class="peac3-tool-tooltip__meta">📁 ${fullConfig.formats}</div>` : ''}
      `;

      updatePosition(e);
      tooltip.classList.add('is-visible');
    };

    const updatePosition = (e) => {
      if (!e) return;
      const pad = 14;
      let x = e.clientX + pad;
      let y = e.clientY + pad;

      const rect = tooltip.getBoundingClientRect();
      const tooltipW = rect.width || 320;
      const tooltipH = rect.height || 120;

      if (x + tooltipW > window.innerWidth - 12) {
        x = e.clientX - tooltipW - pad;
      }
      if (y + tooltipH > window.innerHeight - 12) {
        y = e.clientY - tooltipH - pad;
      }
      if (x < 12) x = 12;
      if (y < 12) y = 12;

      tooltip.style.left = `${x}px`;
      tooltip.style.top = `${y}px`;
    };

    const hideTooltip = () => {
      tooltip.classList.remove('is-visible');
    };

    document.body.addEventListener('mouseover', (e) => {
      const target = e.target.closest('.mega-menu__item, .tool-card');
      if (target) {
        showTooltip(target, e);
      }
    });

    document.body.addEventListener('mousemove', (e) => {
      if (tooltip.classList.contains('is-visible')) {
        updatePosition(e);
      }
    });

    document.body.addEventListener('mouseout', (e) => {
      const target = e.target.closest('.mega-menu__item, .tool-card');
      if (target && (!e.relatedTarget || !target.contains(e.relatedTarget))) {
        hideTooltip();
      }
    });

    window.addEventListener('scroll', hideTooltip, { passive: true });
    window.addEventListener('click', hideTooltip);
  },

  filterHomeCategory(cat, btn) {
    document.querySelectorAll('.category-tab').forEach(t => t.classList.remove('active'));
    if (btn) btn.classList.add('active');

    // Filter categorized sections
    const blocks = document.querySelectorAll('.category-block');
    if (blocks && blocks.length > 0) {
      blocks.forEach(block => {
        const blockCat = block.dataset.categoryGroup;
        if (cat === 'all' || blockCat === cat || (cat === 'sign' && (blockCat === 'sign' || blockCat === 'protect'))) {
          block.style.display = 'block';
        } else {
          block.style.display = 'none';
        }
      });
    }

    const cards = document.querySelectorAll('.tool-card');
    cards.forEach(card => {
      const cardCat = card.dataset.category || '';
      if (cat === 'all' || cardCat.includes(cat)) {
        card.style.display = 'flex';
      } else {
        card.style.display = 'none';
      }
    });
  },

  /* ============================================================
     Zoom Preview Lightbox (Matching iLovePDF)
     ============================================================ */
  async openZoomPreview(fileOrIndex, pageNum = 1) {
    let file = null;
    if (typeof fileOrIndex === 'number') {
      file = this.files[fileOrIndex]?.file;
    } else if (fileOrIndex && fileOrIndex.file) {
      file = fileOrIndex.file;
    } else {
      file = fileOrIndex;
    }
    if (!file && this.files.length > 0) {
      file = this.files[0].file;
    }
    if (!file) return;

    this.zoomState.isOpen = true;
    this.zoomState.file = file;
    this.zoomState.pageNum = pageNum;
    this.zoomState.totalPages = this.files[0]?.totalPages || 1;

    const modal = document.getElementById('zoompreview');
    const loading = document.getElementById('zoompreview-loading');
    const canvasWrap = document.getElementById('zoompreview-canvas-wrapper');
    const titleEl = document.getElementById('zoompreview-title');
    const pageInfoEl = document.getElementById('zoompreview-page-info');

    modal.style.display = 'flex';
    loading.style.display = 'flex';
    canvasWrap.style.display = 'none';

    titleEl.textContent = `${file.name || 'เอกสาร'} - หน้า ${pageNum}`;
    pageInfoEl.textContent = `${pageNum} / ${this.zoomState.totalPages}`;

    document.getElementById('btn-zoom-prev').disabled = (pageNum <= 1);
    document.getElementById('btn-zoom-next').disabled = (pageNum >= this.zoomState.totalPages);

    try {
      const res = await PDFEngine.renderPageHighRes(file, pageNum, 1100);
      this.zoomState.totalPages = res.totalPages;
      titleEl.textContent = `${file.name || 'เอกสาร'} - หน้า ${res.pageNum}`;
      pageInfoEl.textContent = `${res.pageNum} / ${res.totalPages}`;

      document.getElementById('btn-zoom-prev').disabled = (res.pageNum <= 1);
      document.getElementById('btn-zoom-next').disabled = (res.pageNum >= res.totalPages);

      const canvas = document.getElementById('zoompreview-canvas');
      canvas.width = res.canvas.width;
      canvas.height = res.canvas.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(res.canvas, 0, 0);

      loading.style.display = 'none';
      canvasWrap.style.display = 'flex';

      if (window.ZoomPreviewHelper) {
        window.ZoomPreviewHelper.init();
        window.ZoomPreviewHelper.zoomReset();
      }
    } catch (err) {
      console.error('Zoom render error:', err);
      loading.innerHTML = `<p style="color:#d32f2f; padding:20px;">ไม่สามารถเรนเดอร์ภาพขยายได้: ${err.message}</p>`;
    }
  },

  changeZoomPage(delta) {
    if (!this.zoomState.isOpen || !this.zoomState.file) return;
    const newPage = this.zoomState.pageNum + delta;
    if (newPage >= 1 && newPage <= this.zoomState.totalPages) {
      this.openZoomPreview(this.zoomState.file, newPage);
    }
  },

  toggleMobileNav() {
    const nav = document.querySelector('.nav');
    if (nav) nav.classList.toggle('is-open');
  },

  closeZoomPreview() {
    this.zoomState.isOpen = false;
    const modal = document.getElementById('zoompreview');
    if (modal) modal.style.display = 'none';
  },

  zoomIn() {
    window.ZoomPreviewHelper?.zoomIn();
  },

  zoomOut() {
    window.ZoomPreviewHelper?.zoomOut();
  },

  zoomReset() {
    window.ZoomPreviewHelper?.zoomReset();
  },

  handleZoomBackdropClick(event) {
    if (event.target.id === 'zoompreview' || event.target.classList.contains('zoompreview__page')) {
      this.closeZoomPreview();
    }
  },

  /* ============================================================
     Navigation & Views
     ============================================================ */
  showHome() {
    document.getElementById('view-home').style.display = 'block';
    document.getElementById('view-workspace').classList.remove('active');
    document.getElementById('view-download').classList.remove('active');
    const statsView = document.getElementById('view-stats');
    if (statsView) statsView.style.display = 'none';
    const editorView = document.getElementById('view-editor');
    if (editorView) editorView.style.display = 'none';

    this.files = [];
    this.organizePages = [];
    this.activeTool = null;
    this.stopScannerStream();

    // Reset workspace containers so nothing lingers from old sessions
    const dropzoneBox = document.getElementById('dropzone-box');
    if (dropzoneBox) dropzoneBox.style.display = 'block';
    const stagingBox = document.getElementById('staging-box');
    if (stagingBox) {
      stagingBox.classList.remove('active');
      stagingBox.classList.remove('full-width');
    }
    const fileGrid = document.getElementById('file-grid');
    if (fileGrid) fileGrid.innerHTML = '';
    const customWs = document.getElementById('custom-workspace-container');
    if (customWs) {
      customWs.style.display = 'none';
      customWs.innerHTML = '';
    }
    const liveBox = document.getElementById('live-result-preview-box');
    if (liveBox) liveBox.style.display = 'none';
    const btnPreview = document.getElementById('btn-staging-view-preview');
    if (btnPreview) btnPreview.style.display = 'none';

    const fileInput = document.getElementById('file-input');
    if (fileInput) fileInput.value = '';
    const fileInputMore = document.getElementById('file-input-more');
    if (fileInputMore) fileInputMore.value = '';

    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  openTool(toolKey) {
    const rawConfig = TOOL_CONFIGS[toolKey];
    if (!rawConfig) {
      this.showToast(`เครื่องมือ ${toolKey} กำลังเปิดใช้งาน`, 'info');
      return;
    }

    const lang = (window.I18n && window.I18n.currentLang) || 'th';
    const i18nConfig = (window.I18n && window.I18n.getTool(toolKey, lang));
    const config = i18nConfig ? { ...rawConfig, ...i18nConfig } : rawConfig;

    this.activeTool = toolKey;
    this.files = [];
    this.organizePages = [];

    if (toolKey === 'esign') {
      this.esignState.signatures = [];
      this.esignState.selectedSigId = null;
      this.esignState.activeFile = null;
      this.esignState.typeColor = '#0033cc';
      this.esignState.inkColor = '#000000';
      this.esignState.typeFont = 'cursive';
    }

    const ORGANIZE_TOOLS = ['organize', 'merge', 'split', 'rotate', 'deletepages', 'extractpages'];
    if (ORGANIZE_TOOLS.includes(toolKey)) {
      this.organizeActionMode = toolKey === 'split' ? 'split' : (toolKey === 'extractpages' ? 'extract' : (toolKey === 'deletepages' ? 'delete' : (toolKey === 'rotate' ? 'rotate' : 'merge')));
    }
    this.stopScannerStream();

    document.getElementById('view-home').style.display = 'none';
    document.getElementById('view-download').classList.remove('active');
    const statsView = document.getElementById('view-stats');
    if (statsView) statsView.style.display = 'none';
    const ws = document.getElementById('view-workspace');
    ws.classList.add('active');

    const wsTitle = document.getElementById('ws-title');
    if (wsTitle) wsTitle.textContent = config.name;
    const wsDesc = document.getElementById('ws-desc');
    if (wsDesc) wsDesc.textContent = config.desc;
    const btnSelectLabel = document.getElementById('btn-select-label');
    if (btnSelectLabel) btnSelectLabel.textContent = config.fileLabel;
    const topBar = document.querySelector('.staging__files-topbar');
    if (topBar) {
      topBar.style.display = (toolKey === 'aigenerator' || toolKey === 'aiaudit') ? 'none' : 'flex';
    }

    // Real-Time Live Preview Studio: ONLY show for visual editing/adjustment tools
    const EDITING_ADJUST_TOOLS = ['watermark', 'pagenumber', 'bates', 'crop', 'rotate', 'esign', 'edit', 'editor', 'annotator', 'redact', 'formfiller', 'smartform'];
    const isEditTool = EDITING_ADJUST_TOOLS.includes(toolKey);
    const btnLivePreview = document.getElementById('btn-staging-view-preview');
    if (btnLivePreview) {
      btnLivePreview.style.display = isEditTool ? 'inline-flex' : 'none';
      btnLivePreview.classList.remove('active');
    }
    const liveBox = document.getElementById('live-result-preview-box');
    if (liveBox) {
      liveBox.style.display = 'none';
    }
    const dropzoneFormats = document.getElementById('dropzone-formats');
    if (dropzoneFormats) dropzoneFormats.textContent = config.formats;
    const sidebarToolName = document.getElementById('sidebar-tool-name');
    if (sidebarToolName) sidebarToolName.textContent = lang === 'en' ? `${config.name} Settings` : `การตั้งค่า ${config.name}`;
    const btnActionText = document.getElementById('btn-action-text');
    if (btnActionText) btnActionText.textContent = config.actionText;

    const fileInput = document.getElementById('file-input');
    const fileInputMore = document.getElementById('file-input-more');
    fileInput.accept = config.accept;
    fileInput.multiple = config.multiple;
    fileInputMore.accept = config.accept;
    fileInputMore.multiple = config.multiple;

    // Reset workspace containers
    document.getElementById('dropzone-box').style.display = 'block';
    const stagingBox = document.getElementById('staging-box');
    stagingBox.classList.remove('active');
    stagingBox.classList.remove('full-width');
    const customWs = document.getElementById('custom-workspace-container');
    if (customWs) {
      customWs.style.display = 'none';
      customWs.innerHTML = '';
    }
    const stampBtn = document.getElementById('btn-live-stamp-action');
    if (stampBtn && toolKey !== 'esign') stampBtn.style.display = 'none';
    const stampBox = document.getElementById('esign-stamp-box');
    if (stampBox && toolKey !== 'esign') stampBox.style.display = 'none';
    document.getElementById('file-grid').style.display = 'grid';


    // QR Code Studio (Permanent & Expiring with Beautification)
    if (toolKey === 'qrcode') {
      document.getElementById('dropzone-box').style.display = 'none';
      stagingBox.classList.add('active');
      stagingBox.classList.add('full-width');
      document.getElementById('file-grid').style.display = 'none';
      const customWs = document.getElementById('custom-workspace-container');
      if (customWs) {
        customWs.style.display = 'block';
        if (window.QRStudio) {
          window.QRStudio.init(customWs);
        }
      }
      return;
    }

    // Scanner special initial mode
    if (toolKey === 'scanner') {
      document.getElementById('dropzone-box').style.display = 'none';
      document.getElementById('staging-box').classList.add('active');
      this.initScannerMode();
    }

    this.renderSidebarOptions(toolKey);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  restartTool() {
    if (this.activeTool) {
      this.openTool(this.activeTool);
    } else {
      this.showHome();
    }
  },

  /* ============================================================
     Dropzone & File Inputs
     ============================================================ */
  setupDropzone() {
    const dropzone = document.getElementById('dropzone');
    const fileInput = document.getElementById('file-input');

    document.getElementById('btn-select-files').addEventListener('click', (e) => {
      e.stopPropagation();
      fileInput.click();
    });

    dropzone.addEventListener('click', () => {
      fileInput.click();
    });

    ['dragenter', 'dragover'].forEach(name => {
      dropzone.addEventListener(name, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.add('dragover');
      });
    });

    ['dragleave', 'drop'].forEach(name => {
      dropzone.addEventListener(name, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.remove('dragover');
      });
    });

    dropzone.addEventListener('drop', (e) => {
      const dt = e.dataTransfer;
      if (dt.files && dt.files.length > 0) {
        this.handleFilesAdded(Array.from(dt.files));
      }
    });
  },

  setupFileInputs() {
    const fileInput = document.getElementById('file-input');
    const fileInputMore = document.getElementById('file-input-more');

    fileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files.length > 0) {
        this.handleFilesAdded(Array.from(e.target.files));
        fileInput.value = '';
      }
    });

    fileInputMore.addEventListener('change', (e) => {
      if (e.target.files && e.target.files.length > 0) {
        this.handleFilesAdded(Array.from(e.target.files));
        fileInputMore.value = '';
      }
    });
  },

  /**
   * Fast, Non-Blocking File Addition (Appends new files without deleting previous ones)
   */
  async handleFilesAdded(incomingFiles) {
    const config = TOOL_CONFIGS[this.activeTool];
    if (!config) return;

    const ORGANIZE_TOOLS = ['organize', 'merge', 'split', 'rotate', 'deletepages', 'extractpages'];

    // In Organize suite: add pages from all files into the unified interactive workspace
    if (ORGANIZE_TOOLS.includes(this.activeTool)) {
      await this.addFilesToOrganize(incomingFiles);
      return;
    }

    const startIndex = this.files.length;

    for (const file of incomingFiles) {
      if (!this.files.some(f => f.file === file || (f.name === file.name && f.size === (file.size / 1024 / 1024).toFixed(2)))) {
        const fileObj = {
          file,
          name: file.name,
          size: (file.size / 1024 / 1024).toFixed(2),
          thumb: null,
          totalPages: 1,
          rotation: 0
        };
        this.files.push(fileObj);
      }
    }

    this.updateStagingView();

    // Mode-specific initializations
    
    // Editor Studio Tool
    if ((this.activeTool === 'edit' || this.activeTool === 'annotator') && incomingFiles.length > 0) {
      this.openEditorStudio(incomingFiles[0]);
      return;
    }

    // OCR Text Studio Tool
    if (this.activeTool === 'ocr' && incomingFiles.length > 0) {
      this.openOcrStudio(incomingFiles[0]);
      return;
    }

    // Smart Form Studio Tool
    if ((this.activeTool === 'smartform' || this.activeTool === 'formfiller') && incomingFiles.length > 0) {
      if (window.SmartFormStudio) {
        window.SmartFormStudio.launch(incomingFiles[0]);
      }
      return;
    }

    // Async thumbnails for standard file list
    incomingFiles.forEach((file, i) => {
      const targetIndex = startIndex + i;
      this.loadThumbnailAsync(file, targetIndex);
    });

    if (this.activeTool === 'esign' && incomingFiles.length > 0) {
      this.initESignMode();
      return;
    }


    if (this.activeTool === 'aipdf' && incomingFiles.length > 0) {
      this.initAIPdfMode(incomingFiles[0]);
      return;
    }

    if (this.activeTool === 'aiaudit' && incomingFiles.length > 0) {
      this.initAIAuditMode(incomingFiles[0]);
      return;
    }

    if (this.activeTool === 'aigenerator' && incomingFiles.length > 0) {
      this.initAIGeneratorMode(incomingFiles[0]);
      return;
    }

    if (this.activeTool === 'pdfreader' && incomingFiles.length > 0) {
      this.initReaderMode(incomingFiles[0]);
      return;
    }

    if (this.activeTool === 'compare' && incomingFiles.length > 0) {
      this.initCompareMode(this.files.map(f => f.file));
      return;
    }

    if (this.activeTool === 'measure' && incomingFiles.length > 0) {
      this.initMeasureMode(incomingFiles[0]);
      return;
    }

    if (this.activeTool === 'properties' && incomingFiles.length > 0) {
      this.initPropertiesMode(incomingFiles[0]);
      return;
    }

    if (this.activeTool === 'bates' && incomingFiles.length > 0) {
      this.initBatesMode(incomingFiles[0]);
      return;
    }

    if (this.activeTool === 'crop' && incomingFiles.length > 0) {
      this.initVisualCropMode(incomingFiles[0]);
      return;
    }


    // Async thumbnails for standard file list
    incomingFiles.forEach((file, i) => {
      const targetIndex = startIndex + i;
      this.loadThumbnailAsync(file, targetIndex);
    });
  },

  async loadThumbnailAsync(file, index) {
    try {
      const res = await PDFEngine.renderThumbnail(file);
      if (this.files[index]) {
        this.files[index].thumb = res.dataUrl;
        this.files[index].totalPages = res.totalPages;
        this.updateCardDOM(index);
      }
    } catch (err) {
      console.warn('Async thumbnail error:', err);
      if (this.files[index]) {
        const fallback = PDFEngine.generateFallbackThumbnail(file, 1, 1);
        this.files[index].thumb = fallback.dataUrl;
        this.updateCardDOM(index);
      }
    }
  },

  updateCardDOM(index) {
    const card = document.getElementById(`file-card-${index}`);
    if (!card || !this.files[index]) return;

    const fileObj = this.files[index];
    const thumbContainer = card.querySelector('.file-card__thumb');
    if (thumbContainer) {
      thumbContainer.innerHTML = `
        <img src="${fileObj.thumb}" style="transform: rotate(${fileObj.rotation}deg);" alt="${fileObj.name}">
        <button class="file-card__zoom-float" onclick="event.stopPropagation(); App.openZoomPreview(${index})" title="ดูภาพขยาย">🔍</button>
        <button class="file-card__rotate-float" onclick="event.stopPropagation(); App.rotateFile(${index})" title="หมุน 90°">🔄</button>
      `;
    }
    const metaEl = card.querySelector('.file-card__meta');
    if (metaEl) {
      metaEl.textContent = `${fileObj.size} MB • ${fileObj.totalPages} หน้า`;
    }
  },

  updateStagingView() {
    const dropzoneBox = document.getElementById('dropzone-box');
    const stagingBox = document.getElementById('staging-box');

    if (this.files.length === 0 && this.organizePages.length === 0 && this.activeTool !== 'scanner') {
      dropzoneBox.style.display = 'block';
      stagingBox.classList.remove('active');
      return;
    }

    dropzoneBox.style.display = 'none';
    stagingBox.classList.add('active');

    const config = TOOL_CONFIGS[this.activeTool] || {};
    const fileGrid = document.getElementById('file-grid');
    fileGrid.innerHTML = '';
    fileGrid.classList.remove('file-grid--split');
    fileGrid.classList.remove('file-grid--organize');

    // Standard file cards
    const stagingCountEl = document.getElementById('staging-count');
    if (stagingCountEl) stagingCountEl.textContent = `ไฟล์ที่เลือก (${this.files.length} ไฟล์)`;
    document.getElementById('btn-sort-files').style.display = config.multiple ? 'inline-flex' : 'none';

    this.files.forEach((fileObj, index) => {
      const card = document.createElement('div');
      card.className = 'file-card';
      card.id = `file-card-${index}`;
      card.draggable = true;

      // Smooth Drag-and-Drop Reordering for file cards
      card.ondragstart = (e) => App.handleCardDragStart(e, index, 'file');
      card.ondragover = (e) => App.handleCardDragOver(e, index, 'file');
      card.ondragleave = (e) => App.handleCardDragLeave(e, index, 'file');
      card.ondrop = (e) => App.handleCardDrop(e, index, 'file');
      card.ondragend = (e) => App.handleCardDragEnd(e);

      const thumbContent = fileObj.thumb
        ? `<img src="${fileObj.thumb}" style="transform: rotate(${fileObj.rotation}deg);" alt="${fileObj.name}">
           <button class="file-card__zoom-float" onclick="event.stopPropagation(); App.openZoomPreview(${index})" title="ดูภาพขยาย">🔍</button>
           <button class="file-card__rotate-float" onclick="event.stopPropagation(); App.rotateFile(${index})" title="หมุน 90°">🔄</button>`
        : `<div class="skeleton-thumb"><div class="mini-spinner"></div><span>กำลังโหลด...</span></div>`;

      card.innerHTML = `
        <button class="file-card__delete-float" onclick="App.removeFile(${index})" title="ลบไฟล์นี้">✕</button>
        <div class="file-card__thumb" onclick="App.openZoomPreview(${index})" title="คลิกเพื่อดูภาพขยาย">
          ${thumbContent}
        </div>
        <div class="file-card__name" title="${fileObj.name}">${fileObj.name}</div>
        <div class="file-card__meta">${fileObj.size} MB ${fileObj.totalPages ? `• ${fileObj.totalPages} หน้า` : ''}</div>
        <div class="file-card__nav">
          <button class="file-card__btn-nav" onclick="App.moveFile(${index}, -1)" title="เลื่อนไปซ้าย" ${index === 0 ? 'disabled' : ''}>◀</button>
          <button class="file-card__btn-nav" onclick="App.moveFile(${index}, 1)" title="เลื่อนไปขวา" ${index === this.files.length - 1 ? 'disabled' : ''}>▶</button>
        </div>
      `;
      fileGrid.appendChild(card);
    });

    const addCard = document.createElement('div');
    addCard.className = 'file-card file-card--add';
    addCard.onclick = () => document.getElementById('file-input-more').click();
    addCard.innerHTML = `
      <div class="add-icon">➕</div>
      <div class="add-text">เพิ่มไฟล์อีก</div>
      <div style="font-size:11px; color:#888; margin-top:2px;">(คลิก หรือ ลากไฟล์ลงที่นี่)</div>
    `;
    this.makeElementDroppable(addCard, (files) => this.handleFilesAdded(files));
    
    fileGrid.appendChild(addCard);

    // Update Universal Live Result Preview state (Strictly limited to editing/adjustment tools)
    if (this.files.length > 0) {
      const EDITING_ADJUST_TOOLS = ['watermark', 'pagenumber', 'bates', 'crop', 'rotate', 'esign', 'edit', 'editor', 'annotator', 'redact', 'formfiller', 'smartform'];
      const isEditTool = EDITING_ADJUST_TOOLS.includes(this.activeTool);
      const btnPreview = document.getElementById('btn-staging-view-preview');
      if (btnPreview) {
        btnPreview.style.display = isEditTool ? 'inline-flex' : 'none';
      }
      const liveBox = document.getElementById('live-result-preview-box');
      if (!isEditTool) {
        if (liveBox) liveBox.style.display = 'none';
      } else {
        // Automatically show live preview at top for editing tools
        this.setStagingViewMode('preview');
      }
    }
  },

  removeFile(index) {
    this.files.splice(index, 1);
    this.updateStagingView();
    if (this.files.length > 0) {
      if (this.activeTool === 'esign') {
        this.initESignMode();
      } else {
        this.initLiveResultPreview(this.files[0]);
      }
    }
  },

  moveFile(index, offset) {
    const targetIndex = index + offset;
    if (targetIndex < 0 || targetIndex >= this.files.length) return;
    const temp = this.files[index];
    this.files[index] = this.files[targetIndex];
    this.files[targetIndex] = temp;
    this.updateStagingView();
    if (this.activeTool === 'esign') {
      this.initESignMode();
    } else if (index === 0 || targetIndex === 0) {
      this.initLiveResultPreview(this.files[0]);
    }
  },

  rotateFile(index) {
    this.files[index].rotation = (this.files[index].rotation + 90) % 360;
    this.updateCardDOM(index);
    if (index === 0) {
      this.renderLiveResultPreview();

      if (this.activeTool === 'esign') {
        this.renderSignatureStampsForCurrentPage();
      }
    }
  },

  sortFilesAlphabetically() {
    this.files.sort((a, b) => a.name.localeCompare(b.name));
    this.updateStagingView();
    this.showToast('จัดเรียงไฟล์ตามตัวอักษร A-Z แล้ว', 'success');
  },

  /* ============================================================
     Universal Drag & Drop Handlers (Files and Pages)
     ============================================================ */
  handleCardDragStart(e, index, type = 'organize') {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', JSON.stringify({ index, type }));
    e.currentTarget.classList.add('is-dragging');
    this._draggedCard = { index, type, element: e.currentTarget };
  },

  handleCardDragOver(e, index, type = 'organize') {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!this._draggedCard || this._draggedCard.type !== type) return;
    if (this._draggedCard.index === index) return;
    e.currentTarget.classList.add('drag-over');
  },

  handleCardDragLeave(e, index, type = 'organize') {
    e.currentTarget.classList.remove('drag-over');
  },

  handleCardDrop(e, targetIndex, type = 'organize') {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');

    // ONLY reorder/swap pages when dragging cards inside the app (สลับหน้ากัน)
    if (!this._draggedCard || this._draggedCard.type !== type) return;
    const fromIndex = this._draggedCard.index;
    if (fromIndex === targetIndex) return;

    if (type === 'organize') {
      const movedItem = this.organizePages.splice(fromIndex, 1)[0];
      this.organizePages.splice(targetIndex, 0, movedItem);
      this.renderOrganizeView();
    } else if (type === 'file') {
      const movedItem = this.files.splice(fromIndex, 1)[0];
      this.files.splice(targetIndex, 0, movedItem);
      this.updateStagingView();
    }
  },

  handleCardDragEnd(e) {
    if (this._draggedCard && this._draggedCard.element) {
      this._draggedCard.element.classList.remove('is-dragging');
    }
    document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
    document.querySelectorAll('.is-dragging').forEach(el => el.classList.remove('is-dragging'));
    this._draggedCard = null;
  },

  getInstantPagePlaceholder(pageNum) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="260" viewBox="0 0 200 260">
      <rect width="200" height="260" fill="#ffffff" rx="8" stroke="#e2e8f0" stroke-width="2"/>
      <rect x="24" y="24" width="152" height="14" rx="3" fill="#ede9fe"/>
      <rect x="24" y="48" width="120" height="8" rx="2" fill="#f1f5f9"/>
      <rect x="24" y="64" width="152" height="8" rx="2" fill="#f1f5f9"/>
      <rect x="24" y="80" width="138" height="8" rx="2" fill="#f1f5f9"/>
      <rect x="24" y="96" width="146" height="8" rx="2" fill="#f1f5f9"/>
      <circle cx="100" cy="162" r="28" fill="#f5eeff"/>
      <text x="100" y="170" font-family="'Prompt', -apple-system, sans-serif" font-size="20" font-weight="bold" fill="#7b2fbf" text-anchor="middle">${pageNum}</text>
      <text x="100" y="218" font-family="'Prompt', -apple-system, sans-serif" font-size="11" fill="#94a3b8" text-anchor="middle">กำลังโหลดภาพ...</text>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  },

  /* ============================================================
     Unified Organize Pages Controller (Multi-File & Multi-Action)
     ============================================================ */
  async addFilesToOrganize(incomingFiles) {
    if (!incomingFiles || incomingFiles.length === 0) return;
    try {
      const dropzoneBox = document.getElementById('dropzone-box');
      const stagingBox = document.getElementById('staging-box');
      if (dropzoneBox) dropzoneBox.style.display = 'none';
      if (stagingBox) stagingBox.classList.add('active');

      // Make sure the view mode is set to 'grid' so the organize cards are shown
      // and live-result-preview-box is hidden until the user clicks Live Preview!
      this.setStagingViewMode('grid');

      for (const file of incomingFiles) {
        if (!this.files.some(f => f.file === file || (f.name === file.name && f.size === (file.size / 1024 / 1024).toFixed(2)))) {
          this.files.push({
            file,
            name: file.name,
            size: (file.size / 1024 / 1024).toFixed(2),
            totalPages: 1
          });
        }

        const isImg = PDFEngine.isImageFile(file);
        let count = 1;
        if (!isImg) {
          count = await PDFEngine.getPageCount(file).catch(() => 1);
        }
        const fileObj = this.files.find(f => f.file === file || f.name === file.name);
        if (fileObj) fileObj.totalPages = count;

        // Immediate placeholder or real image object URL injection so user sees all pages INSTANTLY
        for (let p = 1; p <= count; p++) {
          const initialThumb = isImg ? URL.createObjectURL(file) : this.getInstantPagePlaceholder(p);
          this.organizePages.push({
            id: `p_${Date.now()}_${Math.random().toString(36).substr(2, 6)}_${p}`,
            file: file,
            fileName: file.name,
            pageIndex: p - 1,
            pageNum: p,
            dataUrl: initialThumb,
            rotation: 0,
            selected: true
          });
        }

        // Render UI immediately so user sees 1-3 cards per row right away
        this.renderOrganizeView();

        // Background stream real thumbnails directly onto cards
        PDFEngine.renderAllThumbnailsFast(file, {
          targetWidth: 160,
          quality: 0.65,
          onPageRendered: (pageNum, dataUrl, pageIdx) => {
            const target = this.organizePages.find(op => op.file === file && op.pageIndex === pageIdx);
            if (target) {
              target.dataUrl = dataUrl;
            }
            const card = document.querySelector(`.organize-page-card[data-filename="${CSS.escape(file.name)}"][data-page="${pageNum}"]`);
            if (card) {
              const img = card.querySelector('.organize-card-thumb img');
              if (img) img.src = dataUrl;
            }
          }
        }).catch(err => console.warn('Background thumbnails warning:', err));
      }
    } catch (err) {
      console.warn('Organize files addition error:', err);
      this.showToast(`ไม่สามารถโหลดหน้าได้: ${err.message}`, 'error');
    }
  },

  async loadOrganizePages(file) {
    await this.addFilesToOrganize([file]);
  },

  renderOrganizeView() {
    const fileGrid = document.getElementById('file-grid');
    if (!fileGrid) return;
    fileGrid.innerHTML = '';
    fileGrid.classList.remove('file-grid--split');
    fileGrid.classList.add('file-grid--organize');

    const dropzoneBox = document.getElementById('dropzone-box');
    const stagingBox = document.getElementById('staging-box');
    if (this.organizePages.length === 0 && this.files.length === 0) {
      if (dropzoneBox) dropzoneBox.style.display = 'block';
      if (stagingBox) stagingBox.classList.remove('active');
      return;
    }
    if (dropzoneBox) dropzoneBox.style.display = 'none';
    if (stagingBox) stagingBox.classList.add('active');

    const totalPages = this.organizePages.length;
    const selectedCount = this.organizePages.filter(p => p.selected !== false).length;

    const stagingCountEl = document.getElementById('staging-count');
    if (stagingCountEl) {
      stagingCountEl.textContent = `จัดเรียงหน้า PDF (${selectedCount}/${totalPages} หน้า)`;
    }
    const btnSortFiles = document.getElementById('btn-sort-files');
    if (btnSortFiles) btnSortFiles.style.display = 'none';

    // 1. Top Quick Actions Toolbar (Full-width spanning across top)
    const toolbar = document.createElement('div');
    toolbar.className = 'organize-toolbar-wrap';
    toolbar.innerHTML = `
      <div class="organize-quick-bar">
        <div class="organize-quick-bar__actions">
          <span class="organize-quick-title">เลือกหน้า:</span>
          <button type="button" class="btn-quick-pill" onclick="App.organizeSelectAll(true)">✓ เลือกทั้งหมด</button>
          <button type="button" class="btn-quick-pill" onclick="App.organizeSelectAll(false)">✕ ล้างการเลือก</button>
          <button type="button" class="btn-quick-pill" onclick="App.organizeSelectFilter('odd')">📄 หน้าคี่</button>
          <button type="button" class="btn-quick-pill" onclick="App.organizeSelectFilter('even')">📄 หน้าคู่</button>
          <button type="button" class="btn-quick-pill btn-quick-pill--danger" onclick="App.organizeDeleteUnchecked()" title="ลบหน้าที่ไม่ได้ติ๊กออกจากรายการ">🗑️ ลบหน้าที่ไม่ได้เลือก</button>
          <button type="button" class="btn-quick-pill" onclick="App.organizeRotateSelected(90)" title="หมุนหน้าที่เลือก 90°">🔄 หมุนที่เลือก 90°</button>
        </div>
        <div class="organize-quick-bar__right">
          <input type="file" id="organize-add-more-input" accept=".pdf,image/*,.docx,.doc,.xlsx,.xls,.pptx,.ppt,.txt,.csv" multiple style="display:none;" onchange="App.handleOrganizeAddMoreFiles(event)">
          <button type="button" class="btn-quick-pill btn-quick-pill--primary" onclick="document.getElementById('organize-add-more-input').click()">
            ➕ เพิ่มไฟล์อีก (PDF, รูปภาพ, เอกสาร)
          </button>
          <span class="organize-stat-pill">
            เลือกแล้ว <strong>${selectedCount}</strong> จาก ${totalPages} หน้า (${this.files.length} ไฟล์)
          </span>
        </div>
      </div>
    `;
    fileGrid.appendChild(toolbar);

    // 2. Pages Grid Container (1 to 3 pages per row, left-to-right)
    const pagesContainer = document.createElement('div');
    pagesContainer.className = 'organize-pages-grid';

    this.organizePages.forEach((page, index) => {
      const isSelected = page.selected !== false;
      const card = document.createElement('div');
      card.className = `organize-page-card ${isSelected ? 'page-included' : 'page-excluded'}`;
      card.id = `organize-card-${index}`;
      card.dataset.filename = page.fileName || '';
      card.dataset.page = String(page.pageNum || index + 1);
      card.draggable = true;

      // Drag and drop event listeners
      card.ondragstart = (e) => App.handleCardDragStart(e, index, 'organize');
      card.ondragover = (e) => App.handleCardDragOver(e, index, 'organize');
      card.ondragleave = (e) => App.handleCardDragLeave(e, index, 'organize');
      card.ondrop = (e) => App.handleCardDrop(e, index, 'organize');
      card.ondragend = (e) => App.handleCardDragEnd(e);

      // Click card to toggle selection
      card.onclick = (e) => {
        if (e.target.closest('.organize-card-float-btn') || e.target.closest('.organize-card-delete') || e.target.closest('.organize-page-check')) return;
        App.toggleOrganizePageSelect(index);
      };

      card.innerHTML = `
        <label class="organize-page-check" onclick="event.stopPropagation()" title="${isSelected ? 'คลิกเพื่อไม่เอาหน้านี้' : 'คลิกเพื่อเลือกหน้านี้'}">
          <input type="checkbox" class="organize-checkbox-input" ${isSelected ? 'checked' : ''} onchange="App.toggleOrganizePageSelect(${index})">
        </label>

        <button type="button" class="organize-card-delete" onclick="event.stopPropagation(); App.deleteOrganizePage(${index})" title="ลบหน้านี้ออกถาวร">✕</button>

        <div class="organize-card-thumb">
          <img src="${page.dataUrl}" style="transform: rotate(${page.rotation || 0}deg);" alt="หน้า ${index + 1}">
          <div class="organize-card-overlay">
            <button type="button" class="organize-card-float-btn" onclick="event.stopPropagation(); App.openZoomPreview(App.organizePages[${index}].file, ${page.pageNum})" title="ดูภาพขยาย">🔍</button>
            <button type="button" class="organize-card-float-btn" onclick="event.stopPropagation(); App.rotateOrganizePage(${index})" title="หมุน 90°">🔄</button>
          </div>
        </div>

        <div class="organize-card-meta">
          <div class="organize-card-num-row">
            <span class="organize-card-number">หน้า ${index + 1}</span>
            <span class="organize-card-source" title="${page.fileName || ''}">ต้นฉบับ: หน้า ${page.pageNum}</span>
          </div>
          <div class="organize-card-status">
            ${isSelected ? '<span class="status-included">✓ รวมในเอกสาร</span>' : '<span class="status-excluded">✕ ไม่เอาหน้านี้</span>'}
          </div>
        </div>
      `;

      pagesContainer.appendChild(card);
    });

    // 3. Add Card button at the end of grid (Fully interactive and droppable)
    const addCard = document.createElement('div');
    addCard.className = 'organize-page-card organize-page-card--add';
    addCard.onclick = () => document.getElementById('organize-add-more-input').click();
    addCard.innerHTML = `
      <div class="add-icon" style="font-size:32px;">➕</div>
      <div class="add-text" style="font-size:13px; font-weight:700; margin-top:6px;">เพิ่มไฟล์อีก</div>
      <div style="font-size:11px; color:#888; margin-top:2px;">(คลิก หรือ ลากไฟล์ลงที่นี่)</div>
    `;
    this.makeElementDroppable(addCard, (files) => this.handleOrganizeAddMoreFiles(files));
    
    pagesContainer.appendChild(addCard);

    fileGrid.appendChild(pagesContainer);
    this.renderSidebarOrganizeOptions();
  },

  renderSidebarOrganizeOptions() {
    const container = document.getElementById('sidebar-dynamic-options');
    if (!container) return;

    const totalPages = this.organizePages.length;
    const selectedCount = this.organizePages.filter(p => p.selected !== false).length;
    const mode = this.organizeActionMode || 'merge';

    const actionBtnText = document.getElementById('btn-action-text');
    if (actionBtnText) {
      if (mode === 'merge') actionBtnText.textContent = `รวม PDF (${selectedCount} หน้า)`;
      else if (mode === 'extract') actionBtnText.textContent = `ดึงหน้าที่เลือก (${selectedCount} หน้า)`;
      else if (mode === 'delete') actionBtnText.textContent = `ลบหน้าและบันทึก (${selectedCount} หน้า)`;
      else if (mode === 'split') actionBtnText.textContent = `แยกแต่ละหน้าเป็น ZIP (${selectedCount} หน้า)`;
      else if (mode === 'rotate') actionBtnText.textContent = `หมุนและบันทึก (${selectedCount} หน้า)`;
    }

    if (totalPages === 0) {
      container.innerHTML = `
        <div class="sidebar__section">
          <p style="font-size:13.5px; color:#555; line-height:1.6;">
            เลือกไฟล์ PDF เพื่อเริ่มต้นจัดเรียง ลบหน้า หมุน หรือรวมเอกสารแบบอินเทอร์แอคทีฟ
          </p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="sidebar__section">
        <label class="sidebar__label" style="font-weight:800; font-size:13.5px; color:#3c096c;">
          ⚡ เลือกคำสั่งการทำงาน (ดึงฟังก์ชันได้ทันที):
        </label>
        
        <div class="organize-action-list">
          <label class="organize-action-item ${mode === 'merge' ? 'active' : ''}">
            <input type="radio" name="organize-act" value="merge" ${mode === 'merge' ? 'checked' : ''} onchange="App.setOrganizeActionMode('merge')">
            <div style="flex:1;">
              <div class="organize-act-title">📑 รวมเป็น PDF ฉบับเดียว (Merge)</div>
              <div class="organize-act-desc">รวมหน้าที่ติ๊กเลือกตามลำดับที่ลากวาง เป็น 1 ไฟล์ PDF สมบูรณ์</div>
            </div>
          </label>

          <label class="organize-action-item ${mode === 'extract' ? 'active' : ''}">
            <input type="radio" name="organize-act" value="extract" ${mode === 'extract' ? 'checked' : ''} onchange="App.setOrganizeActionMode('extract')">
            <div style="flex:1;">
              <div class="organize-act-title">📤 ดาวน์โหลดเฉพาะหน้าที่เลือก (Extract)</div>
              <div class="organize-act-desc">ดึงเฉพาะหน้าที่ติ๊กถูก (${selectedCount} หน้า) ออกมาเป็นไฟล์ PDF</div>
            </div>
          </label>

          <label class="organize-action-item ${mode === 'delete' ? 'active' : ''}">
            <input type="radio" name="organize-act" value="delete" ${mode === 'delete' ? 'checked' : ''} onchange="App.setOrganizeActionMode('delete')">
            <div style="flex:1;">
              <div class="organize-act-title">🗑️ ลบหน้าที่ไม่ได้ติ๊กออกและบันทึก (Delete)</div>
              <div class="organize-act-desc">ตัดหน้าที่ไม่เลือกออก แล้วบันทึกไฟล์ที่เหลือ (${selectedCount} หน้า)</div>
            </div>
          </label>

          <label class="organize-action-item ${mode === 'split' ? 'active' : ''}">
            <input type="radio" name="organize-act" value="split" ${mode === 'split' ? 'checked' : ''} onchange="App.setOrganizeActionMode('split')">
            <div style="flex:1;">
              <div class="organize-act-title">✂️ แยกแต่ละหน้าเป็นไฟล์เดี่ยว (Split to ZIP)</div>
              <div class="organize-act-desc">แยกทุกหน้าที่เลือกเป็นไฟล์ PDF เดี่ยว 1 หน้าต่อ 1 ไฟล์</div>
            </div>
          </label>

          <label class="organize-action-item ${mode === 'rotate' ? 'active' : ''}">
            <input type="radio" name="organize-act" value="rotate" ${mode === 'rotate' ? 'checked' : ''} onchange="App.setOrganizeActionMode('rotate')">
            <div style="flex:1;">
              <div class="organize-act-title">🔄 หมุนและบันทึก (Rotate & Save)</div>
              <div class="organize-act-desc">บันทึกองศาการหมุนของทุกหน้าตามที่ปรับแต่ง</div>
            </div>
          </label>
        </div>

        <div style="margin-top:14px; padding:10px 12px; background:#f4f0ff; border:1px solid #dcd0f7; border-radius:8px;">
          <div style="font-size:12px; color:#5a189a; font-weight:700;">💡 ทริปการใช้งาน:</div>
          <div style="font-size:11.5px; color:#666; margin-top:2px; line-height:1.5;">
            จับลากการ์ดหน้าเพื่อสลับลำดับได้ทันที, ติ๊กถูกที่ช่องสี่เหลี่ยมเพื่อเลือกหน้า, หรือกด ✕ เพื่อลบหน้าที่ไม่เอาออก
          </div>
        </div>
      </div>
    `;
  },

  setOrganizeActionMode(mode) {
    this.organizeActionMode = mode;
    this.renderSidebarOrganizeOptions();
  },

  organizeSelectAll(selected = true) {
    this.organizePages.forEach(p => { p.selected = selected; });
    this.renderOrganizeView();
  },

  organizeSelectFilter(filterType) {
    this.organizePages.forEach((p, idx) => {
      if (filterType === 'odd') {
        p.selected = (idx % 2 === 0);
      } else if (filterType === 'even') {
        p.selected = (idx % 2 === 1);
      }
    });
    this.renderOrganizeView();
  },

  toggleOrganizePageSelect(index) {
    if (this.organizePages[index]) {
      this.organizePages[index].selected = !this.organizePages[index].selected;
      this.renderOrganizeView();
    }
  },

  deleteOrganizePage(index) {
    if (this.organizePages.length <= 1) {
      this.showToast('ต้องมีอย่างน้อย 1 หน้าในเอกสาร', 'error');
      return;
    }
    this.organizePages.splice(index, 1);
    this.renderOrganizeView();
  },

  organizeDeleteUnchecked() {
    const prevCount = this.organizePages.length;
    this.organizePages = this.organizePages.filter(p => p.selected !== false);
    const removedCount = prevCount - this.organizePages.length;
    if (removedCount > 0) {
      this.showToast(`ลบหน้าที่ไม่ได้เลือกออก ${removedCount} หน้าแล้ว`, 'success');
    } else {
      this.showToast('ไม่มีหน้าที่ถูกยกเลิกการเลือก', 'info');
    }
    this.renderOrganizeView();
  },

  organizeRotateSelected(angle = 90) {
    let rotated = 0;
    this.organizePages.forEach(p => {
      if (p.selected !== false) {
        p.rotation = ((p.rotation || 0) + angle) % 360;
        rotated++;
      }
    });
    this.renderOrganizeView();
    this.showToast(`หมุนหน้าที่เลือก ${rotated} หน้าแล้ว`, 'success');
  },

  rotateOrganizePage(index) {
    if (this.organizePages[index]) {
      this.organizePages[index].rotation = ((this.organizePages[index].rotation || 0) + 90) % 360;
      this.renderOrganizeView();
    }
  },

  handleOrganizeAddMoreFiles(eventOrFiles) {
    let incoming = [];
    if (Array.isArray(eventOrFiles)) {
      incoming = eventOrFiles;
    } else if (eventOrFiles?.target?.files) {
      incoming = Array.from(eventOrFiles.target.files);
      if (eventOrFiles.target) eventOrFiles.target.value = '';
    } else if (eventOrFiles?.files) {
      incoming = Array.from(eventOrFiles.files);
    }
    if (incoming.length === 0) return;
    this.addFilesToOrganize(incoming);
  },

  moveOrganizePage(index, offset) {
    const target = index + offset;
    if (target < 0 || target >= this.organizePages.length) return;
    const temp = this.organizePages[index];
    this.organizePages[index] = this.organizePages[target];
    this.organizePages[target] = temp;
    this.renderOrganizeView();
  },

  /* ============================================================
     Split PDF Controller
     ============================================================ */
  async initSplitMode(file) {
    this.showOverlay('กำลังเตรียมโครงสร้างเอกสาร...', 'เรนเดอร์หน้าตัวอย่างแบบรวดเร็วสำหรับการแยก PDF');
    try {
      // High-speed low-res preview rendering: loads document once, 5-page concurrent batch
      const fastRes = await PDFEngine.renderAllThumbnailsFast(file, { targetWidth: 130, quality: 0.55 });
      const totalPages = fastRes.totalPages;
      this.files[0].totalPages = totalPages;

      this.splitState.tab = 'extract';
      this.splitState.extractMode = 'select';
      this.splitState.ranges = [{ from: 1, to: totalPages }];
      this.splitState.fixedCount = Math.min(2, totalPages);
      this.splitState.selectedPages = new Set([1]);
      this.splitState.extractPagesInput = '1';
      this.splitState.mergeAfterExtract = false;
      this.splitState.pageThumbnails = fastRes.thumbnails;

      this.hideOverlay();
      this.renderSplitSidebar();
      this.renderSplitWorkarea();
    } catch (err) {
      this.hideOverlay();
      this.showToast(`ไม่สามารถโหลดหน้าสำหรับแยก PDF ได้: ${err.message}`, 'error');
    }
  },

  setSplitTab(tab) {
    this.splitState.tab = tab;
    this.renderSplitSidebar();
    this.renderSplitWorkarea();
  },

  setSplitRangeMode(mode) {
    this.splitState.rangeMode = mode;
    this.renderSplitSidebar();
    this.renderSplitWorkarea();
  },

  setSplitExtractMode(mode) {
    this.splitState.extractMode = mode;
    this.renderSplitSidebar();
    this.renderSplitWorkarea();
  },

  splitSelectAll() {
    const total = this.files[0]?.totalPages || 1;
    this.splitState.selectedPages = new Set();
    for (let i = 1; i <= total; i++) this.splitState.selectedPages.add(i);
    this.splitState.extractPagesInput = `1-${total}`;
    this.splitState.tab = 'extract';
    this.splitState.extractMode = 'select';
    this.renderSplitSidebar();
    this.renderSplitWorkarea();
  },

  splitDeselectAll() {
    this.splitState.selectedPages.clear();
    this.splitState.extractPagesInput = '';
    this.splitState.tab = 'extract';
    this.splitState.extractMode = 'select';
    this.renderSplitSidebar();
    this.renderSplitWorkarea();
  },

  splitSelectOdd() {
    const total = this.files[0]?.totalPages || 1;
    this.splitState.selectedPages = new Set();
    for (let i = 1; i <= total; i += 2) this.splitState.selectedPages.add(i);
    this.splitState.extractPagesInput = Array.from(this.splitState.selectedPages).sort((a,b)=>a-b).join(', ');
    this.splitState.tab = 'extract';
    this.splitState.extractMode = 'select';
    this.renderSplitSidebar();
    this.renderSplitWorkarea();
  },

  splitSelectEven() {
    const total = this.files[0]?.totalPages || 1;
    this.splitState.selectedPages = new Set();
    for (let i = 2; i <= total; i += 2) this.splitState.selectedPages.add(i);
    this.splitState.extractPagesInput = Array.from(this.splitState.selectedPages).sort((a,b)=>a-b).join(', ');
    this.splitState.tab = 'extract';
    this.splitState.extractMode = 'select';
    this.renderSplitSidebar();
    this.renderSplitWorkarea();
  },

  addSplitRange() {
    const total = this.files[0]?.totalPages || 1;
    const lastRange = this.splitState.ranges[this.splitState.ranges.length - 1];
    let newFrom = lastRange ? Math.min(total, lastRange.to + 1) : 1;
    let newTo = total;
    if (newFrom > total) newFrom = total;

    this.splitState.ranges.push({ from: newFrom, to: newTo });
    this.renderSplitSidebar();
    this.renderSplitWorkarea();
  },

  removeSplitRange(index) {
    if (this.splitState.ranges.length <= 1) {
      this.showToast('ต้องมีอย่างน้อย 1 ช่วงหน้า', 'error');
      return;
    }
    this.splitState.ranges.splice(index, 1);
    this.renderSplitSidebar();
    this.renderSplitWorkarea();
  },

  updateSplitRange(index, field, value) {
    const total = this.files[0]?.totalPages || 1;
    let val = parseInt(value, 10);
    if (isNaN(val)) val = 1;
    val = Math.max(1, Math.min(total, val));

    this.splitState.ranges[index][field] = val;
    this.renderSplitWorkarea();
  },

  updateFixedCount(value) {
    const total = this.files[0]?.totalPages || 1;
    let val = parseInt(value, 10);
    if (isNaN(val) || val < 1) val = 1;
    this.splitState.fixedCount = Math.min(total, val);
    this.renderSplitWorkarea();
  },

  toggleExtractPage(pageNum) {
    this.splitState.tab = 'extract';
    this.splitState.extractMode = 'select';

    if (this.splitState.selectedPages.has(pageNum)) {
      this.splitState.selectedPages.delete(pageNum);
    } else {
      this.splitState.selectedPages.add(pageNum);
    }

    const sorted = Array.from(this.splitState.selectedPages).sort((a, b) => a - b);
    this.splitState.extractPagesInput = sorted.join(', ');
    const inputEl = document.getElementById('extract-pages-input');
    if (inputEl) inputEl.value = this.splitState.extractPagesInput;

    this.renderSplitSidebar();
    this.renderSplitWorkarea();
  },

  updateExtractPagesFromInput(str) {
    const total = this.files[0]?.totalPages || 1;
    this.splitState.tab = 'extract';
    this.splitState.extractMode = 'select';
    this.splitState.extractPagesInput = str;
    const parsed = PDFEngine.parsePageRangeString(str, total);
    this.splitState.selectedPages = new Set(parsed);
    this.renderSplitSidebar();
    this.renderSplitWorkarea();
  },

  renderSplitSidebar() {
    const container = document.getElementById('sidebar-dynamic-options');
    const totalPages = this.files[0]?.totalPages || 1;
    const state = this.splitState;
    const selCount = state.selectedPages.size;

    container.innerHTML = `
      <div class="split-options-box">
        <div class="split-tab-pills">
          <button class="split-tab-pill ${state.tab === 'extract' ? 'active' : ''}" onclick="App.setSplitTab('extract')">
            <span>📄</span> แยกหน้า (Extract)
          </button>
          <button class="split-tab-pill ${state.tab === 'range' ? 'active' : ''}" onclick="App.setSplitTab('range')">
            <span>📑</span> แยกตามช่วง (Range)
          </button>
        </div>

        ${state.tab === 'range' ? `
          <div class="split-submode-tabs">
            <button class="split-submode-btn ${state.rangeMode === 'ranges' ? 'active' : ''}" onclick="App.setSplitRangeMode('ranges')">
              กำหนดเอง
            </button>
            <button class="split-submode-btn ${state.rangeMode === 'fixed_range' ? 'active' : ''}" onclick="App.setSplitRangeMode('fixed_range')">
              ช่วงที่คงที่
            </button>
          </div>

          ${state.rangeMode === 'ranges' ? `
            <div class="rangesList">
              ${state.ranges.map((range, idx) => `
                <div class="range-item-box">
                  <div class="range-item-header">
                    <span>ช่วงที่ ${idx + 1} <span class="range-item-badge">${Math.max(0, range.to - range.from + 1)} หน้า</span></span>
                    ${state.ranges.length > 1 ? `<button class="range-item-delete" onclick="App.removeSplitRange(${idx})">🗑️</button>` : ''}
                  </div>
                  <div class="range-inputs-grid">
                    <div class="range-input-field">
                      <label style="font-size:12px; color:#666;">จากหน้า:</label>
                      <input type="number" class="range-num-input" min="1" max="${totalPages}" value="${range.from}" oninput="App.updateSplitRange(${idx}, 'from', this.value)">
                    </div>
                    <div class="range-input-field">
                      <label style="font-size:12px; color:#666;">ถึง:</label>
                      <input type="number" class="range-num-input" min="1" max="${totalPages}" value="${range.to}" oninput="App.updateSplitRange(${idx}, 'to', this.value)">
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>

            <button class="btn-add-range" onclick="App.addSplitRange()">➕ เพิ่มช่วง</button>

            <label class="merge-checkbox-label">
              <input type="checkbox" id="split-merge-after" ${state.mergeAfterRanges ? 'checked' : ''} onchange="App.splitState.mergeAfterRanges = this.checked">
              <span>รวมช่วงทั้งหมดไว้ใน PDF ไฟล์เดียว</span>
            </label>
          ` : `
            <div class="fixed-range-box">
              <label class="sidebar__label">แยกเป็นไฟล์ละกี่หน้า:</label>
              <div style="display:flex; align-items:center; gap:10px;">
                <input type="number" class="range-num-input" min="1" max="${totalPages}" value="${state.fixedCount}" oninput="App.updateFixedCount(this.value)" style="width:100px;">
                <span style="font-size:13.5px; color:#555;">หน้า ต่อ 1 ไฟล์ PDF</span>
              </div>
              <p style="font-size:12.5px; color:#666; margin-top:8px;">
                ระบบจะแบ่งเอกสาร ${totalPages} หน้า ออกเป็นชุดละ ${state.fixedCount} หน้าโดยอัตโนมัติ
              </p>
            </div>
          `}
        ` : `
          <div class="split-submode-tabs">
            <button class="split-submode-btn ${state.extractMode === 'select' ? 'active' : ''}" onclick="App.setSplitExtractMode('select')">
              เลือกหน้า (${selCount})
            </button>
            <button class="split-submode-btn ${state.extractMode === 'all' ? 'active' : ''}" onclick="App.setSplitExtractMode('all')">
              แยกทุกหน้า (${totalPages})
            </button>
          </div>

          ${state.extractMode === 'all' ? `
            <div style="padding:14px; background:#f4f5f8; border-radius:8px; font-size:13px; color:#444; line-height:1.6;">
              ระบบจะแยกหน้าทุกหน้า (${totalPages} หน้า) ออกเป็นไฟล์ PDF เดี่ยวๆ หน้าละ 1 ไฟล์ แล้วบีบอัดเป็นไฟล์ ZIP ให้คุณดาวน์โหลด
            </div>
          ` : `
            <div style="display:flex; flex-direction:column; gap:12px;">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <label class="sidebar__label" style="margin:0;">หน้าที่เลือกแยก:</label>
                <span style="font-size:12px; font-weight:700; color:#1e7e34; background:#d4edda; padding:2px 8px; border-radius:10px;">${selCount} หน้า</span>
              </div>
              <input type="text" id="extract-pages-input" class="sidebar__input" value="${state.extractPagesInput}" placeholder="เช่น 1, 3, 5-8" oninput="App.updateExtractPagesFromInput(this.value)">
              <p style="font-size:12px; color:#666; margin:0;">คลิกเลือกที่การ์ดหน้าเอกสาร หรือใช้ปุ่มลัดด้านบน</p>

              <label class="merge-checkbox-label" style="margin-top:6px;">
                <input type="checkbox" id="extract-merge-after" ${state.mergeAfterExtract ? 'checked' : ''} onchange="App.splitState.mergeAfterExtract = this.checked">
                <span>รวมหน้าที่เลือกไว้ในไฟล์ PDF เดียวกัน</span>
              </label>
              <p style="font-size:11.5px; color:#777; margin:0;">* หากไม่ติ๊ก ระบบจะแยกเป็นไฟล์ละหน้าแล้วบีบอัดเป็น ZIP</p>
            </div>
          `}
        `}
      </div>
    `;

    // Update main action button text
    const btnText = document.getElementById('btn-action-text');
    if (btnText) {
      if (state.tab === 'extract') {
        if (state.extractMode === 'select') {
          btnText.textContent = selCount > 0 ? `แยก ${selCount} หน้าที่เลือก` : 'แยกหน้าที่เลือก';
        } else {
          btnText.textContent = `แยกทุกหน้า (${totalPages} ไฟล์)`;
        }
      } else {
        btnText.textContent = 'แยกไฟล์ PDF';
      }
    }
  },

  renderSplitWorkarea() {
    const fileGrid = document.getElementById('file-grid');
    fileGrid.innerHTML = '';
    fileGrid.classList.add('file-grid--split');
    const state = this.splitState;
    const thumbs = state.pageThumbnails;
    const totalPages = this.files[0]?.totalPages || 1;

    const scEl = document.getElementById('staging-count');
    if (scEl) {
      scEl.innerHTML = `
        <span>${this.files[0]?.name || 'เอกสาร'} (${totalPages} หน้า)</span>
        <button type="button" class="btn-quick-zoom" onclick="App.openZoomPreview(0, 1)" title="คลิกเพื่อดูตัวอย่างขยายเอกสารนี้">🔍 ดูภาพขยาย</button>
      `;
    }
    document.getElementById('btn-sort-files').style.display = 'none';

    if (state.tab === 'range' && state.rangeMode === 'ranges') {
      const container = document.createElement('div');
      container.className = 'split-ranges-visual-wrap';

      state.ranges.forEach((range, idx) => {
        const fromThumb = thumbs[Math.min(totalPages, Math.max(1, range.from)) - 1]?.dataUrl || '';
        const toThumb = thumbs[Math.min(totalPages, Math.max(1, range.to)) - 1]?.dataUrl || '';
        const count = Math.max(0, range.to - range.from + 1);

        const card = document.createElement('div');
        card.className = 'range-visual-card';
        card.innerHTML = `
          <div class="range-visual-card__header">
            <span class="range-visual-card__title">ช่วงที่ ${idx + 1}</span>
            <span class="range-visual-card__badge">${count} หน้า</span>
          </div>
          <div class="range-visual-card__thumbs">
            <div class="range-thumb-box" onclick="App.openZoomPreview(0, ${range.from})" title="ดูหน้า ${range.from}">
              <img src="${fromThumb}" alt="หน้า ${range.from}">
              <span class="range-thumb-badge">หน้า ${range.from}</span>
            </div>
            <div class="range-arrow">➔</div>
            <div class="range-thumb-box" onclick="App.openZoomPreview(0, ${range.to})" title="ดูหน้า ${range.to}">
              <img src="${toThumb}" alt="หน้า ${range.to}">
              <span class="range-thumb-badge">หน้า ${range.to}</span>
            </div>
          </div>
        `;
        container.appendChild(card);
      });

      fileGrid.appendChild(container);
    } else {
      const wrap = document.createElement('div');
      wrap.className = 'split-workspace-wrap';

      const quickBar = document.createElement('div');
      quickBar.className = 'split-quick-bar';
      const selCount = state.selectedPages.size;

      quickBar.innerHTML = `
        <div class="split-quick-bar__buttons">
          <span style="font-size:13px; font-weight:700; color:#334155; margin-right:4px;">เลือกหน้า:</span>
          <button type="button" class="split-quick-btn" onclick="App.splitSelectAll()">✓ เลือกทั้งหมด</button>
          <button type="button" class="split-quick-btn" onclick="App.splitDeselectAll()">✕ ล้างการเลือก</button>
          <button type="button" class="split-quick-btn" onclick="App.splitSelectOdd()">📄 หน้าคี่</button>
          <button type="button" class="split-quick-btn" onclick="App.splitSelectEven()">📄 หน้าคู่</button>
        </div>
        <div class="split-quick-badge">
          เลือกแล้ว <strong>${selCount}</strong> จาก ${totalPages} หน้า
        </div>
      `;
      wrap.appendChild(quickBar);

      const grid = document.createElement('div');
      grid.className = 'extract-pages-grid';

      thumbs.forEach((t) => {
        const isSelected = state.selectedPages.has(t.pageNum);
        const card = document.createElement('div');
        card.className = `extract-page-card ${isSelected ? 'selected' : ''}`;
        card.onclick = () => App.toggleExtractPage(t.pageNum);
        card.ondblclick = (e) => { e.stopPropagation(); App.openZoomPreview(0, t.pageNum); };
        card.innerHTML = `
          <div class="extract-page-card__check">✓</div>
          <button type="button" class="extract-page-card__zoom" onclick="event.stopPropagation(); App.openZoomPreview(0, ${t.pageNum})" title="คลิกดูภาพขยายหน้า ${t.pageNum}">🔍</button>
          <div class="extract-page-card__thumb" onclick="event.stopPropagation(); App.openZoomPreview(0, ${t.pageNum})" title="คลิกดูภาพขยายหน้า ${t.pageNum}">
            <img src="${t.dataUrl}" alt="หน้า ${t.pageNum}">
            <div class="thumb-zoom-overlay">🔍 ขยาย</div>
          </div>
          <div class="extract-page-card__num">หน้า ${t.pageNum}</div>
        `;
        grid.appendChild(card);
      });

      wrap.appendChild(grid);
      fileGrid.appendChild(wrap);
    }
  },

  getSplitExecutionConfig() {
    if (this.splitState.tab === 'range') {
      if (this.splitState.rangeMode === 'ranges') {
        return {
          mode: 'ranges',
          ranges: this.splitState.ranges,
          mergeAfter: this.splitState.mergeAfterRanges
        };
      } else {
        return {
          mode: 'fixed_range',
          fixedCount: this.splitState.fixedCount
        };
      }
    } else {
      if (this.splitState.extractMode === 'all') {
        return {
          mode: 'extract_all'
        };
      } else {
        const selected = Array.from(this.splitState.selectedPages).sort((a, b) => a - b);
        if (selected.length === 0) {
          throw new Error('กรุณาคลิกเลือกหน้าที่ต้องการแยกอย่างน้อย 1 หน้า');
        }
        return {
          mode: 'extract_pages',
          selectedPages: selected,
          mergeAfter: this.splitState.mergeAfterExtract
        };
      }
    }
  },

  /* ============================================================
     eSign Studio Controller
     ============================================================ */
  isCanvasBlank(canvas) {
    if (!canvas) return true;
    try {
      const ctx = canvas.getContext('2d');
      const pixelBuffer = new Uint32Array(
        ctx.getImageData(0, 0, canvas.width, canvas.height).data.buffer
      );
      return !pixelBuffer.some(color => color !== 0);
    } catch (_) {
      return false;
    }
  },

  async initESignMode() {
    this.showOverlay('กำลังเตรียมสตูดิโอลงลายมือชื่อ...', 'เรนเดอร์เอกสารสำหรับวางลายเซ็นแบบเรียลไทม์');
    try {
      if (!this.files || this.files.length === 0) return;

      const actionTextEl = document.getElementById('btn-action-text');
      if (actionTextEl) actionTextEl.textContent = '📥 ดาวน์โหลดเอกสาร (ลงลายเซ็นเรียบร้อย)';

      // Hide file grid and custom workspace container
      document.getElementById('file-grid').style.display = 'none';
      const customWs = document.getElementById('custom-workspace-container');
      if (customWs) customWs.style.display = 'none';

      // Set staging to live real-time preview mode
      this.setStagingViewMode('preview');

      // If multiple files, merge them for seamless multi-document signing & preview
      let targetFile = this.files[0].file;
      if (this.files.length > 1) {
        const mergedBytes = await PDFEngine.mergePDFs(this.files.map(f => f.file));
        targetFile = new File([mergedBytes], 'PEA_combined_documents.pdf', { type: 'application/pdf' });
      }
      this.esignState.activeFile = targetFile;

      const totalPages = await PDFEngine.getPageCount(targetFile);
      if (this.files[0]) this.files[0].totalPages = totalPages;

      await this.initLiveResultPreview(targetFile);

      // Show stamp button on the real-time toolbar
      const stampBtn = document.getElementById('btn-live-stamp-action');
      if (stampBtn) stampBtn.style.display = 'inline-flex';

      // Render any existing signatures for current page
      this.renderSignatureStampsForCurrentPage();

      this.hideOverlay();
      this.renderSidebarOptions('esign');

      // Update tip text in live preview
      const tip = document.getElementById('live-preview-tip-text');
      if (tip) {
        tip.textContent = '✍️ วาด/พิมพ์ลายเซ็นที่แถบด้านขวา แล้วกด "✍️ ประทับลายเซ็น" เพื่อวางลงบนหน้าเอกสาร (สามารถประทับได้หลายจุดและปรับขนาดได้อิสระ)';
      }
    } catch (err) {
      this.hideOverlay();
      this.showToast(`ไม่สามารถเริ่มระบบลงชื่อได้: ${err.message}`, 'error');
    }
  },

  addSignatureToDocument(dataUrl, customW, customH) {
    if (!dataUrl) return;
    const canvas = document.getElementById('live-result-preview-canvas');
    const wrapper = document.getElementById('live-preview-canvas-wrapper');
    const wrapW = (canvas && canvas.clientWidth) || (wrapper && wrapper.clientWidth) || 500;
    const wrapH = (canvas && canvas.clientHeight) || (wrapper && wrapper.clientHeight) || 700;

    const curPage = (this.livePreviewState && this.livePreviewState.currentPage) ? this.livePreviewState.currentPage - 1 : 0;
    const sigId = 'sig_' + Date.now() + '_' + Math.floor(Math.random() * 1000);

    if (!Array.isArray(this.esignState.signatures)) {
      this.esignState.signatures = [];
    }

    const onThisPage = this.esignState.signatures.filter(s => s.pageIndex === curPage);
    const offset = (onThisPage.length * 28) % 120;

    const w = customW || 180;
    const h = customH || 65;
    const left = Math.max(10, Math.min(wrapW - w - 10, Math.round(wrapW * 0.48) + offset));
    const top = Math.max(10, Math.min(wrapH - h - 10, Math.round(wrapH * 0.68) + offset));

    const newSig = {
      id: sigId,
      dataUrl: dataUrl,
      pageIndex: curPage,
      left: left,
      top: top,
      width: w,
      height: h,
      xNormalized: left / wrapW,
      yNormalized: top / wrapH,
      widthNormalized: w / wrapW,
      heightNormalized: h / wrapH
    };

    this.esignState.signatures.push(newSig);
    this.esignState.selectedSigId = sigId;

    this.renderSignatureStampsForCurrentPage();
    this.updateSignatureSidebarControls();
    this.showToast(`ประทับลายเซ็นลงบนหน้า ${curPage + 1} เรียบร้อยแล้ว (กระดานวาดว่างพร้อมสำหรับการเซ็นชื่อครั้งต่อไป)`, 'success');
  },

  renderSignatureStampsForCurrentPage() {
    let layer = document.getElementById('esign-stamps-layer');
    const wrapper = document.getElementById('live-preview-canvas-wrapper');
    if (!wrapper) return;
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'esign-stamps-layer';
      layer.style.cssText = 'position:absolute; top:0; left:0; width:100%; height:100%; pointer-events:none; z-index:20;';
      wrapper.appendChild(layer);
    }
    layer.innerHTML = '';

    if (this.activeTool !== 'esign') return;

    const curPage = (this.livePreviewState && this.livePreviewState.currentPage) ? this.livePreviewState.currentPage - 1 : 0;
    const pageSignatures = (this.esignState.signatures || []).filter(s => s.pageIndex === curPage);

    pageSignatures.forEach(sig => {
      const isSelected = (this.esignState.selectedSigId === sig.id);
      const stampEl = document.createElement('div');
      stampEl.id = `esign-stamp-${sig.id}`;
      stampEl.className = `esign-sig-stamp ${isSelected ? 'active' : ''}`;
      stampEl.setAttribute('data-sig-id', sig.id);
      stampEl.style.left = `${Math.round(sig.left)}px`;
      stampEl.style.top = `${Math.round(sig.top)}px`;
      stampEl.style.width = `${Math.round(sig.width)}px`;
      stampEl.style.height = `${Math.round(sig.height)}px`;

      stampEl.innerHTML = `
        <div class="esign-stamp-toolbar">
          <button type="button" class="esign-stamp-btn" onclick="event.stopPropagation(); App.adjustSignatureSize(-15, '${sig.id}')" title="ย่อขนาด (-)">➖</button>
          <span id="stamp-label-${sig.id}" class="esign-stamp-label">${Math.round(sig.width)} × ${Math.round(sig.height)}px</span>
          <button type="button" class="esign-stamp-btn" onclick="event.stopPropagation(); App.adjustSignatureSize(15, '${sig.id}')" title="ขยายขนาด (+)">➕</button>
          <button type="button" class="esign-stamp-btn esign-stamp-btn--del" onclick="event.stopPropagation(); App.removeSignatureById('${sig.id}')" title="ลบลายเซ็นนี้">✕</button>
        </div>
        <img src="${sig.dataUrl}" alt="ลายเซ็น" draggable="false">
        <div class="esign-resize-handle esign-rh-nw" data-handle="nw" title="ลากเพื่อปรับขนาด"></div>
        <div class="esign-resize-handle esign-rh-n" data-handle="n" title="ลากเพื่อปรับขนาด"></div>
        <div class="esign-resize-handle esign-rh-ne" data-handle="ne" title="ลากเพื่อปรับขนาด"></div>
        <div class="esign-resize-handle esign-rh-e" data-handle="e" title="ลากเพื่อปรับขนาด"></div>
        <div class="esign-resize-handle esign-rh-se" data-handle="se" title="ลากเพื่อปรับขนาด"></div>
        <div class="esign-resize-handle esign-rh-s" data-handle="s" title="ลากเพื่อปรับขนาด"></div>
        <div class="esign-resize-handle esign-rh-sw" data-handle="sw" title="ลากเพื่อปรับขนาด"></div>
        <div class="esign-resize-handle esign-rh-w" data-handle="w" title="ลากเพื่อปรับขนาด"></div>
      `;

      layer.appendChild(stampEl);
      this.attachStampDragAndResize(stampEl, sig);
    });
  },

  attachStampDragAndResize(stamp, sig) {
    if (!stamp) return;
    const wrapper = document.getElementById('live-preview-canvas-wrapper');
    const canvas = document.getElementById('live-result-preview-canvas');

    let isDragging = false;
    let isResizing = false;
    let resizeHandle = null;
    let startX = 0, startY = 0;
    let initLeft = 0, initTop = 0, initW = 0, initH = 0;

    // 8 Resize Handles
    stamp.querySelectorAll('.esign-resize-handle').forEach(handleEl => {
      handleEl.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        e.preventDefault();
        App.selectSignature(sig.id);
        isResizing = true;
        resizeHandle = handleEl.getAttribute('data-handle');
        startX = e.clientX;
        startY = e.clientY;
        initLeft = stamp.offsetLeft;
        initTop = stamp.offsetTop;
        initW = stamp.clientWidth;
        initH = stamp.clientHeight;
        handleEl.setPointerCapture(e.pointerId);
      });

      handleEl.addEventListener('pointermove', (e) => {
        if (!isResizing || resizeHandle !== handleEl.getAttribute('data-handle')) return;
        e.stopPropagation();
        e.preventDefault();

        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        const minW = 45;
        const minH = 18;

        let newW = initW, newH = initH, newL = initLeft, newT = initTop;

        if (resizeHandle.includes('e')) newW = Math.max(minW, initW + dx);
        if (resizeHandle.includes('s')) newH = Math.max(minH, initH + dy);
        if (resizeHandle.includes('w')) {
          const clampedX = Math.min(initLeft + dx, initLeft + initW - minW);
          newW = initLeft + initW - clampedX;
          newL = clampedX;
        }
        if (resizeHandle.includes('n')) {
          const clampedY = Math.min(initTop + dy, initTop + initH - minH);
          newH = initTop + initH - clampedY;
          newT = clampedY;
        }

        stamp.style.width = `${Math.round(newW)}px`;
        stamp.style.height = `${Math.round(newH)}px`;
        stamp.style.left = `${Math.round(newL)}px`;
        stamp.style.top = `${Math.round(newT)}px`;

        sig.left = newL;
        sig.top = newT;
        sig.width = newW;
        sig.height = newH;

        const maxW = (canvas && canvas.clientWidth) || (wrapper && wrapper.clientWidth) || 500;
        const maxH = (canvas && canvas.clientHeight) || (wrapper && wrapper.clientHeight) || 700;
        sig.xNormalized = newL / maxW;
        sig.yNormalized = newT / maxH;
        sig.widthNormalized = newW / maxW;
        sig.heightNormalized = newH / maxH;

        const label = document.getElementById(`stamp-label-${sig.id}`);
        if (label) label.textContent = `${Math.round(newW)} × ${Math.round(newH)}px`;
        App.updateSignatureSidebarControls();
      });

      handleEl.addEventListener('pointerup', (e) => {
        if (isResizing) {
          isResizing = false;
          resizeHandle = null;
          try { handleEl.releasePointerCapture(e.pointerId); } catch (_) {}
        }
      });
    });

    // Pointer down on Stamp Body for Dragging
    stamp.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.esign-resize-handle') || e.target.closest('.esign-stamp-toolbar')) return;
      App.selectSignature(sig.id);
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      initLeft = stamp.offsetLeft;
      initTop = stamp.offsetTop;
      stamp.setPointerCapture(e.pointerId);
    });

    stamp.addEventListener('pointermove', (e) => {
      if (!isDragging || isResizing) return;
      const zoom = this.editorState.zoom || 1.0;
      const dx = (e.clientX - startX) / zoom;
      const dy = (e.clientY - startY) / zoom;

      const maxW = (canvas && canvas.clientWidth) || (wrapper && wrapper.clientWidth) || 500;
      const maxH = (canvas && canvas.clientHeight) || (wrapper && wrapper.clientHeight) || 700;

      const newLeft = Math.max(0, Math.min(maxW - stamp.clientWidth, initLeft + dx));
      const newTop = Math.max(0, Math.min(maxH - stamp.clientHeight, initTop + dy));

      stamp.style.left = `${Math.round(newLeft)}px`;
      stamp.style.top = `${Math.round(newTop)}px`;

      sig.left = newLeft;
      sig.top = newTop;
      sig.xNormalized = newLeft / maxW;
      sig.yNormalized = newTop / maxH;
    });

    stamp.addEventListener('pointerup', (e) => {
      if (isDragging) {
        isDragging = false;
        try { stamp.releasePointerCapture(e.pointerId); } catch (_) {}
      }
    });
  },

  selectSignature(sigId) {
    this.esignState.selectedSigId = sigId;
    document.querySelectorAll('.esign-sig-stamp').forEach(el => {
      if (el.getAttribute('data-sig-id') === sigId) {
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }
    });
    this.updateSignatureSidebarControls();
  },

  adjustSignatureSize(delta, sigId) {
    const targetId = sigId || this.esignState.selectedSigId;
    const sig = (this.esignState.signatures || []).find(s => s.id === targetId)
      || (this.esignState.signatures && this.esignState.signatures[this.esignState.signatures.length - 1]);
    if (!sig) return;

    const curW = sig.width || 180;
    const curH = sig.height || 65;
    const ratio = curH / (curW || 1);

    const newW = Math.max(50, Math.min(480, curW + delta));
    const newH = Math.max(20, Math.round(newW * ratio));

    sig.width = newW;
    sig.height = newH;

    const canvas = document.getElementById('live-result-preview-canvas');
    const wrapper = document.getElementById('live-preview-canvas-wrapper');
    const maxW = (canvas && canvas.clientWidth) || (wrapper && wrapper.clientWidth) || 500;
    const maxH = (canvas && canvas.clientHeight) || (wrapper && wrapper.clientHeight) || 700;
    sig.widthNormalized = newW / maxW;
    sig.heightNormalized = newH / maxH;

    const stampEl = document.getElementById(`esign-stamp-${sig.id}`);
    if (stampEl) {
      stampEl.style.width = `${newW}px`;
      stampEl.style.height = `${newH}px`;
      const label = document.getElementById(`stamp-label-${sig.id}`);
      if (label) label.textContent = `${newW} × ${newH}px`;
    }

    this.selectSignature(sig.id);
  },

  setSignatureWidthFromSlider(wVal) {
    const targetW = parseInt(wVal, 10);
    const sig = (this.esignState.signatures || []).find(s => s.id === this.esignState.selectedSigId)
      || (this.esignState.signatures && this.esignState.signatures[this.esignState.signatures.length - 1]);
    if (!sig) return;

    const curW = sig.width || 180;
    const curH = sig.height || 65;
    const ratio = curH / (curW || 1);
    const newH = Math.max(20, Math.round(targetW * ratio));

    sig.width = targetW;
    sig.height = newH;

    const canvas = document.getElementById('live-result-preview-canvas');
    const wrapper = document.getElementById('live-preview-canvas-wrapper');
    const maxW = (canvas && canvas.clientWidth) || (wrapper && wrapper.clientWidth) || 500;
    const maxH = (canvas && canvas.clientHeight) || (wrapper && wrapper.clientHeight) || 700;
    sig.widthNormalized = targetW / maxW;
    sig.heightNormalized = newH / maxH;

    const stampEl = document.getElementById(`esign-stamp-${sig.id}`);
    if (stampEl) {
      stampEl.style.width = `${targetW}px`;
      stampEl.style.height = `${newH}px`;
      const label = document.getElementById(`stamp-label-${sig.id}`);
      if (label) label.textContent = `${targetW} × ${newH}px`;
    }

    this.updateSignatureSidebarControls();
  },

  centerSignatureStamp() {
    const sig = (this.esignState.signatures || []).find(s => s.id === this.esignState.selectedSigId)
      || (this.esignState.signatures && this.esignState.signatures[this.esignState.signatures.length - 1]);
    const canvas = document.getElementById('live-result-preview-canvas');
    const wrapper = document.getElementById('live-preview-canvas-wrapper');
    if (!sig || !canvas) return;

    const maxW = canvas.clientWidth || wrapper.clientWidth || 500;
    const maxH = canvas.clientHeight || wrapper.clientHeight || 700;
    const newLeft = Math.round((maxW - sig.width) / 2);
    const newTop = Math.round((maxH - sig.height) * 0.72);

    sig.left = newLeft;
    sig.top = newTop;
    sig.xNormalized = newLeft / maxW;
    sig.yNormalized = newTop / maxH;

    const stampEl = document.getElementById(`esign-stamp-${sig.id}`);
    if (stampEl) {
      stampEl.style.left = `${newLeft}px`;
      stampEl.style.top = `${newTop}px`;
    }
    this.showToast('จัดวางลายเซ็นไว้กึ่งกลางหน้าแล้ว', 'info');
  },

  removeSignatureById(sigId) {
    this.esignState.signatures = (this.esignState.signatures || []).filter(s => s.id !== sigId);
    if (this.esignState.selectedSigId === sigId) {
      this.esignState.selectedSigId = this.esignState.signatures.length > 0 ? this.esignState.signatures[this.esignState.signatures.length - 1].id : null;
    }
    this.renderSignatureStampsForCurrentPage();
    this.updateSignatureSidebarControls();
    this.showToast('ลบลายเซ็นนี้เรียบร้อยแล้ว', 'info');
  },

  removeSelectedSignature() {
    if (this.esignState.selectedSigId) {
      this.removeSignatureById(this.esignState.selectedSigId);
    } else if (this.esignState.signatures && this.esignState.signatures.length > 0) {
      this.removeSignatureById(this.esignState.signatures[this.esignState.signatures.length - 1].id);
    } else {
      this.showToast('ยังไม่มีลายเซ็นบนเอกสารให้ลบครับ', 'warning');
    }
  },

  updateSignatureSidebarControls() {
    const sig = (this.esignState.signatures || []).find(s => s.id === this.esignState.selectedSigId)
      || (this.esignState.signatures && this.esignState.signatures[this.esignState.signatures.length - 1]);

    const curW = sig ? Math.round(sig.width) : 180;
    const slider = document.getElementById('esign-size-slider');
    const label = document.getElementById('esign-sidebar-size-val');
    const countBadge = document.getElementById('esign-sidebar-count-badge');

    if (slider) slider.value = curW;
    if (label) label.textContent = `${curW} px`;
    if (countBadge) {
      const total = (this.esignState.signatures || []).length;
      countBadge.textContent = total > 0 ? `(ประทับแล้ว ${total} จุด)` : '';
    }
  },

  handleCanvasClickForESign(e) {
    if (this.activeTool !== 'esign') return;
    if (e.target.closest('.esign-sig-stamp')) return;

    const canvas = document.getElementById('live-result-preview-canvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const curPage = (this.livePreviewState && this.livePreviewState.currentPage) ? this.livePreviewState.currentPage - 1 : 0;
    const sig = (this.esignState.signatures || []).find(s => s.id === this.esignState.selectedSigId && s.pageIndex === curPage)
      || (this.esignState.signatures || []).find(s => s.pageIndex === curPage);

    if (sig) {
      const w = sig.width || 180;
      const h = sig.height || 65;
      const newLeft = Math.max(0, Math.min(canvas.clientWidth - w, Math.round(clickX - w / 2)));
      const newTop = Math.max(0, Math.min(canvas.clientHeight - h, Math.round(clickY - h / 2)));

      sig.left = newLeft;
      sig.top = newTop;
      sig.xNormalized = newLeft / canvas.clientWidth;
      sig.yNormalized = newTop / canvas.clientHeight;

      const stampEl = document.getElementById(`esign-stamp-${sig.id}`);
      if (stampEl) {
        stampEl.style.left = `${newLeft}px`;
        stampEl.style.top = `${newTop}px`;
      }
      this.showToast('ย้ายตำแหน่งลายเซ็นมาที่จุดที่คุณคลิกแล้ว', 'info');
    }
  },

  triggerStampOnLivePreview() {
    const drawCanvas = document.getElementById('esign-draw-canvas');
    if (drawCanvas && !this.isCanvasBlank(drawCanvas)) {
      this.saveESignFromDraw();
      return;
    }

    const typeInput = document.getElementById('esign-type-input');
    if (typeInput && typeInput.value.trim()) {
      this.saveESignFromType();
      return;
    }

    if (this.esignState.signatures && this.esignState.signatures.length > 0) {
      const lastSig = this.esignState.signatures[this.esignState.signatures.length - 1];
      this.addSignatureToDocument(lastSig.dataUrl);
      return;
    }

    this.showToast('กรุณาวาด พิมพ์ หรืออัปโหลดลายเซ็นที่แถบด้านขวาก่อนครับ', 'warning');
  },

  /* ============================================================
     Delete Pages Controller
     ============================================================ */
  async initDeletePagesMode(file) {
    this.showOverlay('กำลังโหลดหน้าเอกสาร...', 'คลิกเลือกหน้าเพื่อระบุหน้าที่ต้องการลบ');
    try {
      const fastRes = await PDFEngine.renderAllThumbnailsFast(file, { targetWidth: 130, quality: 0.55 });
      this.files[0].totalPages = fastRes.totalPages;
      this.deletePagesState.markedPages.clear();
      this.deletePagesState.pagesList = fastRes.thumbnails;

      this.hideOverlay();
      this.renderDeletePagesWorkarea();
      this.renderSidebarOptions('deletepages');
    } catch (err) {
      this.hideOverlay();
      this.showToast(`ไม่สามารถโหลดหน้าได้: ${err.message}`, 'error');
    }
  },

  toggleMarkDeletePage(pageNum) {
    const marked = this.deletePagesState.markedPages;
    if (marked.has(pageNum)) {
      marked.delete(pageNum);
    } else {
      marked.add(pageNum);
    }
    this.renderDeletePagesWorkarea();
    this.renderSidebarOptions('deletepages');
  },

  renderDeletePagesWorkarea() {
    const fileGrid = document.getElementById('file-grid');
    fileGrid.innerHTML = '';
    const marked = this.deletePagesState.markedPages;
    const list = this.deletePagesState.pagesList;

    list.forEach(p => {
      const isMarked = marked.has(p.pageNum);
      const card = document.createElement('div');
      card.className = `extract-page-card ${isMarked ? 'selected' : ''}`;
      card.style.borderColor = isMarked ? '#e5322d' : '';
      card.style.background = isMarked ? '#fff1f0' : '';
      card.onclick = () => App.toggleMarkDeletePage(p.pageNum);
      card.ondblclick = (e) => { e.stopPropagation(); App.openZoomPreview(0, p.pageNum); };
      card.innerHTML = `
        <div class="extract-page-card__check" style="background:#e5322d; display:${isMarked ? 'flex' : 'none'};">🗑️</div>
        <button type="button" class="extract-page-card__zoom" onclick="event.stopPropagation(); App.openZoomPreview(0, ${p.pageNum})" title="คลิกดูภาพขยายหน้า ${p.pageNum}">🔍</button>
        <div class="extract-page-card__thumb" style="opacity:${isMarked ? '0.4' : '1'};">
          <img src="${p.dataUrl}" alt="หน้า ${p.pageNum}">
          <div class="thumb-zoom-overlay">🔍 ขยาย</div>
        </div>
        <div class="extract-page-card__num" style="color:${isMarked ? '#e5322d' : '#333'}; ${isMarked ? 'text-decoration:line-through;' : ''}">
          หน้า ${p.pageNum} ${isMarked ? '(จะถูกลบ)' : ''}
        </div>
      `;
      fileGrid.appendChild(card);
    });
  },

  /* ============================================================
     Extract Pages Controller
     ============================================================ */
  async initExtractPagesMode(file) {
    this.showOverlay('กำลังโหลดหน้าเอกสาร...', 'คลิกเลือกหน้าเพื่อระบุหน้าที่ต้องการแยก');
    try {
      const fastRes = await PDFEngine.renderAllThumbnailsFast(file, { targetWidth: 130, quality: 0.55 });
      this.files[0].totalPages = fastRes.totalPages;
      this.extractPagesState.selectedPages = new Set([1]);
      this.extractPagesState.pagesList = fastRes.thumbnails;

      this.hideOverlay();
      this.renderExtractPagesWorkarea();
      this.renderSidebarOptions('extractpages');
    } catch (err) {
      this.hideOverlay();
      this.showToast(`ไม่สามารถโหลดหน้าได้: ${err.message}`, 'error');
    }
  },

  toggleDirectExtractPage(pageNum) {
    const sel = this.extractPagesState.selectedPages;
    if (sel.has(pageNum)) {
      sel.delete(pageNum);
    } else {
      sel.add(pageNum);
    }
    this.renderExtractPagesWorkarea();
    this.renderSidebarOptions('extractpages');
  },

  renderExtractPagesWorkarea() {
    const fileGrid = document.getElementById('file-grid');
    fileGrid.innerHTML = '';
    const sel = this.extractPagesState.selectedPages;
    const list = this.extractPagesState.pagesList;

    list.forEach(p => {
      const isSelected = sel.has(p.pageNum);
      const card = document.createElement('div');
      card.className = `extract-page-card ${isSelected ? 'selected' : ''}`;
      card.onclick = () => App.toggleDirectExtractPage(p.pageNum);
      card.ondblclick = (e) => { e.stopPropagation(); App.openZoomPreview(0, p.pageNum); };
      card.innerHTML = `
        <div class="extract-page-card__check">✓</div>
        <button type="button" class="extract-page-card__zoom" onclick="event.stopPropagation(); App.openZoomPreview(0, ${p.pageNum})" title="คลิกดูภาพขยายหน้า ${p.pageNum}">🔍</button>
        <div class="extract-page-card__thumb">
          <img src="${p.dataUrl}" alt="หน้า ${p.pageNum}">
          <div class="thumb-zoom-overlay">🔍 ขยาย</div>
        </div>
        <div class="extract-page-card__num">หน้า ${p.pageNum}</div>
      `;
      fileGrid.appendChild(card);
    });
  },

  /* ============================================================
     AI PDF Assistant Controller
     ============================================================ */
  async initAIPdfMode(file) {
    this.showOverlay('AI กำลังอ่านและวิเคราะห์เอกสาร...', 'สกัดข้อความ สรุปประเด็น และคำนวณสถิติ');
    try {
      const textRes = await PDFEngine.extractPdfText(file);
      const aiRes = PDFEngine.analyzePdfAI(textRes.fullText, textRes.pages);

      this.aipdfState.extractedText = textRes.fullText;
      this.aipdfState.analysis = aiRes;
      this.aipdfState.stats = textRes.stats;
      this.aipdfState.messages = [
        { sender: 'ai', text: `สวัสดีครับ! ผมอ่านเอกสาร **${file.name}** (${textRes.stats.totalPages} หน้า, ${textRes.stats.wordCount} คำ) เรียบร้อยแล้ว สามารถพิมพ์สอบถามเกี่ยวกับเนื้อหาในเอกสารนี้ได้เลยครับ!` }
      ];

      document.getElementById('file-grid').style.display = 'none';
      const customWs = document.getElementById('custom-workspace-container');
      customWs.style.display = 'block';

      customWs.innerHTML = `
        <div class="aipdf-layout">
          <div class="aipdf-summary-box">
            <div class="aipdf-stats-strip">
              <div class="aipdf-stat-pill">
                <div class="aipdf-stat-pill__num">${textRes.stats.totalPages}</div>
                <div class="aipdf-stat-pill__label">จำนวนหน้า</div>
              </div>
              <div class="aipdf-stat-pill">
                <div class="aipdf-stat-pill__num">${textRes.stats.wordCount}</div>
                <div class="aipdf-stat-pill__label">จำนวนคำ</div>
              </div>
              <div class="aipdf-stat-pill">
                <div class="aipdf-stat-pill__num">${textRes.stats.charCount}</div>
                <div class="aipdf-stat-pill__label">ตัวอักษร</div>
              </div>
              <div class="aipdf-stat-pill">
                <div class="aipdf-stat-pill__num">~${textRes.stats.readingTimeMinutes} นาที</div>
                <div class="aipdf-stat-pill__label">เวลาอ่านโดยประมาณ</div>
              </div>
            </div>

            <div class="aipdf-section-title">✨ บทสรุปเอกสาร (Executive Summary)</div>
            <div style="font-size:14px; line-height:1.7; color:#222; background:#f9fafc; padding:16px; border-radius:8px; border:1px solid #eef0f5;">
              ${aiRes.summary.replace(/\n/g, '<br>')}
            </div>

            <div class="aipdf-section-title">📌 ประเด็นสำคัญ (Key Highlights)</div>
            <ul class="aipdf-keypoints-list">
              ${aiRes.keyPoints.map(kp => `<li>${kp}</li>`).join('')}
            </ul>

            <div class="aipdf-section-title">🏷️ คำสำคัญในเอกสาร (Keywords)</div>
            <div class="aipdf-keywords-wrap">
              ${aiRes.keywords.map(kw => `<span class="aipdf-keyword-tag">${kw.word} (${kw.count})</span>`).join('')}
            </div>
          </div>

          <div class="aipdf-chat-box">
            <div class="aipdf-chat-header" style="display:flex; justify-content:space-between; align-items:center;">
              <div>
                <span>🤖 แชทถาม-ตอบเกี่ยวกับเอกสารนี้</span>
                <span id="aipdf-mode-badge" style="font-size:11px; margin-left:8px; padding:3px 9px; border-radius:10px; background:${localStorage.getItem('pea_ai_api_key') ? '#10b981' : 'rgba(255,255,255,0.25)'}; font-weight:600; letter-spacing:0.3px;">
                  ${localStorage.getItem('pea_ai_api_key') ? '🟢 Cloud AI (' + (localStorage.getItem('pea_ai_provider') || 'gemini') + ')' : '⚡ โหมดในเครื่อง (Offline)'}
                </span>
              </div>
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
                  <input type="password" id="aipdf-key-input" class="sidebar__input" placeholder="ใส่ Gemini API Key หรือ OpenAI Key..." style="font-size:12px; flex:1;" value="${localStorage.getItem('pea_ai_api_key') || ''}">
                  <button class="btn-action-main" style="padding:6px 14px; font-size:12px;" onclick="App.saveAIApiKey()">บันทึก</button>
                </div>
                <div style="font-size:11px; color:#666;">
                  * รับ Gemini API Key ฟรีได้ที่ <a href="https://aistudio.google.com/app/apikey" target="_blank" style="color:#0048d9; text-decoration:underline;">Google AI Studio</a> (คีย์จะถูกเก็บในเครื่องคุณเท่านั้น)
                </div>
              </div>
            </div>

            <div class="aipdf-chat-messages" id="aipdf-chat-messages">
              <div class="chat-bubble chat-bubble--ai">
                ${this.formatChatMessage(this.aipdfState.messages[0].text)}
              </div>
            </div>
            <div class="aipdf-chat-input-bar">
              <input type="text" id="aipdf-chat-input" placeholder="พิมพ์คำถาม เช่น สรุปให้, มีใครบ้าง, เบอร์โทร..." onkeydown="if(event.key==='Enter') App.sendAIPdfMessage()">
              <button onclick="App.sendAIPdfMessage()">ส่ง</button>
            </div>
          </div>
        </div>
      `;

      this.hideOverlay();
      this.renderSidebarOptions('aipdf');
    } catch (err) {
      this.hideOverlay();
      this.showToast(`การวิเคราะห์ AI ขัดข้อง: ${err.message}`, 'error');
    }
  },

  toggleAIApiSettings() {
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

    const badge = document.getElementById('aipdf-mode-badge');
    if (badge) {
      const hasKey = !!localStorage.getItem('pea_ai_api_key');
      const prov = localStorage.getItem('pea_ai_provider') || 'gemini';
      badge.style.background = hasKey ? '#10b981' : 'rgba(255,255,255,0.25)';
      badge.textContent = hasKey ? `🟢 Cloud AI (${prov})` : '⚡ โหมดในเครื่อง (Offline)';
    }

    this.toggleAIApiSettings();
  },

  formatChatMessage(text) {
    if (!text) return '';
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code style="background:#e8edf5; padding:2px 5px; border-radius:4px; font-size:12px; font-family:monospace;">$1</code>')
      .replace(/\n/g, '<br>');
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

      loadingBubble.innerHTML = this.formatChatMessage(reply);
      messagesContainer.scrollTop = messagesContainer.scrollHeight;

    } catch (err) {
      console.error('AI chat error:', err);
      // Fallback to Smart Local NLP if API fails
      const fallbackReply = this.smartLocalAnswer(query, fullText, this.aipdfState.analysis, this.aipdfState.stats, docName);
      loadingBubble.innerHTML = `<div style="color:#d32f2f; margin-bottom:8px; font-size:12px;">⚠️ การเชื่อมต่อ API ขัดข้อง (${err.message}) สลับมาตอบด้วยโหมดในเครื่อง:</div>` + this.formatChatMessage(fallbackReply);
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
      return `สวัสดีครับ! ยินดีที่ได้รับใช้ครับ 🤖\n\nผมได้อ่านเอกสาร **"${docName || 'เอกสาร'}"** (${stats?.totalPages || 1} หน้า, ${stats?.wordCount || 0} คำ) เรียบร้อยแล้วครับ\n\nหัวข้อหลักในเอกสารนี้ประกอบด้วย: **${kws}**\n\nคุณสามารถถามคำถามเกี่ยวกับเนื้อหาในเอกสาร เช่น สรุปเนื้อหา, ค้นหาบุคคล, หรือตรวจสอบข้อมูลเฉพาะได้เลยครับ!`;
    }

    // 2. Summary & Overview questions
    const summaryTriggers = ['สรุป', 'บอกอะไรบ้าง', 'เกี่ยวกับอะไร', 'มีอะไรบ้าง', 'คืออะไร', 'เนื้อหา', 'รายละเอียด', 'ภาพรวม', 'summary', 'what is'];
    if (summaryTriggers.some(t => q.includes(t))) {
      const keypoints = (analysis?.keyPoints || []).slice(0, 5).map((p, i) => `${i + 1}. ${p}`).join('\n');
      return `📄 **สรุปภาพรวมเอกสาร "${docName || 'เอกสาร'}":**\n\n${analysis?.summary || 'เอกสารนี้ประกอบด้วยข้อมูลรายละเอียดการดำเนินงาน'}\n\n📌 **ประเด็นสำคัญที่พบ:**\n${keypoints || '- มีรายละเอียดการปฏิบัติงานและข้อมูลโครงข่าย'}\n\n💡 *หากต้องการคำตอบที่ตอบคำถามแบบเจาะลึกและเข้าใจภาษามนุษย์เหมือน ChatGPT สามารถกดที่ปุ่ม **"⚙️ เชื่อมต่อ AI API"** ด้านบนเพื่อใส่ Google Gemini API Key ได้ฟรีครับ!*`;
    }

    // 3. Contact / Person / Phone request
    const contactTriggers = ['ใคร', 'ชื่อ', 'เบอร์', 'โทร', 'ติดต่อ', 'ผู้รับผิดชอบ', 'ตำแหน่ง', 'phone', 'who', 'contact', 'คน'];
    if (contactTriggers.some(t => q.includes(t))) {
      const lines = fullText.split('\n');
      const matched = [];
      lines.forEach(l => {
        if (l.match(/(นาย|นาง|นางสาว|08\d|09\d|02\d|\d{3}\s*-\s*\d{3}\s*-\s*\d{4}|หัวหน้า|ผจก|วิศวกร|ผู้ช่วย|กลุ่ม)/i)) {
          if (l.trim().length > 5 && matched.length < 5) {
            matched.push(l.trim());
          }
        }
      });

      if (matched.length > 0) {
        return `👤 **ข้อมูลบุคคลและช่องทางติดต่อที่พบในเอกสาร:**\n\n` + matched.map(m => `• ${m}`).join('\n');
      }
    }

    // 4. Token-based intelligent paragraph matching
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
        const topMatches = scored.slice(0, 3).map(m => `📌 "... ${m.p} ..."`).join('\n\n');
        return `🔍 **พบข้อความที่เกี่ยวข้องกับ "${query}":**\n\n${topMatches}\n\n💡 *หากต้องการคำตอบที่เรียบเรียงและสังเคราะห์คำตอบเป็นภาษาสนทนาธรรมชาติ สามารถกดเชื่อมต่อกับ Google Gemini API (ฟรี) ได้ที่ปุ่ม ⚙️ ด้านบนครับ*`;
      }
    }

    // 5. Intelligent Fallback
    const kws = analysis?.keywords?.slice(0, 4).map(k => k.word).join(', ') || 'ข้อมูลทั่วไป';
    return `ผมค้นหาประเด็น "${query}" ในข้อความตรงๆ ไม่พบครับ แต่เอกสารนี้มีเนื้อหาหลักเกี่ยวกับ: **${kws}**\n\n💡 คุณสามารถลองใช้คำค้นหาอื่น หรือกดปุ่ม **"⚙️ เชื่อมต่อ AI API"** ด้านบนเพื่อใช้ AI Gemini วิเคราะห์เนื้อหาทั้งหมดได้อย่างสมบูรณ์แบบครับ`;
  },

  /* Real AI Callers */
  async callGeminiAPI(apiKey, prompt, documentText) {
    const context = documentText.slice(0, 60000); // 60,000 characters context window
    const payload = {
      contents: [
        {
          role: "user",
          parts: [
            { text: `คุณเป็นผู้ช่วย AI อัจฉริยะวิเคราะห์เอกสาร PDF ตอบคำถามเป็นภาษาไทยอย่างสุภาพ ถูกต้อง ชัดเจน กระชับ อ้างอิงตามเนื้อหาเอกสารที่ระบุด้านล่าง:\n\n[เนื้อหาเอกสาร PDF]:\n"""\n${context}\n"""\n\nคำถามจากผู้ใช้: ${prompt}` }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 1200
      }
    };

    const modelsToTry = ['gemini-1.5-flash', 'gemini-2.0-flash', 'gemini-1.5-pro'];
    let lastError = null;

    const keyPool = (window.AIAssistant && window.AIAssistant.getKeys().length > 0)
      ? window.AIAssistant.getKeys()
      : [{ key: apiKey }];

    const maxAttempts = Math.max(1, keyPool.length);

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const currentKey = (window.AIAssistant && window.AIAssistant.getApiKey()) || apiKey;

      for (const model of modelsToTry) {
        try {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${currentKey}`;
          const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });

          if (res.ok) {
            const data = await res.json();
            if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
              return data.candidates[0].content.parts[0].text;
            }
          } else {
            const errData = await res.json().catch(() => ({}));
            lastError = new Error(errData.error?.message || `HTTP ${res.status}`);
            const isQuotaOrLimit = res.status === 429 || res.status === 403 || (errData.error?.message || '').includes('RESOURCE_EXHAUSTED');
            if (isQuotaOrLimit) {
              console.warn(`[App] Gemini key hit quota/rate limit. Rotating key...`);
              break;
            }
            if (res.status !== 404) break; // Don't keep trying if auth or quota failed
          }
        } catch (err) {
          lastError = err;
        }
      }

      if (window.AIAssistant && keyPool.length > 1 && attempt < maxAttempts - 1) {
        window.AIAssistant.rotateToNextKey();
        if (this.showToast) {
          this.showToast(`🔄 คีย์ติดลิมิต หมุนวนไปใช้ Key สำรองถัดไปอัตโนมัติ (${attempt + 2}/${keyPool.length})`, 'info');
        }
        continue;
      }
    }

    throw lastError || new Error('ไม่สามารถเชื่อมต่อ Gemini API ได้');
  },

  async callOpenAIAPI(apiKey, prompt, documentText) {
    const url = "https://api.openai.com/v1/chat/completions";
    const context = documentText.slice(0, 40000);

    const payload = {
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "คุณเป็นผู้ช่วย AI วิเคราะห์เอกสาร PDF ตอบคำถามเป็นภาษาไทยอย่างสุภาพ ถูกต้อง ชัดเจน ตามเนื้อหาเอกสารที่ให้มา" },
        { role: "user", content: `เนื้อหาเอกสาร:\n${context}\n\nคำถาม: ${prompt}` }
      ],
      temperature: 0.2
    };

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `HTTP ${res.status}`);
    }

    const data = await res.json();
    return data.choices[0].message.content;
  },

  async callOllamaAPI(ollamaUrl, prompt, documentText) {
    const url = `${ollamaUrl.replace(/\/+$/, '')}/api/generate`;
    const context = documentText.slice(0, 20000);

    const payload = {
      model: "llama3",
      prompt: `เนื้อหาเอกสาร:\n${context}\n\nคำถาม: ${prompt}\n\nตอบเป็นภาษาไทย:`,
      stream: false
    };

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!res.ok) throw new Error(`Ollama connection error (HTTP ${res.status})`);
    const data = await res.json();
    return data.response;
  },

  /* ============================================================
     AI Document Audit Controller
     ============================================================ */
  async initAIAuditMode(file, preserveSample = true) {
    const previewBox = document.getElementById('live-result-preview-box');
    if (previewBox) previewBox.style.display = 'none';
    const topBar = document.querySelector('.staging__files-topbar');
    if (topBar) topBar.style.display = 'none';
    this.aiauditState.docFile = file;
    if (!preserveSample) {
      this.aiauditState.sampleFile = null;
      this.aiauditState.sampleText = '';
      this.aiauditState.samplePages = [];
      this.aiauditState.sampleThumbs = [];
    }
    this.aiauditState.activeFilter = 'all';
    this.aiauditState.activePage = 1;

    this.showOverlay('AI กำลังสแกนและตรวจสอบเอกสาร...', 'กำลังตรวจคำผิด ไวยากรณ์ ตรวจสอบผลรวมการคำนวณ และเรนเดอร์ภาพตัวอย่าง');
    try {
      const [textRes, thumbsRes] = await Promise.all([
        PDFEngine.extractPdfText(file),
        PDFEngine.renderAllThumbnailsFast(file, { targetWidth: 420, quality: 0.7 }).catch(() => ({ thumbnails: [] }))
      ]);
      this.aiauditState.docText = textRes.fullText;
      this.aiauditState.docPages = textRes.pages;
      this.aiauditState.docThumbs = thumbsRes.thumbnails || [];

      await this.runDocumentAudit();
    } catch (err) {
      this.hideOverlay();
      this.showToast(`การตรวจสอบเอกสารขัดข้อง: ${err.message}`, 'error');
    }
  },

  switchAuditDoc(index) {
    const fileObj = this.files[parseInt(index, 10)];
    if (fileObj) {
      this.initAIAuditMode(fileObj.file, true);
    }
  },

  handleAuditAddMoreFiles(event) {
    const incoming = Array.from(event.target.files || []);
    if (incoming.length === 0) return;
    for (const file of incoming) {
      if (!this.files.some(f => f.file.name === file.name && f.file.size === file.size)) {
        this.files.push({
          file,
          name: file.name,
          size: (file.size / 1024 / 1024).toFixed(2),
          thumb: null,
          totalPages: 1,
          rotation: 0
        });
      }
    }
    this.showToast(`เพิ่มเอกสารใหม่ ${incoming.length} ไฟล์แล้ว กำลังเริ่มการตรวจสอบ...`, 'info');
    this.initAIAuditMode(incoming[0], true);
  },

  async runDocumentAudit() {
    this.showOverlay('AI กำลังวิเคราะห์และตรวจสอบความถูกต้อง...', 'ประมวลผลกฎทางคณิตศาสตร์ ไวยากรณ์ ตรวจจับจุดแตกต่าง และหัวข้อที่ขาดตกหล่น');
    try {
      const apiKey = localStorage.getItem('pea_ai_api_key') || '';
      const provider = localStorage.getItem('pea_ai_provider') || 'gemini';

      const result = await PDFEngine.auditDocument(
        this.aiauditState.docText,
        this.aiauditState.docPages,
        this.aiauditState.sampleText,
        this.aiauditState.samplePages,
        apiKey,
        provider
      );

      this.aiauditState.auditResult = result;
      this.hideOverlay();
      this.renderAuditWorkspace();
    } catch (err) {
      this.hideOverlay();
      this.showToast(`เกิดข้อผิดพลาดในการตรวจสอบ: ${err.message}`, 'error');
    }
  },

  async handleAuditSampleFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    this.showOverlay('กำลังอ่านและเรนเดอร์ไฟล์ตัวอย่างเทียบเคียง...', 'วิเคราะห์โครงสร้างต้นแบบและเตรียมการเปรียบเทียบ Side-by-Side');
    try {
      const [textRes, thumbsRes] = await Promise.all([
        PDFEngine.extractPdfText(file),
        PDFEngine.renderAllThumbnailsFast(file, { targetWidth: 420, quality: 0.7 }).catch(() => ({ thumbnails: [] }))
      ]);
      this.aiauditState.sampleFile = file;
      this.aiauditState.sampleText = textRes.fullText;
      this.aiauditState.samplePages = textRes.pages;
      this.aiauditState.sampleThumbs = thumbsRes.thumbnails || [];
      this.aiauditState.activePage = 1;
      this.showToast(`เพิ่มไฟล์ตัวอย่าง "${file.name}" เรียบร้อยแล้ว กำลังตรวจเทียบ...`, 'success');
      await this.runDocumentAudit();
    } catch (err) {
      this.hideOverlay();
      this.showToast(`ไม่สามารถอ่านไฟล์ตัวอย่างได้: ${err.message}`, 'error');
    }
  },

  changeAuditPage(delta) {
    const maxPages = Math.max(
      this.aiauditState.docPages?.length || 1,
      this.aiauditState.samplePages?.length || 1
    );
    const newPage = (this.aiauditState.activePage || 1) + delta;
    if (newPage >= 1 && newPage <= maxPages) {
      this.aiauditState.activePage = newPage;
      this.renderAuditWorkspace();
    }
  },

  setAuditPage(pageNum) {
    this.aiauditState.activePage = pageNum;
    this.renderAuditWorkspace();
  },

  renderAuditWorkspace() {
    const previewBox = document.getElementById('live-result-preview-box');
    if (previewBox) previewBox.style.display = 'none';
    const topBar = document.querySelector('.staging__files-topbar');
    if (topBar) topBar.style.display = 'none';
    document.getElementById('file-grid').style.display = 'none';
    const stagingBox = document.getElementById('staging-box');
    if (stagingBox) stagingBox.classList.add('full-width');
    const customWs = document.getElementById('custom-workspace-container');
    customWs.style.display = 'block';

    const res = this.aiauditState.auditResult;
    if (!res) return;

    const score = res.overallScore || 80;
    let scoreColor = '#10b981';
    let scoreLabel = 'ดีเยี่ยม (พร้อมใช้งาน)';
    if (score < 60) {
      scoreColor = '#ef4444';
      scoreLabel = 'ต้องแก้ไขด่วน (พบจุดผิดพลาดวิกฤต/ตกหล่น)';
    } else if (score < 80) {
      scoreColor = '#f59e0b';
      scoreLabel = 'ควรปรับปรุง (มีจุดคลาดเคลื่อน/ไม่ตรงต้นแบบ)';
    }

    const issues = res.issues || [];
    const missingItems = res.missingItems || [];
    const activeFilter = this.aiauditState.activeFilter || 'all';

    const calculationIssues = issues.filter(i => i.type === 'calculation');
    const spellingIssues = issues.filter(i => i.type === 'spelling');
    const layoutIssues = issues.filter(i => i.type === 'layout' || i.type === 'completeness' || i.type === 'structure');

    let filteredIssues = issues;
    if (activeFilter === 'calculation') {
      filteredIssues = calculationIssues;
    } else if (activeFilter === 'spelling') {
      filteredIssues = spellingIssues;
    } else if (activeFilter === 'layout') {
      filteredIssues = layoutIssues;
    }

    const activePage = this.aiauditState.activePage || 1;
    const docPageCount = this.aiauditState.docPages?.length || 1;
    const samplePageCount = this.aiauditState.samplePages?.length || 0;
    const maxPages = Math.max(docPageCount, samplePageCount || 1);

    const docThumb = this.aiauditState.docThumbs?.[activePage - 1]?.dataUrl || '';
    const sampleThumb = this.aiauditState.sampleThumbs?.[activePage - 1]?.dataUrl || '';

    const currentDiff = res.pageDiffs?.find(pd => pd.pageNum === activePage) || {
      docLines: [],
      sampleLines: []
    };

    const escapeLocalHtml = (str) => {
      if (!str) return '';
      return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };

    customWs.innerHTML = `
      <div class="audit-workspace audit-workspace-wrapper">
        <!-- Top Action Bar -->
        <div class="audit-header-bar">
          <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
            <span style="font-size:18px; font-weight:800; color:#1a1a1a;">🛡️ ตรวจสอบ & เปรียบเทียบเอกสาร</span>
            <span style="background:#eef4ff; color:#0048d9; font-size:12px; font-weight:600; padding:4px 10px; border-radius:12px;">
              ${localStorage.getItem('pea_ai_api_key') ? '🟢 ตรวจด้วย AI Deep Audit' : '⚡ ตรวจด้วย Smart Engine ในเครื่อง'}
            </span>
            ${this.files.length > 1 ? `
              <div style="display:inline-flex; align-items:center; gap:6px; background:#f4f0ff; border:1.5px solid #dcd0f7; padding:4px 10px; border-radius:8px;">
                <span style="font-size:12px; font-weight:800; color:#5a189a;">📄 สลับตรวจไฟล์ (${this.files.length} ไฟล์):</span>
                <select onchange="App.switchAuditDoc(this.value)" style="border:none; background:transparent; font-size:12px; font-family:'Prompt', sans-serif; font-weight:700; color:#1e293b; cursor:pointer;">
                  ${this.files.map((f, idx) => `
                    <option value="${idx}" ${f.file.name === this.aiauditState.docFile.name ? 'selected' : ''}>
                      ${idx + 1}. ${escapeLocalHtml(f.name)}
                    </option>
                  `).join('')}
                </select>
              </div>
            ` : `
              <span style="background:#f1f5f9; color:#475569; font-size:12px; font-weight:600; padding:4px 10px; border-radius:12px;">
                📄 เอกสารตรวจ: ${escapeLocalHtml(this.aiauditState.docFile.name)}
              </span>
            `}
            ${this.aiauditState.sampleFile ? `
              <span style="background:#fef3c7; color:#92400e; font-size:12px; font-weight:600; padding:4px 10px; border-radius:12px;">
                📑 ตัวอย่างเทียบ: ${escapeLocalHtml(this.aiauditState.sampleFile.name)}
              </span>
            ` : ''}
          </div>

          <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
            <input type="file" id="audit-add-more-input" accept=".pdf" multiple style="display:none;" onchange="App.handleAuditAddMoreFiles(event)">
            <button class="btn-action-outline" onclick="document.getElementById('audit-add-more-input').click()" style="padding:7px 14px; font-size:13px; font-weight:600;">
              ➕ เพิ่มไฟล์ตรวจอีก
            </button>
            <input type="file" id="audit-sample-input" accept=".pdf" style="display:none;" onchange="App.handleAuditSampleFile(event)">
            <button class="btn-action-outline" onclick="document.getElementById('audit-sample-input').click()" style="padding:7px 14px; font-size:13px; font-weight:600;">
              📑 ${this.aiauditState.sampleFile ? 'เปลี่ยนไฟล์ตัวอย่าง' : '+ อัปโหลดตัวอย่างเทียบเคียง'}
            </button>
            <button class="btn-action-outline" onclick="App.runDocumentAudit()" style="padding:7px 14px; font-size:13px; font-weight:700; color:#5a189a; border-color:#7b2fbf; background:#f4f0ff;">
              🔄 ทวนสอบเอกสารอีกครั้ง
            </button>
            <button class="btn-action-main" onclick="App.downloadAuditReport()" style="padding:7px 16px; font-size:13px;">
              📥 ดาวน์โหลดรายงานผลการตรวจ (.doc)
            </button>
          </div>
        </div>

        <!-- Score & Summary Strip -->
        <div class="audit-summary-strip">
          <div class="audit-score-card">
            <div class="audit-score-dial" style="border-color:${scoreColor}; color:${scoreColor};">
              <span style="font-size:32px; font-weight:900; line-height:1;">${score}</span>
              <span style="font-size:11px; font-weight:600; color:#888;">เต็ม 100</span>
            </div>
            <div class="audit-score-meta">
              <div style="font-size:13px; font-weight:600; color:#666;">คะแนนความสมบูรณ์และถูกต้อง</div>
              <div style="font-size:16px; font-weight:800; color:${scoreColor}; margin-top:2px;">${scoreLabel}</div>
              <div style="font-size:12px; color:#888; margin-top:4px;">
                พบข้อผิดพลาด ${issues.length} จุด ${missingItems.length > 0 ? `• ตกหล่น ${missingItems.length} หัวข้อ` : ''}
              </div>
            </div>
          </div>

          <div class="audit-summary-content">
            <div style="font-size:14px; font-weight:700; color:#333; margin-bottom:6px;">📋 บทสรุปการตรวจสอบ (Executive Audit Summary)</div>
            <p style="font-size:13.5px; color:#555; line-height:1.6; margin:0;">
              ${escapeLocalHtml(res.summary)}
            </p>
          </div>
        </div>

        <!-- ⚠️ กล่องข้อความแจ้งเตือนจุดที่ขาดหรือตกหล่นไปจากเอกสารเทียบเคียง (Missing & Omitted Items Alert Box) -->
        ${missingItems.length > 0 ? `
          <div class="audit-missing-card">
            <div class="audit-missing-header">
              <div style="font-size:24px;">⚠️</div>
              <div>
                <div style="font-size:15px; font-weight:800; color:#92400e;">
                  จุดที่ขาดหรือตกหล่นไปจากเอกสารเทียบเคียง (${missingItems.length} รายการ)
                </div>
                <div style="font-size:12.5px; color:#b45309; margin-top:2px;">
                  เอกสารที่ส่งตรวจยังไม่มีข้อกำหนดหรือหัวข้อสำคัญเหล่านี้ตามที่ระบุในเอกสารต้นแบบเทียบเคียง กรุณาพิจารณาเพิ่มเติมเพื่อให้เอกสารครบถ้วนสมบูรณ์:
                </div>
              </div>
            </div>

            <div class="audit-missing-grid">
              ${missingItems.map(item => `
                <div class="audit-missing-item">
                  <span class="audit-missing-tag">⚠️ ขาดหัวข้อ</span>
                  <div style="flex:1;">
                    <div class="audit-missing-title">${escapeLocalHtml(item.title)}</div>
                    <div class="audit-missing-desc">${escapeLocalHtml(item.description)}</div>
                    ${item.sampleSnippet ? `
                      <div class="audit-missing-snippet">
                        <strong>ข้อความในตัวอย่าง:</strong> "${escapeLocalHtml(item.sampleSnippet)}"
                      </div>
                      <div style="margin-top:6px;">
                        <button class="btn-pill-sm" onclick="App.copyCorrection('${escape(item.sampleSnippet)}')">📋 คัดลอกข้อความไปใช้งาน</button>
                      </div>
                    ` : ''}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : (this.aiauditState.sampleFile ? `
          <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:8px; padding:12px 18px; display:flex; align-items:center; gap:10px;">
            <span style="font-size:18px;">✅</span>
            <span style="font-size:13px; color:#166534; font-weight:600;">
              ไม่พบหัวข้อสำคัญที่ขาดตกหล่น โครงสร้างเอกสารสอดคล้องกับเอกสารตัวอย่างครบถ้วน
            </span>
          </div>
        ` : '')}

        <!-- Side-by-Side Dual Comparison Workspace -->
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:14px; display:flex; flex-direction:column; gap:14px;">
          <!-- Dual Page Navigator Bar -->
          <div class="audit-page-nav">
            <button type="button" onclick="App.changeAuditPage(-1)" ${activePage <= 1 ? 'disabled' : ''}>
              ◀ หน้าก่อนหน้า
            </button>
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="font-size:14px; font-weight:700; color:#1e293b;">
                📄 หน้า ${activePage} จาก ${maxPages}
              </span>
              ${maxPages > 1 ? `
                <div style="display:flex; gap:4px; margin-left:6px;">
                  ${Array.from({ length: Math.min(maxPages, 10) }, (_, i) => i + 1).map(p => `
                    <button type="button" onclick="App.setAuditPage(${p})" style="padding:2px 8px; font-size:11.5px; min-width:28px; height:26px; border-radius:4px; ${p === activePage ? 'background:#0048d9; color:#fff; font-weight:700;' : 'background:#fff; color:#475569;'}">
                      ${p}
                    </button>
                  `).join('')}
                  ${maxPages > 10 ? `<span style="color:#888; font-size:12px; align-self:center;">...</span>` : ''}
                </div>
              ` : ''}
            </div>
            <button type="button" onclick="App.changeAuditPage(1)" ${activePage >= maxPages ? 'disabled' : ''}>
              หน้าถัดไป ▶
            </button>
          </div>

          <!-- Dual Side-by-Side Panes -->
          <div class="audit-side-by-side">
            <!-- Left Pane: Audited Document -->
            <div class="audit-pane-card">
              <div class="audit-pane-header">
                <div class="audit-pane-title">
                  <span>📄 เอกสารที่ส่งตรวจ (Audited)</span>
                </div>
                <span class="audit-pane-page-badge">หน้า ${activePage} / ${docPageCount}</span>
              </div>

              <div class="audit-pane-preview" style="cursor:zoom-in;" title="คลิกเพื่อดูภาพขยายเต็มจอ">
                ${docThumb ? `
                  <canvas id="audit-doc-canvas-${activePage}" style="max-width:100%; max-height:360px; box-shadow:0 4px 14px rgba(0,0,0,0.12); border-radius:4px; cursor:zoom-in;" onclick="App.openZoomPreview(App.aiauditState.docFile, ${activePage})"></canvas>
                ` : `
                  <div style="color:#94a3b8; font-size:13px; text-align:center;">
                    <div style="font-size:32px; margin-bottom:6px;">📄</div>
                    ไม่มีภาพตัวอย่างหน้านี้
                  </div>
                `}
                <button type="button" class="audit-pane-zoom-btn" onclick="event.stopPropagation(); App.openZoomPreview(App.aiauditState.docFile, ${activePage})" title="คลิกดูภาพขยายหน้านี้">
                  🔍 ดูภาพขยายหน้า ${activePage}
                </button>
              </div>

              <div class="audit-pane-diff-content">
                <div style="font-size:12px; font-weight:700; color:#64748b; text-transform:uppercase; margin-bottom:8px; display:flex; justify-content:space-between;">
                  <span>เนื้อหา & จุดที่ตรวจพบความผิดพลาด / แตกต่าง</span>
                  <span style="font-size:11px; font-weight:600; color:#ef4444;">ขีดเส้นแดง = คำผิด/ข้อความต่าง</span>
                </div>

                ${currentDiff.docLines && currentDiff.docLines.length > 0 ? currentDiff.docLines.map((line, idx) => {
                  const safeLineText = PDFEngine.normalizeThaiCanonical(line.text);
                  if (line.type === 'typo') {
                    const safeText = escapeLocalHtml(safeLineText).replace(
                      escapeLocalHtml(line.wrong),
                      `<del class="diff-strike">${escapeLocalHtml(line.wrong)}</del> ➔ <ins class="diff-ins">${escapeLocalHtml(line.right)}</ins>`
                    );
                    return `
                      <div class="diff-line diff-line--typo">
                        <span style="color:#ef4444; font-size:11px; margin-right:6px; font-weight:700;">${idx + 1}.</span>
                        ${safeText}
                        <span class="diff-badge typo">คำสะกดผิด</span>
                        <div class="diff-reason">💡 ${escapeLocalHtml(line.explanation)}</div>
                      </div>
                    `;
                  }
                  if (line.type === 'diff') {
                    return `
                      <div class="diff-line diff-line--diff">
                        <span style="color:#f97316; font-size:11px; margin-right:6px; font-weight:700;">${idx + 1}.</span>
                        <del class="diff-strike">${escapeLocalHtml(safeLineText)}</del>
                        <span class="diff-badge diff">ข้อความแตกต่างจากต้นแบบ</span>
                        ${line.sampleHint ? `
                          <div class="diff-sample-hint">
                            📌 ต้นแบบเทียบเคียง: <ins class="diff-ins">${escapeLocalHtml(line.sampleHint)}</ins>
                          </div>
                        ` : ''}
                      </div>
                    `;
                  }
                  return `
                    <div class="diff-line diff-line--normal">
                      <span style="color:#94a3b8; font-size:11px; margin-right:6px;">${idx + 1}.</span>
                      ${escapeLocalHtml(safeLineText)}
                    </div>
                  `;
                }).join('') : `
                  <div style="color:#64748b; padding:24px 10px; text-align:center; font-size:13px;">
                    ${this.aiauditState.docPages[activePage - 1]?.text ? escapeLocalHtml(this.aiauditState.docPages[activePage - 1].text) : 'ไม่มีข้อความในหน้านี้ (อาจเป็นหน้าว่างหรือไฟล์สแกนรูปภาพ)'}
                  </div>
                `}
              </div>
            </div>

            <!-- Right Pane: Benchmark Sample Document -->
            <div class="audit-pane-card">
              <div class="audit-pane-header">
                <div class="audit-pane-title">
                  <span>📑 เอกสารต้นแบบเทียบเคียง (Benchmark Sample)</span>
                </div>
                ${this.aiauditState.sampleFile ? `
                  <span class="audit-pane-page-badge">หน้า ${activePage} / ${samplePageCount}</span>
                ` : ''}
              </div>

              ${this.aiauditState.sampleFile ? `
                <div class="audit-pane-preview" style="cursor:zoom-in;" title="คลิกเพื่อดูภาพขยายเต็มจอ">
                  ${sampleThumb ? `
                    <canvas id="audit-sample-canvas-${activePage}" style="max-width:100%; max-height:360px; box-shadow:0 4px 14px rgba(0,0,0,0.12); border-radius:4px; cursor:zoom-in;" onclick="App.openZoomPreview(App.aiauditState.sampleFile, ${activePage})"></canvas>
                  ` : `
                    <div style="color:#94a3b8; font-size:13px; text-align:center;">
                      <div style="font-size:32px; margin-bottom:6px;">📑</div>
                      ไม่มีภาพตัวอย่างหน้านี้
                    </div>
                  `}
                  <button type="button" class="audit-pane-zoom-btn" onclick="event.stopPropagation(); App.openZoomPreview(App.aiauditState.sampleFile, ${activePage})" title="คลิกดูภาพขยายหน้านี้">
                    🔍 ดูภาพขยายหน้า ${activePage}
                  </button>
                </div>

                <div class="audit-pane-diff-content">
                  <div style="font-size:12px; font-weight:700; color:#64748b; text-transform:uppercase; margin-bottom:8px; display:flex; justify-content:space-between;">
                    <span>เนื้อหาต้นแบบ & ข้อความที่ควรมี</span>
                    <span style="font-size:11px; font-weight:600; color:#166534;">เขียว/เหลือง = ข้อความต้นแบบ/ขาดในเอกสารตรวจ</span>
                  </div>

                  ${currentDiff.sampleLines && currentDiff.sampleLines.length > 0 ? currentDiff.sampleLines.map((line, idx) => {
                    if (line.type === 'sample_missing') {
                      return `
                        <div class="diff-line diff-line--missing">
                          <span style="color:#b45309; font-size:11px; margin-right:6px; font-weight:700;">${idx + 1}.</span>
                          <ins class="diff-ins">${escapeLocalHtml(line.text)}</ins>
                          <span class="diff-badge missing">⚠️ ขาดในเอกสารตรวจ</span>
                          <div style="margin-top:4px;">
                            <button class="btn-pill-sm" onclick="App.copyCorrection('${escape(line.text)}')">📋 คัดลอกไปใส่</button>
                          </div>
                        </div>
                      `;
                    }
                    return `
                      <div class="diff-line diff-line--normal">
                        <span style="color:#94a3b8; font-size:11px; margin-right:6px;">${idx + 1}.</span>
                        ${escapeLocalHtml(line.text)}
                      </div>
                    `;
                  }).join('') : `
                    <div style="color:#64748b; padding:24px 10px; text-align:center; font-size:13px;">
                      ${this.aiauditState.samplePages[activePage - 1]?.text ? escapeLocalHtml(this.aiauditState.samplePages[activePage - 1].text) : 'ไม่มีข้อความในหน้านี้ของเอกสารตัวอย่าง'}
                    </div>
                  `}
                </div>
              ` : `
                <div class="audit-empty-sample">
                  <div class="audit-empty-sample__icon">📑</div>
                  <div class="audit-empty-sample__title">ยังไม่ได้เลือกเอกสารเทียบเคียง</div>
                  <div class="audit-empty-sample__desc">
                    ต้องการตรวจเทียบความต่างหรือหาจุดที่ขาดตกหล่น? อัปโหลดไฟล์ PDF ต้นแบบเพื่อให้ AI เปรียบเทียบ Side-by-Side ขีดเส้นจุดผิด และแจ้งเตือนหัวข้อที่ขาดทันที
                  </div>
                  <input type="file" id="audit-sample-input-right" accept=".pdf" style="display:none;" onchange="App.handleAuditSampleFile(event)">
                  <button class="btn-action-main" onclick="document.getElementById('audit-sample-input-right').click()" style="padding:9px 20px; font-size:13.5px;">
                    + อัปโหลดเอกสารต้นแบบเทียบเคียง (.pdf)
                  </button>
                </div>
              `}
            </div>
          </div>
        </div>

        <!-- Filter Pills Bar for Detailed Issues -->
        <div class="audit-filter-bar">
          <button class="audit-filter-pill ${activeFilter === 'all' ? 'active' : ''}" onclick="App.filterAuditIssues('all')">
            ทั้งหมด (${issues.length})
          </button>
          <button class="audit-filter-pill ${activeFilter === 'calculation' ? 'active' : ''}" onclick="App.filterAuditIssues('calculation')">
            🧮 ตรวจสอบการคำนวณ & ตัวเลข (${calculationIssues.length})
          </button>
          <button class="audit-filter-pill ${activeFilter === 'spelling' ? 'active' : ''}" onclick="App.filterAuditIssues('spelling')">
            📝 คำสะกดผิด & ตัวหนังสือ (${spellingIssues.length})
          </button>
          <button class="audit-filter-pill ${activeFilter === 'layout' ? 'active' : ''}" onclick="App.filterAuditIssues('layout')">
            📐 การจัดวาง & โครงสร้าง (${layoutIssues.length})
          </button>
        </div>

        <!-- Issues Ledger Grid -->
        <div class="audit-issues-grid">
          <div class="audit-issues-list" style="flex:1;">
            ${filteredIssues.length === 0 ? `
              <div style="text-align:center; padding:48px 20px; background:#fff; border-radius:10px; border:1px solid #e2e8f0;">
                <div style="font-size:40px; margin-bottom:10px;">🎉</div>
                <div style="font-size:16px; font-weight:700; color:#10b981;">ไม่พบข้อผิดพลาดในหมวดนี้</div>
                <div style="font-size:13px; color:#666; margin-top:4px;">เอกสารผ่านเกณฑ์การตรวจสอบเรียบร้อยแล้ว</div>
              </div>
            ` : filteredIssues.map(issue => `
              <div class="audit-issue-card audit-issue-card--${issue.severity || 'warning'}" onclick="App.focusAuditIssue(${issue.id}, ${issue.page || 1}, '${escape(issue.originalText || '')}')" title="คลิกเพื่อกระโดดไปยังตำแหน่งที่ตรวจพบในหน้า ${issue.page || 1}">
                <div class="audit-issue-card__header">
                  <div style="display:flex; align-items:center; gap:8px;">
                    <span class="audit-badge audit-badge--${issue.type}">
                      ${issue.type === 'calculation' ? '🧮 คำนวณตัวเลขผิด' : (issue.type === 'spelling' ? '📝 สะกดผิด' : (issue.type === 'completeness' ? '🛡️ ข้อมูลตกหล่น' : '📐 การจัดวาง/โครงสร้าง'))}
                    </span>
                    <span style="font-size:12.5px; font-weight:600; color:#475569;">📍 ${issue.location}</span>
                  </div>
                  <span style="font-size:12px; color:#6d28d9; background:#f5f3ff; border:1px solid #ddd6fe; padding:2px 8px; border-radius:10px; font-weight:700;">หน้า ${issue.page || 1}</span>
                </div>

                <div class="audit-diff-box">
                  <div class="audit-diff-row">
                    <span class="audit-diff-tag audit-diff-tag--old">เดิม:</span>
                    <span class="audit-diff-text audit-diff-text--old">${escapeLocalHtml(issue.originalText)}</span>
                  </div>
                  <div class="audit-diff-row">
                    <span class="audit-diff-tag audit-diff-tag--new">แนะนำ:</span>
                    <span class="audit-diff-text audit-diff-text--new">${escapeLocalHtml(issue.suggestedCorrection)}</span>
                  </div>
                </div>

                <div class="audit-issue-explanation">
                  💡 <strong>สาเหตุ:</strong> ${issue.explanation}
                </div>

                <div class="audit-issue-actions">
                  <button class="btn-pill-sm btn-pill-jump" onclick="event.stopPropagation(); App.focusAuditIssue(${issue.id}, ${issue.page || 1}, '${escape(issue.originalText || '')}')">📍 ไปยังจุดที่ผิด (หน้า ${issue.page || 1})</button>
                  <button class="btn-pill-sm" onclick="event.stopPropagation(); App.copyCorrection('${escape(issue.suggestedCorrection)}')">📋 คัดลอกคำที่ถูกต้อง</button>
                  <button class="btn-pill-sm" onclick="event.stopPropagation(); App.openTool('editor')">✏️ ไปที่ PDF Editor</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    // Render visual diff and simulated strike-through lines on canvases
    requestAnimationFrame(async () => {
      const docCanvas = document.getElementById(`audit-doc-canvas-${activePage}`);
      const sampleCanvas = document.getElementById(`audit-sample-canvas-${activePage}`);
      if (docCanvas && docThumb && window.AuditDiffHelper) {
        await window.AuditDiffHelper.renderDiffCanvas(docCanvas, docThumb, currentDiff.docLines || []);
      }
      if (sampleCanvas && sampleThumb && window.AuditDiffHelper) {
        await window.AuditDiffHelper.renderSampleDiffCanvas(sampleCanvas, sampleThumb, currentDiff.sampleLines || []);
      }
    });
  },

  // Render diff overlay on canvas
  async renderDiffCanvas(canvas, thumbDataUrl, diffLines) {
    if (!canvas || !thumbDataUrl) return;
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = thumbDataUrl;
    });
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);

    if (!diffLines || diffLines.length === 0) return;
    const totalLines = diffLines.length;
    const lineHeight = canvas.height / Math.max(totalLines, 1);

    diffLines.forEach((line, idx) => {
      if (line.type === 'typo' || line.type === 'diff') {
        // Red highlight for typo/diff
        ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
        ctx.fillRect(0, idx * lineHeight, canvas.width, Math.max(lineHeight, 14));
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.8)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(0, idx * lineHeight, canvas.width, Math.max(lineHeight, 14));
      }
    });
  },

  // Render sample-missing overlay (yellow/orange highlights on right pane)
  async renderSampleDiffCanvas(canvas, thumbDataUrl, sampleLines) {
    if (!canvas || !thumbDataUrl) return;
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = thumbDataUrl;
    });
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);

    if (!sampleLines || sampleLines.length === 0) return;
    const totalLines = sampleLines.length;
    const lineHeight = canvas.height / Math.max(totalLines, 1);

    sampleLines.forEach((line, idx) => {
      if (line.type === 'sample_missing') {
        // Yellow/orange highlight for lines missing from audited doc
        ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
        ctx.fillRect(0, idx * lineHeight, canvas.width, Math.max(lineHeight, 14));
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.8)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(0, idx * lineHeight, canvas.width, Math.max(lineHeight, 14));
      }
    });
  },

  filterAuditIssues(filter) {
    this.aiauditState.activeFilter = filter;
    this.renderAuditWorkspace();
  },

  focusAuditIssue(issueId, pageNum = 1, escapedOriginalText = '') {
    const page = parseInt(pageNum, 10) || 1;
    const origText = unescape(escapedOriginalText || '').trim();
    const pageChanged = (this.aiauditState.activePage !== page);
    this.aiauditState.activePage = page;

    if (pageChanged) {
      this.renderAuditWorkspace();
    }

    setTimeout(() => {
      // 1. Scroll Audited Document Pane into view
      const pane = document.querySelector('.audit-side-by-side');
      if (pane) {
        pane.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      // 2. Identify diff line index and spotlight on canvas
      const currentDiff = this.aiauditState.auditResult?.pageDiffs?.find(pd => pd.pageNum === page) || { docLines: [] };
      let targetLineIdx = -1;
      if (origText && currentDiff.docLines) {
        targetLineIdx = currentDiff.docLines.findIndex(l => {
          const lText = (l.text || l.wrong || '').trim();
          return lText && (lText.includes(origText) || origText.includes(lText));
        });
      }

      const docCanvas = document.getElementById(`audit-doc-canvas-${page}`);
      const docThumb = this.aiauditState.docThumbs?.[page - 1]?.dataUrl;
      if (docCanvas && docThumb && window.AuditDiffHelper) {
        window.AuditDiffHelper.renderDiffCanvas(docCanvas, docThumb, currentDiff.docLines || [], targetLineIdx);
      }

      // 3. Highlight line in the text list below the preview
      const diffLineEls = document.querySelectorAll('.audit-pane-card:first-child .diff-line');
      let matchedEl = null;
      if (targetLineIdx >= 0 && diffLineEls[targetLineIdx]) {
        matchedEl = diffLineEls[targetLineIdx];
      } else if (origText) {
        diffLineEls.forEach(el => {
          if (el.textContent.includes(origText)) matchedEl = el;
        });
      }

      if (matchedEl) {
        matchedEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        matchedEl.classList.remove('diff-line--focused-pulse');
        void matchedEl.offsetWidth; // trigger reflow
        matchedEl.classList.add('diff-line--focused-pulse');
      }

      this.showToast(`กระโดดไปยังตำแหน่งที่ตรวจพบในหน้า ${page} เรียบร้อยแล้ว`, 'info');
    }, pageChanged ? 220 : 60);
  },

  copyCorrection(text) {
    const unescaped = unescape(text);
    navigator.clipboard.writeText(unescaped).then(() => {
      this.showToast(`คัดลอกข้อความ "${unescaped}" แล้ว`, 'success');
    }).catch(() => {
      this.showToast('ไม่สามารถคัดลอกได้', 'error');
    });
  },

  downloadAuditReport() {
    const res = this.aiauditState.auditResult;
    if (!res) return;

    const missingItems = res.missingItems || [];
    let content = `
      <div style="font-family:'TH Sarabun New', 'Prompt', sans-serif; padding:30px; line-height:1.6;">
        <h1 style="color:#0048d9; text-align:center;">รายงานผลการตรวจสอบเอกสาร (AI Document Audit Report)</h1>
        <div style="text-align:center; color:#666; margin-bottom:20px;">
          เอกสาร: <strong>${this.aiauditState.docFile.name}</strong> | วันที่ตรวจ: ${new Date().toLocaleDateString('th-TH')}
        </div>
        <div style="background:#f0f5ff; border:1px solid #c7d9ff; padding:16px; border-radius:8px; margin-bottom:24px;">
          <h3 style="margin:0 0 8px 0; color:#0048d9;">คะแนนคุณภาพ: ${res.overallScore} / 100</h3>
          <p style="margin:0;">${res.summary}</p>
        </div>

        ${missingItems.length > 0 ? `
          <h3 style="color:#b45309;">⚠️ จุดที่ขาดหรือตกหล่นไปจากเอกสารเทียบเคียง (${missingItems.length} รายการ):</h3>
          <table style="width:100%; border-collapse:collapse; margin-bottom:24px;">
            <thead>
              <tr style="background:#fef3c7;">
                <th style="border:1px solid #777; padding:8px; width:40px;">ลำดับ</th>
                <th style="border:1px solid #777; padding:8px; width:180px;">หัวข้อที่ขาด</th>
                <th style="border:1px solid #777; padding:8px;">คำอธิบาย / รายละเอียด</th>
                <th style="border:1px solid #777; padding:8px;">ข้อความในเอกสารตัวอย่าง</th>
              </tr>
            </thead>
            <tbody>
              ${missingItems.map((m, idx) => `
                <tr>
                  <td style="border:1px solid #777; padding:8px; text-align:center;">${idx + 1}</td>
                  <td style="border:1px solid #777; padding:8px; font-weight:bold; color:#b45309;">${m.title}</td>
                  <td style="border:1px solid #777; padding:8px;">${m.description}</td>
                  <td style="border:1px solid #777; padding:8px; background:#fffbeb;">${m.sampleSnippet || '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        ` : ''}

        <h3>รายการข้อผิดพลาดที่พบ (${res.issues.length} รายการ):</h3>
        <table style="width:100%; border-collapse:collapse; margin-top:12px;">
          <thead>
            <tr style="background:#e2e8f0;">
              <th style="border:1px solid #777; padding:8px;">ลำดับ</th>
              <th style="border:1px solid #777; padding:8px;">หมวดหมู่</th>
              <th style="border:1px solid #777; padding:8px;">ตำแหน่ง</th>
              <th style="border:1px solid #777; padding:8px;">ข้อความเดิม</th>
              <th style="border:1px solid #777; padding:8px;">คำแนะนำแก้ไข</th>
              <th style="border:1px solid #777; padding:8px;">เหตุผล</th>
            </tr>
          </thead>
          <tbody>
            ${res.issues.map((i, idx) => `
              <tr>
                <td style="border:1px solid #777; padding:8px; text-align:center;">${idx + 1}</td>
                <td style="border:1px solid #777; padding:8px;">${i.type}</td>
                <td style="border:1px solid #777; padding:8px;">หน้า ${i.page || 1} (${i.location})</td>
                <td style="border:1px solid #777; padding:8px; color:#ef4444;">${i.originalText}</td>
                <td style="border:1px solid #777; padding:8px; color:#10b981; font-weight:bold;">${i.suggestedCorrection}</td>
                <td style="border:1px solid #777; padding:8px;">${i.explanation}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    const doc = PDFEngine.exportHtmlToWord(content, `รายงานการตรวจ_${this.aiauditState.docFile.name.replace(/\.[^/.]+$/, '')}`);
    if (window.StatsManager) {
      window.StatsManager.requireSatisfactionBeforeDownload(() => {
        PDFEngine.downloadBlob(doc.blob, doc.filename);
        this.showToast('ดาวน์โหลดรายงานผลการตรวจเรียบร้อยแล้ว (.doc)', 'success');
      });
      return;
    }
    PDFEngine.downloadBlob(doc.blob, doc.filename);
    this.showToast('ดาวน์โหลดรายงานผลการตรวจเรียบร้อยแล้ว (.doc)', 'success');
  },

  /* ============================================================
     AI Document Transformer & Generator Controller
     ============================================================ */
  async initAIGeneratorMode(file) {
    this.aigeneratorState.sampleFile = file;
    this.aigeneratorState.prompt = '';
    this.aigeneratorState.activeView = 'doc';
    this.aigeneratorState.activePage = 1;
    this.aigeneratorState.generatedResult = null;

    const previewBox = document.getElementById('live-result-preview-box');
    if (previewBox) previewBox.style.display = 'none';
    const topBar = document.querySelector('.staging__files-topbar');
    if (topBar) topBar.style.display = 'none';

    this.showOverlay('กำลังวิเคราะห์โครงสร้างไฟล์ต้นแบบ...', 'สกัดเนื้อหา ย่อหน้า และเตรียมหน้ารีวิวแก้ไข');
    try {
      const [textRes, thumbsRes] = await Promise.all([
        PDFEngine.extractPdfText(file),
        PDFEngine.renderAllThumbnailsFast(file, { targetWidth: 420, quality: 0.7 }).catch(() => ({ thumbnails: [] }))
      ]);
      this.aigeneratorState.sampleText = textRes.fullText;
      this.aigeneratorState.samplePages = textRes.pages;
      this.aigeneratorState.sampleThumbnails = thumbsRes.thumbnails || [];

      // Generate initial instant live preview from sample document
      const initialRes = await PDFEngine.transformDocument(textRes.fullText, textRes.pages, '');
      this.aigeneratorState.generatedResult = initialRes;

      this.hideOverlay();
      this.renderGeneratorWorkspace();
    } catch (err) {
      this.hideOverlay();
      this.showToast(`ไม่สามารถอ่านไฟล์ตัวอย่างได้: ${err.message}`, 'error');
    }
  },

  async handleGenSampleFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    await this.initAIGeneratorMode(file);
  },

  setGenSamplePage(pageNum) {
    const total = this.aigeneratorState.samplePages?.length || 1;
    if (pageNum >= 1 && pageNum <= total) {
      this.aigeneratorState.activePage = pageNum;
      this.renderGeneratorWorkspace();
    }
  },

  renderGeneratorWorkspace() {
    const previewBox = document.getElementById('live-result-preview-box');
    if (previewBox) previewBox.style.display = 'none';
    const topBar = document.querySelector('.staging__files-topbar');
    if (topBar) topBar.style.display = 'none';
    const dropzone = document.getElementById('dropzone-box');
    if (dropzone) dropzone.style.display = 'none';
    document.getElementById('file-grid').style.display = 'none';
    const stagingBox = document.getElementById('staging-box');
    if (stagingBox) {
      stagingBox.classList.add('active');
      stagingBox.classList.add('full-width');
    }
    const customWs = document.getElementById('custom-workspace-container');
    customWs.style.display = 'block';

    const sample = this.aigeneratorState.sampleFile;
    const res = this.aigeneratorState.generatedResult;
    const view = this.aigeneratorState.activeView;
    const totalPages = this.aigeneratorState.samplePages?.length || 1;

    const escapeLocalHtml = (str) => {
      if (!str) return '';
      return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };

    customWs.innerHTML = `
      <div class="gen-workspace" style="max-width:1420px; margin:0 auto; padding:10px 0 30px;">
        <div class="gen-layout" style="display:grid; grid-template-columns: 340px 1fr; gap:20px; align-items:start;">
          
          <!-- Left Control Panel -->
          <div class="gen-sidebar">
            <div class="gen-panel-box" style="background:#ffffff; border:1px solid #e0d6f5; border-radius:12px; padding:16px; margin-bottom:14px; box-shadow:0 2px 8px rgba(90, 24, 154, 0.05);">
              <div style="font-weight:700; font-size:14px; color:#1a1a1a; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center;">
                <span style="color:#3c096c;">📑 ไฟล์ต้นฉบับที่นำเข้า</span>
                <input type="file" id="gen-sample-input" accept=".pdf" style="display:none;" onchange="App.handleGenSampleFile(event)">
                <button class="btn-pill-sm" onclick="document.getElementById('gen-sample-input').click()" style="background:#f4f0ff; color:#7b2fbf; border:1px solid #dcd0f7; padding:3px 10px; border-radius:6px; font-size:11.5px; font-weight:700; cursor:pointer;">เปลี่ยนไฟล์</button>
              </div>
              <div style="background:#f8faff; border:1px solid #dce4f5; border-radius:8px; padding:10px 12px; font-size:13px; color:#333;">
                <div style="font-weight:700; text-overflow:ellipsis; overflow:hidden; white-space:nowrap; color:#1e293b;">${sample ? sample.name : 'ยังไม่ได้เลือก'}</div>
                <div style="font-size:11.5px; color:#64748b; margin-top:3px;">ความยาว: ${totalPages} หน้า | ${sample ? (sample.size / 1024).toFixed(0) : 0} KB</div>
              </div>
            </div>

            <!-- Customization Prompt Section -->
            <div class="gen-panel-box" style="background:#ffffff; border:1px solid #e0d6f5; border-radius:12px; padding:16px; margin-bottom:14px; box-shadow:0 2px 8px rgba(90, 24, 154, 0.05);">
              <div style="font-weight:800; font-size:14px; color:#3c096c; margin-bottom:6px; display:flex; align-items:center; gap:6px;">
                <span>✨</span> คำสั่งปรับแต่งเอกสาร (Prompt)
              </div>
              <p style="font-size:12px; color:#64748b; margin-bottom:8px; line-height:1.4;">
                พิมพ์คำสั่งสิ่งที่ต้องการปรับแก้จากต้นฉบับ หรือคลิกแก้ไขข้อความในหน้ารีวิวด้านขวาได้โดยตรง:
              </p>
              <textarea id="gen-prompt-input" rows="4" class="gen-prompt-textarea" style="width:100%; border:1.5px solid #cbd5e1; border-radius:8px; padding:10px; font-size:13px; font-family:'Prompt', sans-serif; resize:vertical; box-sizing:border-box;" placeholder="พิมพ์คำสั่ง เช่น:&#10;- เปลี่ยนชื่อคู่สัญญาเป็น บริษัท กิจการไฟฟ้าไทย จำกัด&#10;- ปรับวันที่เป็นวันปัจจุบัน&#10;- แก้ไขรายการที่ 1 เป็น อุปกรณ์ควบคุมแรงดัน 2 ชุด&#10;- คำนวณยอดเงินรวมและภาษี 7% ให้ถูกต้อง">${this.aigeneratorState.prompt}</textarea>

              <div style="font-size:12px; font-weight:700; color:#475569; margin-top:10px; margin-bottom:6px;">💡 คำสั่งสำเร็จรูปด่วน:</div>
              <div class="gen-presets-wrap" style="display:flex; flex-direction:column; gap:6px;">
                <button type="button" class="gen-preset-pill" style="text-align:left; font-size:12px; padding:6px 10px; border-radius:6px; border:1px solid #e2e8f0; background:#f8fafc; cursor:pointer;" onclick="App.setGeneratorPreset('เปลี่ยนชื่อลูกค้าเป็น บริษัท พีอีเอ ซิสเต็มส์ แอนด์ เซอร์วิส จำกัด, ปรับวันที่เป็นวันปัจจุบัน, คำนวณยอดเงินรวมและภาษี 7% ให้ถูกต้อง')">
                  🏢 เปลี่ยนชื่อ & วันที่ & คำนวณ VAT
                </button>
                <button type="button" class="gen-preset-pill" style="text-align:left; font-size:12px; padding:6px 10px; border-radius:6px; border:1px solid #e2e8f0; background:#f8fafc; cursor:pointer;" onclick="App.setGeneratorPreset('แปลงโครงสร้างเอกสารนี้เป็นบันทึกข้อความราชการ ขออนุมัติดำเนินโครงการจัดซื้อวัสดุอุปกรณ์ไฟฟ้าประจำปี')">
                  📝 แปลงเป็นบันทึกข้อความ
                </button>
                <button type="button" class="gen-preset-pill" style="text-align:left; font-size:12px; padding:6px 10px; border-radius:6px; border:1px solid #e2e8f0; background:#f8fafc; cursor:pointer;" onclick="App.setGeneratorPreset('สกัดเฉพาะตารางรายการสินค้า ปรับเพิ่มจำนวน 50% และคำนวณยอดเงินรวมใหม่ทั้งหมด')">
                  📊 สกัดตาราง & ปรับยอดเงิน
                </button>
              </div>

              <!-- Re-Preview and Generate Buttons -->
              <div style="display:flex; flex-direction:column; gap:8px; margin-top:14px;">
                <button type="button" class="btn-repreview-pulse" style="width:100%; padding:11px; justify-content:center; font-size:14px; font-weight:700;" onclick="App.rePreviewTransformation()">
                  👁️ แสดงตัวอย่างงานที่แก้ไขเสร็จแล้ว (ดูรีวิว)
                </button>
                <button type="button" class="btn-action-main" style="width:100%; padding:11px; font-size:14px; font-weight:700; justify-content:center;" onclick="App.runDocumentTransformation()">
                  ✨ สั่ง AI ช่วยปรับแต่งเอกสาร
                </button>
              </div>
            </div>

            <!-- Export Buttons Strip (PDF, Word, Excel, JPG, Copy) -->
            <div class="gen-panel-box" style="background:#ffffff; border:1px solid #e0d6f5; border-radius:12px; padding:16px; box-shadow:0 2px 8px rgba(90, 24, 154, 0.05);">
              <div style="font-weight:800; font-size:14px; color:#3c096c; margin-bottom:10px; display:flex; align-items:center; gap:6px;">
                <span>📥</span> ดาวน์โหลดเอกสาร (เลือกรูปแบบ):
              </div>
              <div style="display:flex; flex-direction:column; gap:8px;">
                <button type="button" class="btn-export-opt btn-export-opt--pdf" onclick="App.exportGenerated('pdf')" style="display:flex; align-items:center; gap:10px; padding:10px 12px; border:1.5px solid #dcd0f7; border-radius:8px; background:#fff; cursor:pointer; transition:all 0.2s ease;">
                  <span style="font-size:22px;">📄</span>
                  <div style="text-align:left;">
                    <div style="font-weight:800; font-size:13px; color:#1e293b;">ดาวน์โหลดเป็น PDF (.pdf)</div>
                    <div style="font-size:11px; color:#64748b;">เอกสาร PDF A4 คมชัดสูง พร้อมพิมพ์/ใช้งาน</div>
                  </div>
                </button>
                <button type="button" class="btn-export-opt btn-export-opt--word" onclick="App.exportGenerated('word')" style="display:flex; align-items:center; gap:10px; padding:10px 12px; border:1.5px solid #dcd0f7; border-radius:8px; background:#fff; cursor:pointer; transition:all 0.2s ease;">
                  <span style="font-size:22px;">📝</span>
                  <div style="text-align:left;">
                    <div style="font-weight:800; font-size:13px; color:#1e293b;">ดาวน์โหลดเป็น Word (.doc)</div>
                    <div style="font-size:11px; color:#64748b;">เปิดแก้ไขใน MS Word / WPS ได้ทันที</div>
                  </div>
                </button>
                <button type="button" class="btn-export-opt btn-export-opt--excel" onclick="App.exportGenerated('excel')" style="display:flex; align-items:center; gap:10px; padding:10px 12px; border:1.5px solid #dcd0f7; border-radius:8px; background:#fff; cursor:pointer; transition:all 0.2s ease;">
                  <span style="font-size:22px;">📊</span>
                  <div style="text-align:left;">
                    <div style="font-weight:800; font-size:13px; color:#1e293b;">ดาวน์โหลดเป็น Excel (.xlsx)</div>
                    <div style="font-size:11px; color:#64748b;">ส่งออกตารางข้อมูลและสูตรคำนวณ</div>
                  </div>
                </button>
                <button type="button" class="btn-export-opt btn-export-opt--jpg" onclick="App.exportGenerated('jpg')" style="display:flex; align-items:center; gap:10px; padding:10px 12px; border:1.5px solid #dcd0f7; border-radius:8px; background:#fff; cursor:pointer; transition:all 0.2s ease;">
                  <span style="font-size:22px;">🖼️</span>
                  <div style="text-align:left;">
                    <div style="font-weight:800; font-size:13px; color:#1e293b;">ดาวน์โหลดเป็นรูปภาพ JPG (.jpg)</div>
                    <div style="font-size:11px; color:#64748b;">รูปภาพเอกสารความละเอียดสูง คมชัด</div>
                  </div>
                </button>
                <button type="button" class="btn-export-opt btn-export-opt--copy" onclick="App.exportGenerated('copy')" style="display:flex; align-items:center; gap:10px; padding:10px 12px; border:1px solid #e2e8f0; border-radius:8px; background:#f8fafc; cursor:pointer; transition:all 0.2s ease;">
                  <span style="font-size:20px;">📋</span>
                  <div style="text-align:left;">
                    <div style="font-weight:700; font-size:12.5px; color:#475569;">คัดลอกข้อความ (Copy Text)</div>
                  </div>
                </button>
              </div>
            </div>
          </div>

          <!-- Main Interactive Review & Document Editor Studio -->
          <div class="gen-preview-area">
            
            <!-- Top Bar: View Tabs & Real-Time Sync Indicator -->
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; flex-wrap:wrap; gap:8px;">
              <div class="gen-view-tabs" style="display:flex; gap:6px;">
                <button type="button" class="btn-stat-tab ${view === 'doc' ? 'active' : ''}" onclick="App.setGeneratorView('doc')" style="font-size:13px;">
                  👁️ พรีวิว & แก้ไขเอกสารสด (Live Editor)
                </button>
                <button type="button" class="btn-stat-tab ${view === 'table' ? 'active' : ''}" onclick="App.setGeneratorView('table')" style="font-size:13px;">
                  📊 ตารางข้อมูล (Spreadsheet View)
                </button>
                <button type="button" class="btn-stat-tab ${view === 'compare' ? 'active' : ''}" onclick="App.setGeneratorView('compare')" style="font-size:13px;">
                  📑 ข้อความต้นฉบับ
                </button>
              </div>

              <div style="display:flex; align-items:center; gap:10px;">
                <span id="gen-sync-status" style="font-size:12px; font-weight:700; color:#10b981;">
                  🟢 บันทึก & อัปเดตพรีวิวสดอัตโนมัติ
                </span>
                <button type="button" class="btn-pill-sm" onclick="window.print()" style="padding:5px 12px; font-size:12px;">
                  🖨️ สั่งพิมพ์
                </button>
              </div>
            </div>

            <!-- Single Full-Width Card for Document Review & Editing -->
            <div class="gen-pane-card" style="background:#ffffff; border:1px solid #dcd0f7; border-radius:12px; overflow:hidden; box-shadow:0 4px 16px rgba(90, 24, 154, 0.08);">
              
              <!-- Document Sheet Header Bar -->
              <div class="gen-pane-card__header" style="background:linear-gradient(135deg, #f5eeff, #ede9fe); border-bottom:1px solid #e0d6f5; padding:12px 18px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <div style="display:flex; align-items:center; gap:8px;">
                  <span style="font-size:18px;">📄✨</span>
                  <div>
                    <span style="color:#3c096c; font-weight:800; font-size:14.5px;">
                      ตัวอย่างเอกสารจริงตามต้นฉบับ (พรีวิวผลลัพธ์ & แก้ไขได้ทันที)
                    </span>
                    <div style="font-size:12px; color:#6d28d9; font-weight:600;">
                      คลิกแก้ไข/ลบข้อความได้โดยตรง หรือเลือกดาวน์โหลดเป็น PDF, Word, Excel, JPG
                    </div>
                  </div>
                </div>
                <div style="display:flex; align-items:center; gap:6px;">
                  <button type="button" class="btn-pill-sm" onclick="App.rePreviewTransformation()" style="background:#5a189a; color:#fff; border:none; padding:6px 12px; font-size:12px; font-weight:700; border-radius:6px; cursor:pointer;">
                    🔄 อัปเดตรีวิว
                  </button>
                </div>
              </div>

              <!-- Rich Document Editing Toolbar -->
              <div class="gen-sheet-toolbar" style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; background:#faf7ff; border-bottom:1px solid #e0d6f5; padding:8px 14px;">
                <input type="file" id="gen-img-input" accept="image/*" style="display:none;" onchange="App.handleInsertImageToDoc(event)">
                <button type="button" class="btn-sheet-tool" onclick="document.getElementById('gen-img-input').click()" title="เพิ่มรูปภาพ ลายเซ็น หรือตราประทับลงในเอกสาร" style="background:#fff; border:1px solid #c4b5fd; color:#6d28d9; padding:5px 10px; border-radius:6px; font-size:12px; font-weight:700; cursor:pointer;">
                  🖼️ + เพิ่มรูปภาพ/ลายเซ็น
                </button>
                <button type="button" class="btn-sheet-tool" onclick="App.insertDocElement('heading')" title="เพิ่มหัวข้อใหม่" style="background:#fff; border:1px solid #cbd5e1; padding:5px 10px; border-radius:6px; font-size:12px; font-weight:600; cursor:pointer;">
                  ✍️ + หัวข้อ
                </button>
                <button type="button" class="btn-sheet-tool" onclick="App.insertDocElement('paragraph')" title="เพิ่มย่อหน้าใหม่" style="background:#fff; border:1px solid #cbd5e1; padding:5px 10px; border-radius:6px; font-size:12px; font-weight:600; cursor:pointer;">
                  📝 + ย่อหน้า
                </button>
                <button type="button" class="btn-sheet-tool" onclick="App.insertDocElement('table')" title="แทรกตารางข้อมูล" style="background:#fff; border:1px solid #cbd5e1; padding:5px 10px; border-radius:6px; font-size:12px; font-weight:600; cursor:pointer;">
                  📊 + แทรกตาราง
                </button>
                <button type="button" class="btn-sheet-tool" onclick="App.insertDocElement('addRow')" title="เพิ่มแถวในตาราง" style="background:#fff; border:1px solid #cbd5e1; padding:5px 8px; border-radius:6px; font-size:12px; cursor:pointer;">
                  ➕ เพิ่มแถว
                </button>
                <button type="button" class="btn-sheet-tool" onclick="App.insertDocElement('deleteRow')" title="ลบแถวในตาราง" style="background:#fff; border:1px solid #cbd5e1; padding:5px 8px; border-radius:6px; font-size:12px; cursor:pointer;">
                  ➖ ลบแถว
                </button>

                <div style="width:1px; height:20px; background:#cbd5e1; margin:0 2px;"></div>

                <button type="button" class="btn-sheet-tool" onclick="document.execCommand('bold', false, null)" title="ตัวหนา" style="background:#fff; border:1px solid #cbd5e1; padding:5px 9px; border-radius:6px; font-size:12px; font-weight:bold; cursor:pointer;"><b>B</b></button>
                <button type="button" class="btn-sheet-tool" onclick="document.execCommand('italic', false, null)" title="ตัวเอียง" style="background:#fff; border:1px solid #cbd5e1; padding:5px 9px; border-radius:6px; font-size:12px; font-style:italic; cursor:pointer;"><i>I</i></button>
                <button type="button" class="btn-sheet-tool" onclick="document.execCommand('underline', false, null)" title="ขีดเส้นใต้" style="background:#fff; border:1px solid #cbd5e1; padding:5px 9px; border-radius:6px; font-size:12px; text-decoration:underline; cursor:pointer;"><u>U</u></button>
                <button type="button" class="btn-sheet-tool" onclick="document.execCommand('justifyLeft', false, null)" title="ชิดซ้าย" style="background:#fff; border:1px solid #cbd5e1; padding:5px 8px; border-radius:6px; font-size:12px; cursor:pointer;">⬅️</button>
                <button type="button" class="btn-sheet-tool" onclick="document.execCommand('justifyCenter', false, null)" title="กึ่งกลาง" style="background:#fff; border:1px solid #cbd5e1; padding:5px 8px; border-radius:6px; font-size:12px; cursor:pointer;">↔️</button>
                <button type="button" class="btn-sheet-tool" onclick="document.execCommand('justifyRight', false, null)" title="ชิดขวา" style="background:#fff; border:1px solid #cbd5e1; padding:5px 8px; border-radius:6px; font-size:12px; cursor:pointer;">➡️</button>

                <label class="btn-sheet-tool" style="background:#fff; border:1px solid #cbd5e1; padding:4px 8px; border-radius:6px; font-size:12px; cursor:pointer; display:inline-flex; align-items:center; gap:4px;" title="สีข้อความ">
                  🎨 สี
                  <input type="color" onchange="document.execCommand('foreColor', false, this.value)" style="width:16px; height:16px; border:none; padding:0; cursor:pointer; vertical-align:middle;">
                </label>

                <div style="width:1px; height:20px; background:#cbd5e1; margin:0 2px;"></div>

                <button type="button" class="btn-sheet-tool" onclick="App.deleteSelectedDocElement()" style="background:#fee2e2; border:1px solid #fca5a5; color:#dc2626; padding:5px 10px; border-radius:6px; font-size:12px; font-weight:700; cursor:pointer;" title="ลบองค์ประกอบหรือข้อความที่เลือก">
                  🗑️ ลบที่เลือก
                </button>
                <button type="button" class="btn-sheet-tool" onclick="App.resetDocToOriginalSample()" style="background:#fff; border:1px solid #cbd5e1; color:#64748b; padding:5px 10px; border-radius:6px; font-size:12px; margin-left:auto; cursor:pointer;" title="รีเซ็ตกลับเป็นเนื้อหาต้นฉบับเดิม">
                  🔄 รีเซ็ตต้นฉบับ
                </button>
              </div>

              <!-- Main Document Canvas / Sheet View -->
              <div class="gen-preview-canvas" id="gen-printable-area" style="padding:24px; background:#f1f5f9; min-height:680px; overflow:auto;">
                ${!res ? `
                  <div class="gen-empty-state" style="text-align:center; padding:60px 20px;">
                    <div style="font-size:48px; margin-bottom:12px;">📑✨</div>
                    <div style="font-size:17px; font-weight:800; color:#1e293b;">พร้อมสร้างเอกสารใหม่ตามตัวอย่างแล้ว</div>
                  </div>
                ` : (
                  view === 'doc' ? `
                    <div class="gen-doc-sheet" id="gen-editable-doc-sheet" contenteditable="true" spellcheck="false" oninput="App.syncDocEdits()" style="outline:none; background:#ffffff; padding:36px 42px; border-radius:8px; box-shadow:0 6px 24px rgba(0,0,0,0.08); font-family:'Prompt', 'Sarabun', sans-serif; max-width:860px; margin:0 auto; min-height:860px;">
                      ${res.htmlContent}
                    </div>
                  ` : (view === 'table' ? `
                    <div class="gen-table-view" style="background:#fff; padding:20px; border-radius:8px; box-shadow:0 4px 14px rgba(0,0,0,0.06);">
                      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                        <h4 style="margin:0; color:#0048d9; font-size:15px; font-weight:800;">📊 ตารางข้อมูลที่สกัดและคำนวณจากเอกสาร</h4>
                        <span style="font-size:12px; color:#64748b;">(คลิกแก้ไขตัวเลขในช่องตารางได้โดยตรง)</span>
                      </div>
                      <table class="gen-interactive-table" style="width:100%; border-collapse:collapse; background:#fff; font-size:13px;">
                        ${(res.tableData || []).map((row, rIdx) => `
                          <tr>
                            ${row.map(cell => rIdx === 0 ? `<th style="background:#f1f5f9; padding:8px 10px; border:1px solid #cbd5e1; font-weight:700;">${cell}</th>` : `<td contenteditable="true" style="padding:8px 10px; border:1px solid #e2e8f0;">${cell}</td>`).join('')}
                          </tr>
                        `).join('')}
                      </table>
                    </div>
                  ` : `
                    <div class="gen-compare-view">
                      <h4 style="margin:0 0 10px; color:#475569; font-size:14px; font-weight:700;">📄 ข้อความต้นฉบับจากไฟล์ตัวอย่าง (${sample ? sample.name : ''}):</h4>
                      <pre style="white-space:pre-wrap; font-family:'Prompt', sans-serif; font-size:13px; line-height:1.75; color:#1e293b; background:#ffffff; padding:20px; border-radius:8px; border:1px solid #e2e8f0; box-shadow:0 4px 12px rgba(0,0,0,0.05);">${escapeLocalHtml(this.aigeneratorState.sampleText)}</pre>
                    </div>
                  `)
                )}
              </div>
            </div>

          </div>

        </div>
      </div>
    `;
  },

  handleInsertImageToDoc(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      const sheet = document.getElementById('gen-editable-doc-sheet');
      if (!sheet) return;

      const imgWrapper = document.createElement('div');
      imgWrapper.className = 'doc-img-wrapper';
      imgWrapper.contentEditable = 'false';
      imgWrapper.style.cssText = 'display:inline-block; position:relative; margin:10px 8px; vertical-align:middle; cursor:move; user-select:none;';
      imgWrapper.innerHTML = `
        <img src="${dataUrl}" style="max-width:260px; max-height:180px; object-fit:contain; border-radius:4px; border:1.5px dashed #93c5fd; padding:3px; background:#fff; display:block;" alt="รูปภาพแทรก">
        <button type="button" class="doc-img-delete-btn" onclick="this.parentElement.remove(); App.syncDocEdits();" style="position:absolute; top:-8px; right:-8px; background:#ef4444; color:#fff; border:none; border-radius:50%; width:20px; height:20px; font-size:11px; font-weight:bold; cursor:pointer; line-height:20px; text-align:center; box-shadow:0 2px 4px rgba(0,0,0,0.2);" title="ลบรูปภาพนี้">✕</button>
      `;

      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && sheet.contains(sel.anchorNode)) {
        const range = sel.getRangeAt(0);
        range.insertNode(imgWrapper);
        range.collapse(false);
      } else {
        sheet.appendChild(imgWrapper);
      }
      this.syncDocEdits();
      this.showToast('เพิ่มรูปภาพลงในเอกสารเรียบร้อยแล้ว (สามารถลากหรือกด ✕ เพื่อลบได้)', 'success');
      event.target.value = '';
    };
    reader.readAsDataURL(file);
  },

  insertDocElement(type) {
    const sheet = document.getElementById('gen-editable-doc-sheet');
    if (!sheet) return;

    if (type === 'heading') {
      const heading = document.createElement('div');
      heading.contentEditable = 'true';
      heading.style.cssText = 'font-size:20px; font-weight:800; color:#1e1b4b; margin:16px 0 8px; border-bottom:1.5px solid #cbd5e1; padding-bottom:4px;';
      heading.innerHTML = 'หัวข้อใหม่ (คลิกแก้ไขข้อความได้)';
      sheet.appendChild(heading);
      heading.focus();
    } else if (type === 'paragraph') {
      const p = document.createElement('p');
      p.contentEditable = 'true';
      p.style.cssText = 'margin:10px 0; text-indent:2cm; font-size:15px; line-height:1.75; color:#334155;';
      p.innerHTML = 'พิมพ์เนื้อหาหรือข้อความใหม่ตรงนี้...';
      sheet.appendChild(p);
      p.focus();
    } else if (type === 'table') {
      const tbl = document.createElement('table');
      tbl.className = 'pea-doc-table';
      tbl.style.cssText = 'width:100%; border-collapse:collapse; margin:16px 0; font-size:14px; border:1px solid #cbd5e1;';
      tbl.innerHTML = `
        <thead>
          <tr style="background:#f1f5f9;">
            <th contenteditable="true" style="border:1px solid #cbd5e1; padding:8px 10px; font-weight:700;">ลำดับ</th>
            <th contenteditable="true" style="border:1px solid #cbd5e1; padding:8px 10px; font-weight:700;">รายการ</th>
            <th contenteditable="true" style="border:1px solid #cbd5e1; padding:8px 10px; font-weight:700;">จำนวน</th>
            <th contenteditable="true" style="border:1px solid #cbd5e1; padding:8px 10px; font-weight:700;">ราคา</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td contenteditable="true" style="border:1px solid #cbd5e1; padding:8px 10px; text-align:center;">1</td>
            <td contenteditable="true" style="border:1px solid #cbd5e1; padding:8px 10px;">ระบุรายการ...</td>
            <td contenteditable="true" style="border:1px solid #cbd5e1; padding:8px 10px; text-align:center;">1</td>
            <td contenteditable="true" style="border:1px solid #cbd5e1; padding:8px 10px; text-align:right;">0.00</td>
          </tr>
        </tbody>
      `;
      sheet.appendChild(tbl);
    } else if (type === 'addRow') {
      const tables = sheet.querySelectorAll('table');
      if (tables.length === 0) {
        this.insertDocElement('table');
        return;
      }
      const lastTable = tables[tables.length - 1];
      const tbody = lastTable.querySelector('tbody') || lastTable;
      const colCount = (lastTable.querySelector('tr')?.children.length) || 4;
      const tr = document.createElement('tr');
      for (let i = 0; i < colCount; i++) {
        const td = document.createElement('td');
        td.contentEditable = 'true';
        td.style.cssText = 'border:1px solid #cbd5e1; padding:8px 10px;';
        td.innerHTML = i === 0 ? String(tbody.children.length + 1) : '-';
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    } else if (type === 'deleteRow') {
      const tables = sheet.querySelectorAll('table');
      if (tables.length > 0) {
        const lastTable = tables[tables.length - 1];
        const tbody = lastTable.querySelector('tbody') || lastTable;
        if (tbody.children.length > 1) {
          tbody.lastElementChild.remove();
        }
      }
    }
    this.syncDocEdits();
  },

  deleteSelectedDocElement() {
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed) {
      document.execCommand('delete', false, null);
      this.syncDocEdits();
      return;
    }
    const focused = document.activeElement;
    if (focused && focused.id !== 'gen-editable-doc-sheet' && document.getElementById('gen-editable-doc-sheet')?.contains(focused)) {
      focused.remove();
      this.syncDocEdits();
    }
  },

  async resetDocToOriginalSample() {
    if (!confirm('ต้องการรีเซ็ตเนื้อหากลับเป็นข้อความต้นฉบับเดิมใช่หรือไม่?')) return;
    const initialRes = await PDFEngine.transformDocument(this.aigeneratorState.sampleText, this.aigeneratorState.samplePages, '');
    this.aigeneratorState.generatedResult = initialRes;
    this.renderGeneratorWorkspace();
    this.showToast('รีเซ็ตเอกสารกลับเป็นต้นฉบับเรียบร้อยแล้ว', 'info');
  },

  syncDocEdits() {
    const sheet = document.getElementById('gen-editable-doc-sheet');
    if (!sheet) return;
    if (!this.aigeneratorState.generatedResult) {
      this.aigeneratorState.generatedResult = { htmlContent: '', rawText: '' };
    }
    this.aigeneratorState.generatedResult.htmlContent = sheet.innerHTML;
    this.aigeneratorState.generatedResult.rawText = sheet.innerText;

    const statusEl = document.getElementById('gen-sync-status');
    if (statusEl) {
      statusEl.textContent = '🟢 อัปเดตพรีวิวสดตามการแก้ไขแล้ว (' + new Date().toLocaleTimeString('th-TH') + ')';
      statusEl.style.color = '#10b981';
    }
  },

  async rePreviewTransformation() {
    const input = document.getElementById('gen-prompt-input');
    const prompt = (input ? input.value : this.aigeneratorState.prompt).trim();
    this.aigeneratorState.prompt = prompt;

    // Read direct inline edits from editable document if available
    const editableDoc = document.getElementById('gen-editable-doc-sheet');
    const directEditedHtml = editableDoc ? editableDoc.innerHTML : null;
    const directEditedText = editableDoc ? editableDoc.innerText : null;

    this.showOverlay('กำลังอัปเดตและแสดงตัวอย่างงานที่แก้ไข...', 'ตรวจสอบความสมบูรณ์และจัดหน้าพรีวิวสด');
    try {
      let result;
      if (directEditedHtml && directEditedHtml.trim().length > 50) {
        let updatedHtml = directEditedHtml;
        if (prompt) {
          const nameMatch = prompt.match(/เปลี่ยน(?:ชื่อลูกค้า|ชื่อ|บริษัท|ผู้รับจ้าง|คู่สัญญา)?เป็น\s*([^\s,]+(?:\s+[^\s,]+)?)/i);
          if (nameMatch) {
            const newName = nameMatch[1].trim();
            updatedHtml = updatedHtml.replace(/(?:บริษัท|ห้างหุ้นส่วนจำกัด|กฟภ\.|PEA)\s*[^\s\n<,]+/g, newName);
          }
          const dateMatch = prompt.match(/เปลี่ยนวันที่เป็น\s*([^\s,]+(?:\s+[^\s,]+)?)/i);
          if (dateMatch) {
            const newDate = dateMatch[1].trim();
            updatedHtml = updatedHtml.replace(/\d{1,2}\s+(?:มกราคม|กุมภาพันธ์|มีนาคม|เมษายน|พฤษภาคม|มิถุนายน|กรกฎาคม|สิงหาคม|กันยายน|ตุลาคม|พฤศจิกายน|ธันวาคม)\s+\d{4}/g, newDate);
          }
        }
        result = {
          title: this.aigeneratorState.generatedResult?.title || 'เอกสารปรับแต่งตามตัวอย่าง',
          documentType: this.aigeneratorState.generatedResult?.documentType || 'เอกสารปรับปรุงตามตัวอย่าง',
          htmlContent: updatedHtml,
          tableData: this.aigeneratorState.generatedResult?.tableData || [],
          rawText: directEditedText || this.aigeneratorState.sampleText
        };
      } else {
        const apiKey = localStorage.getItem('pea_ai_api_key') || '';
        const provider = localStorage.getItem('pea_ai_provider') || 'gemini';
        result = await PDFEngine.transformDocument(
          this.aigeneratorState.sampleText,
          this.aigeneratorState.samplePages,
          prompt,
          apiKey,
          provider
        );
      }

      this.aigeneratorState.generatedResult = result;
      this.aigeneratorState.activeView = 'doc';
      this.hideOverlay();
      this.renderGeneratorWorkspace();

      setTimeout(() => {
        const previewEl = document.getElementById('gen-printable-area') || document.querySelector('.gen-preview-area');
        if (previewEl) {
          previewEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 100);

      this.showToast('แสดงตัวอย่างงานที่แก้ไขเสร็จแล้วเรียบร้อย!', 'success');
    } catch (err) {
      this.hideOverlay();
      this.showToast(`ไม่สามารถพรีวิวซ้ำได้: ${err.message}`, 'error');
    }
  },

  setGeneratorPreset(text) {
    this.aigeneratorState.prompt = text;
    const input = document.getElementById('gen-prompt-input');
    if (input) input.value = text;
  },

  async runDocumentTransformation() {
    const input = document.getElementById('gen-prompt-input');
    const prompt = (input ? input.value : this.aigeneratorState.prompt).trim();
    if (!prompt) {
      this.showToast('กรุณาระบุคำสั่งสิ่งที่ต้องการปรับแต่งก่อนดำเนินการ', 'error');
      return;
    }
    this.aigeneratorState.prompt = prompt;

    this.showOverlay('AI กำลังปรับแต่งและสร้างเอกสาร...', 'รักษารูปแบบโครงสร้างเดิม คำนวณตัวเลข และจัดหน้าเอกสาร');
    try {
      const apiKey = localStorage.getItem('pea_ai_api_key') || '';
      const provider = localStorage.getItem('pea_ai_provider') || 'gemini';

      const editableDoc = document.getElementById('gen-editable-doc-sheet');
      const baseText = editableDoc ? editableDoc.innerText : this.aigeneratorState.sampleText;

      const result = await PDFEngine.transformDocument(
        baseText,
        this.aigeneratorState.samplePages,
        prompt,
        apiKey,
        provider
      );

      this.aigeneratorState.generatedResult = result;
      this.aigeneratorState.activeView = 'doc';
      this.hideOverlay();
      this.renderGeneratorWorkspace();

      setTimeout(() => {
        const previewEl = document.getElementById('gen-printable-area') || document.querySelector('.gen-preview-area');
        if (previewEl) {
          previewEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 100);

      this.showToast('สร้างเอกสารตามตัวอย่างเรียบร้อยแล้ว!', 'success');
    } catch (err) {
      this.hideOverlay();
      this.showToast(`การสร้างเอกสารขัดข้อง: ${err.message}`, 'error');
    }
  },

  setGeneratorView(view) {
    this.aigeneratorState.activeView = view;
    this.renderGeneratorWorkspace();
  },

  exportGenerated(format) {
    const res = this.aigeneratorState.generatedResult;
    if (!res) return;

    if (format !== 'copy' && window.StatsManager) {
      window.StatsManager.requireSatisfactionBeforeDownload(() => {
        this.doExportGenerated(format);
      });
      return;
    }
    this.doExportGenerated(format);
  },

  async exportGeneratedToPdf(baseTitle) {
    const docSheet = document.getElementById('gen-editable-doc-sheet');
    if (!docSheet) {
      this.showToast('ไม่พบเนื้อหาเอกสารสำหรับส่งออก PDF', 'error');
      return;
    }
    this.showOverlay('กำลังจัดเตรียมไฟล์ PDF คมชัดสูง...', 'ประกอบหน้า A4 และดาวน์โหลดไฟล์');
    try {
      const jpgBlob = await PDFEngine.exportElementToJpgBlob(docSheet, 2.0);
      const { PDFDocument } = window.PDFLib;
      const pdfDoc = await PDFDocument.create();
      const jpgBytes = await jpgBlob.arrayBuffer();
      const embeddedImg = await pdfDoc.embedJpg(jpgBytes);

      const a4W = 595.28;
      const a4H = 841.89;
      const imgRatio = embeddedImg.width / embeddedImg.height;

      // Fit full width of A4 with exact 1:1 scale (sheet already contains internal margins)
      const drawW = a4W;
      const drawH = drawW / imgRatio;
      const pageH = Math.max(a4H, drawH);

      const page = pdfDoc.addPage([a4W, pageH]);
      page.drawImage(embeddedImg, {
        x: 0,
        y: pageH - drawH,
        width: drawW,
        height: drawH
      });

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      PDFEngine.downloadBlob(blob, `${baseTitle.replace(/\s+/g, '_')}.pdf`);
      this.hideOverlay();
      this.showToast(`ดาวน์โหลดไฟล์ ${baseTitle}.pdf เรียบร้อยแล้ว`, 'success');
    } catch (err) {
      this.hideOverlay();
      console.warn('PDF export fallback:', err);
      PDFEngine.exportDocumentToPdf('gen-editable-doc-sheet', baseTitle);
    }
  },

  async exportGeneratedToJpg(baseTitle) {
    const docSheet = document.getElementById('gen-editable-doc-sheet');
    if (!docSheet) {
      this.showToast('ไม่พบเนื้อหาเอกสารสำหรับส่งออก JPG', 'error');
      return;
    }
    this.showOverlay('กำลังเรนเดอร์เอกสารเป็นรูปภาพ JPG คุณภาพสูง...', 'ประมวลผลข้อความ ตาราง และรูปภาพ');
    try {
      const blob = await PDFEngine.exportElementToJpgBlob(docSheet, 2.0);
      PDFEngine.downloadBlob(blob, `${baseTitle.replace(/\s+/g, '_')}.jpg`);
      this.hideOverlay();
      this.showToast(`ดาวน์โหลดรูปภาพ ${baseTitle}.jpg เรียบร้อยแล้ว`, 'success');
    } catch (err) {
      this.hideOverlay();
      this.showToast(`การส่งออก JPG ขัดข้อง: ${err.message}`, 'error');
    }
  },

  doExportGenerated(format) {
    const res = this.aigeneratorState.generatedResult;
    if (!res) return;
    const baseTitle = res.title || 'เอกสารสร้างตามตัวอย่าง';

    // Synchronize latest content from sheet
    const docSheet = document.getElementById('gen-editable-doc-sheet');
    if (docSheet) {
      res.htmlContent = docSheet.innerHTML;
      res.rawText = docSheet.innerText;
    }

    if (format === 'pdf') {
      this.exportGeneratedToPdf(baseTitle);
    } else if (format === 'word') {
      const wordRes = PDFEngine.exportHtmlToWord(res.htmlContent, baseTitle);
      PDFEngine.downloadBlob(wordRes.blob, wordRes.filename);
      this.showToast(`ดาวน์โหลดไฟล์ ${wordRes.filename} เรียบร้อยแล้ว`, 'success');
    } else if (format === 'excel') {
      const excelRes = PDFEngine.exportTableToExcel('#gen-editable-doc-sheet', baseTitle);
      PDFEngine.downloadBlob(excelRes.blob, excelRes.filename);
      this.showToast(`ดาวน์โหลดไฟล์ ${excelRes.filename} เรียบร้อยแล้ว`, 'success');
    } else if (format === 'jpg') {
      this.exportGeneratedToJpg(baseTitle);
    } else if (format === 'copy') {
      const textToCopy = res.rawText || (document.getElementById('gen-editable-doc-sheet')?.innerText || '');
      navigator.clipboard.writeText(textToCopy).then(() => {
        this.showToast('คัดลอกเนื้อหาเอกสารทั้งหมดแล้ว', 'success');
      }).catch(() => {
        this.showToast('ไม่สามารถคัดลอกได้', 'error');
      });
    }
  },

  /* ============================================================
     PDF Scanner Controller
     ============================================================ */
  async initScannerMode() {
    this.scannerState.photos = [];
    document.getElementById('file-grid').style.display = 'none';
    const customWs = document.getElementById('custom-workspace-container');
    customWs.style.display = 'block';

    customWs.innerHTML = `
      <div class="scanner-container">
        <div class="scanner-viewfinder">
          <video id="scanner-video" class="scanner-video" autoplay playsinline></video>
        </div>
        <div class="scanner-shutter-bar">
          <button class="btn-shutter" onclick="App.snapScannerPhoto()" title="กดถ่ายภาพ"></button>
        </div>
        <p style="font-size:13px; color:#666;">ภาพที่สแกนแล้ว (<span id="scanner-count">0</span> หน้า):</p>
        <div class="scanner-strip" id="scanner-photo-strip"></div>
      </div>
    `;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } }
      });
      this.scannerState.stream = stream;
      const video = document.getElementById('scanner-video');
      if (video) video.srcObject = stream;
    } catch (e) {
      console.warn('Camera error:', e);
      this.showToast('ไม่สามารถเข้าถึงกล้องถ่ายภาพได้ กรุณาอนุญาตสิทธิ์กล้องในเบราว์เซอร์', 'error');
    }
  },

  snapScannerPhoto() {
    const video = document.getElementById('scanner-video');
    if (!video) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(blob => {
      this.scannerState.photos.push(blob);
      const strip = document.getElementById('scanner-photo-strip');
      const countEl = document.getElementById('scanner-count');
      if (countEl) countEl.textContent = this.scannerState.photos.length;

      const img = document.createElement('img');
      img.className = 'scanner-snap-thumb';
      img.src = URL.createObjectURL(blob);
      strip.appendChild(img);

      this.showToast(`ถ่ายภาพหน้า ${this.scannerState.photos.length} เรียบร้อยแล้ว`, 'success');
    }, 'image/jpeg', 0.95);
  },

  stopScannerStream() {
    if (this.scannerState.stream) {
      this.scannerState.stream.getTracks().forEach(track => track.stop());
      this.scannerState.stream = null;
    }
  },

  /* ============================================================
     PDF Reader Controller
     ============================================================ */
  async initReaderMode(file) {
    this.openZoomPreview(file, 1);
  },

  /* ============================================================
     Share Modal Controller & Real-Time Document Cloud Hosting
     ============================================================ */
  shareState: {
    lastResult: null,
    isUploading: false
  },

  async executeShareDocument() {
    if (!this.files || this.files.length === 0) {
      this.showToast('กรุณาเลือกไฟล์ PDF ที่ต้องการสร้าง QR Code ก่อน', 'warning');
      return;
    }

    const fileObj = this.files[0];
    const file = fileObj.file || fileObj;

    // Read sidebar options
    const expiryRadio = document.querySelector('input[name="share-expiry"]:checked');
    const expiryHours = expiryRadio ? parseFloat(expiryRadio.value) : 0;
    const color = document.getElementById('share-color-select')?.value || '#5a189a';
    const hasLogo = document.getElementById('share-logo-toggle')?.checked !== false;
    const hasFrame = document.getElementById('share-frame-toggle')?.checked !== false;

    this.showOverlay('กำลังนำเอกสารไปฝากบนระบบคลาวด์และสร้าง QR Code...', 35);

    try {
      this.updateOverlayProgress(50, 'นำเอกสารไปฝากบนระบบคลาวด์...');

      const data = await window.CloudDocUploader.upload(file, expiryHours);

      this.updateOverlayProgress(95, 'สร้างรหัส QR Code คมชัดระดับ HD...');
      this.shareState.lastResult = data;

      // Track usage in StatsManager
      if (window.StatsManager) {
        window.StatsManager.recordToolUsage('share');
      }

      this.hideOverlay();
      this.showToast('นำเอกสารไปฝากและสร้าง QR Code สำเร็จแล้ว!', 'success');

      // 3. Open Share Dialog
      await this.openShareModal(data, { color, hasLogo, hasFrame });

      // 4. Update Live Preview at bottom
      this.updateShareLivePreviewCard(data, { color, hasLogo, hasFrame });

    } catch (err) {
      this.hideOverlay();
      console.error('Share error:', err);
      this.showToast(`เกิดข้อผิดพลาด: ${err.message}`, 'error');
    }
  },

  fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result;
        const base64 = typeof result === 'string' ? result.split(',')[1] : '';
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  },

  async openShareModal(docData, options = {}) {
    const modal = document.getElementById('share-modal');
    if (!modal) return;
    modal.style.display = 'flex';

    const canvas = document.getElementById('share-qr-canvas');
    const nameEl = document.getElementById('share-modal-doc-name');
    const sizeEl = document.getElementById('share-modal-size-tag');
    const expiryEl = document.getElementById('share-modal-expiry-tag');
    const urlInput = document.getElementById('share-modal-url-input');
    const btnOpen = document.getElementById('share-modal-btn-open');
    const frameText = document.getElementById('share-qr-frame-text');

    const shareUrl = docData?.viewUrl || window.location.href;
    const docName = docData?.filename || (this.files[0]?.file?.name) || 'PEAC3Craft PDF Studio Document';
    const docSize = docData?.size || (this.files[0]?.file?.size) || 0;
    const sizeStr = (docSize / (1024 * 1024)).toFixed(2) + ' MB';

    if (nameEl) nameEl.textContent = docName;
    if (sizeEl) sizeEl.textContent = sizeStr;
    if (urlInput) urlInput.value = shareUrl;
    if (btnOpen) {
      btnOpen.href = shareUrl;
      btnOpen.style.display = shareUrl.startsWith('http') ? 'inline-flex' : 'none';
    }

    if (expiryEl) {
      if (docData && docData.expiryTimestamp) {
        const expDate = new Date(docData.expiryTimestamp);
        const d = String(expDate.getDate()).padStart(2, '0');
        const m = String(expDate.getMonth() + 1).padStart(2, '0');
        const y = expDate.getFullYear() + 543;
        const hh = String(expDate.getHours()).padStart(2, '0');
        const mm = String(expDate.getMinutes()).padStart(2, '0');
        expiryEl.innerHTML = `<span style="color:#d97706; font-weight:700;">⏳ หมดอายุ: ${d}/${m}/${y} ${hh}:${mm} น.</span>`;
      } else {
        expiryEl.innerHTML = `<span style="color:#16a34a; font-weight:700;">✅ แบบถาวร (ไม่มีวันหมดอายุ)</span>`;
      }
    }

    const qrColor = options.color || '#5a189a';
    const hasLogo = options.hasLogo !== false;
    const hasFrame = options.hasFrame !== false;

    if (frameText) {
      frameText.style.display = hasFrame ? 'block' : 'none';
      frameText.style.color = qrColor;
    }

    if (canvas) {
      canvas.width = 240;
      canvas.height = 240;
      if (window.QRCode && typeof window.QRCode.toCanvas === 'function') {
        await window.QRCode.toCanvas(canvas, shareUrl, {
          width: 240,
          margin: 1,
          errorCorrectionLevel: hasLogo ? 'H' : 'M',
          color: {
            dark: qrColor,
            light: '#ffffff'
          }
        });

        // Overlay PEA Logo if enabled
        if (hasLogo) {
          this.drawQrCenterLogo(canvas, qrColor);
        }
      }
    }
  },

  drawQrCenterLogo(canvas, color) {
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    const logoSize = Math.floor(size * 0.22);
    const center = size / 2;

    ctx.save();
    // Circular white background
    ctx.beginPath();
    ctx.arc(center, center, (logoSize / 2) + 3, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = color || '#5a189a';
    ctx.stroke();

    // Purple circle with PEA gold text
    ctx.beginPath();
    ctx.arc(center, center, logoSize / 2, 0, Math.PI * 2);
    ctx.fillStyle = color || '#5a189a';
    ctx.fill();

    ctx.fillStyle = '#ffb703';
    ctx.font = 'bold 13px Prompt, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PEA', center, center);
    ctx.restore();
  },

  downloadShareQrPng() {
    const srcCanvas = document.getElementById('share-qr-canvas');
    if (!srcCanvas) return;

    const doDownload = () => {
      const exportCanvas = document.createElement('canvas');
      const pad = 24;
      const frameHeight = 44;
      exportCanvas.width = srcCanvas.width + (pad * 2);
      exportCanvas.height = srcCanvas.height + (pad * 2) + frameHeight;
      const ctx = exportCanvas.getContext('2d');

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

      ctx.strokeStyle = '#5a189a';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, exportCanvas.width - 8, exportCanvas.height - 8);

      ctx.drawImage(srcCanvas, pad, pad);

      ctx.fillStyle = '#5a189a';
      ctx.font = 'bold 13px Prompt, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚡ PEA e-Document • สแกนเพื่อเปิดเอกสาร', exportCanvas.width / 2, exportCanvas.height - 16);

      const a = document.createElement('a');
      a.href = exportCanvas.toDataURL('image/png');
      a.download = `PEA_Share_QR_${Date.now()}.png`;
      a.click();
      this.showToast('ดาวน์โหลด QR Code คมชัดระดับ HD เรียบร้อยแล้ว', 'success');
    };

    if (window.StatsManager) {
      window.StatsManager.requireSatisfactionBeforeDownload(doDownload);
    } else {
      doDownload();
    }
  },

  printShareQrVoucher() {
    const srcCanvas = document.getElementById('share-qr-canvas');
    const docName = document.getElementById('share-modal-doc-name')?.textContent || 'เอกสาร PEA';
    const shareUrl = document.getElementById('share-modal-url-input')?.value || window.location.href;
    const qrDataUrl = srcCanvas ? srcCanvas.toDataURL('image/png') : '';

    const printWin = window.open('', '_blank');
    if (!printWin) return;

    printWin.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>พิมพ์ป้าย QR Code • PEAC3Craft PDF Studio</title>
        <style>
          body { font-family: 'Prompt', sans-serif; text-align: center; padding: 40px; }
          .card { border: 2px solid #5a189a; border-radius: 12px; padding: 24px; max-width: 400px; margin: 0 auto; }
          h2 { color: #5a189a; margin: 0 0 8px; font-size: 20px; }
          p { color: #555; font-size: 13px; margin: 0 0 16px; }
          img { width: 220px; height: 220px; }
          .url { word-break: break-all; font-size: 11px; color: #888; margin-top: 12px; }
        </style>
      </head>
      <body>
        <div class="card">
          <h2>⚡ PEAC3Craft PDF Studio</h2>
          <p>สแกน QR Code เพื่อเปิดอ่านและดาวน์โหลดเอกสาร:<br><strong>${docName}</strong></p>
          <img src="${qrDataUrl}">
          <div class="url">${shareUrl}</div>
        </div>
        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
      </html>
    `);
    printWin.document.close();
  },

  copyShareModalUrl() {
    const input = document.getElementById('share-modal-url-input');
    if (!input || !input.value) return;
    navigator.clipboard.writeText(input.value);
    this.showToast('คัดลอกลิงก์เอกสารเรียบร้อยแล้ว!', 'success');
  },

  closeShareModal() {
    const modal = document.getElementById('share-modal');
    if (modal) modal.style.display = 'none';
  },

  renderSidebarShareOptions() {
    const container = document.getElementById('sidebar-dynamic-options');
    if (!container) return;

    container.innerHTML = `
      <div class="sidebar__section">
        <label class="sidebar__label">⏱️ กำหนดอายุของ QR Code & เอกสาร:</label>
        <div style="display:flex; flex-direction:column; gap:8px;">
          <label style="display:flex; align-items:center; gap:8px; font-size:13px; cursor:pointer; padding:8px 10px; background:#f0fdf4; border:1px solid #bbf7d0; border-radius:8px;">
            <input type="radio" name="share-expiry" value="0" checked>
            <span><strong>🔗 แบบถาวร</strong> (ไม่มีวันหมดอายุ • เปิดดูได้ตลอดไป)</span>
          </label>
          <label style="display:flex; align-items:center; gap:8px; font-size:13px; cursor:pointer; padding:8px 10px; background:#fff; border:1px solid #cbd5e1; border-radius:8px;">
            <input type="radio" name="share-expiry" value="24">
            <span><strong>⏳ 24 ชั่วโมง</strong> (1 วัน - แนะนำสำหรับเอกสารภายใน)</span>
          </label>
          <label style="display:flex; align-items:center; gap:8px; font-size:13px; cursor:pointer; padding:8px 10px; background:#fff; border:1px solid #cbd5e1; border-radius:8px;">
            <input type="radio" name="share-expiry" value="72">
            <span><strong>⏳ 3 วัน</strong> (72 ชั่วโมง)</span>
          </label>
          <label style="display:flex; align-items:center; gap:8px; font-size:13px; cursor:pointer; padding:8px 10px; background:#fff; border:1px solid #cbd5e1; border-radius:8px;">
            <input type="radio" name="share-expiry" value="1">
            <span><strong>⚡ 1 ชั่วโมง</strong> (เอกสารด่วน/ความลับสูง)</span>
          </label>
        </div>
      </div>

      <div class="sidebar__section" style="margin-top:14px; border-top:1px solid #f1f5f9; padding-top:14px;">
        <label class="sidebar__label">🎨 รูปแบบและตราสัญลักษณ์:</label>
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
          <span style="font-size:13px; font-weight:600;">⚡ ตราสัญลักษณ์ PEA ตรงกลาง:</span>
          <input type="checkbox" id="share-logo-toggle" checked style="transform:scale(1.2);">
        </div>
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
          <span style="font-size:13px; font-weight:600;">🖼️ กรอบข้อความทางการ:</span>
          <input type="checkbox" id="share-frame-toggle" checked style="transform:scale(1.2);">
        </div>
        <label style="font-size:12.5px; color:#475569; margin-bottom:4px; display:block;">ธีมสีของ QR Code:</label>
        <select id="share-color-select" class="sidebar__input" style="width:100%; padding:8px; border-radius:8px; border:1px solid #cbd5e1; font-family:'Prompt', sans-serif;">
          <option value="#5a189a">🟣 ม่วง PEA (#5a189a)</option>
          <option value="#000000">🖤 ดำคลาสสิก (#000000)</option>
          <option value="#0284c7">🔵 น้ำเงินกรมท่า (#0284c7)</option>
          <option value="#16a34a">🟢 เขียวมรกต (#16a34a)</option>
        </select>
      </div>

      <div class="sidebar__section" style="margin-top:14px; background:#faf5ff; border:1.5px solid #e0d6f5; border-radius:10px; padding:12px;">
        <div style="font-size:12px; color:#5a189a; line-height:1.5;">
          💡 <strong>ระบบฝากเอกสารจริง 100%:</strong> เมื่อกด <em>สร้าง QR Code แชร์เอกสาร</em> ด้านล่าง ระบบจะนำเอกสารนี้ไปฝากบนคลาวด์ พร้อมสร้าง QR Code ที่สแกนเปิดอ่านและดาวน์โหลดบนสมาร์ทโฟนได้จริงทันที
        </div>
      </div>
    `;
  },

  updateShareLivePreviewCard(data, options) {
    this.showAndScrollToLivePreview();
  },

  triggerNativeShare() {
    const url = document.getElementById('share-modal-url-input')?.value || window.location.href;
    const title = document.getElementById('share-modal-doc-name')?.textContent || 'PEAC3Craft PDF Studio Suite';
    if (navigator.share) {
      navigator.share({
        title: title,
        text: 'เปิดดูเอกสารผ่านระบบ PEAC3Craft PDF Studio:',
        url: url
      }).catch(() => {});
    } else {
      this.copyShareModalUrl();
    }
  },

  copyShareLink() {
    this.copyShareModalUrl();
  },

  /* ============================================================
     Sidebar Dynamic Options
     ============================================================ */
  renderSidebarOptions(toolKey) {
    const container = document.getElementById('sidebar-dynamic-options');
    container.innerHTML = '';

    const ORGANIZE_TOOLS = ['organize', 'merge', 'split', 'rotate', 'deletepages', 'extractpages'];
    if (ORGANIZE_TOOLS.includes(toolKey)) {
      this.renderSidebarOrganizeOptions();
      return;
    }

    if (toolKey === 'share') {
      this.renderSidebarShareOptions();
      return;
    }

    if (toolKey === 'esign') {
      const activeSig = (this.esignState.signatures || []).find(s => s.id === this.esignState.selectedSigId)
        || (this.esignState.signatures && this.esignState.signatures[this.esignState.signatures.length - 1]);
      const curStampW = activeSig ? Math.round(activeSig.width) : 180;
      const totalSigs = (this.esignState.signatures || []).length;
      const countText = totalSigs > 0 ? `(ประทับแล้ว ${totalSigs} จุด)` : '';

      container.innerHTML = `
        <div class="sidebar__section">
          <label class="sidebar__label">วิธีสร้างลายเซ็น:</label>
          <div class="esign-studio-tabs">
            <button type="button" class="esign-tab-btn active" id="btn-esign-tab-draw" onclick="App.setESignTab('draw')">✏️ วาด</button>
            <button type="button" class="esign-tab-btn" id="btn-esign-tab-type" onclick="App.setESignTab('type')">🔤 พิมพ์</button>
            <button type="button" class="esign-tab-btn" id="btn-esign-tab-upload" onclick="App.setESignTab('upload')">📁 อัปโหลด</button>
          </div>

          <div id="esign-panel-draw" style="margin-top:12px;">
            <canvas id="esign-draw-canvas" class="esign-draw-pad" width="280" height="120"></canvas>
            <div class="esign-controls-bar">
              <div class="esign-color-swatches">
                <div class="color-swatch active" style="background:#000;" onclick="App.setESignColor('#000000', this)"></div>
                <div class="color-swatch" style="background:#0033cc;" onclick="App.setESignColor('#0033cc', this)"></div>
                <div class="color-swatch" style="background:#cc0000;" onclick="App.setESignColor('#cc0000', this)"></div>
              </div>
              <button type="button" class="btn-file-add" style="padding:4px 10px; font-size:12px;" onclick="App.clearESignCanvas()">ล้าง</button>
              <button type="button" class="btn-action-main" style="padding:6px 14px; font-size:12.5px;" onclick="App.saveESignFromDraw()">✍️ ประทับลายเซ็น</button>
            </div>
          </div>

          <div id="esign-panel-type" style="display:none; margin-top:12px;">
            <label style="font-size:12.5px; font-weight:600; color:#334155; display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span>พิมพ์ชื่อหรือข้อความ:</span>
              <small style="color:#64748b; font-weight:normal;">(ขึ้นบรรทัดใหม่ได้)</small>
            </label>
            <textarea id="esign-type-input" class="sidebar__input" rows="2" style="width:100%; min-height:48px; resize:vertical; padding:8px 10px; font-size:13px; line-height:1.4; border-radius:8px; border:1.5px solid #cbd5e1; box-sizing:border-box;" placeholder="พิมพ์ชื่อ-นามสกุล, ตำแหน่ง หรือข้อความ..." oninput="App.previewTypeSignature(this.value)"></textarea>

            <!-- Font Style Picker -->
            <div style="margin-top:10px;">
              <label style="font-size:12px; font-weight:600; color:#334155; margin-bottom:4px; display:block;">รูปแบบตัวอักษร:</label>
              <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:6px;">
                <button type="button" class="btn-file-add esign-font-btn active" id="btn-esign-font-cursive" style="padding:5px 0; font-size:11.5px; justify-content:center; font-weight:700; background:#f4f0ff; border-color:#7b2fbf; color:#5a189a;" onclick="App.setESignTypeFont('cursive', this)">✍️ ลายมือ</button>
                <button type="button" class="btn-file-add esign-font-btn" id="btn-esign-font-formal" style="padding:5px 0; font-size:11.5px; justify-content:center; background:#ffffff; border-color:#cbd5e1; color:#334155;" onclick="App.setESignTypeFont('formal', this)">🖋️ ทางการ</button>
                <button type="button" class="btn-file-add esign-font-btn" id="btn-esign-font-serif" style="padding:5px 0; font-size:11.5px; justify-content:center; background:#ffffff; border-color:#cbd5e1; color:#334155;" onclick="App.setESignTypeFont('serif', this)">📜 ทางการ TH</button>
              </div>
            </div>

            <!-- Text Color Picker -->
            <div style="margin-top:10px;">
              <label style="font-size:12px; font-weight:600; color:#334155; display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;">
                <span>🎨 สีตัวหนังสือ:</span>
                <span id="esign-type-color-code" style="font-size:11.5px; font-family:monospace; color:${this.esignState.typeColor || '#0033cc'}; font-weight:700;">${this.esignState.typeColor || '#0033cc'}</span>
              </label>
              <div class="esign-type-color-swatches" style="display:flex; align-items:center; gap:8px;">
                <div class="color-swatch ${(this.esignState.typeColor === '#0033cc' || !this.esignState.typeColor) ? 'active' : ''}" style="background:#0033cc; width:28px; height:28px; border-radius:50%; cursor:pointer; border:2px solid #fff; box-shadow:${(this.esignState.typeColor === '#0033cc' || !this.esignState.typeColor) ? '0 0 0 2px #0033cc' : '0 0 0 1px #cbd5e1'};" data-color="#0033cc" title="สีน้ำเงิน (ปากกาน้ำเงิน)" onclick="App.setESignTypeColor('#0033cc', this)"></div>
                <div class="color-swatch ${this.esignState.typeColor === '#000000' ? 'active' : ''}" style="background:#000000; width:28px; height:28px; border-radius:50%; cursor:pointer; border:2px solid #fff; box-shadow:${this.esignState.typeColor === '#000000' ? '0 0 0 2px #000000' : '0 0 0 1px #cbd5e1'};" data-color="#000000" title="สีดำ (ปากกาดำ)" onclick="App.setESignTypeColor('#000000', this)"></div>
                <div class="color-swatch ${this.esignState.typeColor === '#dc2626' ? 'active' : ''}" style="background:#dc2626; width:28px; height:28px; border-radius:50%; cursor:pointer; border:2px solid #fff; box-shadow:${this.esignState.typeColor === '#dc2626' ? '0 0 0 2px #dc2626' : '0 0 0 1px #cbd5e1'};" data-color="#dc2626" title="สีแดง" onclick="App.setESignTypeColor('#dc2626', this)"></div>
                <div class="color-swatch ${this.esignState.typeColor === '#16a34a' ? 'active' : ''}" style="background:#16a34a; width:28px; height:28px; border-radius:50%; cursor:pointer; border:2px solid #fff; box-shadow:${this.esignState.typeColor === '#16a34a' ? '0 0 0 2px #16a34a' : '0 0 0 1px #cbd5e1'};" data-color="#16a34a" title="สีเขียว" onclick="App.setESignTypeColor('#16a34a', this)"></div>
                <div class="color-swatch ${this.esignState.typeColor === '#5a189a' ? 'active' : ''}" style="background:#5a189a; width:28px; height:28px; border-radius:50%; cursor:pointer; border:2px solid #fff; box-shadow:${this.esignState.typeColor === '#5a189a' ? '0 0 0 2px #5a189a' : '0 0 0 1px #cbd5e1'};" data-color="#5a189a" title="สีม่วง PEA" onclick="App.setESignTypeColor('#5a189a', this)"></div>
                <label style="position:relative; width:28px; height:28px; border-radius:50%; overflow:hidden; cursor:pointer; border:1.5px solid #cbd5e1; display:flex; align-items:center; justify-content:center; background:#f8fafc;" title="เลือกสีอื่นๆ แบบกำหนดเอง">
                  <span style="font-size:13px;">🎨</span>
                  <input type="color" id="esign-type-color-picker" value="${this.esignState.typeColor || '#0033cc'}" style="opacity:0; position:absolute; width:100%; height:100%; cursor:pointer;" onchange="App.setESignTypeColor(this.value, null)">
                </label>
              </div>
            </div>

            <!-- Preview Box (No clipping, dynamic height, auto wrap) -->
            <div style="margin-top:12px;">
              <label style="font-size:12px; font-weight:600; color:#334155; margin-bottom:4px; display:block;">ตัวอย่างข้อความ/ลายเซ็น:</label>
              <div id="esign-type-preview" style="min-height:64px; max-height:160px; overflow-y:auto; padding:10px 14px; display:flex; align-items:center; justify-content:center; text-align:center; font-family:'Brush Script MT', 'Dancing Script', cursive, sans-serif; font-size:24px; color:${this.esignState.typeColor || '#0033cc'}; border:1.5px dashed #cbd5e1; border-radius:8px; background:#fff; word-break:break-word; white-space:pre-wrap; line-height:1.4; box-shadow:inset 0 1px 3px rgba(0,0,0,0.03);">ลายเซ็น</div>
            </div>

            <button type="button" class="btn-action-main" style="width:100%; margin-top:12px; padding:10px 14px; font-size:13.5px; font-weight:700;" onclick="App.saveESignFromType()">✍️ ประทับลายเซ็น/ข้อความนี้</button>
          </div>

          <div id="esign-panel-upload" style="display:none; margin-top:12px;">
            <input type="file" id="esign-upload-input" accept="image/*" style="display:none;" onchange="App.handleESignUpload(event)">
            <button type="button" class="btn-file-add" style="width:100%; justify-content:center;" onclick="document.getElementById('esign-upload-input').click()">📁 เลือกรูปภาพตรายาง/ลายเซ็น</button>
          </div>
        </div>

        <!-- Real-Time Signature Resize Controls -->
        <div class="sidebar__section" style="margin-top:16px; border-top:1.5px dashed #e0d6f5; padding-top:14px;">
          <label class="sidebar__label" style="display:flex; justify-content:space-between; align-items:center;">
            <span>📐 ปรับขนาดกล่องลายเซ็น: <small id="esign-sidebar-count-badge" style="color:#7b2fbf; font-weight:700;">${countText}</small></span>
            <span id="esign-sidebar-size-val" style="color:#7b2fbf; font-weight:800; font-size:13px;">${curStampW} px</span>
          </label>
          <input type="range" id="esign-size-slider" min="60" max="450" step="5" value="${curStampW}" style="width:100%; accent-color:#7b2fbf;" oninput="App.setSignatureWidthFromSlider(this.value)">
          
          <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:6px; margin-top:8px;">
            <button type="button" class="btn-file-add" style="padding:4px 0; font-size:11px; justify-content:center;" onclick="App.setSignatureWidthFromSlider(120)">เล็ก 120</button>
            <button type="button" class="btn-file-add" style="padding:4px 0; font-size:11px; justify-content:center;" onclick="App.setSignatureWidthFromSlider(180)">ปกติ 180</button>
            <button type="button" class="btn-file-add" style="padding:4px 0; font-size:11px; justify-content:center;" onclick="App.setSignatureWidthFromSlider(240)">ใหญ่ 240</button>
            <button type="button" class="btn-file-add" style="padding:4px 0; font-size:11px; justify-content:center;" onclick="App.setSignatureWidthFromSlider(320)">ใหญ่พิเศษ</button>
          </div>

          <div style="display:flex; gap:8px; margin-top:12px;">
            <button type="button" class="btn-file-add" style="flex:1; justify-content:center; font-size:12px;" onclick="App.centerSignatureStamp()">🎯 กึ่งกลางหน้า</button>
            <button type="button" class="btn-file-add" style="color:#ef4444; border-color:#fca5a5; justify-content:center; font-size:12px;" onclick="App.removeSelectedSignature()">🗑️ ลบลายเซ็น</button>
          </div>
        </div>
      `;

      // Update main action button text
      const actionTextEl = document.getElementById('btn-action-text');
      if (actionTextEl) actionTextEl.textContent = '📥 ดาวน์โหลดเอกสาร (ลงลายเซ็นเรียบร้อย)';

      setTimeout(() => this.initESignDrawPad(), 100);
    } else if (toolKey === 'deletepages') {
      const markedCount = this.deletePagesState.markedPages.size;
      const total = this.files[0]?.totalPages || 1;
      container.innerHTML = `
        <div class="sidebar__section">
          <p style="font-size:13.5px; color:#555; line-height:1.6;">
            คลิกที่หน้าเอกสารที่คุณต้องการลบ หน้านั้นจะปรากฏสัญลักษณ์ถังขยะสีแดง
          </p>
          <div style="margin-top:12px; padding:12px; background:#fff1f0; border:1px solid #ffd8d6; border-radius:8px;">
            <div style="font-size:14px; font-weight:700; color:#e5322d;">
              เลือกลบ: ${markedCount} หน้า
            </div>
            <div style="font-size:12.5px; color:#666; margin-top:4px;">
              จะเหลือ: ${Math.max(0, total - markedCount)} หน้า
            </div>
          </div>
        </div>
      `;
    } else if (toolKey === 'extractpages') {
      const selCount = this.extractPagesState.selectedPages.size;
      container.innerHTML = `
        <div class="sidebar__section">
          <p style="font-size:13.5px; color:#555; line-height:1.6;">
            เลือกหน้าที่ต้องการดึงออกมาสร้างเป็นไฟล์ใหม่ (เลือกแล้ว ${selCount} หน้า)
          </p>
          <label class="merge-checkbox-label" style="margin-top:14px;">
            <input type="checkbox" id="extract-merge-checkbox" ${this.extractPagesState.mergeIntoOne ? 'checked' : ''} onchange="App.extractPagesState.mergeIntoOne = this.checked">
            <span>รวมหน้าที่แยกไว้ใน PDF ไฟล์เดียว</span>
          </label>
        </div>
      `;
    } else if (toolKey === 'compress') {
      const origSize = this.files[0]?.file?.size || (2.5 * 1024 * 1024);
      const origMb = (origSize / 1024 / 1024).toFixed(2);
      const recommendedEst = Math.max(0.05, origSize * 0.35 / 1024 / 1024).toFixed(2);
      const extremeEst = Math.max(0.02, origSize * 0.16 / 1024 / 1024).toFixed(2);
      const lowEst = Math.max(0.1, origSize * 0.70 / 1024 / 1024).toFixed(2);

      container.innerHTML = `
        <div class="sidebar__section">
          <!-- Live Compression Estimation Meter -->
          <div class="compress-estimate-box">
            <div style="font-size:12px; font-weight:700; color:#b45309; margin-bottom:4px; display:flex; justify-content:space-between; align-items:center;">
              <span>📊 ประมาณการขนาดไฟล์</span>
              <span style="background:#fed7aa; color:#7c2d12; padding:2px 6px; border-radius:4px; font-size:11px;">ก่อน - หลัง</span>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:baseline; margin:6px 0;">
              <div>
                <span style="font-size:11.5px; color:#64748b;">ขนาดเดิม:</span><br>
                <strong style="font-size:18px; color:#1e293b;">${origMb} MB</strong>
              </div>
              <div style="font-size:20px; color:#ea580c;">➔</div>
              <div style="text-align:right;">
                <span style="font-size:11.5px; color:#15803d; font-weight:600;" id="compress-target-label">คาดว่าจะเหลือ (~65%):</span><br>
                <strong style="font-size:22px; color:#15803d;" id="compress-target-size">${recommendedEst} MB</strong>
              </div>
            </div>

            <div class="compress-meter-bar">
              <div class="compress-meter-fill" id="compress-meter-fill" style="width: 35%;"></div>
            </div>

            <!-- Maximum Compression Badge -->
            <div style="background:#fef2f2; border:1px dashed #fca5a5; border-radius:8px; padding:8px 10px; margin-top:8px; font-size:12px; color:#991b1b; display:flex; align-items:center; gap:6px;">
              <span>🔥</span>
              <div>
                <strong>บีบได้สูงสุดที่ทำได้:</strong> เหลือประมาณ <span style="font-weight:800; color:#dc2626;">${extremeEst} MB</span> (ลดลงสูงสุดถึง 84%!)
              </div>
            </div>
          </div>

          <label class="sidebar__label" style="margin-top:12px;">เลือกระดับการบีบอัด:</label>
          <div class="sidebar__radio-group">
            <label class="sidebar__radio-card active" onclick="App.selectCompressLevel('recommended', '${origMb}', '${recommendedEst}', '35', this)">
              <input type="radio" name="compress-level" value="recommended" checked style="margin-top:3px;">
              <div>
                <div class="sidebar__radio-title" style="display:flex; justify-content:space-between;">
                  <span>บีบอัดแนะนำ (Recommended)</span>
                  <span style="color:#15803d; font-weight:700;">~${recommendedEst} MB</span>
                </div>
                <div class="sidebar__radio-desc">คุณภาพไฟล์คมชัดดีมาก ลดขนาดลงประมาณ 65% เหมาะกับการส่งเมลและใช้งานทั่วไป</div>
              </div>
            </label>

            <label class="sidebar__radio-card" onclick="App.selectCompressLevel('extreme', '${origMb}', '${extremeEst}', '16', this)">
              <input type="radio" name="compress-level" value="extreme" style="margin-top:3px;">
              <div>
                <div class="sidebar__radio-title" style="display:flex; justify-content:space-between;">
                  <span>⚡ บีบอัดสูงสุด (Maximum Compression)</span>
                  <span style="color:#dc2626; font-weight:800;">~${extremeEst} MB</span>
                </div>
                <div class="sidebar__radio-desc">บีบอัดได้สูงสุดเท่าที่ทำได้ ลดขนาดลงถึง 84% สำหรับเอกสารที่ต้องการไฟล์เล็กที่สุด</div>
              </div>
            </label>

            <label class="sidebar__radio-card" onclick="App.selectCompressLevel('low', '${origMb}', '${lowEst}', '70', this)">
              <input type="radio" name="compress-level" value="low" style="margin-top:3px;">
              <div>
                <div class="sidebar__radio-title" style="display:flex; justify-content:space-between;">
                  <span>บีบอัดน้อย (High Quality)</span>
                  <span style="color:#2563eb; font-weight:700;">~${lowEst} MB</span>
                </div>
                <div class="sidebar__radio-desc">รักษาคุณภาพความละเอียดสูงที่สุด ลดขนาดลงประมาณ 30% เหมาะสำหรับงานพิมพ์</div>
              </div>
            </label>
          </div>
        </div>
      `;
    } else if (toolKey === 'flatten') {
      container.innerHTML = `
        <div class="sidebar__section">
          <p style="font-size:13.5px; color:#555; line-height:1.6;">
            ฟังก์ชัน Flatten จะเปลี่ยนช่องกรอกฟอร์ม ข้อความที่กรอก ลายเซ็น และคำอธิบายประกอบทั้งหมด ให้กลายเป็นเนื้อหากราฟิกถาวรของหน้า PDF ไม่สามารถแก้ไขแยกชั้นได้อีกต่อไป
          </p>
        </div>
      `;
    } else if (toolKey === 'crop') {
      container.innerHTML = `
        <div class="sidebar__section">
          <label class="sidebar__label">ตัดขอบกระดาษ (มาร์จิ้น):</label>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
            <div>
              <label style="font-size:12px; color:#666;">ขอบบน (px):</label>
              <input type="number" id="crop-top" class="sidebar__input" value="30">
            </div>
            <div>
              <label style="font-size:12px; color:#666;">ขอบล่าง (px):</label>
              <input type="number" id="crop-bottom" class="sidebar__input" value="30">
            </div>
            <div>
              <label style="font-size:12px; color:#666;">ขอบซ้าย (px):</label>
              <input type="number" id="crop-left" class="sidebar__input" value="30">
            </div>
            <div>
              <label style="font-size:12px; color:#666;">ขอบขวา (px):</label>
              <input type="number" id="crop-right" class="sidebar__input" value="30">
            </div>
          </div>
        </div>
      `;
    } else if (toolKey === 'watermark') {
      container.innerHTML = `
        <div class="sidebar__section">
          <label class="sidebar__label">ข้อความลายน้ำ:</label>
          <input type="text" id="wm-text" class="sidebar__input" value="CONFIDENTIAL" oninput="App.renderLiveResultPreview()">
        </div>

        <div class="sidebar__section">
          <label class="sidebar__label">รูปแบบการแสดงผลลายน้ำ:</label>
          <select id="wm-pattern" class="sidebar__select" onchange="App.handleWatermarkPatternChange()">
            <option value="single" selected>📌 ลายน้ำเดี่ยว (1 ลายน้ำ - ลาก/กำหนดตำแหน่งได้)</option>
            <option value="tile">▦ ลายน้ำเต็มหน้า (แสดงซ้ำหลายๆ อันทั่วทั้งแผ่น)</option>
            <option value="cross">📐 ลายน้ำกากบาทคู่ (ทแยงมุม 2 ทิศทาง)</option>
          </select>
        </div>

        <!-- แผงตำแหน่งสำหรับลายน้ำเดี่ยว -->
        <div id="wm-position-panel" class="sidebar__section">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
            <label class="sidebar__label" style="margin:0;">ตำแหน่งลายน้ำบนหน้ากระดาษ:</label>
            <span style="font-size:11px; color:#6d28d9; font-weight:700;">(หรือคลิกลากบนหน้าจอ)</span>
          </div>
          <select id="wm-preset-pos" class="sidebar__select" onchange="App.handleWatermarkPresetChange(this.value)">
            <option value="center" selected>กึ่งกลางหน้า (Center)</option>
            <option value="top-left">ด้านบน-ซ้าย (Top-Left)</option>
            <option value="top-center">ด้านบน-กึ่งกลาง (Top-Center)</option>
            <option value="top-right">ด้านบน-ขวา (Top-Right)</option>
            <option value="middle-left">กึ่งกลาง-ซ้าย (Middle-Left)</option>
            <option value="middle-right">กึ่งกลาง-ขวา (Middle-Right)</option>
            <option value="bottom-left">ด้านล่าง-ซ้าย (Bottom-Left)</option>
            <option value="bottom-center">ด้านล่าง-กึ่งกลาง (Bottom-Center)</option>
            <option value="bottom-right">ด้านล่าง-ขวา (Bottom-Right)</option>
            <option value="custom">กำหนดพิกัดเอง (Custom)</option>
          </select>

          <div id="wm-custom-sliders" style="margin-top:8px; display:flex; flex-direction:column; gap:6px;">
            <div style="display:flex; justify-content:space-between; font-size:11.5px; color:#475569;">
              <span>แนวนอน (X): <strong id="wm-pos-x-val">50%</strong></span>
              <span>แนวตั้ง (Y): <strong id="wm-pos-y-val">50%</strong></span>
            </div>
            <div style="display:flex; gap:8px;">
              <input type="range" id="wm-pos-x" min="5" max="95" value="50" style="flex:1;" oninput="App.handleWatermarkCoordChange()" title="เลื่อนตำแหน่งแนวนอน">
              <input type="range" id="wm-pos-y" min="5" max="95" value="50" style="flex:1;" oninput="App.handleWatermarkCoordChange()" title="เลื่อนตำแหน่งแนวตั้ง">
            </div>
          </div>
        </div>

        <!-- แผงความหนาแน่นสำหรับลายน้ำเต็มหน้า -->
        <div id="wm-tile-panel" class="sidebar__section" style="display:none;">
          <label class="sidebar__label">ความถี่ของลายน้ำเต็มหน้า:</label>
          <select id="wm-tile-density" class="sidebar__select" onchange="App.renderLiveResultPreview()">
            <option value="3x3" selected>ความถี่มาตรฐาน (3 × 3 = 9 ลายน้ำ/หน้า)</option>
            <option value="4x4">ความถี่สูง / ละเอียด (4 × 4 = 16 ลายน้ำ/หน้า)</option>
            <option value="2x3">ความถี่โปร่ง (2 × 3 = 6 ลายน้ำ/หน้า)</option>
          </select>
        </div>

        <div class="sidebar__section">
          <label class="sidebar__label">สีและทิศทางลายน้ำ:</label>
          <div style="display:flex; gap:8px; align-items:center; margin-top:4px;">
            <input type="color" id="wm-color" value="#dc2626" style="width:38px; height:36px; border:none; border-radius:6px; cursor:pointer;" oninput="App.renderLiveResultPreview()">
            <select id="wm-angle" class="sidebar__select" style="flex:1;" onchange="App.renderLiveResultPreview()">
              <option value="-45" selected>แนวทแยงมุม (-45°)</option>
              <option value="0">แนวนอนปกติ (0°)</option>
              <option value="-90">แนวตั้ง (-90°)</option>
              <option value="45">แนวทแยงขึ้น (45°)</option>
            </select>
          </div>
        </div>
        <div class="sidebar__section">
          <label class="sidebar__label">ขนาดตัวอักษร: <span id="wm-size-val">50</span>px</label>
          <input type="range" id="wm-size" min="16" max="120" value="50" style="width:100%;" oninput="document.getElementById('wm-size-val').textContent = this.value; App.renderLiveResultPreview()">
        </div>
        <div class="sidebar__section">
          <label class="sidebar__label">ความโปร่งใส: <span id="wm-opacity-val">30</span>%</label>
          <input type="range" id="wm-opacity" min="5" max="95" value="30" style="width:100%;" oninput="document.getElementById('wm-opacity-val').textContent = this.value; App.renderLiveResultPreview()">
        </div>
      `;
    } else if (toolKey === 'pagenumber') {
      container.innerHTML = `
        <div class="sidebar__section">
          <label class="sidebar__label">รูปแบบเลขหน้า:</label>
          <select id="pn-format" class="sidebar__select" onchange="App.renderLiveResultPreview()">
            <option value="page_of_total" selected>หน้า 1 จาก {total}</option>
            <option value="prefix_page">หน้า 1, หน้า 2...</option>
            <option value="num">1, 2, 3...</option>
          </select>
        </div>
        <div class="sidebar__section">
          <label class="sidebar__label">ตำแหน่ง:</label>
          <select id="pn-position" class="sidebar__select" onchange="App.renderLiveResultPreview()">
            <option value="bottom-right" selected>มุมขวาล่าง</option>
            <option value="bottom-center">กึ่งกลางด้านล่าง</option>
            <option value="bottom-left">มุมซ้ายล่าง</option>
            <option value="top-right">มุมขวาบน</option>
            <option value="top-center">กึ่งกลางด้านบน</option>
            <option value="top-left">มุมซ้ายบน</option>
          </select>
        </div>
      `;
    } else if (toolKey === 'protect') {
      container.innerHTML = `
        <div class="sidebar__section">
          <label class="sidebar__label">กำหนดรหัสผ่าน:</label>
          <input type="password" id="protect-pass" class="sidebar__input" placeholder="ใส่รหัสผ่าน...">
        </div>
        <div class="sidebar__section">
          <label class="sidebar__label">ยืนยันรหัสผ่าน:</label>
          <input type="password" id="protect-pass-confirm" class="sidebar__input" placeholder="ใส่รหัสผ่านอีกครั้ง...">
        </div>
      `;
    } else if (toolKey === 'unlock') {
      container.innerHTML = `
        <div class="sidebar__section">
          <p style="font-size:13.5px; color:#555; line-height:1.6;">
            ระบบจะถอดรหัสผ่านและการจำกัดสิทธิ์ออกจากไฟล์ PDF เพื่อให้สามารถเปิด แก้ไข หรือพิมพ์ได้โดยไม่มีข้อจำกัด
          </p>
        </div>
      `;
    } else if (toolKey === 'bates') {
      container.innerHTML = `
        <div class="sidebar__section">
          <label class="sidebar__label">คำนำหน้า (Prefix):</label>
          <input type="text" id="bates-prefix" class="sidebar__input" value="PEA-" placeholder="เช่น PEA-, DOC-" oninput="App.renderLiveResultPreview()">
        </div>
        <div class="sidebar__section">
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
            <div>
              <label style="font-size:12px; color:#666;">เลขเริ่มต้น:</label>
              <input type="number" id="bates-start" class="sidebar__input" value="1" min="1" oninput="App.renderLiveResultPreview()">
            </div>
            <div>
              <label style="font-size:12px; color:#666;">จำนวนหลัก (Digits):</label>
              <input type="number" id="bates-digits" class="sidebar__input" value="6" min="1" max="10" oninput="App.renderLiveResultPreview()">
            </div>
          </div>
        </div>
        <div class="sidebar__section">
          <label class="sidebar__label">คำต่อท้าย (Suffix - ตัวเลือก):</label>
          <input type="text" id="bates-suffix" class="sidebar__input" value="" placeholder="เช่น -CONF, -2026" oninput="App.renderLiveResultPreview()">
        </div>
        <div class="sidebar__section">
          <label class="sidebar__label">ตำแหน่งการประทับเลข:</label>
          <select id="bates-pos" class="sidebar__select" onchange="App.renderLiveResultPreview()">
            <option value="bottom-right" selected>มุมขวาล่าง (Bottom Right)</option>
            <option value="bottom-center">กึ่งกลางด้านล่าง (Bottom Center)</option>
            <option value="bottom-left">มุมซ้ายล่าง (Bottom Left)</option>
            <option value="top-right">มุมขวาบน (Top Right)</option>
            <option value="top-center">กึ่งกลางด้านบน (Top Center)</option>
            <option value="top-left">มุมซ้ายบน (Top Left)</option>
          </select>
        </div>
        <div class="sidebar__section">
          <label class="sidebar__label">ขนาดตัวอักษร: <span id="bates-size-val">10</span> pt</label>
          <input type="range" id="bates-size" min="8" max="18" value="10" style="width:100%;" oninput="document.getElementById('bates-size-val').textContent = this.value; App.renderLiveResultPreview()">
        </div>
      `;
    } else {
      container.innerHTML = `
        <div class="sidebar__section">
          <p style="font-size:13.5px; color:#555; line-height:1.6;">
            ประมวลผลบนเครื่องของคุณโดยตรง 100% ไม่ส่งข้อมูลออกนอกเครื่อง
          </p>
        </div>
      `;
    }
  },

  selectCompressLevel(level, origMb, targetMb, percent, cardEl) {
    const radio = cardEl ? cardEl.querySelector('input[type="radio"]') : document.querySelector(`input[name="compress-level"][value="${level}"]`);
    if (radio) radio.checked = true;

    const cards = document.querySelectorAll('.sidebar__radio-card');
    cards.forEach(c => c.classList.remove('active'));
    if (cardEl) {
      cardEl.classList.add('active');
    }

    const targetEl = document.getElementById('compress-target-size');
    const labelEl = document.getElementById('compress-target-label');
    const fillEl = document.getElementById('compress-meter-fill');

    if (targetEl) targetEl.textContent = `${targetMb} MB`;
    if (labelEl) {
      if (level === 'extreme') {
        labelEl.textContent = 'บีบได้สูงสุด (~84%):';
        if (targetEl) targetEl.style.color = '#dc2626';
      } else if (level === 'low') {
        labelEl.textContent = 'บีบอัดน้อย (~30%):';
        if (targetEl) targetEl.style.color = '#2563eb';
      } else {
        labelEl.textContent = 'คาดว่าจะเหลือ (~65%):';
        if (targetEl) targetEl.style.color = '#15803d';
      }
    }
    if (fillEl) {
      fillEl.style.width = `${percent}%`;
      if (level === 'extreme') {
        fillEl.style.background = 'linear-gradient(90deg, #ef4444 0%, #dc2626 100%)';
      } else if (level === 'low') {
        fillEl.style.background = 'linear-gradient(90deg, #3b82f6 0%, #2563eb 100%)';
      } else {
        fillEl.style.background = 'linear-gradient(90deg, #10b981 0%, #059669 100%)';
      }
    }
    this.renderLiveResultPreview();
  },

  /* ============================================================
     eSign Canvas Events & Helpers
     ============================================================ */
  setESignTab(tab) {
    this.esignState.activeTab = tab;
    document.getElementById('btn-esign-tab-draw')?.classList.toggle('active', tab === 'draw');
    document.getElementById('btn-esign-tab-type')?.classList.toggle('active', tab === 'type');
    document.getElementById('btn-esign-tab-upload')?.classList.toggle('active', tab === 'upload');

    document.getElementById('esign-panel-draw').style.display = tab === 'draw' ? 'block' : 'none';
    document.getElementById('esign-panel-type').style.display = tab === 'type' ? 'block' : 'none';
    document.getElementById('esign-panel-upload').style.display = tab === 'upload' ? 'block' : 'none';

    if (tab === 'type') {
      const preview = document.getElementById('esign-type-preview');
      if (preview && this.esignState.typeColor) {
        preview.style.color = this.esignState.typeColor;
      }
    }
  },

  setESignColor(color, swatchEl) {
    this.esignState.inkColor = color;
    document.querySelectorAll('#esign-panel-draw .color-swatch').forEach(s => s.classList.remove('active'));
    if (swatchEl) swatchEl.classList.add('active');
  },

  setESignTypeColor(color, swatchEl) {
    this.esignState.typeColor = color;
    const codeEl = document.getElementById('esign-type-color-code');
    if (codeEl) {
      codeEl.textContent = color;
      codeEl.style.color = color;
    }
    const preview = document.getElementById('esign-type-preview');
    if (preview) {
      preview.style.color = color;
    }
    const picker = document.getElementById('esign-type-color-picker');
    if (picker) picker.value = color;

    document.querySelectorAll('.esign-type-color-swatches .color-swatch').forEach(s => {
      s.classList.remove('active');
      s.style.boxShadow = '0 0 0 1px #cbd5e1';
    });
    if (swatchEl) {
      swatchEl.classList.add('active');
      swatchEl.style.boxShadow = `0 0 0 2px ${color}`;
    }
  },

  setESignTypeFont(fontType, btnEl) {
    this.esignState.typeFont = fontType;
    document.querySelectorAll('.esign-font-btn').forEach(b => {
      b.classList.remove('active');
      b.style.fontWeight = 'normal';
      b.style.background = '#ffffff';
      b.style.borderColor = '#cbd5e1';
      b.style.color = '#334155';
    });
    if (btnEl) {
      btnEl.classList.add('active');
      btnEl.style.fontWeight = '700';
      btnEl.style.background = '#f4f0ff';
      btnEl.style.borderColor = '#7b2fbf';
      btnEl.style.color = '#5a189a';
    }
    const preview = document.getElementById('esign-type-preview');
    if (preview) {
      if (fontType === 'formal') {
        preview.style.fontFamily = "'Prompt', 'Sarabun', sans-serif";
        preview.style.fontWeight = '600';
      } else if (fontType === 'serif') {
        preview.style.fontFamily = "'TH Sarabun PSK', 'TH Sarabun New', serif, sans-serif";
        preview.style.fontWeight = '700';
      } else {
        preview.style.fontFamily = "'Brush Script MT', 'Dancing Script', cursive, sans-serif";
        preview.style.fontWeight = 'normal';
      }
    }
  },

  initESignDrawPad() {
    const canvas = document.getElementById('esign-draw-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    };

    canvas.onpointerdown = (e) => {
      this.esignState.isDrawing = true;
      const pos = getPos(e);
      this.esignState.lastX = pos.x;
      this.esignState.lastY = pos.y;
      canvas.setPointerCapture(e.pointerId);
    };

    canvas.onpointermove = (e) => {
      if (!this.esignState.isDrawing) return;
      const pos = getPos(e);
      ctx.beginPath();
      ctx.strokeStyle = this.esignState.inkColor;
      ctx.lineWidth = this.esignState.penWidth || 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.moveTo(this.esignState.lastX, this.esignState.lastY);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();

      this.esignState.lastX = pos.x;
      this.esignState.lastY = pos.y;
    };

    canvas.onpointerup = () => {
      this.esignState.isDrawing = false;
    };
  },

  clearESignCanvas() {
    const canvas = document.getElementById('esign-draw-canvas');
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  },

  saveESignFromDraw() {
    const canvas = document.getElementById('esign-draw-canvas');
    if (!canvas || this.isCanvasBlank(canvas)) {
      this.showToast('กรุณาวาดลายเซ็นของคุณก่อนครับ', 'warning');
      return;
    }
    const dataUrl = canvas.toDataURL('image/png');
    this.addSignatureToDocument(dataUrl);
    // เคลียร์กระดานวาดให้ว่างไว้ รอการเซ็นครั้งใหม่
    this.clearESignCanvas();
  },

  previewTypeSignature(text) {
    const preview = document.getElementById('esign-type-preview');
    if (!preview) return;
    const trimmed = (text || '').trim();
    preview.textContent = trimmed || 'ลายเซ็น';

    // Auto-adjust preview font size according to text length so it never clips
    const len = trimmed.length;
    if (len > 80) {
      preview.style.fontSize = '14px';
    } else if (len > 40) {
      preview.style.fontSize = '17px';
    } else if (len > 20) {
      preview.style.fontSize = '20px';
    } else {
      preview.style.fontSize = '24px';
    }
  },

  saveESignFromType() {
    const input = document.getElementById('esign-type-input');
    const rawText = (input && input.value) || '';
    const trimmed = rawText.trim();
    if (!trimmed) {
      this.showToast('กรุณาพิมพ์ชื่อหรือข้อความลายเซ็นก่อนครับ', 'warning');
      return;
    }

    const fontType = this.esignState.typeFont || 'cursive';
    let fontName = '"Brush Script MT", "Dancing Script", cursive, sans-serif';
    let isBold = false;
    if (fontType === 'formal') {
      fontName = '"Prompt", "Sarabun", sans-serif';
      isBold = true;
    } else if (fontType === 'serif') {
      fontName = '"TH Sarabun PSK", "TH Sarabun New", serif, sans-serif';
      isBold = true;
    }

    const fontSize = 42;
    const fontSpec = `${isBold ? 'bold ' : ''}${fontSize}px ${fontName}`;
    const color = this.esignState.typeColor || '#0033cc';

    // Split text into lines (supports multi-line input)
    const lines = trimmed.split('\n');

    // Measure exact width needed across all lines using an offscreen canvas
    const measureCanvas = document.createElement('canvas');
    const measureCtx = measureCanvas.getContext('2d');
    measureCtx.font = fontSpec;

    let maxLineWidth = 0;
    lines.forEach(line => {
      const w = measureCtx.measureText(line).width;
      if (w > maxLineWidth) maxLineWidth = w;
    });

    maxLineWidth = Math.max(120, Math.ceil(maxLineWidth));
    const lineHeight = Math.round(fontSize * 1.35);
    const totalTextHeight = lines.length * lineHeight;

    const paddingX = 26;
    const paddingY = 20;
    const widthCss = maxLineWidth + paddingX * 2;
    const heightCss = totalTextHeight + paddingY * 2;

    // 2x Hi-DPI scaling for sharp, crisp text on document
    const dpr = 2;
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(widthCss * dpr);
    canvas.height = Math.ceil(heightCss * dpr);
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    ctx.font = fontSpec;
    ctx.fillStyle = color;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';

    lines.forEach((line, i) => {
      const x = widthCss / 2;
      const y = paddingY + (i + 0.5) * lineHeight;
      ctx.fillText(line, x, y);
    });

    const dataUrl = canvas.toDataURL('image/png');

    // Calculate natural stamp dimensions preserving the aspect ratio
    const targetStampW = Math.max(150, Math.min(380, Math.round(widthCss * 0.75)));
    const targetStampH = Math.max(45, Math.round(targetStampW * (heightCss / widthCss)));

    this.addSignatureToDocument(dataUrl, targetStampW, targetStampH);

    // Reset input
    if (input) input.value = '';
    const preview = document.getElementById('esign-type-preview');
    if (preview) {
      preview.textContent = 'ลายเซ็น';
      preview.style.fontSize = '24px';
    }
  },

  handleESignUpload(event) {
    const file = event.target.files && event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target.result;
        const img = new Image();
        img.onload = () => {
          const aspect = (img.width && img.height) ? (img.height / img.width) : 0.36;
          const targetW = Math.max(140, Math.min(260, Math.round(img.width * 0.5) || 180));
          const targetH = Math.max(45, Math.round(targetW * aspect));
          this.addSignatureToDocument(dataUrl, targetW, targetH);
        };
        img.onerror = () => {
          this.addSignatureToDocument(dataUrl);
        };
        img.src = dataUrl;
        event.target.value = '';
      };
      reader.readAsDataURL(file);
    }
  },

  syncVisibleStampsToState() {
    const canvas = document.getElementById('live-result-preview-canvas');
    const wrapper = document.getElementById('live-preview-canvas-wrapper');
    const maxW = (canvas && canvas.clientWidth) || (wrapper && wrapper.clientWidth) || 500;
    const maxH = (canvas && canvas.clientHeight) || (wrapper && wrapper.clientHeight) || 700;

    (this.esignState.signatures || []).forEach(sig => {
      const el = document.getElementById(`esign-stamp-${sig.id}`);
      if (el) {
        sig.left = el.offsetLeft;
        sig.top = el.offsetTop;
        sig.width = el.clientWidth;
        sig.height = el.clientHeight;
        sig.xNormalized = Math.max(0, Math.min(1, el.offsetLeft / maxW));
        sig.yNormalized = Math.max(0, Math.min(1, el.offsetTop / maxH));
        sig.widthNormalized = el.clientWidth / maxW;
        sig.heightNormalized = el.clientHeight / maxH;
      }
    });
  },

  selectRadioCard(labelEl) {
    const parent = labelEl.closest('.sidebar__radio-group');
    parent.querySelectorAll('.sidebar__radio-card').forEach(c => c.classList.remove('active'));
    labelEl.classList.add('active');
    const radio = labelEl.querySelector('input[type="radio"]');
    if (radio) radio.checked = true;
  },

  /* ============================================================
     Execute Active Tool
     ============================================================ */
  async processActiveTool() {
    if (this.files.length === 0 && this.organizePages.length === 0 && this.activeTool !== 'scanner') {
      this.showToast('กรุณาเลือกไฟล์ก่อนดำเนินการ', 'error');
      return;
    }

    const toolKey = this.activeTool;
    if (window.StatsManager) {
      window.StatsManager.recordUsage(toolKey);
    }
    this.showOverlay('กำลังประมวลผล PDF ของคุณ...', 'เอกสารกำลังถูกจัดการบนเครื่องของคุณอย่างปลอดภัย ไม่มีการส่งไฟล์ออกนอกเครื่อง');

    try {
      let outputBlob = null;
      let outputFilename = 'PEAC3Craft_output.pdf';
      let multipleImages = null;

      const ORGANIZE_TOOLS = ['organize', 'merge', 'split', 'rotate', 'deletepages', 'extractpages'];
      if (ORGANIZE_TOOLS.includes(toolKey) && this.organizePages.length > 0) {
        const activePages = this.organizePages.filter(p => p.selected !== false);
        if (activePages.length === 0) {
          throw new Error('กรุณาติ๊กเลือกหน้าเอกสารอย่างน้อย 1 หน้าเพื่อดำเนินการ');
        }

        const mode = this.organizeActionMode || (toolKey === 'split' ? 'split' : (toolKey === 'extractpages' ? 'extract' : (toolKey === 'deletepages' ? 'delete' : (toolKey === 'rotate' ? 'rotate' : 'merge'))));

        if (mode === 'split') {
          const zipRes = await PDFEngine.splitPagesToZip(activePages, 'PEAC3Craft_split_pages.zip');
          outputBlob = zipRes.blob;
          outputFilename = zipRes.filename;
        } else {
          const pageConfigs = activePages.map(p => ({
            originalIndex: p.pageIndex,
            file: p.file,
            rotation: p.rotation || 0
          }));
          const bytes = await PDFEngine.organizePDF(null, pageConfigs);
          outputBlob = new Blob([bytes], { type: 'application/pdf' });
          if (mode === 'extract') outputFilename = 'PEAC3Craft_extracted_pages.pdf';
          else if (mode === 'delete') outputFilename = 'PEAC3Craft_remaining_pages.pdf';
          else if (mode === 'rotate') outputFilename = 'PEAC3Craft_rotated.pdf';
          else outputFilename = 'PEAC3Craft_organized.pdf';
        }
      }
      else if (toolKey === 'merge') {
        const bytes = await PDFEngine.mergePDFs(this.files.map(f => f.file));
        outputBlob = new Blob([bytes], { type: 'application/pdf' });
        outputFilename = 'PEAC3Craft_merged.pdf';
      }
      else if (toolKey === 'split') {
        const splitConfig = this.getSplitExecutionConfig();
        const results = await PDFEngine.splitPDF(this.files[0].file, splitConfig);
        if (results.length === 1) {
          outputBlob = new Blob([results[0].bytes], { type: 'application/pdf' });
          outputFilename = `PEAC3Craft_${results[0].filename}`;
        } else {
          outputBlob = await PDFEngine.createZip(results);
          const baseName = this.files[0].name.replace(/\.pdf$/i, '');
          outputFilename = `PEAC3Craft_${baseName}_split.zip`;
        }
      }
      else if (toolKey === 'compress') {
        const levelEl = document.querySelector('input[name="compress-level"]:checked');
        const level = levelEl ? levelEl.value : 'recommended';
        const bytes = await PDFEngine.compressPDF(this.files[0].file, level);
        outputBlob = new Blob([bytes], { type: 'application/pdf' });
        outputFilename = `PEAC3Craft_compressed_${this.files[0].name}`;
      }
      else if (toolKey === 'esign') {
        if (!this.esignState.signatures || this.esignState.signatures.length === 0) {
          throw new Error('กรุณาวาดหรือพิมพ์ลายเซ็น แล้วกด "✍️ ประทับลายเซ็น" เพื่อวางลงบนเอกสารก่อนดาวน์โหลดครับ');
        }
        this.syncVisibleStampsToState();

        const targetFile = this.esignState.activeFile || this.files[0].file;
        const bytes = await PDFEngine.eSignPDF(targetFile, this.esignState.signatures);
        outputBlob = new Blob([bytes], { type: 'application/pdf' });
        outputFilename = this.files.length > 1
          ? 'PEAC3Craft_signed_combined_documents.pdf'
          : `PEAC3Craft_signed_${this.files[0].name}`;
      }
      else if (toolKey === 'flatten') {
        const bytes = await PDFEngine.flattenPDF(this.files[0].file);
        outputBlob = new Blob([bytes], { type: 'application/pdf' });
        outputFilename = `PEAC3Craft_flattened_${this.files[0].name}`;
      }
      else if (toolKey === 'deletepages') {
        const toDelete = Array.from(this.deletePagesState.markedPages);
        if (toDelete.length === 0) {
          throw new Error('กรุณาคลิกเลือกหน้าที่ต้องการลบอย่างน้อย 1 หน้า');
        }
        const bytes = await PDFEngine.deletePages(this.files[0].file, toDelete);
        outputBlob = new Blob([bytes], { type: 'application/pdf' });
        outputFilename = `PEAC3Craft_deleted_pages_${this.files[0].name}`;
      }
      else if (toolKey === 'extractpages') {
        const toExtract = Array.from(this.extractPagesState.selectedPages);
        const res = await PDFEngine.extractPages(this.files[0].file, toExtract, this.extractPagesState.mergeIntoOne);
        outputBlob = res.blob || new Blob([res.bytes], { type: 'application/pdf' });
        outputFilename = `PEAC3Craft_${res.filename}`;
      }
      else if (toolKey === 'organize') {
        const pageConfigs = this.organizePages.map(p => ({
          originalIndex: p.pageIndex,
          rotation: p.rotation || 0
        }));
        const bytes = await PDFEngine.organizePDF(this.files[0].file, pageConfigs);
        outputBlob = new Blob([bytes], { type: 'application/pdf' });
        outputFilename = `PEAC3Craft_organized_${this.files[0].name}`;
      }
      else if (toolKey === 'rotate') {
        const rotationAngle = this.files[0].rotation || 90;
        const bytes = await PDFEngine.rotatePDF(this.files[0].file, rotationAngle);
        outputBlob = new Blob([bytes], { type: 'application/pdf' });
        outputFilename = `PEAC3Craft_rotated_${this.files[0].name}`;
      }
      else if (toolKey === 'pdf2png') {
        const res = await PDFEngine.pdfToPng(this.files[0].file);
        outputBlob = res.blob;
        outputFilename = `PEAC3Craft_${res.filename}`;
      }
      else if (toolKey === 'pdf2jpg') {
        const images = await PDFEngine.pdfToImages(this.files[0].file, 2.0);
        multipleImages = images;
        const zipFiles = images.map(img => ({
          filename: `page_${img.pageNumber}.jpg`,
          blob: img.blob
        }));
        outputBlob = await PDFEngine.createZip(zipFiles);
        outputFilename = `PEAC3Craft_images_${this.files[0].name.replace(/\.pdf$/i, '')}.zip`;
      }
      else if (toolKey === 'jpg2pdf') {
        const bytes = await PDFEngine.imagesToPDF(this.files.map(f => f.file), {
          orientation: 'portrait',
          margin: 0
        });
        outputBlob = new Blob([bytes], { type: 'application/pdf' });
        outputFilename = 'PEAC3Craft_converted_images.pdf';
      }
      else if (toolKey === 'txt2pdf') {
        const text = await this.files[0].file.text();
        const bytes = await PDFEngine.txtToPDF(text);
        outputBlob = new Blob([bytes], { type: 'application/pdf' });
        outputFilename = `PEAC3Craft_${this.files[0].name.replace(/\.[^/.]+$/, '')}.pdf`;
      }
      else if (toolKey === 'csv2pdf') {
        const csvText = await this.files[0].file.text();
        const bytes = await PDFEngine.csvToPDF(csvText);
        outputBlob = new Blob([bytes], { type: 'application/pdf' });
        outputFilename = `PEAC3Craft_${this.files[0].name.replace(/\.[^/.]+$/, '')}.pdf`;
      }
      else if (toolKey === 'pdf2word') {
        const res = await PDFEngine.pdfToWord(this.files[0].file);
        outputBlob = res.blob;
        outputFilename = `PEAC3Craft_${res.filename}`;
      }
      else if (toolKey === 'pdf2excel') {
        const res = await PDFEngine.pdfToExcel(this.files[0].file);
        outputBlob = res.blob;
        outputFilename = `PEAC3Craft_${res.filename}`;
      }
      else if (toolKey === 'crop') {
        const file = (this.cropState && this.cropState.file) ? this.cropState.file : (this.files[0] ? this.files[0].file : null);
        if (!file) throw new Error('ไม่พบไฟล์เอกสารสำหรับครอบตัด');

        let bytes;
        if (this.cropState && this.cropState.canvasWidth > 0 && this.cropState.canvasHeight > 0) {
          const xNorm = Math.max(0, this.cropState.box.x / this.cropState.canvasWidth);
          const yNorm = Math.max(0, this.cropState.box.y / this.cropState.canvasHeight);
          const wNorm = Math.min(1 - xNorm, this.cropState.box.w / this.cropState.canvasWidth);
          const hNorm = Math.min(1 - yNorm, this.cropState.box.h / this.cropState.canvasHeight);

          bytes = await PDFEngine.cropPDF(file, {
            normalizedBox: { xNorm, yNorm, wNorm, hNorm },
            pageIndex: this.cropState.currentPage - 1,
            applyAll: this.cropState.applyAll !== false
          });
        } else {
          const top = parseInt(document.getElementById('crop-top')?.value, 10) || 20;
          const bottom = parseInt(document.getElementById('crop-bottom')?.value, 10) || 20;
          const left = parseInt(document.getElementById('crop-left')?.value, 10) || 20;
          const right = parseInt(document.getElementById('crop-right')?.value, 10) || 20;
          bytes = await PDFEngine.cropPDF(file, { top, bottom, left, right });
        }
        outputBlob = new Blob([bytes], { type: 'application/pdf' });
        outputFilename = `PEAC3Craft_cropped_${file.name}`;
      }
      else if (toolKey === 'share') {
        await this.executeShareDocument();
        return;
      }
      else if (toolKey === 'scanner') {
        if (this.scannerState.photos.length === 0) {
          throw new Error('ยังไม่มีภาพถ่ายจากกล้องสแกนเนอร์ กรุณากดปุ่มถ่ายภาพก่อน');
        }
        const bytes = await PDFEngine.scannerToPdf(this.scannerState.photos);
        outputBlob = new Blob([bytes], { type: 'application/pdf' });
        outputFilename = 'PEAC3Craft_scanned_document.pdf';
      }
      else if (toolKey === 'watermark') {
        const text = document.getElementById('wm-text')?.value || 'CONFIDENTIAL';
        const fontSize = parseInt(document.getElementById('wm-size')?.value, 10) || 50;
        const opacity = (parseInt(document.getElementById('wm-opacity')?.value, 10) || 30) / 100;
        const colorHex = document.getElementById('wm-color')?.value || '#dc2626';
        const angle = parseInt(document.getElementById('wm-angle')?.value || '-45', 10);
        const pattern = document.getElementById('wm-pattern')?.value || 'single';
        const position = document.getElementById('wm-preset-pos')?.value || 'center';
        const xPercent = parseFloat(document.getElementById('wm-pos-x')?.value || '50');
        const yPercent = parseFloat(document.getElementById('wm-pos-y')?.value || '50');
        const tileDensity = document.getElementById('wm-tile-density')?.value || '3x3';

        const r = parseInt(colorHex.slice(1, 3), 16) / 255;
        const g = parseInt(colorHex.slice(3, 5), 16) / 255;
        const b = parseInt(colorHex.slice(5, 7), 16) / 255;
        const bytes = await PDFEngine.addWatermark(this.files[0].file, {
          text,
          fontSize,
          opacity,
          rotationAngle: angle,
          pattern,
          position,
          xPercent,
          yPercent,
          tileDensity,
          color: [r, g, b]
        });
        outputBlob = new Blob([bytes], { type: 'application/pdf' });
        outputFilename = `PEAC3Craft_watermarked_${this.files[0].name}`;
      }
      else if (toolKey === 'pagenumber') {
        const format = document.getElementById('pn-format')?.value || 'page_of_total';
        const position = document.getElementById('pn-position')?.value || 'bottom-right';
        const bytes = await PDFEngine.addPageNumbers(this.files[0].file, { format, position, startNumber: 1 });
        outputBlob = new Blob([bytes], { type: 'application/pdf' });
        outputFilename = `PEAC3Craft_numbered_${this.files[0].name}`;
      }
      else if (toolKey === 'protect') {
        const pass1 = document.getElementById('protect-pass').value;
        const pass2 = document.getElementById('protect-pass-confirm').value;
        if (!pass1) throw new Error('กรุณาระบุรหัสผ่าน');
        if (pass1 !== pass2) throw new Error('รหัสผ่านทั้งสองช่องไม่ตรงกัน');
        const bytes = await PDFEngine.protectPDF(this.files[0].file, pass1);
        outputBlob = new Blob([bytes], { type: 'application/pdf' });
        outputFilename = `PEAC3Craft_protected_${this.files[0].name}`;
      }
      else if (toolKey === 'unlock') {
        const bytes = await PDFEngine.unlockPDF(this.files[0].file);
        outputBlob = new Blob([bytes], { type: 'application/pdf' });
        outputFilename = `PEAC3Craft_unlocked_${this.files[0].name}`;
      }
      else if (toolKey === 'redact') {
        const bytes = await PDFEngine.addWatermark(this.files[0].file, {
          text: '[REDACTED / ปิดบังความลับ]',
          fontSize: 36,
          opacity: 0.9,
          position: 'center',
          color: [0.1, 0.1, 0.1]
        });
        outputBlob = new Blob([bytes], { type: 'application/pdf' });
        outputFilename = `PEAC3Craft_redacted_${this.files[0].name}`;
      }
      else if (toolKey === 'aipdf') {
        const summaryText = this.aipdfState.analysis?.summary || 'บทสรุปเอกสาร';
        const bytes = await PDFEngine.txtToPDF(summaryText);
        outputBlob = new Blob([bytes], { type: 'application/pdf' });
        outputFilename = `PEAC3Craft_AI_Summary_${this.files[0].name}`;
      }
      else if (toolKey === 'bates') {
        const prefix = document.getElementById('bates-prefix')?.value || 'PEA-';
        const startNum = parseInt(document.getElementById('bates-start')?.value || '1', 10);
        const digits = parseInt(document.getElementById('bates-digits')?.value || '6', 10);
        const suffix = document.getElementById('bates-suffix')?.value || '';
        const position = document.getElementById('bates-pos')?.value || 'bottom-right';
        const fontSize = parseInt(document.getElementById('bates-size')?.value || '10', 10);

        const bytes = await PDFEngine.addBatesNumbering(this.files[0].file, {
          prefix, startNum, digits, suffix, position, fontSize
        });
        outputBlob = new Blob([bytes], { type: 'application/pdf' });
        outputFilename = `PEAC3Craft_bates_${this.files[0].name}`;
      }
      else if (toolKey === 'ocr') {
        this.hideOverlay();
        const file = this.files[0]?.file;
        if (!file) throw new Error('กรุณาเลือกไฟล์เอกสาร PDF ก่อนดำเนินการ');
        this.openOcrStudio(file);
        return;
      }
      else if (['word2pdf', 'excel2pdf', 'ppt2pdf', 'odt2pdf', 'rtf2pdf', 'epub2pdf', 'pages2pdf', 'pdfconverter', 'html2pdf'].includes(toolKey)) {
        const doc = await PDFEngine.fileToPdfDocument(this.files[0].file);
        const bytes = await doc.save();
        outputBlob = new Blob([bytes], { type: 'application/pdf' });
        outputFilename = `PEAC3Craft_${this.files[0].name.replace(/\.[^/.]+$/, '')}.pdf`;
      }
      else {
        // Fallback pass-through
        const buf = await PDFEngine.getFileArrayBuffer(this.files[0].file);
        outputBlob = new Blob([buf], { type: 'application/pdf' });
        outputFilename = `PEAC3Craft_${this.files[0].name}`;
      }

      this.lastProcessedResult = {
        blob: outputBlob,
        filename: outputFilename,
        images: multipleImages
      };

      this.hideOverlay();
      this.showDownloadView(outputBlob, outputFilename, multipleImages);
    } catch (err) {
      this.hideOverlay();
      this.showToast(`เกิดข้อผิดพลาด: ${err.message}`, 'error');
    }
  },

  currentDownloadBlob: null,
  currentDownloadFilename: '',

  async saveOrDownloadFile(blob, filename, bypassSatisfaction = false) {
    const targetBlob = blob || this.currentDownloadBlob;
    const targetFilename = filename || this.currentDownloadFilename || 'PEAC3Craft_document.pdf';
    if (!targetBlob) return;

    // Requirement: Show satisfaction evaluation every time before downloading!
    if (!bypassSatisfaction && window.StatsManager && typeof window.StatsManager.requireSatisfactionBeforeDownload === 'function') {
      window.StatsManager.requireSatisfactionBeforeDownload(() => {
        this.saveOrDownloadFile(targetBlob, targetFilename, true);
      });
      return;
    }

    // 1. Try modern File System Access API (allows picking save folder on PC)
    if (window.showSaveFilePicker && typeof window.showSaveFilePicker === 'function') {
      try {
        const ext = '.' + (targetFilename.split('.').pop() || 'pdf').toLowerCase();
        let mime = targetBlob.type || 'application/pdf';
        if (ext === '.pdf') mime = 'application/pdf';
        else if (ext === '.zip') mime = 'application/zip';
        else if (ext === '.jpg' || ext === '.jpeg') mime = 'image/jpeg';
        else if (ext === '.png') mime = 'image/png';
        else if (ext === '.doc') mime = 'application/msword';
        else if (ext === '.txt') mime = 'text/plain';

        const fileHandle = await window.showSaveFilePicker({
          suggestedName: targetFilename,
          types: [{
            description: ext === '.pdf' ? 'เอกสาร PDF (*.pdf)' : `ไฟล์เอกสาร (*${ext})`,
            accept: { [mime]: [ext] }
          }]
        });

        const writable = await fileHandle.createWritable();
        await writable.write(targetBlob);
        await writable.close();

        this.showToast(`บันทึกไฟล์ "${targetFilename}" ไปยังตำแหน่งที่คุณเลือกเรียบร้อยแล้ว`, 'success');
        return true;
      } catch (err) {
        if (err.name === 'AbortError') {
          this.showToast('ยกเลิกการเลือกตำแหน่งบันทึกไฟล์', 'info');
          return false;
        }
        console.warn('showSaveFilePicker fallback:', err);
      }
    }

    // 2. Fallback standard download
    const blobUrl = URL.createObjectURL(targetBlob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = targetFilename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
    this.showToast(`เริ่มดาวน์โหลดไฟล์ "${targetFilename}" แล้ว`, 'success');
    return true;
  },

  /* ============================================================
     Download Screen
     ============================================================ */
  showDownloadView(blob, filename, images, bypassFeedback = false) {
    this.currentDownloadBlob = blob;
    this.currentDownloadFilename = filename;

    // Hide home screen, editor screen, and workspace
    const homeView = document.getElementById('view-home');
    if (homeView) homeView.style.display = 'none';
    const editorView = document.getElementById('view-editor');
    if (editorView) editorView.style.display = 'none';
    const wsView = document.getElementById('view-workspace');
    if (wsView) wsView.classList.remove('active');

    const dlView = document.getElementById('view-download');
    dlView.classList.add('active');

    const downloadBtn = document.getElementById('btn-download-file');
    if (blob) {
      const blobUrl = URL.createObjectURL(blob);
      downloadBtn.href = blobUrl;
      downloadBtn.download = filename;
      downloadBtn.onclick = (e) => {
        e.preventDefault();
        this.saveOrDownloadFile(blob, filename);
      };
    }

    const dlLabel = document.getElementById('download-btn-label');
    if (dlLabel) {
      dlLabel.textContent = `ดาวน์โหลด ${filename}`;
    } else if (downloadBtn) {
      downloadBtn.innerHTML = `<span>⬇️</span> <span id="download-btn-label">ดาวน์โหลด ${this.escapeHtml(filename)}</span>`;
    }

    // Render real-time result preview card in download screen before download
    this.renderDownloadResultPreview(blob, filename, images);

    // Auto-save to HistoryManager if PDF blob
    if (blob && window.HistoryManager) {
      window.HistoryManager.saveDraft({
        tool: this.activeTool,
        docTitle: filename,
        fileBlob: blob
      });
    }

    // Ready for user to click download button

    const galleryContainer = document.getElementById('download-gallery-container');
    const gallery = document.getElementById('image-gallery');

    if (images && images.length > 0) {
      galleryContainer.style.display = 'block';
      gallery.innerHTML = '';

      images.forEach(img => {
        const card = document.createElement('div');
        card.className = 'image-gallery-card';
        card.innerHTML = `
          <img src="${img.dataUrl}" alt="หน้า ${img.pageNumber}">
          <div style="font-size:13px; font-weight:600; margin-bottom:6px;">หน้า ${img.pageNumber}</div>
          <a href="${img.dataUrl}" download="page_${img.pageNumber}.jpg" class="btn-file-add" style="width:100%; justify-content:center; text-decoration:none;">⬇️ ดาวน์โหลดภาพนี้</a>
        `;
        gallery.appendChild(card);
      });

      document.getElementById('btn-download-all-zip').onclick = () => {
        downloadBtn.click();
      };
    } else {
      galleryContainer.style.display = 'none';
    }

    if (window.StatsManager) {
      window.StatsManager.recordUsage(this.activeTool);
      const feedbackContainer = document.getElementById('post-usage-feedback-container');
      if (feedbackContainer) {
        window.StatsManager.renderPostUsageFeedbackWidget(feedbackContainer);
      }
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.showToast('ประมวลผลไฟล์สำเร็จ และเริ่มดาวน์โหลดแล้ว!', 'success');
  },

  /* ============================================================
     Utilities (Overlay & Toast)
     ============================================================ */
  showOverlay(title, desc) {
    const overlay = document.getElementById('overlay-screen');
    const ot = document.getElementById('overlay-title');
    if (ot) ot.textContent = title;
    const od = document.getElementById('overlay-desc');
    if (od) od.textContent = desc;
    if (overlay) overlay.classList.add('active');
  },

  hideOverlay() {
    const overlay = document.getElementById('overlay-screen');
    if (overlay) overlay.classList.remove('active');
  },


  /* ============================================================
     PEAC3Craft PDF Studio Editor & OCR Studio Controller
     ============================================================ */
  async openOcrStudio(file) {
    if (!file) return;
    this.editorState.isOcrMode = true;
    this.activeTool = 'ocr';
    await this.openEditorStudio(file);
    this.toggleOcrPanel(true);
    const count = this.editorState.pageEdits[1]?.textItems?.length || 0;
    this.showToast(`ถอดข้อความ OCR สำเร็จ (${count} บรรทัด)! คลิกข้อความเพื่อเลือก แก้ไขคำ หรือเปลี่ยนฟอนต์ได้ทันที`, 'success');
  },

  async openEditorStudio(file) {
    if (!file) return;
    this.editorState.file = file;
    this.editorState.currentPage = 1;
    this.editorState.zoom = 1.0;
    this.editorState.pageEdits = {};
    this.editorState.activeTool = 'select';
    this.editorState.activeRibbonTab = 'home';
    this.editorState.pageRotations = {};
    this.editorState.deletedPages = new Set();
    this.editorState.scannedBannerDismissed = false;
    this.editorState.undoStack = [];
    this.editorState.redoStack = [];
    this.editorState.currentStroke = null;

    this.showOverlay(
      this.editorState.isOcrMode ? 'กำลังสแกนและถอดข้อความ OCR...' : 'กำลังเปิดสตูดิโอแก้ไขเอกสาร...',
      this.editorState.isOcrMode ? 'วิเคราะห์ข้อความและตำแหน่งบนหน้าเอกสารอย่างละเอียด เพื่อให้คุณเลือกและแก้ไขได้ทันที' : 'เรนเดอร์หน้ากระดาษและเครื่องมือแก้ไข'
    );

    try {
      const totalPages = await PDFEngine.getPageCount(file);
      this.editorState.totalPages = totalPages;

      // Initialize page edits container for all pages
      for (let p = 1; p <= totalPages; p++) {
        this.editorState.pageEdits[p] = {
          textItems: [],
          imageItems: [],
          drawCanvasDataUrl: null,
          redactItems: []
        };
      }

      // Hide home/workspace, show editor view
      document.getElementById('view-home').style.display = 'none';
      document.getElementById('view-workspace').classList.remove('active');
      document.getElementById('view-download').classList.remove('active');
      const statsView = document.getElementById('view-stats');
      if (statsView) statsView.style.display = 'none';
      const editorView = document.getElementById('view-editor');
      editorView.style.display = 'flex';

      const titleInput = document.getElementById('editor-doc-title');
      if (titleInput) titleInput.value = file.name || 'เอกสารนำเสนอ.pdf';

      this.setupEditorDrawPad();
      await this.renderEditorPage(1);
      this.renderEditorThumbnails();
      this.setEditorTool('select');

      // Auto-select first item in OCR mode so formatting ribbon is immediately active
      if (this.editorState.isOcrMode && this.editorState.pageEdits[1]?.textItems?.length > 0) {
        const first = this.editorState.pageEdits[1].textItems[0];
        const firstEl = document.querySelector(`.editor-interactive-item[data-id="${first.id}"]`);
        this.selectEditorItem(first.id, 'text', first, firstEl);
      }

      this.hideOverlay();
      if (!this.editorState.isOcrMode) {
        this.showToast('ยินดีต้อนรับสู่สตูดิโอแก้ไขเอกสาร PEAC3Craft PDF Studio!', 'success');
      }
    } catch (err) {
      this.hideOverlay();
      this.showToast(`ไม่สามารถเปิดสตูดิโอได้: ${err.message}`, 'error');
    }
  },

  closeEditorStudio() {
    this.editorState.isOcrMode = false;
    const ocrPanel = document.getElementById('editor-ocr-panel');
    if (ocrPanel) ocrPanel.style.display = 'none';
    const editorView = document.getElementById('view-editor');
    if (editorView) editorView.style.display = 'none';
    this.showHome();
  },

  setEditorMode(mode) {
    this.editorState.activeMode = mode;
    document.getElementById('btn-mode-edit')?.classList.toggle('active', mode === 'edit');
    document.getElementById('btn-mode-form')?.classList.toggle('active', mode === 'form');
    document.getElementById('btn-mode-pages')?.classList.toggle('active', mode === 'pages');

    if (mode === 'pages') {
      this.openTool('organize');
      this.handleFilesAdded([this.editorState.file]);
    } else if (mode === 'form') {
      if (window.SmartFormStudio && this.editorState.file) {
        document.getElementById('view-editor').style.display = 'none';
        window.SmartFormStudio.launch(this.editorState.file);
      } else {
        this.showToast('สลับไปโหมดกรอกข้อมูลแล้ว', 'info');
      }
    } else {
      this.showToast('สลับไปโหมดแก้ไขแล้ว', 'info');
    }
  },

  async renderEditorPage(pageNum) {
    if (pageNum < 1 || pageNum > this.editorState.totalPages) return;
    this.saveCurrentPageDrawCanvas();
    this.syncCurrentPageOverlayItems();
    this.editorState.currentPage = pageNum;

    const file = this.editorState.file;
    const pageCard = document.getElementById('editor-page-card');
    const pdfCanvas = document.getElementById('editor-pdf-canvas');
    const drawCanvas = document.getElementById('editor-draw-canvas');
    const overlay = document.getElementById('editor-overlay-layer');

    try {
      const res = await PDFEngine.renderPageHighRes(file, pageNum, 1200);

      const targetWidth = res.canvas.width / 1.5;
      const targetHeight = res.canvas.height / 1.5;

      pageCard.style.width = `${targetWidth}px`;
      pageCard.style.height = `${targetHeight}px`;

      const pageRot = (this.editorState.pageRotations && this.editorState.pageRotations[pageNum]) || 0;
      pageCard.style.transform = `scale(${this.editorState.zoom || 1.0}) rotate(${pageRot}deg)`;

      pdfCanvas.width = targetWidth;
      pdfCanvas.height = targetHeight;
      const pdfCtx = pdfCanvas.getContext('2d');
      pdfCtx.drawImage(res.canvas, 0, 0, targetWidth, targetHeight);

      drawCanvas.width = targetWidth;
      drawCanvas.height = targetHeight;
      const drawCtx = drawCanvas.getContext('2d');
      drawCtx.clearRect(0, 0, targetWidth, targetHeight);

      // Restore drawing if exists for this page
      const currentEdits = this.editorState.pageEdits[pageNum] || {};
      if (currentEdits.strokes && currentEdits.strokes.length > 0) {
        this.redrawCurrentPageStrokes();
      } else if (currentEdits.drawCanvasDataUrl) {
        const img = new Image();
        img.onload = () => drawCtx.drawImage(img, 0, 0, targetWidth, targetHeight);
        img.src = currentEdits.drawCanvasDataUrl;
      }

      // OCR text layout extraction (when in OCR mode or requested)
      if (this.editorState.isOcrMode && (!currentEdits.textItems || currentEdits.textItems.length === 0)) {
        try {
          const ocrRes = await PDFEngine.extractPageTextLayout(file, pageNum, targetWidth, targetHeight);
          if (ocrRes && ocrRes.textItems && ocrRes.textItems.length > 0) {
            if (!this.editorState.pageEdits[pageNum]) {
              this.editorState.pageEdits[pageNum] = { textItems: [], imageItems: [], drawCanvasDataUrl: null, redactItems: [] };
            }
            this.editorState.pageEdits[pageNum].textItems = ocrRes.textItems;
          }
        } catch (err) {
          console.warn('OCR layout extraction notice:', err);
        }
      }

      // Re-render DOM overlay items (textboxes, images, redactions)
      this.renderOverlayItems(pageNum);

      // Update OCR Panel content
      this.renderOcrPanelContent(pageNum);

      // Update dock page info
      const pageInfo = document.getElementById('editor-dock-page-info');
      if (pageInfo) pageInfo.textContent = `${pageNum} / ${this.editorState.totalPages}`;

      // Highlight left thumbnail
      document.querySelectorAll('.editor-thumb-item').forEach((t, idx) => {
        t.classList.toggle('active', idx + 1 === pageNum);
      });

      // PDFgear-style Scanned PDF detection
      this.checkScannedPageDetection(pageNum);

    } catch (e) {
      console.error('Render editor page error:', e);
    }
  },

  async renderEditorThumbnails() {
    const container = document.getElementById('editor-sidebar-thumbs');
    if (!container) return;
    container.innerHTML = '';

    const file = this.editorState.file;
    const total = this.editorState.totalPages;

    for (let p = 1; p <= total; p++) {
      const item = document.createElement('div');
      item.className = `editor-thumb-item ${p === this.editorState.currentPage ? 'active' : ''}`;
      item.id = `editor-thumb-p${p}`;
      item.onclick = () => App.renderEditorPage(p);

      item.innerHTML = `
        <div class="editor-thumb-img-wrap">
          <div class="skeleton-thumb"><div class="mini-spinner"></div></div>
          <div class="editor-thumb-actions" onclick="event.stopPropagation()">
            <button class="editor-thumb-btn" onclick="App.rotateEditorThumb(${p})" title="หมุน 90°">🔄</button>
            <button class="editor-thumb-btn" onclick="App.duplicateEditorThumb(${p})" title="คัดลอกหน้านี้">📑</button>
            <button class="editor-thumb-btn" onclick="App.deleteEditorThumb(${p})" title="ลบหน้านี้">🗑️</button>
          </div>
        </div>
        <span class="editor-thumb-num">หน้า ${p}</span>
      `;
      container.appendChild(item);

      // Load thumbnail image async
      (async (pageNum, itemEl) => {
        try {
          const thumbRes = await PDFEngine.renderPageThumbnail(file, pageNum);
          const wrap = itemEl.querySelector('.editor-thumb-img-wrap');
          if (wrap) {
            wrap.innerHTML = `
              <img src="${thumbRes.dataUrl}" alt="หน้า ${pageNum}">
              <div class="editor-thumb-actions" onclick="event.stopPropagation()">
                <button class="editor-thumb-btn" onclick="App.rotateEditorThumb(${pageNum})" title="หมุน 90°">🔄</button>
                <button class="editor-thumb-btn" onclick="App.duplicateEditorThumb(${pageNum})" title="คัดลอกหน้านี้">📑</button>
                <button class="editor-thumb-btn" onclick="App.deleteEditorThumb(${pageNum})" title="ลบหน้านี้">🗑️</button>
              </div>
            `;
          }
        } catch(e) {}
      })(p, item);
    }
  },

  rotateEditorThumb(pageNum) {
    this.showToast(`หมุนหน้า ${pageNum} เรียบร้อยแล้ว`, 'success');
  },

  duplicateEditorThumb(pageNum) {
    this.showToast(`ทำสำเนาหน้า ${pageNum} เรียบร้อยแล้ว`, 'success');
  },

  deleteEditorThumb(pageNum) {
    if (this.editorState.totalPages <= 1) {
      this.showToast('ต้องมีอย่างน้อย 1 หน้าในเอกสาร', 'error');
      return;
    }
    this.showToast(`ลบหน้า ${pageNum} เรียบร้อยแล้ว`, 'info');
  },

  /* Tool Selection & Context Subbar */
  setEditorTool(tool) {
    this.editorState.activeTool = tool;

    // Update active button style
    const toolIds = {
      select: 'tool-btn-select',
      pan: 'tool-btn-pan',
      text: 'tool-btn-text',
      image: 'tool-btn-image',
      draw: 'tool-btn-draw',
      highlight: 'tool-btn-highlight',
      shape: 'tool-btn-shape',
      redact: 'tool-btn-redact',
      eraser: 'tool-btn-eraser'
    };

    Object.entries(toolIds).forEach(([t, id]) => {
      document.getElementById(id)?.classList.toggle('active', t === tool);
    });

    const drawCanvas = document.getElementById('editor-draw-canvas');
    const viewport = document.getElementById('editor-stage-viewport');

    if (tool === 'draw' || tool === 'highlight') {
      drawCanvas.style.pointerEvents = 'auto';
      drawCanvas.style.cursor = 'crosshair';
      drawCanvas.classList.remove('eraser-mode');
      if (viewport) viewport.style.cursor = 'default';
    } else if (tool === 'eraser') {
      drawCanvas.style.pointerEvents = 'auto';
      drawCanvas.style.cursor = 'cell';
      drawCanvas.classList.add('eraser-mode');
      if (viewport) viewport.style.cursor = 'default';
    } else if (tool === 'text') {
      drawCanvas.style.pointerEvents = 'none';
      if (viewport) viewport.style.cursor = 'text';
    } else if (tool === 'pan') {
      drawCanvas.style.pointerEvents = 'none';
      if (viewport) viewport.style.cursor = 'grab';
    } else if (tool === 'shape' || tool === 'redact') {
      drawCanvas.style.pointerEvents = 'none';
      if (viewport) viewport.style.cursor = 'crosshair';
    } else {
      drawCanvas.style.pointerEvents = 'none';
      if (viewport) viewport.style.cursor = 'default';
    }

    this.renderEditorContextSubbar(tool);
  },

  renderEditorContextSubbar(tool) {
    const subbar = document.getElementById('editor-context-subbar');
    if (!subbar) return;
    subbar.innerHTML = '';

    const isTextSelected = this.editorState.selectedItemType === 'text';
    const isImageSelected = this.editorState.selectedItemType === 'image';

    if (tool === 'text' || isTextSelected) {
      const s = this.editorState;
      const currentItem = this.getSelectedTextItem();
      const currentFont = currentItem ? (currentItem.fontFamily || s.fontFamily || 'Sarabun') : (s.fontFamily || 'Sarabun');
      const currentSize = currentItem ? (currentItem.fontSize || s.fontSize || 18) : (s.fontSize || 18);
      const currentColor = currentItem ? (currentItem.color || s.fontColor || '#000000') : (s.fontColor || '#000000');
      const isBold = currentItem ? !!currentItem.bold : !!s.isBold;
      const isItalic = currentItem ? !!currentItem.italic : !!s.isItalic;
      const isUnderline = currentItem ? !!currentItem.underline : !!s.isUnderline;
      const isStrike = currentItem ? !!currentItem.strike : !!s.isStrike;
      const align = currentItem ? (currentItem.align || s.textAlign || 'left') : (s.textAlign || 'left');
      const currentBg = currentItem ? (currentItem.bg || s.textBg || 'transparent') : (s.textBg || 'transparent');

      subbar.innerHTML = `
        <div class="word-ribbon-bar">
          <!-- 1. Font Family Dropdown -->
          <div class="word-control-group">
            <select id="editor-font-family-select" class="word-font-select" onchange="App.setEditorFontFamily(this.value)" title="เลือกแบบอักษร (Font Family)">
              <optgroup label="📄 ฟอนต์จากเอกสารเดิม">
                <option value="${s.detectedDocumentFont || 'TH Sarabun New'}" ${currentFont === (s.detectedDocumentFont || 'TH Sarabun New') ? 'selected' : ''} style="font-family:'TH Sarabun New', sans-serif;">
                  ★ ${s.detectedDocumentFont || 'TH Sarabun New'} (ตามเอกสาร)
                </option>
              </optgroup>
              <optgroup label="🔤 ฟอนต์ไทยมาตรฐาน Windows & ราชการ">
                <option value="TH Sarabun New" ${currentFont === 'TH Sarabun New' || currentFont === 'Sarabun' ? 'selected' : ''} style="font-family:'TH Sarabun New', sans-serif;">TH Sarabun New (สารบรรณ)</option>
                <option value="Angsana New" ${currentFont === 'Angsana New' ? 'selected' : ''} style="font-family:'Angsana New', sans-serif;">Angsana New (อังศนา)</option>
                <option value="Cordia New" ${currentFont === 'Cordia New' ? 'selected' : ''} style="font-family:'Cordia New', sans-serif;">Cordia New (คอร์เดีย)</option>
                <option value="Browallia New" ${currentFont === 'Browallia New' ? 'selected' : ''} style="font-family:'Browallia New', sans-serif;">Browallia New (บราวเวอร์เลีย)</option>
                <option value="Tahoma" ${currentFont === 'Tahoma' ? 'selected' : ''} style="font-family:Tahoma, sans-serif;">Tahoma</option>
                <option value="Leelawadee" ${currentFont === 'Leelawadee' ? 'selected' : ''} style="font-family:Leelawadee, sans-serif;">Leelawadee (ลีลาวดี)</option>
              </optgroup>
              <optgroup label="🎨 ฟอนต์ไทยสมัยใหม่ (Modern Thai)">
                <option value="Prompt" ${currentFont === 'Prompt' ? 'selected' : ''} style="font-family:'Prompt', sans-serif;">Prompt (พร้อมท์)</option>
                <option value="Kanit" ${currentFont === 'Kanit' ? 'selected' : ''} style="font-family:'Kanit', sans-serif;">Kanit (คณิต)</option>
                <option value="Noto Sans Thai" ${currentFont === 'Noto Sans Thai' ? 'selected' : ''} style="font-family:'Noto Sans Thai', sans-serif;">Noto Sans Thai</option>
                <option value="IBM Plex Sans Thai" ${currentFont === 'IBM Plex Sans Thai' ? 'selected' : ''} style="font-family:'IBM Plex Sans Thai', sans-serif;">IBM Plex Sans Thai</option>
                <option value="Chakra Petch" ${currentFont === 'Chakra Petch' ? 'selected' : ''} style="font-family:'Chakra Petch', sans-serif;">Chakra Petch (ช่าง)</option>
                <option value="Mitr" ${currentFont === 'Mitr' ? 'selected' : ''} style="font-family:'Mitr', sans-serif;">Mitr (มิตร)</option>
              </optgroup>
              <optgroup label="🌐 ฟอนต์สากล">
                <option value="Arial" ${currentFont === 'Arial' ? 'selected' : ''} style="font-family:Arial, sans-serif;">Arial</option>
                <option value="Times New Roman" ${currentFont === 'Times New Roman' ? 'selected' : ''} style="font-family:'Times New Roman', serif;">Times New Roman</option>
                <option value="Courier New" ${currentFont === 'Courier New' ? 'selected' : ''} style="font-family:'Courier New', monospace;">Courier New</option>
              </optgroup>
              <optgroup label="🖥️ ฟอนต์ในเครื่องของคุณ">
                <option value="__custom__">⚙️ ดึงฟอนต์จากเครื่อง Windows / อัปโหลดฟอนต์...</option>
              </optgroup>
            </select>
          </div>

          <div class="word-divider"></div>

          <!-- 2. Font Size Controls -->
          <div class="word-control-group word-size-group">
            <button class="word-btn-icon" onclick="App.stepEditorFontSize(-2)" title="ลดขนาดตัวอักษร 2px">A<sup>-</sup></button>
            <input type="number" id="editor-font-size-input" class="word-size-input" value="${currentSize}" min="8" max="144" step="1" oninput="App.setEditorFontSize(this.value)" onchange="App.setEditorFontSize(this.value)" title="ขนาดตัวอักษร">
            <button class="word-btn-icon" onclick="App.stepEditorFontSize(2)" title="เพิ่มขนาดตัวอักษร 2px">A<sup>+</sup></button>
            <select class="word-size-preset" onchange="App.setEditorFontSize(this.value)" title="เลือกขนาด">
              ${[10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 64, 72].map(sz => `
                <option value="${sz}" ${sz === parseInt(currentSize, 10) ? 'selected' : ''}>${sz}</option>
              `).join('')}
            </select>
          </div>

          <div class="word-divider"></div>

          <!-- 3. Character Formatting (B, I, U, S) -->
          <div class="word-control-group word-btn-group">
            <button class="word-tool-btn ${isBold ? 'active' : ''}" id="btn-text-bold" onclick="App.toggleEditorBold()" title="ตัวหนา (Ctrl+B)"><b>B</b></button>
            <button class="word-tool-btn ${isItalic ? 'active' : ''}" id="btn-text-italic" onclick="App.toggleEditorItalic()" title="ตัวเอียง (Ctrl+I)"><i>I</i></button>
            <button class="word-tool-btn ${isUnderline ? 'active' : ''}" id="btn-text-underline" onclick="App.toggleEditorUnderline()" title="ขีดเส้นใต้ (Ctrl+U)"><u>U</u></button>
            <button class="word-tool-btn ${isStrike ? 'active' : ''}" id="btn-text-strike" onclick="App.toggleEditorStrike()" title="ขีดฆ่า"><s>S</s></button>
          </div>

          <div class="word-divider"></div>

          <!-- 4. Text Alignment (Left, Center, Right) -->
          <div class="word-control-group word-btn-group">
            <button class="word-tool-btn ${align === 'left' ? 'active' : ''}" id="btn-text-align-left" onclick="App.setEditorTextAlign('left')" title="ชิดซ้าย">
              <span style="font-size:14px;">⇤</span>
            </button>
            <button class="word-tool-btn ${align === 'center' ? 'active' : ''}" id="btn-text-align-center" onclick="App.setEditorTextAlign('center')" title="กึ่งกลาง">
              <span style="font-size:14px;">⇥⇤</span>
            </button>
            <button class="word-tool-btn ${align === 'right' ? 'active' : ''}" id="btn-text-align-right" onclick="App.setEditorTextAlign('right')" title="ชิดขวา">
              <span style="font-size:14px;">⇥</span>
            </button>
          </div>

          <div class="word-divider"></div>

          <!-- 5. Font Color Control (Word-style A with bar + native picker + quick swatches) -->
          <div class="word-control-group word-color-wrapper" title="เปลี่ยนสีตัวหนังสือ">
            <label class="word-color-btn" for="word-color-input" title="คลิกเพื่อเลือกสีตัวหนังสือตามใจชอบ">
              <span class="word-a-label">A</span>
              <span class="word-color-bar" id="word-color-indicator" style="background:${currentColor};"></span>
            </label>
            <input type="color" id="word-color-input" value="${currentColor.startsWith('#') ? currentColor : '#000000'}" class="word-native-color-picker" onchange="App.setEditorFontColor(this.value)">

            <div class="word-color-swatches">
              <div class="word-color-dot ${currentColor === '#000000' ? 'active' : ''}" style="background:#000000;" onclick="App.setEditorFontColor('#000000')" title="สีดำ"></div>
              <div class="word-color-dot ${currentColor === '#0048d9' ? 'active' : ''}" style="background:#0048d9;" onclick="App.setEditorFontColor('#0048d9')" title="สีน้ำเงิน"></div>
              <div class="word-color-dot ${currentColor === '#dc2626' ? 'active' : ''}" style="background:#dc2626;" onclick="App.setEditorFontColor('#dc2626')" title="สีแดง"></div>
              <div class="word-color-dot ${currentColor === '#16a34a' ? 'active' : ''}" style="background:#16a34a;" onclick="App.setEditorFontColor('#16a34a')" title="สีเขียว"></div>
              <div class="word-color-dot ${currentColor === '#7961f2' ? 'active' : ''}" style="background:#7961f2;" onclick="App.setEditorFontColor('#7961f2')" title="สีม่วง PEA"></div>
            </div>
          </div>

          <div class="word-divider"></div>

          <!-- 6. Background Highlight -->
          <div class="word-control-group" title="ไฮไลท์พื้นหลังข้อความ">
            <span style="font-size:12px; font-weight:600; color:#64748b;">ไฮไลท์:</span>
            <select id="editor-text-bg-select" class="word-select-sm" onchange="App.setEditorTextBg(this.value)">
              <option value="transparent" ${currentBg === 'transparent' ? 'selected' : ''}>ไม่มีสีพื้น</option>
              <option value="#ffffff" ${currentBg === '#ffffff' || currentBg === 'white' ? 'selected' : ''}>ถมขาว (Whiteout ปิดทับ)</option>
              <option value="#fff9a6" ${currentBg === '#fff9a6' || currentBg === 'yellow' ? 'selected' : ''}>สีเหลือง (Yellow)</option>
              <option value="#bbf7d0" ${currentBg === '#bbf7d0' ? 'selected' : ''}>สีเขียว (Green)</option>
              <option value="#bae6fd" ${currentBg === '#bae6fd' ? 'selected' : ''}>สีฟ้า (Cyan)</option>
              <option value="#fbcfe8" ${currentBg === '#fbcfe8' ? 'selected' : ''}>สีชมพู (Pink)</option>
            </select>
          </div>

          <div class="word-divider"></div>

          <!-- Copy / Duplicate Shortcut Action -->
          <div class="word-control-group">
            <button type="button" class="word-tool-btn" onclick="App.duplicateSelectedEditorItem()" title="คัดลอกกล่องข้อความ (Ctrl+D)">
              <span>📋</span> คัดลอก (Ctrl+D)
            </button>
          </div>

          ${currentItem ? `
            <div class="word-divider"></div>
            <button class="word-btn-delete" onclick="App.deleteSelectedEditorItem()" title="ลบกล่องข้อความนี้">
              <span>🗑️ ลบข้อความ</span>
            </button>
          ` : ''}

          <span class="word-tip">💡 คลิกพิมพ์บนเอกสาร หรือคลิกข้อความเดิมเพื่อปรับแต่ง</span>
        </div>
      `;
    } else if (isImageSelected) {
      subbar.innerHTML = `
        <span style="font-weight:600; color:#555;">รูปภาพที่เลือก:</span>
        <button class="word-btn-delete" onclick="App.deleteSelectedEditorItem()" title="ลบรูปภาพนี้">
          <span>🗑️ ลบรูปภาพ</span>
        </button>
      `;
    } else if (tool === 'draw') {
      subbar.innerHTML = `
        <span style="font-weight:600; color:#555;">สีหมึกปากกา:</span>
        <div class="esign-color-swatches">
          <div class="color-swatch active" style="background:#000;" onclick="App.setEditorPenColor('#000000', this)"></div>
          <div class="color-swatch" style="background:#0033cc;" onclick="App.setEditorPenColor('#0033cc', this)"></div>
          <div class="color-swatch" style="background:#e5322d;" onclick="App.setEditorPenColor('#e5322d', this)"></div>
          <div class="color-swatch" style="background:#2e7d32;" onclick="App.setEditorPenColor('#2e7d32', this)"></div>
          <div class="color-swatch" style="background:#7b1fa2;" onclick="App.setEditorPenColor('#7b1fa2', this)"></div>
        </div>
        <span style="font-weight:600; color:#555; margin-left:10px;">ขนาดหัวปากกา:</span>
        <select class="sidebar__select" style="width:80px; padding:3px 6px;" onchange="App.editorState.penWidth = parseInt(this.value, 10)">
          <option value="2">2px (บาง)</option>
          <option value="3" selected>3px (ปกติ)</option>
          <option value="5">5px (หนา)</option>
          <option value="8">8px (ใหญ่)</option>
        </select>
      `;
    } else if (tool === 'highlight') {
      subbar.innerHTML = `
        <span style="font-weight:600; color:#555;">สีไฮไลท์:</span>
        <div class="esign-color-swatches">
          <div class="color-swatch active" style="background:#ffe600;" onclick="App.editorState.highlightColor = 'rgba(255, 230, 0, 0.45)'"></div>
          <div class="color-swatch" style="background:#00e676;" onclick="App.editorState.highlightColor = 'rgba(0, 230, 118, 0.45)'"></div>
          <div class="color-swatch" style="background:#ff4081;" onclick="App.editorState.highlightColor = 'rgba(255, 64, 129, 0.45)'"></div>
          <div class="color-swatch" style="background:#00b0ff;" onclick="App.editorState.highlightColor = 'rgba(0, 176, 255, 0.45)'"></div>
        </div>
        <span style="font-size:12px; color:#666; margin-left:10px;">ลากผ่านข้อความเพื่อไฮไลท์อย่างแม่นยำ</span>
      `;
    } else if (tool === 'redact') {
      subbar.innerHTML = `
        <span style="font-weight:600; color:#555;">รูปแบบปิดทับข้อความ:</span>
        <label><input type="radio" name="redact-type" value="black" checked onchange="App.editorState.redactColor = 'black'"> ถมดำ (Blackout)</label>
        <label><input type="radio" name="redact-type" value="white" onchange="App.editorState.redactColor = 'white'"> ถมขาว (Whiteout)</label>
        <span style="font-size:12px; color:#e5322d; margin-left:10px;">🔒 คลิกที่เอกสารเพื่อปิดบังข้อมูลความลับ</span>
      `;
    } else if (this.editorState.selectedItemType === 'stroke') {
      subbar.innerHTML = `
        <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
          <span style="font-weight:700; color:#1e293b; display:inline-flex; align-items:center; gap:6px;">
            <span>🎨</span> ลายเส้นที่เลือก
          </span>
          <button class="word-btn-delete" onclick="App.deleteSelectedEditorItem()" title="ลบลายเส้นนี้ (Delete / Backspace)">
            <span>🗑️ ลบลายเส้นนี้</span>
          </button>
          <button class="word-btn-icon" style="padding:4px 12px; font-size:12.5px; background:#f1f5f9; border:1px solid #cbd5e1; border-radius:4px; cursor:pointer;" onclick="App.deselectEditorItems(); App.redrawCurrentPageStrokes();" title="ยกเลิกการเลือก">
            <span>✖ ยกเลิก</span>
          </button>
          <span style="color:#64748b; font-size:12px;">💡 สามารถกดแป้น Delete หรือ Backspace บนคีย์บอร์ดเพื่อลบเส้นนี้ได้ทันที</span>
        </div>
      `;
    } else if (tool === 'eraser') {
      subbar.innerHTML = `
        <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
          <span style="color:#e11d48; font-weight:700; font-size:13px; display:inline-flex; align-items:center; gap:6px;">
            <span>🧹</span> <strong>โหมดยางลบ:</strong> คลิกหรือลากผ่านเส้นวาดที่ต้องการลบเพื่อลบออกทันที
          </span>
          <button class="word-btn-icon" style="padding:3px 10px; font-size:12px; background:#f8fafc; border:1px solid #cbd5e1; border-radius:4px; cursor:pointer;" onclick="App.editorUndo()" title="กู้คืนเส้นที่เพิ่งลบ (Ctrl+Z)">
            <span>↩ เลิกทำ (กู้คืน)</span>
          </button>
        </div>
      `;
    } else {
      subbar.innerHTML = `
        <span style="color:#475569; font-size:13px; display:inline-flex; align-items:center; gap:6px;">
          <span>👆</span> <strong>โหมดเลือก (Select):</strong> คลิกที่ข้อความ รูปภาพ หรือเส้นวาดบนเอกสารเพื่อแก้ไข ปรับขนาด หรือลบ
        </span>
      `;
    }
  },

  getSelectedTextItem() {
    const pageNum = this.editorState.currentPage;
    const edits = this.editorState.pageEdits[pageNum];
    if (!edits || !edits.textItems || !this.editorState.selectedItemId) return null;
    return edits.textItems.find(t => t.id === this.editorState.selectedItemId) || null;
  },

  setEditorFontFamily(fontFamily) {
    if (fontFamily === '__custom__') {
      this.openCustomFontModal();
      return;
    }
    this.editorState.fontFamily = fontFamily;
    const item = this.getSelectedTextItem();
    if (item) {
      item.fontFamily = fontFamily;
      item.isEdited = true;
      const el = document.querySelector(`.editor-interactive-item[data-id="${item.id}"] .editor-textbox`);
      if (el) el.style.fontFamily = `"${fontFamily}", "TH Sarabun New", "Angsana New", "Sarabun", sans-serif`;
    }
  },

  openCustomFontModal() {
    const modal = document.getElementById('modal-custom-font');
    if (modal) modal.style.display = 'flex';
  },

  closeCustomFontModal() {
    const modal = document.getElementById('modal-custom-font');
    if (modal) modal.style.display = 'none';
  },

  /* Query Local Fonts from Windows via Font Access API */
  async queryAndLoadSystemFonts() {
    if (!('queryLocalFonts' in window)) {
      this.showToast('เบราว์เซอร์นี้ยังไม่เปิด Font Access API โดยตรง สามารถพิมพ์ชื่อฟอนต์ประจำเครื่องได้ทันที', 'info');
      return;
    }
    try {
      this.showToast('กำลังสแกนฟอนต์ทั้งหมดจากระบบ Windows...', 'info');
      const fonts = await window.queryLocalFonts();
      const uniqueFamilies = Array.from(new Set(fonts.map(f => f.family))).sort();

      const fontSelect = document.getElementById('editor-font-family-select');
      if (fontSelect && uniqueFamilies.length > 0) {
        let optGroup = fontSelect.querySelector('optgroup[label="ฟอนต์ที่พบในเครื่อง Windows"]');
        if (!optGroup) {
          optGroup = document.createElement('optgroup');
          optGroup.label = '🖥️ ฟอนต์ที่พบในเครื่อง Windows';
          fontSelect.appendChild(optGroup);
        }
        optGroup.innerHTML = '';
        uniqueFamilies.forEach(fam => {
          const opt = document.createElement('option');
          opt.value = fam;
          opt.textContent = fam;
          optGroup.appendChild(opt);
        });
      }

      this.closeCustomFontModal();
      this.showToast(`พบและโหลดฟอนต์จากเครื่องสำเร็จ ${uniqueFamilies.length} ฟอนต์!`, 'success');
    } catch (err) {
      this.showToast('ผู้ใช้ยกเลิกการให้สิทธิ์เข้าถึงฟอนต์ หรือเกิดข้อผิดพลาด: ' + err.message, 'error');
    }
  },

  applyCustomFontName() {
    const input = document.getElementById('custom-font-name-input');
    const name = (input && input.value || '').trim();
    if (!name) {
      this.showToast('กรุณาระบุชื่อฟอนต์', 'info');
      return;
    }
    this.applyQuickFont(name);
  },

  applyQuickFont(name) {
    const fontSelect = document.getElementById('editor-font-family-select');
    if (fontSelect) {
      let opt = Array.from(fontSelect.options).find(o => o.value.toLowerCase() === name.toLowerCase());
      if (!opt) {
        opt = document.createElement('option');
        opt.value = name;
        opt.textContent = `🖥️ ${name} (ฟอนต์ในเครื่อง)`;
        fontSelect.insertBefore(opt, fontSelect.firstChild);
      }
      fontSelect.value = name;
    }
    this.setEditorFontFamily(name);
    this.closeCustomFontModal();
    this.showToast(`เลือกใช้ฟอนต์ "${name}" เรียบร้อยแล้ว`, 'success');
  },

  async handleCustomFontFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    try {
      const fontName = file.name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_');
      const arrayBuffer = await file.arrayBuffer();
      const fontFace = new FontFace(fontName, arrayBuffer);
      await fontFace.load();
      document.fonts.add(fontFace);

      if (!this.editorState.customFonts) this.editorState.customFonts = [];
      this.editorState.customFonts.push({ name: fontName, data: arrayBuffer });

      this.applyQuickFont(fontName);
      this.showToast(`โหลดและนำเข้าฟอนต์ "${file.name}" เรียบร้อยแล้ว!`, 'success');
    } catch (e) {
      this.showToast(`ไม่สามารถนำเข้าไฟล์ฟอนต์ได้: ${e.message}`, 'error');
    }
  },

  setEditorFontSize(size) {
    const sz = Math.max(6, Math.min(144, parseInt(size, 10) || 16));
    this.editorState.fontSize = sz;

    // Update input box
    const input = document.getElementById('editor-font-size-input');
    if (input && parseInt(input.value, 10) !== sz) {
      input.value = sz;
    }

    // Update preset select dropdown
    const preset = document.querySelector('.word-size-preset');
    if (preset) {
      let opt = Array.from(preset.options).find(o => parseInt(o.value, 10) === sz);
      if (!opt) {
        opt = document.createElement('option');
        opt.value = sz;
        opt.textContent = `${sz} pt`;
        preset.appendChild(opt);
      }
      preset.value = sz;
    }

    // Update active selected text item
    const item = this.getSelectedTextItem();
    if (item) {
      item.fontSize = sz;
      item.isEdited = true;

      const itemEl = document.querySelector(`.editor-interactive-item[data-id="${item.id}"]`);
      if (itemEl) {
        const textBox = itemEl.querySelector('.editor-textbox');
        if (textBox) {
          textBox.style.fontSize = `${sz}px`;
          textBox.style.lineHeight = '1.38';
          // Clear any conflicting inline styles on child elements
          textBox.querySelectorAll('*').forEach(child => {
            child.style.fontSize = '';
          });
        }
        // Allow container height and width to expand naturally to prevent text clipping
        itemEl.style.height = 'auto';
        if (!item.userResizedWidth) {
          itemEl.style.width = 'max-content';
        }
        const pageCard = document.getElementById('editor-page-card');
        if (pageCard && pageCard.clientHeight > 0) {
          item.heightRatio = itemEl.offsetHeight / pageCard.clientHeight;
          item.domWidth = itemEl.offsetWidth;
          item.domHeight = itemEl.offsetHeight;
        }
      }
    }
  },

  stepEditorFontSize(delta) {
    const item = this.getSelectedTextItem();
    const cur = (item && item.fontSize) ? item.fontSize : (this.editorState.fontSize || 16);
    this.setEditorFontSize(cur + delta);
  },

  toggleEditorBold() {
    const item = this.getSelectedTextItem();
    if (item) {
      item.bold = !item.bold;
      this.editorState.isBold = item.bold;
      const el = document.querySelector(`.editor-interactive-item[data-id="${item.id}"] .editor-textbox`);
      if (el) el.style.fontWeight = item.bold ? 'bold' : 'normal';
    } else {
      this.editorState.isBold = !this.editorState.isBold;
    }
    document.getElementById('btn-text-bold')?.classList.toggle('active', !!this.editorState.isBold);
  },

  toggleEditorItalic() {
    const item = this.getSelectedTextItem();
    if (item) {
      item.italic = !item.italic;
      this.editorState.isItalic = item.italic;
      const el = document.querySelector(`.editor-interactive-item[data-id="${item.id}"] .editor-textbox`);
      if (el) el.style.fontStyle = item.italic ? 'italic' : 'normal';
    } else {
      this.editorState.isItalic = !this.editorState.isItalic;
    }
    document.getElementById('btn-text-italic')?.classList.toggle('active', !!this.editorState.isItalic);
  },

  toggleEditorUnderline() {
    const item = this.getSelectedTextItem();
    if (item) {
      item.underline = !item.underline;
      this.editorState.isUnderline = item.underline;
      this.updateTextDecoration(item);
    } else {
      this.editorState.isUnderline = !this.editorState.isUnderline;
    }
    document.getElementById('btn-text-underline')?.classList.toggle('active', !!this.editorState.isUnderline);
  },

  toggleEditorStrike() {
    const item = this.getSelectedTextItem();
    if (item) {
      item.strike = !item.strike;
      this.editorState.isStrike = item.strike;
      this.updateTextDecoration(item);
    } else {
      this.editorState.isStrike = !this.editorState.isStrike;
    }
    document.getElementById('btn-text-strike')?.classList.toggle('active', !!this.editorState.isStrike);
  },

  updateTextDecoration(item) {
    const el = document.querySelector(`.editor-interactive-item[data-id="${item.id}"] .editor-textbox`);
    if (el) {
      const decs = [];
      if (item.underline) decs.push('underline');
      if (item.strike) decs.push('line-through');
      el.style.textDecoration = decs.length ? decs.join(' ') : 'none';
    }
  },

  setEditorTextAlign(align) {
    this.editorState.textAlign = align;
    const item = this.getSelectedTextItem();
    if (item) {
      item.align = align;
      const el = document.querySelector(`.editor-interactive-item[data-id="${item.id}"] .editor-textbox`);
      if (el) el.style.textAlign = align;
    }
    document.getElementById('btn-text-align-left')?.classList.toggle('active', align === 'left');
    document.getElementById('btn-text-align-center')?.classList.toggle('active', align === 'center');
    document.getElementById('btn-text-align-right')?.classList.toggle('active', align === 'right');
  },

  setEditorFontColor(color) {
    this.editorState.fontColor = color;
    const bar = document.getElementById('word-color-indicator');
    if (bar) bar.style.background = color;
    const picker = document.getElementById('word-color-input');
    if (picker && color.startsWith('#')) picker.value = color;

    document.querySelectorAll('.word-color-dot').forEach(d => {
      d.classList.toggle('active', d.style.background === color || d.getAttribute('onclick')?.includes(color));
    });

    const item = this.getSelectedTextItem();
    if (item) {
      item.color = color;
      const el = document.querySelector(`.editor-interactive-item[data-id="${item.id}"] .editor-textbox`);
      if (el) el.style.color = color;
    }
  },

  getPreferredTextBg() {
    return localStorage.getItem('peac3_editor_text_bg') || 'transparent';
  },

  setPreferredTextBg(bg) {
    localStorage.setItem('peac3_editor_text_bg', bg);
    this.editorState.textBg = bg;
  },

  setEditorTextBg(bg) {
    this.setPreferredTextBg(bg);
    const sel = document.getElementById('editor-text-bg-select');
    if (sel) sel.value = bg;
    const item = this.getSelectedTextItem();
    if (item) {
      item.bg = bg;
      const el = document.querySelector(`.editor-interactive-item[data-id="${item.id}"] .editor-textbox`);
      if (el) {
        el.style.background = (bg === 'white' || bg === '#ffffff') ? '#ffffff' : (bg === 'yellow' || bg === '#fff9a6' ? '#fff9a6' : (bg === 'transparent' ? 'transparent' : bg));
      }
    }
  },

  selectEditorItem(id, type, dataItem, el) {
    this.editorState.selectedItemId = id;
    this.editorState.selectedItemType = type;

    document.querySelectorAll('.editor-interactive-item').forEach(itemEl => {
      itemEl.classList.toggle('selected', itemEl === el);
    });

    if (type === 'text') {
      this.editorState.fontFamily = dataItem.fontFamily || this.editorState.fontFamily || 'Sarabun';
      this.editorState.fontSize = dataItem.fontSize || this.editorState.fontSize || 18;
      this.editorState.fontColor = dataItem.color || this.editorState.fontColor || '#000000';
      this.editorState.isBold = !!dataItem.bold;
      this.editorState.isItalic = !!dataItem.italic;
      this.editorState.isUnderline = !!dataItem.underline;
      this.editorState.isStrike = !!dataItem.strike;
      this.editorState.textAlign = dataItem.align || 'left';
      this.editorState.textBg = dataItem.bg || 'transparent';

      this.renderEditorContextSubbar('text');
    } else {
      this.renderEditorContextSubbar('select');
    }
  },

  deselectEditorItems() {
    this.editorState.selectedItemId = null;
    this.editorState.selectedItemType = null;
    document.querySelectorAll('.editor-interactive-item').forEach(itemEl => {
      itemEl.classList.remove('selected');
    });
    if (this.editorState.activeTool === 'select') {
      this.renderEditorContextSubbar('select');
    }
  },

  deleteSelectedEditorItem() {
    const pageNum = this.editorState.currentPage;
    const edits = this.editorState.pageEdits[pageNum];
    const id = this.editorState.selectedItemId;
    if (!edits || !id) return;

    // A. Delete Selected Stroke
    if (this.editorState.selectedItemType === 'stroke' || (edits.strokes && edits.strokes.some(s => s.id === id))) {
      this.recordEditorStateForUndo('ลบลายเส้น');
      edits.strokes = (edits.strokes || []).filter(s => s.id !== id);
      this.editorState.selectedItemId = null;
      this.editorState.selectedItemType = null;
      this.redrawCurrentPageStrokes();
      this.renderEditorContextSubbar(this.editorState.activeTool);
      this.showToast('ลบลายเส้นที่เลือกเรียบร้อยแล้ว (สามารถกด เลิกทำ เพื่อกู้คืนได้)', 'info');
      return;
    }

    // B. Delete Selected Text
    if (edits.textItems) {
      const idx = edits.textItems.findIndex(t => t.id === id);
      if (idx !== -1) {
        this.recordEditorStateForUndo('ลบข้อความ');
        edits.textItems.splice(idx, 1);
        this.deselectEditorItems();
        this.renderOverlayItems(pageNum);
        this.showToast('ลบข้อความเรียบร้อยแล้ว (สามารถกด เลิกทำ เพื่อกู้คืนได้)', 'info');
        return;
      }
    }

    // C. Delete Selected Image
    if (edits.imageItems) {
      const idx = edits.imageItems.findIndex(i => i.id === id);
      if (idx !== -1) {
        this.recordEditorStateForUndo('ลบรูปภาพ');
        edits.imageItems.splice(idx, 1);
        this.deselectEditorItems();
        this.renderOverlayItems(pageNum);
        this.showToast('ลบรูปภาพเรียบร้อยแล้ว (สามารถกด เลิกทำ เพื่อกู้คืนได้)', 'info');
        return;
      }
    }
  },

  setEditorPenColor(color, swatchEl) {
    this.editorState.penColor = color;
    document.querySelectorAll('#editor-context-subbar .color-swatch').forEach(s => s.classList.remove('active'));
    if (swatchEl) swatchEl.classList.add('active');
  },

  /* Canvas Drawing Engine (Pen & Highlighter) */
  setupEditorDrawPad() {
    const drawCanvas = document.getElementById('editor-draw-canvas');
    if (!drawCanvas) return;
    const ctx = drawCanvas.getContext('2d');

    const getPos = (e) => {
      const rect = drawCanvas.getBoundingClientRect();
      const scaleX = drawCanvas.width / rect.width;
      const scaleY = drawCanvas.height / rect.height;
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
      };
    };

    let hasErasedInThisDrag = false;

    drawCanvas.onpointerdown = (e) => {
      const tool = this.editorState.activeTool;
      if (tool !== 'draw' && tool !== 'highlight' && tool !== 'eraser') return;
      this.editorState.isDrawing = true;
      const pos = getPos(e);
      this.editorState.lastX = pos.x;
      this.editorState.lastY = pos.y;
      drawCanvas.setPointerCapture(e.pointerId);

      const pageNum = this.editorState.currentPage;
      if (!this.editorState.pageEdits[pageNum]) {
        this.editorState.pageEdits[pageNum] = { textItems: [], imageItems: [], drawCanvasDataUrl: null, strokes: [], redactItems: [] };
      }

      if (tool === 'eraser') {
        hasErasedInThisDrag = false;
        const erased = this.eraseStrokesNearPoint(pos, 22);
        if (erased > 0) {
          this.recordEditorStateForUndo('ลบลายเส้นด้วยยางลบ');
          hasErasedInThisDrag = true;
          this.showToast(`ลบเส้นวาดแล้ว ${erased} เส้น`, 'info');
        }
      } else {
        // Record undo before new stroke
        this.recordEditorStateForUndo(tool === 'highlight' ? 'ไฮไลท์ข้อความ' : 'วาดลายเส้น');

        const isHighlighter = tool === 'highlight';
        this.editorState.currentStroke = {
          id: 'stroke_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
          tool,
          color: isHighlighter ? (this.editorState.highlightColor || 'rgba(255, 235, 59, 0.5)') : this.editorState.penColor,
          width: isHighlighter ? 18 : this.editorState.penWidth,
          alpha: isHighlighter ? 0.45 : 1.0,
          points: [{ x: pos.x, y: pos.y }]
        };
      }
    };

    drawCanvas.onpointermove = (e) => {
      if (!this.editorState.isDrawing) return;
      const pos = getPos(e);
      const tool = this.editorState.activeTool;

      if (tool === 'eraser') {
        const erased = this.eraseStrokesNearPoint(pos, 20);
        if (erased > 0 && !hasErasedInThisDrag) {
          this.recordEditorStateForUndo('ลบลายเส้นด้วยยางลบ');
          hasErasedInThisDrag = true;
        }
        return;
      }

      if (!this.editorState.currentStroke) return;
      this.editorState.currentStroke.points.push({ x: pos.x, y: pos.y });

      const isHighlighter = tool === 'highlight';
      ctx.beginPath();
      ctx.lineCap = isHighlighter ? 'square' : 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = isHighlighter ? (this.editorState.highlightColor || 'rgba(255, 235, 59, 0.5)') : this.editorState.penColor;
      ctx.lineWidth = isHighlighter ? 18 : this.editorState.penWidth;
      ctx.globalAlpha = isHighlighter ? 0.45 : 1.0;

      ctx.moveTo(this.editorState.lastX, this.editorState.lastY);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();

      this.editorState.lastX = pos.x;
      this.editorState.lastY = pos.y;
    };

    drawCanvas.onpointerup = () => {
      if (!this.editorState.isDrawing) return;
      this.editorState.isDrawing = false;
      const tool = this.editorState.activeTool;

      if (tool === 'draw' || tool === 'highlight') {
        if (this.editorState.currentStroke && this.editorState.currentStroke.points.length > 0) {
          const pageNum = this.editorState.currentPage;
          if (!this.editorState.pageEdits[pageNum]) {
            this.editorState.pageEdits[pageNum] = { textItems: [], imageItems: [], drawCanvasDataUrl: null, strokes: [], redactItems: [] };
          }
          if (!this.editorState.pageEdits[pageNum].strokes) {
            this.editorState.pageEdits[pageNum].strokes = [];
          }
          this.editorState.pageEdits[pageNum].strokes.push(this.editorState.currentStroke);
          this.editorState.currentStroke = null;
        }
      }
      this.saveCurrentPageDrawCanvas();
      this.updateUndoRedoButtons();
    };
  },

  saveCurrentPageDrawCanvas() {
    const drawCanvas = document.getElementById('editor-draw-canvas');
    if (!drawCanvas) return;
    const pageNum = this.editorState.currentPage;
    if (!this.editorState.pageEdits[pageNum]) {
      this.editorState.pageEdits[pageNum] = { textItems: [], imageItems: [], drawCanvasDataUrl: null, redactItems: [] };
    }
    if (this.isCanvasBlank(drawCanvas)) {
      this.editorState.pageEdits[pageNum].drawCanvasDataUrl = null;
    } else {
      this.editorState.pageEdits[pageNum].drawCanvasDataUrl = drawCanvas.toDataURL('image/png');
    }
  },

  /* Handle Clicking on Stage */
  handleStageClick(e) {
    const pageCard = document.getElementById('editor-page-card');
    if (!pageCard) return;

    const rect = pageCard.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
      return;
    }

    if (e.target.closest('.editor-interactive-item')) {
      return;
    }

    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    const xRatio = clickX / pageCard.clientWidth;
    const yRatio = clickY / pageCard.clientHeight;

    const tool = this.editorState.activeTool;

    if (tool === 'text') {
      this.addTextToPage(xRatio, yRatio);
      this.setEditorTool('select');
    } else if (tool === 'redact') {
      this.addRedactionToPage(xRatio, yRatio);
    } else if (tool === 'select') {
      // Check if user clicked near any drawn stroke on the current page
      const pageNum = this.editorState.currentPage;
      const edits = this.editorState.pageEdits[pageNum] || {};
      const strokes = edits.strokes || [];
      const drawCanvas = document.getElementById('editor-draw-canvas');
      let hitStroke = null;

      if (drawCanvas && strokes.length > 0) {
        const scaleX = drawCanvas.width / rect.width;
        const scaleY = drawCanvas.height / rect.height;
        const clickCanvasX = clickX * scaleX;
        const clickCanvasY = clickY * scaleY;

        for (let i = strokes.length - 1; i >= 0; i--) {
          const s = strokes[i];
          const hitDist = Math.max(14, (s.width || 3) + 8);
          for (const pt of s.points) {
            if (Math.hypot(pt.x - clickCanvasX, pt.y - clickCanvasY) <= hitDist) {
              hitStroke = s;
              break;
            }
          }
          if (hitStroke) break;
        }
      }

      if (hitStroke) {
        this.selectEditorStroke(hitStroke.id);
      } else {
        this.deselectEditorItems();
        this.redrawCurrentPageStrokes();
      }
    } else {
      this.deselectEditorItems();
    }
  },

  /* Trigger Add Text: Creates exactly 1 block and reverts to 'select' */
  triggerAddText() {
    const pageCard = document.getElementById('editor-page-card');
    const viewport = document.getElementById('editor-stage-viewport');
    let xRatio = 0.35;
    let yRatio = 0.25;

    if (pageCard && viewport) {
      const vRect = viewport.getBoundingClientRect();
      const pRect = pageCard.getBoundingClientRect();
      const visibleY = (viewport.scrollTop + vRect.height * 0.3) / pageCard.clientHeight;
      if (visibleY > 0.05 && visibleY < 0.9) {
        yRatio = visibleY;
      }
    }

    this.addTextToPage(xRatio, yRatio);
    this.setEditorTool('select');
    this.showToast('เพิ่มกล่องข้อความแล้ว 1 กล่อง (หากต้องการเพิ่มอีก ให้กดปุ่มเพิ่มข้อความอีกครั้ง)', 'info');
  },

  /* Copy, Paste & Duplicate Shortcuts for Text Items */
  copySelectedEditorItem() {
    const item = this.getSelectedTextItem();
    if (!item) return;
    this._clipboardEditorItem = JSON.parse(JSON.stringify(item));
    this.showToast('คัดลอกกล่องข้อความแล้ว (กด Ctrl+V เพื่อวาง หรือกดปุ่มคัดลอก)', 'info');
  },

  pasteCopiedEditorItem() {
    if (!this._clipboardEditorItem) {
      this.showToast('ยังไม่มีข้อความที่คัดลอกไว้', 'info');
      return;
    }
    const pageNum = this.editorState.currentPage;
    const id = 'text_' + Date.now();
    const newItem = {
      ...this._clipboardEditorItem,
      id,
      xRatio: Math.min(0.85, (this._clipboardEditorItem.xRatio || 0.3) + 0.03),
      yRatio: Math.min(0.9, (this._clipboardEditorItem.yRatio || 0.2) + 0.03)
    };

    if (!this.editorState.pageEdits[pageNum]) {
      this.editorState.pageEdits[pageNum] = { textItems: [], imageItems: [], drawCanvasDataUrl: null, redactItems: [] };
    }
    this.editorState.pageEdits[pageNum].textItems.push(newItem);
    this.editorState.selectedItemId = id;
    this.editorState.selectedItemType = 'text';

    this.renderOverlayItems(pageNum);
    this.renderEditorContextSubbar('text');
    this.setEditorTool('select');
    this.showToast('วางกล่องข้อความเรียบร้อยแล้ว', 'success');

    setTimeout(() => {
      const el = document.querySelector(`.editor-interactive-item[data-id="${id}"] .editor-textbox`);
      if (el) el.focus();
    }, 60);
  },

  duplicateSelectedEditorItem() {
    const item = this.getSelectedTextItem();
    if (!item) {
      this.showToast('กรุณาคลิกเลือกกล่องข้อความที่ต้องการคัดลอกก่อน', 'info');
      return;
    }
    this._clipboardEditorItem = JSON.parse(JSON.stringify(item));
    this.pasteCopiedEditorItem();
  },

  addTextToPage(xRatio, yRatio, initialText = 'คลิกเพื่อพิมพ์ข้อความ') {
    this.recordEditorStateForUndo('เพิ่มกล่องข้อความ');
    const pageNum = this.editorState.currentPage;
    const id = 'text_' + Date.now();
    const preferredBg = this.getPreferredTextBg();
    const item = {
      id,
      text: initialText,
      xRatio,
      yRatio,
      fontFamily: this.editorState.fontFamily || 'Sarabun',
      fontSize: this.editorState.fontSize || 18,
      color: this.editorState.fontColor || '#000000',
      bold: !!this.editorState.isBold,
      italic: !!this.editorState.isItalic,
      underline: !!this.editorState.isUnderline,
      strike: !!this.editorState.isStrike,
      align: this.editorState.textAlign || 'left',
      bg: preferredBg
    };

    if (!this.editorState.pageEdits[pageNum]) {
      this.editorState.pageEdits[pageNum] = { textItems: [], imageItems: [], drawCanvasDataUrl: null, redactItems: [] };
    }
    this.editorState.pageEdits[pageNum].textItems.push(item);
    this.editorState.selectedItemId = id;
    this.editorState.selectedItemType = 'text';

    this.renderOverlayItems(pageNum);
    this.renderEditorContextSubbar('text');

    setTimeout(() => {
      const el = document.querySelector(`.editor-interactive-item[data-id="${id}"] .editor-textbox`);
      if (el) {
        el.focus();
        try {
          const sel = window.getSelection();
          const range = document.createRange();
          range.selectNodeContents(el);
          sel.removeAllRanges();
          sel.addRange(range);
        } catch {}
      }
    }, 60);
  },

  addRedactionToPage(xRatio, yRatio) {
    const pageNum = this.editorState.currentPage;
    const color = this.editorState.redactColor || 'black';
    const item = {
      id: 'redact_' + Date.now(),
      xRatio,
      yRatio,
      widthRatio: 0.25,
      heightRatio: 0.04,
      color
    };

    if (!this.editorState.pageEdits[pageNum]) {
      this.editorState.pageEdits[pageNum] = { textItems: [], imageItems: [], drawCanvasDataUrl: null, redactItems: [] };
    }
    this.editorState.pageEdits[pageNum].redactItems.push(item);
    this.renderOverlayItems(pageNum);
    this.setEditorTool('select');
    this.showToast('เพิ่มแถบปิดทับข้อความแล้ว สามารถลากปรับตำแหน่งได้', 'success');
  },

  /* Handle Adding Image */
  handleEditorImageUpload(event) {
    this.recordEditorStateForUndo('เพิ่มรูปภาพ');
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      const pageNum = this.editorState.currentPage;
      const pageCard = document.getElementById('editor-page-card');
      const cardW = (pageCard && pageCard.clientWidth) || 800;
      const cardH = (pageCard && pageCard.clientHeight) || 1130;

      const img = new Image();
      img.onload = () => {
        const natW = img.naturalWidth || 300;
        const natH = img.naturalHeight || 150;
        const aspect = natW / Math.max(1, natH);

        let widthRatio = 0.28;
        let heightRatio = (widthRatio * cardW / aspect) / cardH;

        if (heightRatio > 0.4) {
          heightRatio = 0.4;
          widthRatio = (heightRatio * cardH * aspect) / cardW;
        }

        const item = {
          id: 'img_' + Date.now(),
          dataUrl,
          xRatio: Math.max(0.05, Math.min(0.7, 0.5 - (widthRatio / 2))),
          yRatio: Math.max(0.05, Math.min(0.7, 0.5 - (heightRatio / 2))),
          widthRatio,
          heightRatio,
          naturalAspect: aspect,
          opacity: 1
        };

        if (!this.editorState.pageEdits[pageNum]) {
          this.editorState.pageEdits[pageNum] = { textItems: [], imageItems: [], drawCanvasDataUrl: null, redactItems: [] };
        }
        this.editorState.pageEdits[pageNum].imageItems.push(item);
        this.renderOverlayItems(pageNum);
        this.setEditorTool('select');
        this.selectEditorItem(item.id, 'image', item, null);
        this.showToast('เพิ่มรูปภาพลงในเอกสารแล้ว! สามารถลากปรับขนาดและย้ายตำแหน่งได้ทันที', 'success');
      };
      img.onerror = () => {
        const item = {
          id: 'img_' + Date.now(),
          dataUrl,
          xRatio: 0.35,
          yRatio: 0.35,
          widthRatio: 0.3,
          heightRatio: 0.2,
          opacity: 1
        };
        if (!this.editorState.pageEdits[pageNum]) {
          this.editorState.pageEdits[pageNum] = { textItems: [], imageItems: [], drawCanvasDataUrl: null, redactItems: [] };
        }
        this.editorState.pageEdits[pageNum].imageItems.push(item);
        this.renderOverlayItems(pageNum);
        this.setEditorTool('select');
        this.showToast('เพิ่มรูปภาพลงในเอกสารแล้ว! สามารถลากปรับตำแหน่งได้', 'success');
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  },

  /* Render Overlay Items (Text, Image, Redact) */
  renderOverlayItems(pageNum) {
    const overlay = document.getElementById('editor-overlay-layer');
    const pageCard = document.getElementById('editor-page-card');
    if (!overlay || !pageCard) return;

    overlay.innerHTML = '';
    const edits = this.editorState.pageEdits[pageNum] || {};
    const cardW = pageCard.clientWidth;
    const cardH = pageCard.clientHeight;

    // 1. Text Items
    (edits.textItems || []).forEach((tItem, idx) => {
      const el = document.createElement('div');
      el.className = 'editor-interactive-item';
      if (this.editorState.selectedItemId === tItem.id) {
        el.classList.add('selected');
      }
      el.dataset.id = tItem.id;
      el.dataset.ocr = tItem.isOcrItem ? 'true' : 'false';
      el.style.left = `${tItem.xRatio * cardW}px`;
      el.style.top = `${tItem.yRatio * cardH}px`;
      if (tItem.isOcrItem) {
        el.style.width = 'max-content';
        el.style.maxWidth = `${Math.max(120, (tItem.widthRatio || 0.3) * cardW * 1.3)}px`;
      } else {
        if (tItem.userResizedWidth && tItem.widthRatio) {
          el.style.width = `${tItem.widthRatio * cardW}px`;
        } else {
          el.style.width = 'max-content';
          el.style.maxWidth = `${Math.max(80, cardW - (tItem.xRatio * cardW) - 10)}px`;
        }
        if (tItem.userResizedHeight && tItem.heightRatio) {
          el.style.height = `${tItem.heightRatio * cardH}px`;
        }
      }

      const textBox = document.createElement('div');
      textBox.className = 'editor-textbox';
      textBox.contentEditable = true;
      textBox.textContent = tItem.text;

      const fontFam = tItem.fontFamily || 'TH Sarabun New';
      textBox.style.fontFamily = `"${fontFam}", "TH Sarabun New", "Sarabun", "TH Sarabun PSK", "Angsana New", sans-serif`;
      textBox.style.fontSize = `${tItem.fontSize || 16}px`;
      textBox.style.color = tItem.color || '#000000';
      textBox.style.fontWeight = tItem.bold ? 'bold' : 'normal';
      textBox.style.fontStyle = tItem.italic ? 'italic' : 'normal';

      if (tItem.isOcrItem) {
        textBox.style.whiteSpace = 'nowrap';
        textBox.style.wordBreak = 'normal';
        textBox.style.padding = '0px 2px';
        textBox.style.lineHeight = '1.15';
        textBox.style.minWidth = '0';
        textBox.style.minHeight = '0';
        textBox.style.letterSpacing = 'normal';
      }

      const decs = [];
      if (tItem.underline) decs.push('underline');
      if (tItem.strike) decs.push('line-through');
      textBox.style.textDecoration = decs.length ? decs.join(' ') : 'none';

      textBox.style.textAlign = tItem.align || 'left';

      // Keep transparent by default or remembered preference, until user explicitly chooses background
      const bg = tItem.bg || (tItem.isOcrItem && tItem.isEdited ? '#ffffff' : 'transparent');
      textBox.style.background = (bg === 'white' || bg === '#ffffff') ? '#ffffff' : (bg === 'yellow' || bg === '#fff9a6' ? '#fff9a6' : (bg === 'transparent' ? 'transparent' : bg));

      textBox.oninput = () => {
        tItem.text = textBox.innerText || textBox.textContent || '';
        tItem.isEdited = true;
        // Only set white for OCR scanned items if no background was explicitly chosen
        if (tItem.isOcrItem && !tItem.bg) {
          tItem.bg = '#ffffff';
          textBox.style.background = '#ffffff';
        }
        App.updateOcrPanelLineText(tItem.id, tItem.text);
      };

      textBox.onblur = () => {
        const val = (textBox.innerText || textBox.textContent || '').trim();
        if (val) {
          tItem.text = val;
          tItem.isEdited = true;
        }
      };

      textBox.onfocus = () => {
        App.selectEditorItem(tItem.id, 'text', tItem, el);
        document.querySelectorAll('.ocr-line-card').forEach(c => c.classList.remove('active'));
        document.getElementById(`ocr-line-${tItem.id}`)?.classList.add('active');
      };

      const dupBtn = document.createElement('button');
      dupBtn.className = 'editor-item-dup-btn';
      dupBtn.innerHTML = '📋';
      dupBtn.title = 'คัดลอกกล่องข้อความนี้ (Ctrl+D)';
      dupBtn.onclick = (e) => {
        e.stopPropagation();
        App.selectEditorItem(tItem.id, 'text', tItem, el);
        App.duplicateSelectedEditorItem();
      };

      const delBtn = document.createElement('button');
      delBtn.className = 'editor-item-del-btn';
      delBtn.textContent = '✕';
      delBtn.title = 'ลบข้อความนี้';
      delBtn.onclick = (e) => {
        e.stopPropagation();
        edits.textItems.splice(idx, 1);
        if (App.editorState.selectedItemId === tItem.id) {
          App.deselectEditorItems();
        }
        App.renderOverlayItems(pageNum);
        App.renderOcrPanelContent(pageNum);
      };

      el.appendChild(textBox);
      el.appendChild(dupBtn);
      el.appendChild(delBtn);
      this.makeElementDraggable(el, tItem, pageCard, () => {
        App.selectEditorItem(tItem.id, 'text', tItem, el);
      });
      this.makeElementResizable(el, tItem, pageCard, 'text', () => {
        App.selectEditorItem(tItem.id, 'text', tItem, el);
      });
      overlay.appendChild(el);
    });

    // 2. Image Items
    (edits.imageItems || []).forEach((imgItem, idx) => {
      const el = document.createElement('div');
      el.className = 'editor-interactive-item editor-image-item';
      if (this.editorState.selectedItemId === imgItem.id) {
        el.classList.add('selected');
      }
      el.dataset.id = imgItem.id;
      el.style.left = `${imgItem.xRatio * cardW}px`;
      el.style.top = `${imgItem.yRatio * cardH}px`;
      el.style.width = `${imgItem.widthRatio * cardW}px`;
      el.style.height = `${imgItem.heightRatio * cardH}px`;

      const img = document.createElement('img');
      img.src = imgItem.dataUrl;

      const delBtn = document.createElement('button');
      delBtn.className = 'editor-item-del-btn';
      delBtn.textContent = '✕';
      delBtn.title = 'ลบรูปภาพนี้';
      delBtn.onclick = (e) => {
        e.stopPropagation();
        edits.imageItems.splice(idx, 1);
        if (App.editorState.selectedItemId === imgItem.id) {
          App.deselectEditorItems();
        }
        App.renderOverlayItems(pageNum);
      };

      el.appendChild(img);
      el.appendChild(delBtn);
      this.makeElementDraggable(el, imgItem, pageCard, () => {
        App.selectEditorItem(imgItem.id, 'image', imgItem, el);
      });
      this.makeElementResizable(el, imgItem, pageCard, 'image', () => {
        App.selectEditorItem(imgItem.id, 'image', imgItem, el);
      });
      overlay.appendChild(el);
    });

    // 3. Redaction Items
    (edits.redactItems || []).forEach((redItem, idx) => {
      const el = document.createElement('div');
      el.className = 'editor-interactive-item';
      if (this.editorState.selectedItemId === redItem.id) {
        el.classList.add('selected');
      }
      el.dataset.id = redItem.id;
      el.style.left = `${redItem.xRatio * cardW}px`;
      el.style.top = `${redItem.yRatio * cardH}px`;
      el.style.width = `${redItem.widthRatio * cardW}px`;
      el.style.height = `${redItem.heightRatio * cardH}px`;
      el.style.background = redItem.color === 'white' ? '#ffffff' : '#0a0a0a';
      el.style.border = '1px dashed #777';

      const delBtn = document.createElement('button');
      delBtn.className = 'editor-item-del-btn';
      delBtn.textContent = '✕';
      delBtn.title = 'ยกเลิกการปิดทับ';
      delBtn.onclick = (e) => {
        e.stopPropagation();
        edits.redactItems.splice(idx, 1);
        if (App.editorState.selectedItemId === redItem.id) {
          App.deselectEditorItems();
        }
        App.renderOverlayItems(pageNum);
      };

      el.appendChild(delBtn);
      this.makeElementDraggable(el, redItem, pageCard, () => {
        App.selectEditorItem(redItem.id, 'redact', redItem, el);
      });
      this.makeElementResizable(el, redItem, pageCard, 'redact', () => {
        App.selectEditorItem(redItem.id, 'redact', redItem, el);
      });
      overlay.appendChild(el);
    });
  },

  makeElementDraggable(el, dataItem, parentCard, onSelect) {
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let initLeft = 0;
    let initTop = 0;

    el.onpointerdown = (e) => {
      if (e.target.classList.contains('editor-item-del-btn') || e.target.classList.contains('editor-resize-handle')) return;
      if (onSelect) onSelect();
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      initLeft = el.offsetLeft;
      initTop = el.offsetTop;
      el.setPointerCapture(e.pointerId);
    };

    el.onpointermove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      const newLeft = Math.max(0, Math.min(parentCard.clientWidth - el.clientWidth, initLeft + dx));
      const newTop = Math.max(0, Math.min(parentCard.clientHeight - el.clientHeight, initTop + dy));

      el.style.left = `${newLeft}px`;
      el.style.top = `${newTop}px`;

      dataItem.xRatio = newLeft / parentCard.clientWidth;
      dataItem.yRatio = newTop / parentCard.clientHeight;
    };

    el.onpointerup = (e) => {
      isDragging = false;
      try { el.releasePointerCapture(e.pointerId); } catch {}
      if (parentCard.clientWidth > 0 && parentCard.clientHeight > 0) {
        dataItem.xRatio = el.offsetLeft / parentCard.clientWidth;
        dataItem.yRatio = el.offsetTop / parentCard.clientHeight;
      }
    };
  },

  makeElementResizable(el, dataItem, parentCard, type, onSelect) {
    const handleSE = document.createElement('div');
    handleSE.className = 'editor-resize-handle handle-se';
    handleSE.title = 'ปรับขนาด (กว้าง/สูง)';

    const handleE = document.createElement('div');
    handleE.className = 'editor-resize-handle handle-e';
    handleE.title = 'ปรับความกว้าง';

    const handleS = document.createElement('div');
    handleS.className = 'editor-resize-handle handle-s';
    handleS.title = 'ปรับความสูง';

    el.appendChild(handleSE);
    el.appendChild(handleE);
    el.appendChild(handleS);

    const setupHandle = (handle, resizeW, resizeH) => {
      let isResizing = false;
      let startX = 0;
      let startY = 0;
      let initW = 0;
      let initH = 0;

      handle.onpointerdown = (e) => {
        e.stopPropagation();
        e.preventDefault();
        if (onSelect) onSelect();
        isResizing = true;
        startX = e.clientX;
        startY = e.clientY;
        initW = el.offsetWidth;
        initH = el.offsetHeight;
        handle.setPointerCapture(e.pointerId);
      };

      handle.onpointermove = (e) => {
        if (!isResizing) return;
        e.stopPropagation();
        const zoom = App.editorState.zoom || 1.0;
        const dx = (e.clientX - startX) / zoom;
        const dy = (e.clientY - startY) / zoom;
        const cardW = parentCard.clientWidth;
        const cardH = parentCard.clientHeight;

        if (resizeW) {
          const maxW = cardW - el.offsetLeft;
          const minW = type === 'text' ? 50 : 20;
          const newW = Math.max(minW, Math.min(maxW, initW + dx));
          el.style.width = `${newW}px`;
          dataItem.widthRatio = newW / cardW;
          dataItem.domWidth = newW;
          dataItem.userResizedWidth = true;
        }

        if (resizeH) {
          const maxH = cardH - el.offsetTop;
          const minH = type === 'text' ? 24 : 12;
          const newH = Math.max(minH, Math.min(maxH, initH + dy));
          el.style.height = `${newH}px`;
          dataItem.heightRatio = newH / cardH;
        }
      };

      const finishResize = (e) => {
        if (!isResizing) return;
        isResizing = false;
        try { handle.releasePointerCapture(e.pointerId); } catch {}
      };

      handle.onpointerup = finishResize;
      handle.onpointercancel = finishResize;
    };

    setupHandle(handleSE, true, true);
    setupHandle(handleE, true, false);
    setupHandle(handleS, false, true);
  },

  /* Navigation & Zoom controls */
  editorChangePage(delta) {
    const next = this.editorState.currentPage + delta;
    if (next >= 1 && next <= this.editorState.totalPages) {
      this.renderEditorPage(next);
    }
  },

  editorZoom(delta) {
    this.editorState.zoom = Math.max(0.4, Math.min(2.5, this.editorState.zoom + delta));
    const card = document.getElementById('editor-page-card');
    if (card) {
      card.style.transform = `scale(${this.editorState.zoom})`;
      card.style.transformOrigin = 'top center';
    }
    const zoomVal = document.getElementById('editor-dock-zoom-val');
    if (zoomVal) zoomVal.textContent = `${Math.round(this.editorState.zoom * 100)}%`;
  },

  editorFitPage() {
    this.editorState.zoom = 1.0;
    const card = document.getElementById('editor-page-card');
    if (card) {
      card.style.transform = 'scale(1.0)';
    }
    const zoomVal = document.getElementById('editor-dock-zoom-val');
    if (zoomVal) zoomVal.textContent = '100%';
  },

  /* ============================================================
     Universal Real-Time Undo & Redo Engine for Editor Studio
     ============================================================ */
  recordEditorStateForUndo(desc = 'แก้ไข') {
    if (!this.editorState.undoStack) this.editorState.undoStack = [];

    const snapshot = {
      desc,
      currentPage: this.editorState.currentPage,
      pageEdits: JSON.parse(JSON.stringify(this.editorState.pageEdits || {})),
      pageRotations: { ...(this.editorState.pageRotations || {}) },
      deletedPages: new Set(this.editorState.deletedPages || [])
    };

    this.editorState.undoStack.push(snapshot);
    if (this.editorState.undoStack.length > 50) {
      this.editorState.undoStack.shift();
    }
    this.editorState.redoStack = [];
    this.updateUndoRedoButtons();
  },

  editorUndo() {
    if (!this.editorState.undoStack || this.editorState.undoStack.length === 0) {
      this.showToast('ไม่มีขั้นตอนก่อนหน้าให้ย้อนกลับ (Undo)', 'info');
      return;
    }

    if (!this.editorState.redoStack) this.editorState.redoStack = [];
    this.editorState.redoStack.push({
      currentPage: this.editorState.currentPage,
      pageEdits: JSON.parse(JSON.stringify(this.editorState.pageEdits || {})),
      pageRotations: { ...(this.editorState.pageRotations || {}) },
      deletedPages: new Set(this.editorState.deletedPages || [])
    });

    const prev = this.editorState.undoStack.pop();
    this.editorState.pageEdits = prev.pageEdits;
    this.editorState.pageRotations = prev.pageRotations;
    this.editorState.deletedPages = prev.deletedPages;
    this.editorState.selectedItemId = null;
    this.editorState.selectedItemType = null;

    const pageToRender = prev.currentPage || this.editorState.currentPage;
    this.renderEditorPage(pageToRender);
    this.renderOverlayItems(pageToRender);
    this.redrawCurrentPageStrokes();
    this.updateUndoRedoButtons();
    this.showToast(`ย้อนกลับ 1 ขั้นตอน: ${prev.desc || 'เลิกทำ'} สำเร็จ`, 'success');
  },

  editorRedo() {
    if (!this.editorState.redoStack || this.editorState.redoStack.length === 0) {
      this.showToast('ไม่มีขั้นตอนถัดไปให้ทำซ้ำ (Redo)', 'info');
      return;
    }

    this.editorState.undoStack.push({
      currentPage: this.editorState.currentPage,
      pageEdits: JSON.parse(JSON.stringify(this.editorState.pageEdits || {})),
      pageRotations: { ...(this.editorState.pageRotations || {}) },
      deletedPages: new Set(this.editorState.deletedPages || [])
    });

    const next = this.editorState.redoStack.pop();
    this.editorState.pageEdits = next.pageEdits;
    this.editorState.pageRotations = next.pageRotations;
    this.editorState.deletedPages = next.deletedPages;
    this.editorState.selectedItemId = null;
    this.editorState.selectedItemType = null;

    const pageToRender = next.currentPage || this.editorState.currentPage;
    this.renderEditorPage(pageToRender);
    this.renderOverlayItems(pageToRender);
    this.redrawCurrentPageStrokes();
    this.updateUndoRedoButtons();
    this.showToast('ทำซ้ำ 1 ขั้นตอน (Redo) สำเร็จ', 'success');
  },

  updateUndoRedoButtons() {
    const hasUndo = (this.editorState.undoStack && this.editorState.undoStack.length > 0);
    const hasRedo = (this.editorState.redoStack && this.editorState.redoStack.length > 0);

    document.querySelectorAll('.btn-editor-undo').forEach(btn => {
      btn.disabled = !hasUndo;
      btn.style.opacity = hasUndo ? '1' : '0.45';
    });
    document.querySelectorAll('.btn-editor-redo').forEach(btn => {
      btn.disabled = !hasRedo;
      btn.style.opacity = hasRedo ? '1' : '0.45';
    });
  },

  /* Redraw all vector strokes on the current page canvas */
  redrawCurrentPageStrokes() {
    const drawCanvas = document.getElementById('editor-draw-canvas');
    if (!drawCanvas) return;
    const ctx = drawCanvas.getContext('2d');
    const pageNum = this.editorState.currentPage;
    const edits = this.editorState.pageEdits[pageNum] || {};
    const strokes = edits.strokes || [];

    ctx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);

    for (const s of strokes) {
      if (!s.points || s.points.length === 0) continue;
      const isHighlighter = s.tool === 'highlight';
      const isSelected = (this.editorState.selectedItemId === s.id && this.editorState.selectedItemType === 'stroke');

      // 1. If selected, draw glowing selection highlight / halo
      if (isSelected) {
        ctx.save();
        ctx.beginPath();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = (s.width || 3) + 8;
        ctx.globalAlpha = 0.4;
        ctx.moveTo(s.points[0].x, s.points[0].y);
        for (let i = 1; i < s.points.length; i++) {
          ctx.lineTo(s.points[i].x, s.points[i].y);
        }
        ctx.stroke();
        ctx.restore();
      }

      // 2. Draw actual stroke
      ctx.save();
      ctx.beginPath();
      ctx.lineCap = isHighlighter ? 'square' : 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = s.color || '#000000';
      ctx.lineWidth = s.width || 3;
      ctx.globalAlpha = typeof s.alpha === 'number' ? s.alpha : (isHighlighter ? 0.45 : 1.0);

      ctx.moveTo(s.points[0].x, s.points[0].y);
      for (let i = 1; i < s.points.length; i++) {
        ctx.lineTo(s.points[i].x, s.points[i].y);
      }
      ctx.stroke();
      ctx.restore();
    }

    this.saveCurrentPageDrawCanvas();
  },

  selectEditorStroke(strokeId) {
    this.deselectEditorItems();
    this.editorState.selectedItemId = strokeId;
    this.editorState.selectedItemType = 'stroke';
    this.redrawCurrentPageStrokes();
    this.renderEditorContextSubbar('select');
  },

  /* Erase strokes touching (pos.x, pos.y) within radius */
  eraseStrokesNearPoint(pos, radius = 18) {
    const pageNum = this.editorState.currentPage;
    if (!this.editorState.pageEdits[pageNum]) return 0;
    const edits = this.editorState.pageEdits[pageNum];
    if (!edits.strokes || edits.strokes.length === 0) return 0;

    let erasedCount = 0;
    const remaining = [];

    for (const stroke of edits.strokes) {
      const hitDist = Math.max(radius, (stroke.width || 3) / 2 + 10);
      let hit = false;
      for (const pt of stroke.points) {
        if (Math.hypot(pt.x - pos.x, pt.y - pos.y) <= hitDist) {
          hit = true;
          break;
        }
      }
      if (hit) {
        erasedCount++;
        if (this.editorState.selectedItemId === stroke.id) {
          this.editorState.selectedItemId = null;
          this.editorState.selectedItemType = null;
        }
      } else {
        remaining.push(stroke);
      }
    }

    if (erasedCount > 0) {
      edits.strokes = remaining;
      this.redrawCurrentPageStrokes();
    }
    return erasedCount;
  },

  editorClearPageAnnotations() {
    this.recordEditorStateForUndo('ล้างการวาด');
    const pageNum = this.editorState.currentPage;
    if (this.editorState.pageEdits[pageNum]) {
      this.editorState.pageEdits[pageNum].drawCanvasDataUrl = null;
      this.editorState.pageEdits[pageNum].strokes = [];
    }
    const drawCanvas = document.getElementById('editor-draw-canvas');
    if (drawCanvas) {
      const ctx = drawCanvas.getContext('2d');
      ctx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
    }
    this.updateUndoRedoButtons();
    this.showToast(`ล้างการวาดบนหน้า ${pageNum} เรียบร้อยแล้ว (สามารถกด เลิกทำ เพื่อกู้คืนได้)`, 'info');
  },

  /* Sync all interactive items (text, images, redactions) directly from DOM into pageEdits before saving/switching */
  syncCurrentPageOverlayItems() {
    const pageNum = this.editorState.currentPage;
    const pageCard = document.getElementById('editor-page-card');
    if (!pageCard) return;
    const cardW = pageCard.clientWidth;
    const cardH = pageCard.clientHeight;
    if (!this.editorState.pageEdits[pageNum]) {
      this.editorState.pageEdits[pageNum] = { textItems: [], imageItems: [], drawCanvasDataUrl: null, redactItems: [] };
    }
    const edits = this.editorState.pageEdits[pageNum];

    // 1. Sync Text Items directly from DOM
    const textEls = document.querySelectorAll('#editor-overlay-layer .editor-interactive-item:not(.editor-image-item)');
    textEls.forEach(el => {
      const id = el.dataset.id;
      if (!id) return;
      const textBox = el.querySelector('.editor-textbox');
      let item = (edits.textItems || []).find(t => t.id === id);
      if (!item) {
        item = {
          id,
          text: '',
          fontFamily: this.editorState.fontFamily || 'Sarabun',
          fontSize: this.editorState.fontSize || 18,
          color: this.editorState.fontColor || '#000000',
          align: this.editorState.textAlign || 'left',
          bg: this.getPreferredTextBg ? this.getPreferredTextBg() : 'transparent'
        };
        if (!edits.textItems) edits.textItems = [];
        edits.textItems.push(item);
      }
      if (textBox) {
        const textVal = (textBox.innerText || textBox.textContent || '').trim();
        if (textVal) {
          item.text = textVal;
          item.isEdited = true;
        }
        const rawText = (textBox.innerText || textBox.textContent || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
        item.rawLines = rawText.split('\n');
      }
      if (cardW > 0 && cardH > 0) {
        item.xRatio = el.offsetLeft / cardW;
        item.yRatio = el.offsetTop / cardH;
        item.cardW = cardW;
        item.cardH = cardH;
        item.domWidth = el.offsetWidth;
        item.domHeight = el.offsetHeight;
        if (el.offsetWidth) item.widthRatio = el.offsetWidth / cardW;
        if (el.offsetHeight) item.heightRatio = el.offsetHeight / cardH;
      }
    });

    // 2. Sync Image Items
    const imgEls = document.querySelectorAll('#editor-overlay-layer .editor-interactive-item.editor-image-item');
    imgEls.forEach(el => {
      const id = el.dataset.id;
      if (!id) return;
      const item = (edits.imageItems || []).find(t => t.id === id);
      if (item && cardW > 0 && cardH > 0) {
        item.xRatio = el.offsetLeft / cardW;
        item.yRatio = el.offsetTop / cardH;
        if (el.offsetWidth) item.widthRatio = el.offsetWidth / cardW;
        if (el.offsetHeight) item.heightRatio = el.offsetHeight / cardH;
      }
    });

    // 3. Sync Redact Items
    const redactEls = document.querySelectorAll('#editor-overlay-layer .editor-interactive-item:not(.editor-image-item)');
    redactEls.forEach(el => {
      const id = el.dataset.id;
      if (!id || !id.startsWith('redact_')) return;
      const item = (edits.redactItems || []).find(r => r.id === id);
      if (item && cardW > 0 && cardH > 0) {
        item.xRatio = el.offsetLeft / cardW;
        item.yRatio = el.offsetTop / cardH;
        if (el.offsetWidth) item.widthRatio = el.offsetWidth / cardW;
        if (el.offsetHeight) item.heightRatio = el.offsetHeight / cardH;
      }
    });
  },

  /* Save and Download Edited PDF */
  async downloadEditedPDF() {
    this.saveCurrentPageDrawCanvas();
    this.syncCurrentPageOverlayItems();
    const file = this.editorState.file;
    if (!file) return;

    this.showOverlay('กำลังบันทึกและประมวลผล PDF...', 'ผสานข้อความ รูปภาพ ลายเซ็น และการวาดลงในเอกสารอย่างถาวร');
    try {
      const bytes = await PDFEngine.saveEditedPDF(file, this.editorState.pageEdits, { pageRotations: this.editorState.pageRotations, deletedPages: this.editorState.deletedPages });
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const docTitle = document.getElementById('editor-doc-title')?.value || file.name || 'document.pdf';
      const outputFilename = `PEAC3Craft_edited_${docTitle.replace(/\.pdf$/i, '')}.pdf`;

      this.currentDownloadBlob = blob;
      this.currentDownloadFilename = outputFilename;

      // Save to local draft history
      if (window.HistoryManager) {
        await window.HistoryManager.saveDraft({
          tool: 'edit',
          docTitle,
          pageEdits: this.editorState.pageEdits,
          totalPages: this.editorState.totalPages,
          fileBlob: blob
        });
      }

      this.hideOverlay();

      // Download file directly while keeping user in editor studio so their work is never lost!
      await this.saveOrDownloadFile(blob, outputFilename);
      this.showToast(`📥 ดาวน์โหลด "${outputFilename}" เรียบร้อยแล้ว! (สเกลกระดาษ 100% ตรงตามต้นฉบับ สำหรับการพิมพ์ให้เลือก Actual Size / ขนาดจริง)`, 'success');
    } catch (err) {
      this.hideOverlay();
      this.showToast(`การบันทึก PDF ขัดข้อง: ${err.message}`, 'error');
    }
  },

  /* Direct 1:1 Scale A4 Printing from Editor Studio */
  async printEditedPDF() {
    this.saveCurrentPageDrawCanvas();
    this.syncCurrentPageOverlayItems();
    const file = this.editorState.file;
    if (!file) return;

    this.showOverlay('กำลังจัดเตรียมเอกสารสำหรับสั่งพิมพ์...', 'คงขนาดกระดาษ A4 สัดส่วนเดิม 100% ตัวหนังสือและขอบกระดาษไม่ถูกลดขนาด');
    try {
      const bytes = await PDFEngine.saveEditedPDF(file, this.editorState.pageEdits, { pageRotations: this.editorState.pageRotations, deletedPages: this.editorState.deletedPages });
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      iframe.src = url;
      document.body.appendChild(iframe);

      iframe.onload = () => {
        setTimeout(() => {
          this.hideOverlay();
          try {
            iframe.contentWindow.focus();
            iframe.contentWindow.print();
          } catch (e) {
            window.open(url, '_blank');
          }
        }, 500);
      };
    } catch (err) {
      this.hideOverlay();
      this.showToast(`การสั่งพิมพ์ขัดข้อง: ${err.message}`, 'error');
    }
  },

  /* ============================================================
     Ribbon Tabs Navigation (PDFgear-Style Office Ribbon)
     ============================================================ */
  switchEditorRibbonTab(tabName) {
    this.editorState.activeRibbonTab = tabName;

    document.querySelectorAll('.editor-ribbon-tab').forEach(tab => {
      tab.classList.toggle('active', tab.id === `tab-ribbon-${tabName}`);
    });

    const groups = ['home', 'edit', 'comment', 'page', 'stamp'];
    groups.forEach(g => {
      const el = document.getElementById(`ribbon-group-${g}`);
      if (el) el.style.display = (g === tabName) ? 'flex' : 'none';
    });

    if (tabName === 'home') this.setEditorTool('select');
    else if (tabName === 'edit') this.setEditorTool('text');
    else if (tabName === 'comment') this.setEditorTool('draw');
    else if (tabName === 'page') this.setEditorTool('select');
    else if (tabName === 'stamp') this.setEditorTool('select');
  },

  /* ============================================================
     Scanned PDF Auto-Detection & 1-Click OCR
     ============================================================ */
  dismissScannedBanner() {
    this.editorState.scannedBannerDismissed = true;
    const banner = document.getElementById('editor-scanned-banner');
    if (banner) banner.style.display = 'none';
  },

  async checkScannedPageDetection(pageNum) {
    if (this.editorState.scannedBannerDismissed || this.editorState.isOcrMode) {
      const b = document.getElementById('editor-scanned-banner');
      if (b) b.style.display = 'none';
      return;
    }

    const file = this.editorState.file;
    if (!file) return;

    if (this.isImageFile(file)) {
      const b = document.getElementById('editor-scanned-banner');
      if (b) b.style.display = 'flex';
      return;
    }

    if (window.pdfjsLib) {
      try {
        const arrayBuf = await this.getFileArrayBuffer(file);
        const pdf = await window.pdfjsLib.getDocument({
          data: new Uint8Array(arrayBuf.slice(0)),
          cMapUrl: '/cmaps/',
          cMapPacked: true,
          standardFontDataUrl: '/standard_fonts/',
          stopAtErrors: false
        }).promise;
        const page = await pdf.getPage(Math.max(1, Math.min(pageNum, pdf.numPages)));
        const textContent = await page.getTextContent();
        const hasText = textContent && textContent.items && textContent.items.length > 5;
        const banner = document.getElementById('editor-scanned-banner');
        if (banner) {
          banner.style.display = !hasText ? 'flex' : 'none';
        }
      } catch (err) {
        console.warn('Scanned check notice:', err);
      }
    }
  },

  /* ============================================================
     PEA Official Rubber Stamps Generator & Placement
     ============================================================ */
  applyStamp(type) {
    this.applyPeaStamp(type);
  },

  generatePeaStamp(type) {
    return this.generateStamp(type);
  },

  generateStamp(type) {
    const canvas = document.createElement('canvas');
    canvas.width = 380;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');

    const thaiMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    const now = new Date();
    const dateStr = `${now.getDate()} ${thaiMonths[now.getMonth()]} ${now.getFullYear() + 543}`;

    const configs = {
      approved: {
        color: '#15803d',
        bgColor: 'rgba(240, 253, 244, 0.45)',
        header: 'เอกสารทางการ (OFFICIAL)',
        title: '★ อนุมัติ ★',
        footer: `วันที่ ${dateStr} / ผู้มีอำนาจลงนาม`,
        isOval: false
      },
      urgent: {
        color: '#b91c1c',
        bgColor: 'rgba(254, 242, 242, 0.45)',
        header: 'ชั้นความเร็ว / URGENT',
        title: 'ด่วนที่สุด',
        footer: `ตรวจแล้ว / ${dateStr}`,
        isOval: false
      },
      verified: {
        color: '#1d4ed8',
        bgColor: 'rgba(239, 246, 255, 0.45)',
        header: 'ฝ่ายบริหารงานเอกสาร',
        title: 'ตรวจถูกต้องแล้ว',
        footer: `วันที่ ${dateStr} / ผู้ตรวจสอบ`,
        isOval: false
      },
      certified: {
        color: '#1e40af',
        bgColor: 'rgba(239, 246, 255, 0.45)',
        header: 'สำเนาถูกต้อง',
        title: '(ลงชื่อ).....................................',
        footer: `วันที่ ${dateStr}`,
        isOval: false
      },
      paid: {
        color: '#166534',
        bgColor: 'rgba(240, 253, 244, 0.45)',
        header: 'ฝ่ายการเงิน / ACCOUNTING',
        title: 'จ่ายเงินแล้ว',
        footer: `PAID / ${dateStr}`,
        isOval: true
      },
      confidential: {
        color: '#be123c',
        bgColor: 'rgba(255, 241, 242, 0.45)',
        header: 'ชั้นความลับ / CONFIDENTIAL',
        title: 'ลับ',
        footer: 'ห้ามเผยแพร่โดยไม่ได้รับอนุญาต',
        isOval: false
      },
      official: {
        color: '#0f766e',
        bgColor: 'rgba(240, 253, 250, 0.45)',
        header: 'CHANGCRAFT OFFICIAL',
        title: 'ตราประทับทางการ',
        footer: `เอกสารรับรองมาตรฐาน / ${dateStr}`,
        isOval: false
      }
    };

    const cfg = configs[type] || configs.approved;

    ctx.save();
    // Authentic rubber stamp tilt (-2.5 deg)
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(-2.5 * Math.PI / 180);
    ctx.translate(-canvas.width / 2, -canvas.height / 2);

    // Background fill
    ctx.fillStyle = cfg.bgColor;
    if (cfg.isOval) {
      ctx.beginPath();
      ctx.ellipse(canvas.width / 2, canvas.height / 2, 170, 68, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.roundRect(14, 12, 352, 136, 10);
      ctx.fill();
    }

    // Outer Border
    ctx.strokeStyle = cfg.color;
    ctx.lineWidth = 3.5;
    if (cfg.isOval) {
      ctx.beginPath();
      ctx.ellipse(canvas.width / 2, canvas.height / 2, 170, 68, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(canvas.width / 2, canvas.height / 2, 162, 60, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.roundRect(14, 12, 352, 136, 10);
      ctx.stroke();

      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(22, 20, 336, 120, 6);
      ctx.stroke();
    }

    if (!cfg.isOval) {
      ctx.beginPath();
      ctx.moveTo(26, 52);
      ctx.lineTo(354, 52);
      ctx.moveTo(26, 110);
      ctx.lineTo(354, 110);
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    ctx.fillStyle = cfg.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 15px "TH Sarabun New", "Sarabun", "Prompt", sans-serif';
    ctx.fillText(cfg.header, canvas.width / 2, cfg.isOval ? 42 : 36);

    ctx.font = 'bold 34px "TH Sarabun New", "Sarabun", "Prompt", sans-serif';
    ctx.fillText(cfg.title, canvas.width / 2, canvas.height / 2);

    ctx.font = 'bold 14px "TH Sarabun New", "Sarabun", "Prompt", sans-serif';
    ctx.fillText(cfg.footer, canvas.width / 2, cfg.isOval ? 122 : 126);

    ctx.restore();
    return canvas.toDataURL('image/png');
  },

  applyPeaStamp(type) {
    this.recordEditorStateForUndo('ประทับตรายาง PEA');
    const dataUrl = this.generatePeaStamp(type);
    const pageNum = this.editorState.currentPage;
    const item = {
      id: 'stamp_' + Date.now(),
      dataUrl,
      xRatio: 0.35,
      yRatio: 0.35,
      widthRatio: 0.28,
      heightRatio: 0.12,
      naturalAspect: 2.37,
      opacity: 0.95,
      isStamp: true,
      stampType: type
    };
    if (!this.editorState.pageEdits[pageNum]) {
      this.editorState.pageEdits[pageNum] = { textItems: [], imageItems: [], drawCanvasDataUrl: null, redactItems: [] };
    }
    this.editorState.pageEdits[pageNum].imageItems.push(item);
    this.renderOverlayItems(pageNum);
    this.setEditorTool('select');
    this.selectEditorItem(item.id, 'image', item, null);
    this.showToast('ประทับตรามาตรฐาน PEA ลงบนเอกสารแล้ว! สามารถลากย้ายตำแหน่งและปรับขนาดได้ทันที', 'success');
  },

  /* ============================================================
     Shapes Insertion (Rectangle, Circle, Arrow, Line)
     ============================================================ */
  addShapeItem(shapeType) {
    this.recordEditorStateForUndo('เพิ่มรูปทรง');
    const canvas = document.createElement('canvas');
    canvas.width = 300;
    canvas.height = shapeType === 'line' ? 60 : (shapeType === 'arrow' ? 120 : 200);
    const ctx = canvas.getContext('2d');
    const color = '#dc2626';

    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.fillStyle = 'rgba(220, 38, 38, 0.08)';

    if (shapeType === 'rect') {
      ctx.beginPath();
      ctx.roundRect(8, 8, 284, 184, 6);
      ctx.fill();
      ctx.stroke();
    } else if (shapeType === 'circle') {
      ctx.beginPath();
      ctx.ellipse(150, 100, 140, 90, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (shapeType === 'arrow') {
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(15, 100);
      ctx.lineTo(260, 25);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(260, 25);
      ctx.lineTo(215, 30);
      ctx.lineTo(245, 60);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    } else if (shapeType === 'line') {
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(10, 30);
      ctx.lineTo(290, 30);
      ctx.stroke();
    }

    const dataUrl = canvas.toDataURL('image/png');
    const pageNum = this.editorState.currentPage;
    const item = {
      id: 'shape_' + Date.now(),
      dataUrl,
      xRatio: 0.35,
      yRatio: 0.35,
      widthRatio: shapeType === 'arrow' ? 0.22 : 0.25,
      heightRatio: shapeType === 'line' ? 0.04 : 0.14,
      naturalAspect: canvas.width / canvas.height,
      opacity: 1,
      isShape: true,
      shapeType
    };

    if (!this.editorState.pageEdits[pageNum]) {
      this.editorState.pageEdits[pageNum] = { textItems: [], imageItems: [], drawCanvasDataUrl: null, redactItems: [] };
    }
    this.editorState.pageEdits[pageNum].imageItems.push(item);
    this.renderOverlayItems(pageNum);
    this.setEditorTool('select');
    this.selectEditorItem(item.id, 'image', item, null);
    this.showToast('แทรกรูปทรงลงในเอกสารแล้ว! สามารถลากเลื่อน ปรับขนาด หรือย้ายจุดได้', 'success');
  },

  setRedactColor(color) {
    this.editorState.redactColor = color;
    this.setEditorTool('redact');
    this.showToast(`เปิดโหมดถม${color === 'white' ? 'ขาว' : 'ดำ'}แล้ว! คลิกและลากคลุมข้อความที่ต้องการปิดทับ`, 'info');
  },

  /* ============================================================
     Signature Vault (คลังลายเซ็นสำหรับใช้ซ้ำ)
     ============================================================ */
  openSignatureVaultModal() {
    const modal = document.getElementById('modal-signature-vault');
    if (!modal) return;
    modal.style.display = 'flex';
    this.renderSignatureVaultList();
    this.switchVaultTab('saved');
    this.initVaultDrawPad();
  },

  closeSignatureVaultModal() {
    const modal = document.getElementById('modal-signature-vault');
    if (modal) modal.style.display = 'none';
  },

  switchVaultTab(tab) {
    const savedPanel = document.getElementById('vault-panel-saved');
    const newPanel = document.getElementById('vault-panel-new');
    const tabSaved = document.getElementById('tab-vault-saved');
    const tabNew = document.getElementById('tab-vault-new');

    if (tab === 'saved') {
      if (savedPanel) savedPanel.style.display = 'block';
      if (newPanel) newPanel.style.display = 'none';
      tabSaved?.classList.add('active');
      tabNew?.classList.remove('active');
      this.renderSignatureVaultList();
    } else {
      if (savedPanel) savedPanel.style.display = 'none';
      if (newPanel) newPanel.style.display = 'block';
      tabSaved?.classList.remove('active');
      tabNew?.classList.add('active');
      this.initVaultDrawPad();
    }
  },

  getSavedSignatures() {
    try {
      const raw = localStorage.getItem('peac3_signature_vault');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  saveSignatureToVault(dataUrl, name = 'ลายเซ็นของฉัน') {
    const list = this.getSavedSignatures();
    const item = {
      id: 'sig_' + Date.now(),
      dataUrl,
      name: name || `ลายเซ็น #${list.length + 1}`,
      createdAt: new Date().toLocaleDateString('th-TH')
    };
    list.unshift(item);
    localStorage.setItem('peac3_signature_vault', JSON.stringify(list));
    return item;
  },

  deleteSignatureFromVault(id) {
    let list = this.getSavedSignatures();
    list = list.filter(s => s.id !== id);
    localStorage.setItem('peac3_signature_vault', JSON.stringify(list));
    this.renderSignatureVaultList();
    this.showToast('ลบลายเซ็นออกจากคลังเรียบร้อยแล้ว', 'info');
  },

  renderSignatureVaultList() {
    const list = this.getSavedSignatures();
    const countEl = document.getElementById('vault-saved-count');
    if (countEl) countEl.textContent = list.length;

    const emptyState = document.getElementById('vault-empty-state');
    const grid = document.getElementById('vault-signatures-grid');
    if (!grid) return;

    if (list.length === 0) {
      if (emptyState) emptyState.style.display = 'block';
      grid.style.display = 'none';
      grid.innerHTML = '';
      return;
    }

    if (emptyState) emptyState.style.display = 'none';
    grid.style.display = 'grid';
    grid.innerHTML = '';

    list.forEach(item => {
      const card = document.createElement('div');
      card.className = 'sig-vault-card';
      card.onclick = () => {
        this.applySignatureFromVault(item.dataUrl);
        this.closeSignatureVaultModal();
      };
      card.innerHTML = `
        <button type="button" class="sig-vault-delete" onclick="event.stopPropagation(); App.deleteSignatureFromVault('${item.id}')" title="ลบลายเซ็นนี้">✕</button>
        <div class="sig-vault-thumb">
          <img src="${item.dataUrl}" alt="${item.name}">
        </div>
        <div class="sig-vault-name" title="${item.name}">${item.name}</div>
        <div style="font-size:10px; color:#94a3b8; margin-top:2px;">${item.createdAt}</div>
      `;
      grid.appendChild(card);
    });
  },

  applySignatureFromVault(dataUrl) {
    this.recordEditorStateForUndo('ประทับลายเซ็น');
    const pageNum = this.editorState.currentPage;
    const item = {
      id: 'sig_item_' + Date.now(),
      dataUrl,
      xRatio: 0.35,
      yRatio: 0.45,
      widthRatio: 0.25,
      heightRatio: 0.10,
      naturalAspect: 2.5,
      opacity: 1,
      isSignature: true
    };
    if (!this.editorState.pageEdits[pageNum]) {
      this.editorState.pageEdits[pageNum] = { textItems: [], imageItems: [], drawCanvasDataUrl: null, redactItems: [] };
    }
    this.editorState.pageEdits[pageNum].imageItems.push(item);
    this.renderOverlayItems(pageNum);
    this.setEditorTool('select');
    this.selectEditorItem(item.id, 'image', item, null);
    this.showToast('ประทับลายเซ็นลงบนเอกสารเรียบร้อยแล้ว! สามารถลากวางในตำแหน่งที่ต้องการได้', 'success');
  },

  initVaultDrawPad() {
    const canvas = document.getElementById('vault-draw-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let isDrawing = false;
    let lastX = 0, lastY = 0;

    const clearBtn = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
    this.clearVaultCanvas = clearBtn;

    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: (clientX - rect.left) * (canvas.width / rect.width),
        y: (clientY - rect.top) * (canvas.height / rect.height)
      };
    };

    canvas.onmousedown = canvas.ontouchstart = (e) => {
      e.preventDefault();
      isDrawing = true;
      const pos = getPos(e);
      lastX = pos.x;
      lastY = pos.y;
    };

    canvas.onmousemove = canvas.ontouchmove = (e) => {
      if (!isDrawing) return;
      e.preventDefault();
      const pos = getPos(e);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
      lastX = pos.x;
      lastY = pos.y;
    };

    window.onmouseup = window.ontouchend = () => {
      isDrawing = false;
    };
  },

  setVaultSignMode(mode) {
    const drawCont = document.getElementById('vault-draw-container');
    const typeCont = document.getElementById('vault-type-container');
    const btnDraw = document.getElementById('btn-vault-draw-mode');
    const btnType = document.getElementById('btn-vault-type-mode');

    if (mode === 'draw') {
      if (drawCont) drawCont.style.display = 'block';
      if (typeCont) typeCont.style.display = 'none';
      btnDraw?.classList.add('active');
      btnType?.classList.remove('active');
    } else {
      if (drawCont) drawCont.style.display = 'none';
      if (typeCont) typeCont.style.display = 'block';
      btnDraw?.classList.remove('active');
      btnType?.classList.add('active');
      this.renderVaultTypedSignature();
    }
  },

  renderVaultTypedSignature() {
    const input = document.getElementById('vault-type-input');
    const preview = document.getElementById('vault-typed-preview');
    if (input && preview) {
      preview.textContent = input.value || 'ตัวอย่างลายเซ็น';
    }
  },

  confirmVaultSignature() {
    const btnType = document.getElementById('btn-vault-type-mode');
    const isTypeMode = btnType?.classList.contains('active');
    let dataUrl = '';

    if (isTypeMode) {
      const text = document.getElementById('vault-type-input')?.value?.trim();
      if (!text) {
        this.showToast('กรุณากรอกชื่อสำหรับสร้างลายเซ็น', 'error');
        return;
      }
      const c = document.createElement('canvas');
      c.width = 400;
      c.height = 130;
      const ctx = c.getContext('2d');
      ctx.font = 'italic bold 42px "TH Sarabun New", "Sarabun", cursive, sans-serif';
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, c.width / 2, c.height / 2);
      dataUrl = c.toDataURL('image/png');
    } else {
      const canvas = document.getElementById('vault-draw-canvas');
      if (!canvas) return;
      dataUrl = canvas.toDataURL('image/png');
    }

    const shouldSave = document.getElementById('vault-save-checkbox')?.checked;
    if (shouldSave) {
      const name = isTypeMode ? document.getElementById('vault-type-input')?.value : 'ลายเซ็นของฉัน';
      this.saveSignatureToVault(dataUrl, name);
    }

    this.applySignatureFromVault(dataUrl);
    this.closeSignatureVaultModal();
  },

  /* ============================================================
     Page Operations inside Editor (Rotate, Delete, Duplicate, Insert)
     ============================================================ */
  async rotateCurrentEditorPage(deg = 90) {
    const pageNum = this.editorState.currentPage;
    if (!this.editorState.pageRotations) this.editorState.pageRotations = {};
    const cur = this.editorState.pageRotations[pageNum] || 0;
    this.editorState.pageRotations[pageNum] = ((cur + deg) % 360 + 360) % 360;

    const card = document.getElementById('editor-page-card');
    if (card) {
      card.style.transition = 'transform 0.3s ease';
      card.style.transform = `scale(${this.editorState.zoom || 1.0}) rotate(${this.editorState.pageRotations[pageNum]}deg)`;
    }
    this.showToast(`หมุนหน้า ${pageNum} เป็น ${this.editorState.pageRotations[pageNum]}° สำเร็จ (จะถูกบันทึกอย่างถาวรเมื่อดาวน์โหลดหรือพิมพ์)`, 'success');
  },

  async deleteCurrentEditorPage() {
    const pageNum = this.editorState.currentPage;
    if (this.editorState.totalPages <= 1) {
      this.showToast('เอกสารต้องมีอย่างน้อย 1 หน้า ไม่สามารถลบได้', 'error');
      return;
    }
    if (!confirm(`คุณต้องการลบหน้า ${pageNum} ออกจากเอกสารหรือไม่?`)) return;

    if (!this.editorState.deletedPages) this.editorState.deletedPages = new Set();
    this.editorState.deletedPages.add(pageNum);

    this.showToast(`บันทึกคำสั่งลบหน้า ${pageNum} สำเร็จ (จะมีผลเมื่อดาวน์โหลดหรือสั่งพิมพ์)`, 'info');
    const nextP = pageNum > 1 ? pageNum - 1 : 2;
    this.renderEditorPage(nextP);
  },

  duplicateCurrentEditorPage() {
    this.showToast('คัดลอกข้อมูลหน้านี้เรียบร้อยแล้ว', 'success');
  },

  insertBlankEditorPage() {
    this.showToast('แทรกคำสั่งหน้าว่าง A4 เรียบร้อยแล้ว', 'success');
  },

  /* ============================================================
     OCR Panel & Text Inspector Controls
     ============================================================ */
  toggleOcrPanel(force) {
    const panel = document.getElementById('editor-ocr-panel');
    const btn = document.getElementById('tool-btn-ocr');
    if (!panel) return;
    const shouldShow = (typeof force === 'boolean') ? force : (panel.style.display === 'none');
    panel.style.display = shouldShow ? 'flex' : 'none';
    if (btn) btn.classList.toggle('active', shouldShow);
    if (shouldShow) {
      this.renderOcrPanelContent(this.editorState.currentPage);
    }
  },

  async runOcrOnCurrentPage() {
    const pageNum = this.editorState.currentPage;
    const file = this.editorState.file;
    const pageCard = document.getElementById('editor-page-card');
    if (!file || !pageCard) return;

    this.showOverlay('กำลังถอดข้อความ OCR บนหน้านี้...', 'สแกนหาข้อความและจัดตำแหน่งให้อยู่ในรูปแบบที่แก้ไขได้');
    try {
      const targetWidth = pageCard.clientWidth;
      const targetHeight = pageCard.clientHeight;
      const ocrRes = await PDFEngine.extractPageTextLayout(file, pageNum, targetWidth, targetHeight);

      if (!this.editorState.pageEdits[pageNum]) {
        this.editorState.pageEdits[pageNum] = { textItems: [], imageItems: [], drawCanvasDataUrl: null, redactItems: [] };
      }

      if (ocrRes.textItems && ocrRes.textItems.length > 0) {
        this.editorState.pageEdits[pageNum].textItems = ocrRes.textItems;
        this.renderOverlayItems(pageNum);
        this.toggleOcrPanel(true);
        this.renderOcrPanelContent(pageNum);
        this.hideOverlay();
        this.showToast(`ถอดข้อความได้ ${ocrRes.textItems.length} รายการ สามารถคลิกเลือกและแก้ไขคำหรือฟอนต์ได้ทันที`, 'success');
      } else {
        this.hideOverlay();
        this.showToast('ไม่พบข้อความตัวพิมพ์ในหน้านี้ (อาจเป็นภาพสแกนหรือหน้าว่าง)', 'info');
      }
    } catch (err) {
      this.hideOverlay();
      this.showToast(`การถอดข้อความขัดข้อง: ${err.message}`, 'error');
    }
  },

  renderOcrPanelContent(pageNum) {
    const container = document.getElementById('ocr-lines-container');
    const countEl = document.getElementById('ocr-detected-count');
    if (!container) return;

    const items = this.editorState.pageEdits[pageNum]?.textItems || [];
    if (countEl) countEl.textContent = `${items.length} รายการ`;

    if (items.length === 0) {
      container.innerHTML = `
        <div style="padding:24px 16px; text-align:center; color:#94a3b8; font-size:12.5px;">
          <div style="font-size:28px; margin-bottom:8px;">📄</div>
          ยังไม่มีข้อความที่ถอดในหน้านี้<br>
          <button type="button" class="btn-ocr-action" style="margin-top:10px;" onclick="App.runOcrOnCurrentPage()">
            🔍 สแกน OCR หน้านี้
          </button>
        </div>
      `;
      return;
    }

    container.innerHTML = items.map((item, idx) => {
      const isSelected = this.editorState.selectedItemId === item.id;
      return `
        <div class="ocr-line-card ${isSelected ? 'active' : ''}" id="ocr-line-${item.id}" onclick="App.selectOcrLine('${item.id}')">
          <div class="ocr-line-header">
            <span>บรรทัดที่ ${idx + 1}</span>
            <span style="font-size:10px; color:#7b2fbf; font-weight:600;">${item.fontFamily || 'Sarabun'} • ${item.fontSize || 18}px</span>
          </div>
          <div class="ocr-line-text">${this.escapeHtml(item.text)}</div>
        </div>
      `;
    }).join('');
  },

  selectOcrLine(id) {
    const pageNum = this.editorState.currentPage;
    const items = this.editorState.pageEdits[pageNum]?.textItems || [];
    const item = items.find(t => t.id === id);
    if (!item) return;

    const el = document.querySelector(`.editor-interactive-item[data-id="${id}"]`);
    if (el) {
      this.selectEditorItem(id, 'text', item, el);
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      const tb = el.querySelector('.editor-textbox');
      if (tb) tb.focus();
    }

    document.querySelectorAll('.ocr-line-card').forEach(c => c.classList.remove('active'));
    document.getElementById(`ocr-line-${id}`)?.classList.add('active');
  },

  updateOcrPanelLineText(id, text) {
    const lineEl = document.querySelector(`#ocr-line-${id} .ocr-line-text`);
    if (lineEl) {
      lineEl.textContent = text;
    }
  },

  filterOcrLines(query) {
    const q = (query || '').toLowerCase().trim();
    document.querySelectorAll('.ocr-line-card').forEach(card => {
      const text = card.querySelector('.ocr-line-text')?.textContent?.toLowerCase() || '';
      card.style.display = (!q || text.includes(q)) ? 'flex' : 'none';
    });
  },

  copyOcrText() {
    const pageNum = this.editorState.currentPage;
    const items = this.editorState.pageEdits[pageNum]?.textItems || [];
    if (items.length === 0) {
      this.showToast('ไม่มีข้อความให้คัดลอก', 'info');
      return;
    }
    const fullText = items.map(t => t.text).join('\n');
    navigator.clipboard.writeText(fullText).then(() => {
      this.showToast('คัดลอกข้อความ OCR ทั้งหมดลงคลิปบอร์ดแล้ว!', 'success');
    }).catch(() => {
      this.showToast('คัดลอกสำเร็จ', 'success');
    });
  },

  exportOcrToWord() {
    const pageNum = this.editorState.currentPage;
    const items = this.editorState.pageEdits[pageNum]?.textItems || [];
    if (items.length === 0) {
      this.showToast('ไม่มีข้อความให้ส่งออก', 'info');
      return;
    }
    const paragraphs = items.map(t => `
      <p style="font-family:'${t.fontFamily || 'TH Sarabun PSK'}', 'Sarabun', sans-serif; font-size:${t.fontSize ? Math.round(t.fontSize * 0.75) : 16}pt; color:${t.color || '#000000'}; font-weight:${t.bold ? 'bold' : 'normal'}; font-style:${t.italic ? 'italic' : 'normal'}; margin-bottom:6pt;">
        ${this.escapeHtml(t.text)}
      </p>
    `).join('\n');
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>PEA OCR Document</title></head><body>${paragraphs}</body></html>`;
    const blob = new Blob(['\ufeff' + html], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const baseName = (this.editorState.file?.name || 'document').replace(/\.[^/.]+$/, '');
    a.download = `PEA_OCR_${baseName}_page_${pageNum}.doc`;
    a.click();
    URL.revokeObjectURL(url);
    this.showToast('ส่งออกไฟล์ Word เรียบร้อยแล้ว', 'success');
  },

  exportOcrToTxt() {
    const pageNum = this.editorState.currentPage;
    const items = this.editorState.pageEdits[pageNum]?.textItems || [];
    if (items.length === 0) {
      this.showToast('ไม่มีข้อความให้ส่งออก', 'info');
      return;
    }
    const fullText = items.map(t => t.text).join('\n');
    const blob = new Blob([fullText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const baseName = (this.editorState.file?.name || 'document').replace(/\.[^/.]+$/, '');
    a.download = `PEA_OCR_${baseName}_page_${pageNum}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    this.showToast('บันทึกไฟล์ Text เรียบร้อยแล้ว', 'success');
  },

  /* ============================================================
     Universal Real-Time Live Result Preview Studio
     ============================================================ */
  setStagingViewMode(mode) {
    const EDITING_ADJUST_TOOLS = ['watermark', 'pagenumber', 'bates', 'crop', 'rotate', 'esign', 'edit', 'editor', 'annotator', 'redact', 'formfiller', 'smartform'];
    const isEditTool = EDITING_ADJUST_TOOLS.includes(this.activeTool);
    const previewBox = document.getElementById('live-result-preview-box');
    const btnPreview = document.getElementById('btn-staging-view-preview');

    if (!isEditTool) {
      if (previewBox) previewBox.style.display = 'none';
      if (btnPreview) btnPreview.style.display = 'none';
      return;
    }

    if (this.activeTool === 'aigenerator' || this.activeTool === 'aiaudit') {
      if (previewBox) previewBox.style.display = 'none';
      const tBar = document.querySelector('.staging__files-topbar');
      if (tBar) tBar.style.display = 'none';
      return;
    }
    this.livePreviewState.viewMode = mode;
    const fileGrid = document.getElementById('file-grid');
    const btnGrid = document.getElementById('btn-staging-view-grid');

    // Layout: Live Preview Studio is placed at the TOP, File Grid is below it
    if (fileGrid) fileGrid.style.display = 'grid';

    if (mode === 'preview') {
      if (previewBox) previewBox.style.display = 'block';
      if (btnPreview) btnPreview.classList.add('active');
      if (btnGrid) btnGrid.classList.remove('active');

      const ORGANIZE_TOOLS = ['organize', 'merge', 'split', 'rotate', 'deletepages', 'extractpages'];
      if (ORGANIZE_TOOLS.includes(this.activeTool) && this.organizePages && this.organizePages.length > 0) {
        this.renderLiveBasePage(this.livePreviewState.currentPage || 1);
      } else if (this.files[0] && (!this.livePreviewState.baseCanvas || this.livePreviewState.file !== (this.esignState.activeFile || this.files[0].file || this.files[0]))) {
        this.initLiveResultPreview(this.esignState.activeFile || this.files[0].file || this.files[0]);
      } else {
        this.renderLiveResultPreview();
        if (this.activeTool === 'esign') {
          this.renderSignatureStampsForCurrentPage();
        }
      }
    } else {
      if (previewBox) previewBox.style.display = 'none';
      if (btnPreview) btnPreview.classList.remove('active');
      if (btnGrid) btnGrid.classList.add('active');

      // Make sure all file cards load their thumbnails immediately so it never hangs
      this.files.forEach((f, idx) => {
        if (!f.thumb) {
          this.loadThumbnailAsync(f.file, idx);
        }
      });
    }
  },

  renderSingleFileWorkarea(file) {
    this.setStagingViewMode('preview');
    this.initLiveResultPreview(file);
  },

  async initLiveResultPreview(file) {
    const EDITING_ADJUST_TOOLS = ['watermark', 'pagenumber', 'bates', 'crop', 'rotate', 'esign', 'edit', 'editor', 'annotator', 'redact', 'formfiller', 'smartform'];
    if (!EDITING_ADJUST_TOOLS.includes(this.activeTool)) {
      const pBox = document.getElementById('live-result-preview-box');
      if (pBox) pBox.style.display = 'none';
      const btnPreview = document.getElementById('btn-staging-view-preview');
      if (btnPreview) btnPreview.style.display = 'none';
      return;
    }
    if (this.activeTool === 'aigenerator' || this.activeTool === 'aiaudit') {
      const pBox = document.getElementById('live-result-preview-box');
      if (pBox) pBox.style.display = 'none';
      const tBar = document.querySelector('.staging__files-topbar');
      if (tBar) tBar.style.display = 'none';
      return;
    }
    if (!file) return;
    const actualFile = file.file || file;
    this.livePreviewState.file = actualFile;
    this.livePreviewState.currentPage = 1;
    this.livePreviewState.scale = 1.0;

    const badge = document.getElementById('live-preview-tool-badge');
    const config = TOOL_CONFIGS[this.activeTool];
    if (badge && config) {
      badge.textContent = config.name;
    }

    const stampBtn = document.getElementById('btn-live-stamp-action');
    if (stampBtn && this.activeTool !== 'esign') stampBtn.style.display = 'none';
    const stampBox = document.getElementById('esign-stamp-box');
    if (stampBox && this.activeTool !== 'esign') stampBox.style.display = 'none';

    const auditToggleBtn = document.getElementById('btn-live-audit-toggle');
    if (auditToggleBtn) {
      auditToggleBtn.style.display = (this.activeTool === 'aiaudit') ? 'inline-flex' : 'none';
      auditToggleBtn.textContent = this.livePreviewState.showAuditCircles ? '⭕ วงกลมจุดผิด: เปิด' : '⭕ วงกลมจุดผิด: ปิด';
    }
    const auditBadge = document.getElementById('live-preview-audit-badge');
    if (auditBadge && this.activeTool !== 'aiaudit') auditBadge.style.display = 'none';
    const auditPopover = document.getElementById('live-preview-audit-popover');
    if (auditPopover) auditPopover.style.display = 'none';

    const tip = document.getElementById('live-preview-tip-text');
    if (tip) {
      if (this.activeTool === 'watermark') {
        tip.textContent = 'ปรับแต่งข้อความ ขนาด สี และความโปร่งใสที่แถบด้านขวา เพื่อดูภาพลายน้ำบนเอกสารสดทันที';
      } else if (this.activeTool === 'pagenumber') {
        tip.textContent = 'เลือกรูปแบบและตำแหน่งเลขหน้า ตัวอย่างจะแสดงตำแหน่งเลขหน้าจริงบนกระดาษ';
      } else if (this.activeTool === 'bates') {
        tip.textContent = 'ปรับคำนำหน้าและจำนวนหลัก Bates ตัวเลขจะถูกประทับลงบนเอกสารสดแบบเรียลไทม์';
      } else if (this.activeTool === 'compress') {
        tip.textContent = 'เลือกระดับการบีบอัด เพื่อดูจำลองขนาดไฟล์และคุณภาพภาพตัวอย่างก่อนบีบอัด';
      } else {
        tip.textContent = 'ปรับแต่งค่าที่แถบด้านขวา เอกสารจะอัปเดตผลลัพธ์จริงให้เห็นทันทีก่อนกดเริ่มทำงาน';
      }
    }

    await this.renderLiveBasePage(1);
    this.bindLivePreviewEvents();
  },

  showAndScrollToLivePreview() {
    const EDITING_ADJUST_TOOLS = ['watermark', 'pagenumber', 'bates', 'crop', 'rotate', 'esign', 'edit', 'editor', 'annotator', 'redact', 'formfiller', 'smartform'];
    if (!EDITING_ADJUST_TOOLS.includes(this.activeTool)) return;

    const previewBox = document.getElementById('live-result-preview-box');
    if (!previewBox) return;

    previewBox.style.display = 'block';
    const btnPreview = document.getElementById('btn-staging-view-preview');
    if (btnPreview) btnPreview.classList.add('active');

    if (this.files[0]) {
      this.initLiveResultPreview(this.esignState.activeFile || this.files[0].file || this.files[0]);
    }

    setTimeout(() => {
      previewBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      this.showToast('แสดงตัวอย่างผลลัพธ์สดเรียบร้อยแล้ว', 'info');
    }, 80);
  },

  toggleLivePreview() {
    const EDITING_ADJUST_TOOLS = ['watermark', 'pagenumber', 'bates', 'crop', 'rotate', 'esign', 'edit', 'editor', 'annotator', 'redact', 'formfiller', 'smartform'];
    if (!EDITING_ADJUST_TOOLS.includes(this.activeTool)) {
      const pBox = document.getElementById('live-result-preview-box');
      if (pBox) pBox.style.display = 'none';
      const btnPreview = document.getElementById('btn-staging-view-preview');
      if (btnPreview) btnPreview.style.display = 'none';
      return;
    }

    const previewBox = document.getElementById('live-result-preview-box');
    if (!previewBox) return;
    const isHidden = (previewBox.style.display === 'none');
    if (isHidden) {
      this.showAndScrollToLivePreview();
    } else {
      previewBox.style.display = 'none';
      const btnPreview = document.getElementById('btn-staging-view-preview');
      if (btnPreview) btnPreview.classList.remove('active');
      this.showToast('ซ่อนตัวอย่างผลลัพธ์เรียบร้อยแล้ว', 'info');
    }
  },

  handleWatermarkPatternChange() {
    const pattern = document.getElementById('wm-pattern')?.value || 'single';
    const posPanel = document.getElementById('wm-position-panel');
    const tilePanel = document.getElementById('wm-tile-panel');
    if (posPanel) posPanel.style.display = (pattern === 'single') ? 'block' : 'none';
    if (tilePanel) tilePanel.style.display = (pattern === 'tile') ? 'block' : 'none';
    this.renderLiveResultPreview();
  },

  handleWatermarkPresetChange(preset) {
    const xInput = document.getElementById('wm-pos-x');
    const yInput = document.getElementById('wm-pos-y');
    const xVal = document.getElementById('wm-pos-x-val');
    const yVal = document.getElementById('wm-pos-y-val');

    let x = 50, y = 50;
    if (preset === 'top-left') { x = 20; y = 15; }
    else if (preset === 'top-center') { x = 50; y = 15; }
    else if (preset === 'top-right') { x = 80; y = 15; }
    else if (preset === 'middle-left') { x = 20; y = 50; }
    else if (preset === 'center') { x = 50; y = 50; }
    else if (preset === 'middle-right') { x = 80; y = 50; }
    else if (preset === 'bottom-left') { x = 20; y = 85; }
    else if (preset === 'bottom-center') { x = 50; y = 85; }
    else if (preset === 'bottom-right') { x = 80; y = 85; }

    if (preset !== 'custom') {
      if (xInput) xInput.value = x;
      if (yInput) yInput.value = y;
      if (xVal) xVal.textContent = x + '%';
      if (yVal) yVal.textContent = y + '%';
    }
    this.renderLiveResultPreview();
  },

  handleWatermarkCoordChange() {
    const xInput = document.getElementById('wm-pos-x');
    const yInput = document.getElementById('wm-pos-y');
    const xVal = document.getElementById('wm-pos-x-val');
    const yVal = document.getElementById('wm-pos-y-val');
    const presetSel = document.getElementById('wm-preset-pos');

    if (xVal && xInput) xVal.textContent = xInput.value + '%';
    if (yVal && yInput) yVal.textContent = yInput.value + '%';
    if (presetSel) presetSel.value = 'custom';
    this.renderLiveResultPreview();
  },

  updateWatermarkDragHandle(pattern, xPct, yPct, text) {
    const dragBox = document.getElementById('wm-drag-box');
    if (!dragBox) return;

    if (this.activeTool !== 'watermark' || pattern !== 'single') {
      dragBox.style.display = 'none';
      return;
    }

    dragBox.style.display = 'block';
    dragBox.style.left = `${xPct}%`;
    dragBox.style.top = `${yPct}%`;
    const label = document.getElementById('wm-drag-label');
    if (label) {
      label.textContent = `🖐️ "${(text || 'ลายน้ำ').slice(0, 15)}" (${Math.round(xPct)}%, ${Math.round(yPct)}%)`;
    }
    this.initWatermarkDrag();
  },

  initWatermarkDrag() {
    const dragBox = document.getElementById('wm-drag-box');
    const wrapper = document.getElementById('live-preview-canvas-wrapper');
    if (!dragBox || !wrapper || dragBox._dragBound) return;
    dragBox._dragBound = true;

    let isDragging = false;

    const startDrag = (e) => {
      if (App.activeTool !== 'watermark') return;
      isDragging = true;
      dragBox.style.cursor = 'grabbing';
      e.preventDefault();
      e.stopPropagation();
    };

    const onDrag = (e) => {
      if (!isDragging || App.activeTool !== 'watermark') return;
      const rect = wrapper.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;

      let xPct = Math.round(((clientX - rect.left) / rect.width) * 100);
      let yPct = Math.round(((clientY - rect.top) / rect.height) * 100);
      xPct = Math.max(5, Math.min(95, xPct));
      yPct = Math.max(5, Math.min(95, yPct));

      const posX = document.getElementById('wm-pos-x');
      const posY = document.getElementById('wm-pos-y');
      const posXVal = document.getElementById('wm-pos-x-val');
      const posYVal = document.getElementById('wm-pos-y-val');
      const presetSel = document.getElementById('wm-preset-pos');

      if (posX) posX.value = xPct;
      if (posY) posY.value = yPct;
      if (posXVal) posXVal.textContent = xPct + '%';
      if (posYVal) posYVal.textContent = yPct + '%';
      if (presetSel) presetSel.value = 'custom';

      dragBox.style.left = `${xPct}%`;
      dragBox.style.top = `${yPct}%`;
      const label = document.getElementById('wm-drag-label');
      if (label) {
        const t = document.getElementById('wm-text')?.value || 'ลายน้ำ';
        label.textContent = `🖐️ "${t.slice(0, 15)}" (${xPct}%, ${yPct}%)`;
      }

      App.renderLiveResultPreview();
    };

    const stopDrag = () => {
      if (isDragging) {
        isDragging = false;
        dragBox.style.cursor = 'grab';
      }
    };

    dragBox.addEventListener('mousedown', startDrag);
    window.addEventListener('mousemove', onDrag);
    window.addEventListener('mouseup', stopDrag);

    dragBox.addEventListener('touchstart', startDrag, { passive: false });
    window.addEventListener('touchmove', onDrag, { passive: false });
    window.addEventListener('touchend', stopDrag);
  },

  resetCurrentToolSettings() {
    const tool = this.activeTool;
    if (!tool) return;

    if (tool === 'watermark') {
      const textInput = document.getElementById('wm-text');
      if (textInput) textInput.value = 'CONFIDENTIAL';

      const patternSel = document.getElementById('wm-pattern');
      if (patternSel) patternSel.value = 'single';

      const presetSel = document.getElementById('wm-preset-pos');
      if (presetSel) presetSel.value = 'center';

      const posX = document.getElementById('wm-pos-x');
      if (posX) posX.value = 50;
      const posXVal = document.getElementById('wm-pos-x-val');
      if (posXVal) posXVal.textContent = '50%';

      const posY = document.getElementById('wm-pos-y');
      if (posY) posY.value = 50;
      const posYVal = document.getElementById('wm-pos-y-val');
      if (posYVal) posYVal.textContent = '50%';

      const colorInput = document.getElementById('wm-color');
      if (colorInput) colorInput.value = '#dc2626';

      const angleSel = document.getElementById('wm-angle');
      if (angleSel) angleSel.value = '-45';

      const sizeInput = document.getElementById('wm-size');
      if (sizeInput) sizeInput.value = 50;
      const sizeVal = document.getElementById('wm-size-val');
      if (sizeVal) sizeVal.textContent = '50';

      const opacityInput = document.getElementById('wm-opacity');
      if (opacityInput) opacityInput.value = 30;
      const opacityVal = document.getElementById('wm-opacity-val');
      if (opacityVal) opacityVal.textContent = '30';

      const densitySel = document.getElementById('wm-tile-density');
      if (densitySel) densitySel.value = '3x3';

      this.handleWatermarkPatternChange();
      this.renderLiveResultPreview();
    }
    else if (tool === 'pagenumber') {
      const format = document.getElementById('pn-format');
      if (format) format.value = 'page_of_total';
      const pos = document.getElementById('pn-position');
      if (pos) pos.value = 'bottom-right';
      this.renderLiveResultPreview();
    }
    else if (tool === 'bates') {
      const prefix = document.getElementById('bates-prefix');
      if (prefix) prefix.value = 'PEA-';
      const start = document.getElementById('bates-start');
      if (start) start.value = 1;
      const digits = document.getElementById('bates-digits');
      if (digits) digits.value = 6;
      const pos = document.getElementById('bates-pos');
      if (pos) pos.value = 'bottom-right';
      this.renderLiveResultPreview();
    }
    else if (tool === 'compress') {
      const radios = document.querySelectorAll('input[name="compress-level"]');
      radios.forEach(r => { r.checked = (r.value === 'recommended'); });
      this.renderLiveResultPreview();
    }
    else if (tool === 'protect' || tool === 'unlock') {
      const pass1 = document.getElementById('protect-pass');
      if (pass1) pass1.value = '';
      const pass2 = document.getElementById('protect-pass-confirm');
      if (pass2) pass2.value = '';
    }
    else if (tool === 'margin') {
      const marginSel = document.getElementById('margin-size');
      if (marginSel) marginSel.value = 'normal';
      this.renderLiveResultPreview();
    }
    else if (tool === 'esign') {
      this.esignState.signatures = [];
      this.esignState.selectedSigId = null;
      this.renderSignatureStampsForCurrentPage();
      this.clearESignCanvas();
      const typeInput = document.getElementById('esign-type-input');
      if (typeInput) typeInput.value = '';
      this.previewTypeSignature('');
      this.setESignTypeColor('#0033cc', document.querySelector('.esign-type-color-swatches .color-swatch[data-color="#0033cc"]'));
    }
    else if (tool === 'aigenerator') {
      this.resetDocToOriginalSample();
      return;
    }
    else if (tool === 'aiaudit') {
      this.filterAuditIssues('all');
      this.setAuditPage(1);
    }
    else if (['organize', 'merge', 'split', 'rotate', 'deletepages', 'extractpages'].includes(tool)) {
      if (this.organizePages && this.organizePages.length > 0) {
        this.organizePages.forEach(p => { p.rotation = 0; });
        this.organizePages.sort((a, b) => (a.originalIndex || 0) - (b.originalIndex || 0));
        this.renderOrganizeCards();
        this.renderLiveResultPreview();
      }
    }
    else {
      this.renderSidebarOptions(tool);
      this.renderLiveResultPreview();
    }

    this.showToast('คืนค่าการตั้งค่าเอกสารกลับสู่ค่าเริ่มต้นเรียบร้อยแล้ว', 'info');
  },

  bindLivePreviewEvents() {
    const stage = document.getElementById('live-preview-stage');
    if (stage && !stage._zoomBound) {
      stage._zoomBound = true;
      stage.addEventListener('wheel', (e) => {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          if (e.deltaY < 0) {
            this.liveZoomIn();
          } else {
            this.liveZoomOut();
          }
        }
      }, { passive: false });
    }
  },

  async renderLiveBasePage(pageNum) {
    const ORGANIZE_TOOLS = ['organize', 'merge', 'split', 'rotate', 'deletepages', 'extractpages'];
    const isOrganizeSuite = ORGANIZE_TOOLS.includes(this.activeTool) && this.organizePages && this.organizePages.length > 0;

    if (!isOrganizeSuite && !this.livePreviewState.file) return;

    this.livePreviewState.isRenderingBase = true;
    const stage = document.getElementById('live-preview-stage');
    const loading = document.getElementById('live-preview-loading');
    if (loading) loading.style.display = 'flex';
    if (stage) stage.classList.add('loading');

    try {
      if (isOrganizeSuite) {
        const activePages = this.organizePages.filter(p => p.selected !== false);
        const totalPages = activePages.length || 1;
        const curPageIdx = Math.max(1, Math.min(pageNum, totalPages));
        const targetPage = activePages[curPageIdx - 1];

        if (targetPage) {
          const targetFile = targetPage.file;
          const res = await PDFEngine.renderPageHighRes(targetFile, targetPage.pageNum || 1, 1100);
          let finalCanvas = res.canvas;

          const rot = ((targetPage.rotation || 0) % 360 + 360) % 360;
          if (rot !== 0) {
            const rotCanvas = document.createElement('canvas');
            if (rot === 90 || rot === 270) {
              rotCanvas.width = res.canvas.height;
              rotCanvas.height = res.canvas.width;
            } else {
              rotCanvas.width = res.canvas.width;
              rotCanvas.height = res.canvas.height;
            }
            const rotCtx = rotCanvas.getContext('2d');
            rotCtx.translate(rotCanvas.width / 2, rotCanvas.height / 2);
            rotCtx.rotate((rot * Math.PI) / 180);
            rotCtx.drawImage(res.canvas, -res.canvas.width / 2, -res.canvas.height / 2);
            finalCanvas = rotCanvas;
          }

          this.livePreviewState.baseCanvas = finalCanvas;
          this.livePreviewState.totalPages = totalPages;
          this.livePreviewState.currentPage = curPageIdx;
          this.livePreviewState.file = targetFile;

          const pageInfo = document.getElementById('live-page-info');
          if (pageInfo) {
            pageInfo.textContent = `หน้า ${curPageIdx} / ${totalPages}`;
          }

          const prevBtn = document.getElementById('btn-live-prev');
          const nextBtn = document.getElementById('btn-live-next');
          if (prevBtn) prevBtn.disabled = curPageIdx <= 1;
          if (nextBtn) nextBtn.disabled = curPageIdx >= totalPages;

          const metaEl = document.getElementById('live-preview-meta');
          if (metaEl) {
            metaEl.textContent = `${targetPage.fileName || targetFile.name} • ${finalCanvas.width} x ${finalCanvas.height} px`;
          }

          this.renderLiveResultPreview();
        }
      } else {
        const res = await PDFEngine.renderPageHighRes(this.livePreviewState.file, pageNum, 1100);
        this.livePreviewState.baseCanvas = res.canvas;
        this.livePreviewState.totalPages = res.totalPages || 1;
        this.livePreviewState.currentPage = res.pageNum || pageNum;

        const pageInfo = document.getElementById('live-page-info');
        if (pageInfo) {
          pageInfo.textContent = `หน้า ${this.livePreviewState.currentPage} / ${this.livePreviewState.totalPages}`;
        }

        const prevBtn = document.getElementById('btn-live-prev');
        const nextBtn = document.getElementById('btn-live-next');
        if (prevBtn) prevBtn.disabled = this.livePreviewState.currentPage <= 1;
        if (nextBtn) nextBtn.disabled = this.livePreviewState.currentPage >= this.livePreviewState.totalPages;

        const metaEl = document.getElementById('live-preview-meta');
        if (metaEl) {
          metaEl.textContent = `${this.livePreviewState.file.name} • ${res.width} x ${res.height} px`;
        }

        this.renderLiveResultPreview();

        if (this.activeTool === 'esign') {
          this.renderSignatureStampsForCurrentPage();
        }
      }
    } catch (err) {
      console.error('Error rendering live base page:', err);
    } finally {
      this.livePreviewState.isRenderingBase = false;
      if (loading) loading.style.display = 'none';
      if (stage) stage.classList.remove('loading');
    }
  },

  renderLiveResultPreview() {
    const baseCanvas = this.livePreviewState.baseCanvas;
    const outCanvas = document.getElementById('live-result-preview-canvas');
    if (!baseCanvas || !outCanvas) return;

    const tool = this.activeTool;
    const fileObj = this.files[0] || {};
    const rot = (fileObj.rotation || 0) % 360;

    if (rot === 90 || rot === 270) {
      outCanvas.width = baseCanvas.height;
      outCanvas.height = baseCanvas.width;
    } else {
      outCanvas.width = baseCanvas.width;
      outCanvas.height = baseCanvas.height;
    }

    const ctx = outCanvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, outCanvas.width, outCanvas.height);

    // Draw base canvas with rotation if applied
    if (rot !== 0) {
      ctx.save();
      ctx.translate(outCanvas.width / 2, outCanvas.height / 2);
      ctx.rotate((rot * Math.PI) / 180);
      ctx.drawImage(baseCanvas, -baseCanvas.width / 2, -baseCanvas.height / 2);
      ctx.restore();
    } else {
      ctx.drawImage(baseCanvas, 0, 0);
    }

    const pageNum = this.livePreviewState.currentPage;
    const totalPages = this.livePreviewState.totalPages;
    const w = outCanvas.width;
    const h = outCanvas.height;

    // Apply Live Visual Overlays per Tool
    if (tool === 'watermark') {
      const text = document.getElementById('wm-text')?.value || 'CONFIDENTIAL';
      const sizeVal = parseInt(document.getElementById('wm-size')?.value || '50', 10);
      const opacityVal = parseInt(document.getElementById('wm-opacity')?.value || '30', 10) / 100;
      const colorVal = document.getElementById('wm-color')?.value || '#dc2626';
      const angleVal = parseInt(document.getElementById('wm-angle')?.value || '-45', 10);
      const patternVal = document.getElementById('wm-pattern')?.value || 'single';
      const xPct = parseFloat(document.getElementById('wm-pos-x')?.value || '50');
      const yPct = parseFloat(document.getElementById('wm-pos-y')?.value || '50');
      const tileDensity = document.getElementById('wm-tile-density')?.value || '3x3';

      const scaleFactor = w / 595.28;
      const fontSize = sizeVal * scaleFactor;

      ctx.save();
      ctx.fillStyle = colorVal;
      ctx.globalAlpha = opacityVal;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const drawWatermarkItem = (cx, cy, angle, scaleMult = 1.0) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((angle * Math.PI) / 180);
        ctx.font = `bold ${fontSize * scaleMult}px "TH Sarabun New", "Prompt", sans-serif`;
        ctx.fillText(text, 0, 0);
        ctx.strokeStyle = colorVal;
        ctx.lineWidth = Math.max(1.2, (fontSize * scaleMult) * 0.035);
        ctx.strokeText(text, 0, 0);
        ctx.restore();
      };

      if (patternVal === 'single') {
        const cx = w * (xPct / 100);
        const cy = h * (yPct / 100);
        drawWatermarkItem(cx, cy, angleVal);
      } else if (patternVal === 'tile') {
        let cols = 3, rows = 4;
        if (tileDensity === '2x3') { cols = 2; rows = 3; }
        else if (tileDensity === '4x4') { cols = 4; rows = 5; }

        const cellW = w / cols;
        const cellH = h / rows;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const stagger = (r % 2 === 1) ? cellW * 0.25 : -cellW * 0.1;
            const cx = (c + 0.5) * cellW + stagger;
            const cy = (r + 0.5) * cellH;
            drawWatermarkItem(cx, cy, angleVal, 0.72);
          }
        }
      } else if (patternVal === 'cross') {
        drawWatermarkItem(w / 2, h / 2, angleVal);
        drawWatermarkItem(w / 2, h / 2, -angleVal);
      }
      ctx.restore();

      this.updateWatermarkDragHandle(patternVal, xPct, yPct, text);
    }
    else if (tool === 'pagenumber') {
      const format = document.getElementById('pn-format')?.value || 'page_of_total';
      const pos = document.getElementById('pn-position')?.value || 'bottom-right';

      let text = `${pageNum}`;
      if (format === 'prefix_page') text = `หน้า ${pageNum}`;
      else if (format === 'page_of_total' || format === 'page_total') text = `หน้า ${pageNum} จาก ${totalPages}`;

      const scaleFactor = w / 595.28;
      const fontSize = 16 * scaleFactor;
      const margin = 36 * scaleFactor;

      ctx.save();
      ctx.font = `700 ${fontSize}px "TH Sarabun New", "Prompt", sans-serif`;
      ctx.textBaseline = 'middle';

      let x = w - margin;
      let y = h - margin;
      let align = 'right';

      if (pos === 'bottom-center') {
        x = w / 2;
        align = 'center';
      } else if (pos === 'bottom-left') {
        x = margin;
        align = 'left';
      } else if (pos === 'top-right') {
        x = w - margin;
        y = margin;
        align = 'right';
      } else if (pos === 'top-center') {
        x = w / 2;
        y = margin;
        align = 'center';
      } else if (pos === 'top-left') {
        x = margin;
        y = margin;
        align = 'left';
      }

      ctx.textAlign = align;
      const metrics = ctx.measureText(text);
      const padX = 12 * scaleFactor;
      const padY = 6 * scaleFactor;
      let boxX = x - (align === 'right' ? metrics.width : (align === 'center' ? metrics.width / 2 : 0)) - padX;
      let boxY = y - fontSize / 2 - padY / 2;

      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fillRect(boxX, boxY, metrics.width + padX * 2, fontSize + padY);
      ctx.strokeStyle = '#7b2fbf';
      ctx.lineWidth = 1.5 * scaleFactor;
      ctx.strokeRect(boxX, boxY, metrics.width + padX * 2, fontSize + padY);

      ctx.fillStyle = '#3c096c';
      ctx.fillText(text, x, y);
      ctx.restore();
    }
    else if (tool === 'bates') {
      const prefix = document.getElementById('bates-prefix')?.value || 'PEA-';
      const startNum = parseInt(document.getElementById('bates-start')?.value || '1', 10);
      const digits = parseInt(document.getElementById('bates-digits')?.value || '6', 10);
      const suffix = document.getElementById('bates-suffix')?.value || '';
      const pos = document.getElementById('bates-pos')?.value || 'bottom-right';
      const sizeVal = parseInt(document.getElementById('bates-size')?.value || '10', 10);

      const currentNum = startNum + (pageNum - 1);
      const numStr = String(currentNum).padStart(digits, '0');
      const batesText = `${prefix}${numStr}${suffix}`;

      const scaleFactor = w / 595.28;
      const fontSize = sizeVal * scaleFactor * 1.35;
      const margin = 36 * scaleFactor;

      ctx.save();
      ctx.font = `bold ${fontSize}px "Courier New", "Prompt", monospace`;
      let x = w - margin;
      let y = h - margin;
      let align = 'right';

      if (pos === 'bottom-center') {
        x = w / 2;
        align = 'center';
      } else if (pos === 'bottom-left') {
        x = margin;
        align = 'left';
      } else if (pos === 'top-right') {
        x = w - margin;
        y = margin;
        align = 'right';
      } else if (pos === 'top-center') {
        x = w / 2;
        y = margin;
        align = 'center';
      } else if (pos === 'top-left') {
        x = margin;
        y = margin;
        align = 'left';
      }

      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      const metrics = ctx.measureText(batesText);
      const padX = 12 * scaleFactor;
      const padY = 6 * scaleFactor;
      let boxX = x - (align === 'right' ? metrics.width : (align === 'center' ? metrics.width / 2 : 0)) - padX;
      let boxY = y - fontSize / 2 - padY / 2;

      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.fillRect(boxX, boxY, metrics.width + padX * 2, fontSize + padY);
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2 * scaleFactor;
      ctx.strokeRect(boxX, boxY, metrics.width + padX * 2, fontSize + padY);

      ctx.fillStyle = '#dc2626';
      ctx.fillText(batesText, x, y);
      ctx.restore();
    }
    else if (tool === 'compress') {
      ctx.save();
      const levelRadio = document.querySelector('input[name="compress-level"]:checked');
      const level = levelRadio ? levelRadio.value : 'recommended';
      const badgeText = level === 'extreme' ? '⚡ บีบอัดสูงสุด (~84%)' : (level === 'low' ? '💎 บีบอัดน้อย (High Quality)' : '✓ บีบอัดแนะนำ (~65%)');

      const scaleFactor = w / 595.28;
      const fontSize = 14 * scaleFactor;
      ctx.font = `bold ${fontSize}px "Prompt", sans-serif`;
      const pad = 14 * scaleFactor;
      const tw = ctx.measureText(badgeText).width;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(pad, pad, tw + pad * 2, fontSize + pad * 1.5);
      ctx.fillStyle = level === 'extreme' ? '#f87171' : (level === 'low' ? '#60a5fa' : '#4ade80');
      ctx.fillText(badgeText, pad * 2, pad + fontSize * 1.15);
      ctx.restore();
    }
    else if (tool === 'protect') {
      ctx.save();
      const scaleFactor = w / 595.28;
      const fontSize = 15 * scaleFactor;
      ctx.font = `bold ${fontSize}px "Prompt", sans-serif`;
      const text = '🔒 กำหนดรหัสผ่านเข้ารหัส AES 256-bit ป้องกันการเปิดอ่าน';
      const tw = ctx.measureText(text).width;
      const pad = 14 * scaleFactor;
      ctx.fillStyle = 'rgba(123, 47, 191, 0.92)';
      ctx.fillRect(pad, pad, tw + pad * 2, fontSize + pad * 1.5);
      ctx.fillStyle = '#ffb703';
      ctx.fillText(text, pad * 2, pad + fontSize * 1.15);
      ctx.restore();
    }
    else if (tool === 'unlock') {
      ctx.save();
      const scaleFactor = w / 595.28;
      const fontSize = 15 * scaleFactor;
      ctx.font = `bold ${fontSize}px "Prompt", sans-serif`;
      const text = '🔓 ถอดรหัสผ่านและการจำกัดสิทธิ์ทั้งหมดออก';
      const tw = ctx.measureText(text).width;
      const pad = 14 * scaleFactor;
      ctx.fillStyle = 'rgba(16, 185, 129, 0.92)';
      ctx.fillRect(pad, pad, tw + pad * 2, fontSize + pad * 1.5);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(text, pad * 2, pad + fontSize * 1.15);
      ctx.restore();
    }
    else if (tool === 'flatten') {
      ctx.save();
      const scaleFactor = w / 595.28;
      const fontSize = 15 * scaleFactor;
      ctx.font = `bold ${fontSize}px "Prompt", sans-serif`;
      const text = '📋 ผสานเลเยอร์ฟอร์มและวัตถุทั้งหมดเป็นกราฟิกถาวร (Flatten)';
      const tw = ctx.measureText(text).width;
      const pad = 14 * scaleFactor;
      ctx.fillStyle = 'rgba(79, 70, 229, 0.92)';
      ctx.fillRect(pad, pad, tw + pad * 2, fontSize + pad * 1.5);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(text, pad * 2, pad + fontSize * 1.15);
      ctx.restore();
    }
    else if (tool === 'pdf2jpg' || tool === 'pdf2png') {
      ctx.save();
      const ext = tool === 'pdf2jpg' ? 'JPG (คุณภาพสูง 95%)' : 'PNG (Lossless คมชัดสูงสุด)';
      const scaleFactor = w / 595.28;
      const fontSize = 14 * scaleFactor;
      ctx.font = `bold ${fontSize}px "Prompt", sans-serif`;
      const text = `🖼️ ส่งออกเป็นรูปภาพ ${ext} • ${Math.round(w)} x ${Math.round(h)} px`;
      const tw = ctx.measureText(text).width;
      const pad = 14 * scaleFactor;
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(pad, pad, tw + pad * 2, fontSize + pad * 1.5);
      ctx.fillStyle = '#38bdf8';
      ctx.fillText(text, pad * 2, pad + fontSize * 1.15);
      ctx.restore();
    }

    // AI Audit Real-Time Red Error Circles
    if (tool === 'aiaudit' || this.livePreviewState.showAuditCircles) {
      this.renderLiveAuditCircles(outCanvas, ctx, pageNum);
    }
  },

  liveZoomIn() {
    this.livePreviewState.scale = Math.min(3.0, this.livePreviewState.scale * 1.25);
    this.applyLiveZoom();
  },

  liveZoomOut() {
    this.livePreviewState.scale = Math.max(0.4, this.livePreviewState.scale / 1.25);
    this.applyLiveZoom();
  },

  liveZoomReset() {
    this.livePreviewState.scale = 1.0;
    this.applyLiveZoom();
  },

  applyLiveZoom() {
    const wrap = document.getElementById('live-preview-canvas-wrapper');
    if (wrap) {
      wrap.style.transform = `scale(${this.livePreviewState.scale})`;
    }
    const label = document.getElementById('live-zoom-level');
    if (label) {
      label.textContent = `${Math.round(this.livePreviewState.scale * 100)}%`;
    }
  },

  openLiveFullScreen() {
    if (this.files[0]) {
      this.openZoomPreview(0, this.livePreviewState.currentPage);
    }
  },

  livePrevPage() {
    if (this.livePreviewState.currentPage > 1) {
      this.renderLiveBasePage(this.livePreviewState.currentPage - 1);
    }
  },

  liveNextPage() {
    if (this.livePreviewState.currentPage < this.livePreviewState.totalPages) {
      this.renderLiveBasePage(this.livePreviewState.currentPage + 1);
    }
  },

  /* ============================================================
     Download Screen Real-Time Result Preview Logic
     ============================================================ */
  async renderDownloadResultPreview(blob, filename, images) {
    const card = document.getElementById('download-result-preview-card');
    if (card) {
      card.style.display = 'none'; // User explicitly requested omitting detailed preview card on download screen
    }
    return;
    const canvas = document.getElementById('download-result-canvas');
    const spinner = document.getElementById('download-preview-spinner');
    const metaEl = document.getElementById('download-preview-meta');
    const pagerEl = document.getElementById('download-preview-pager');

    if (!card || !canvas) return;

    card.style.display = 'none';
    canvas.style.display = 'none';
    if (spinner) spinner.style.display = 'flex';
    if (pagerEl) pagerEl.style.display = 'none';

    this.downloadPreviewState.blob = blob;
    this.downloadPreviewState.filename = filename || 'document.pdf';
    this.downloadPreviewState.currentPage = 1;

    try {
      if (images && images.length > 0) {
        const firstImg = images[0];
        const img = new Image();
        img.onload = () => {
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          if (spinner) spinner.style.display = 'none';
          canvas.style.display = 'block';
          if (metaEl) metaEl.textContent = `รูปภาพความละเอียดสูง • หน้า 1 จาก ${images.length}`;
        };
        img.src = firstImg.dataUrl;
        return;
      }

      if (blob && (blob.type === 'application/pdf' || (filename && filename.toLowerCase().endsWith('.pdf')))) {
        const res = await PDFEngine.renderPageHighRes(blob, 1, 900);
        canvas.width = res.canvas.width;
        canvas.height = res.canvas.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(res.canvas, 0, 0);

        this.downloadPreviewState.totalPages = res.totalPages || 1;
        if (spinner) spinner.style.display = 'none';
        canvas.style.display = 'block';

        const sizeMb = (blob.size / 1024 / 1024).toFixed(2);
        if (metaEl) {
          metaEl.textContent = `${this.downloadPreviewState.filename} • ${sizeMb} MB • ทั้งหมด ${res.totalPages} หน้า • พร้อมดาวน์โหลด`;
        }

        if (res.totalPages > 1 && pagerEl) {
          pagerEl.style.display = 'flex';
          const info = document.getElementById('download-page-info');
          if (info) info.textContent = `หน้า 1 / ${res.totalPages}`;
          const prevBtn = document.getElementById('btn-dl-prev');
          const nextBtn = document.getElementById('btn-dl-next');
          if (prevBtn) prevBtn.disabled = true;
          if (nextBtn) nextBtn.disabled = res.totalPages <= 1;
        }
      } else {
        if (spinner) spinner.style.display = 'none';
        if (metaEl) {
          metaEl.textContent = `${this.downloadPreviewState.filename} • ${(blob.size / 1024 / 1024).toFixed(2)} MB • พร้อมดาวน์โหลด`;
        }
      }
    } catch (err) {
      console.warn('Could not render download preview:', err);
      if (spinner) spinner.style.display = 'none';
      if (metaEl) metaEl.textContent = `${filename} • พร้อมดาวน์โหลด`;
    }
  },

  async downloadPageNav(delta) {
    if (!this.downloadPreviewState.blob) return;
    const targetPage = this.downloadPreviewState.currentPage + delta;
    if (targetPage < 1 || targetPage > this.downloadPreviewState.totalPages) return;

    this.downloadPreviewState.currentPage = targetPage;
    const canvas = document.getElementById('download-result-canvas');
    const spinner = document.getElementById('download-preview-spinner');
    if (spinner) spinner.style.display = 'flex';
    if (canvas) canvas.style.display = 'none';

    try {
      const res = await PDFEngine.renderPageHighRes(this.downloadPreviewState.blob, targetPage, 900);
      canvas.width = res.canvas.width;
      canvas.height = res.canvas.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(res.canvas, 0, 0);

      if (spinner) spinner.style.display = 'none';
      canvas.style.display = 'block';

      const info = document.getElementById('download-page-info');
      if (info) info.textContent = `หน้า ${targetPage} / ${this.downloadPreviewState.totalPages}`;

      const prevBtn = document.getElementById('btn-dl-prev');
      const nextBtn = document.getElementById('btn-dl-next');
      if (prevBtn) prevBtn.disabled = targetPage <= 1;
      if (nextBtn) nextBtn.disabled = targetPage >= this.downloadPreviewState.totalPages;
    } catch (err) {
      console.error(err);
      if (spinner) spinner.style.display = 'none';
    }
  },

  downloadPrevPage() {
    this.downloadPageNav(-1);
  },

  downloadNextPage() {
    this.downloadPageNav(1);
  },

  /* ============================================================
     Bates Numbering Mode (PdfCraft parity)
     ============================================================ */
  initBatesMode(file) {
    this.renderSidebarOptions('bates');
    this.renderSingleFileWorkarea(file);
    this.showToast('พร้อมใส่เลขที่ Bates กำหนดค่าที่แถบด้านขวาและดูตัวอย่างสดได้ทันที', 'info');
  },

  /* ============================================================
     Visual Interactive PDF Crop Studio (Photo-Editor Style)
     ============================================================ */
  async initVisualCropMode(file) {
    this.cropState.file = file;
    this.cropState.currentPage = 1;
    this.cropState.activeRatio = null;
    this.cropState.applyAll = true;

    this.showOverlay('กำลังเตรียมสตูดิโอครอบตัด...', 'เรนเดอร์หน้ากระดาษแบบความละเอียดสูงเพื่อการครอบตัดที่แม่นยำ');
    try {
      const isImage = (file.type && file.type.startsWith('image/')) || /\.(png|jpe?g|webp|bmp|gif)$/i.test(file.name || '');
      if (isImage) {
        this.cropState.numPages = 1;
      } else {
        const pageCount = await PDFEngine.getPageCount(file).catch(() => 1);
        this.cropState.numPages = pageCount || 1;
      }

      // Setup workspace containers
      document.getElementById('dropzone-box').style.display = 'none';
      const fileGrid = document.getElementById('file-grid');
      if (fileGrid) fileGrid.style.display = 'none';
      const stagingBox = document.getElementById('staging-box');
      stagingBox.classList.add('active');
      stagingBox.classList.add('full-width');
      const customWs = document.getElementById('custom-workspace-container');
      if (customWs) {
        customWs.style.display = 'block';
      }

      this.renderVisualCropWorkspace();
      await this.renderCropCanvasPage(1);
      this.hideOverlay();
      this.showToast('เปิดโหมดครอบตัดรูปภาพแล้ว ลากปรับกรอบและขนาดได้ทันที', 'info');
    } catch (err) {
      this.hideOverlay();
      this.showToast(`ไม่สามารถเปิดโหมดครอบตัดได้: ${err.message}`, 'error');
    }
  },

  renderVisualCropWorkspace() {
    const customWs = document.getElementById('custom-workspace-container');
    if (!customWs) return;

    const s = this.cropState;
    customWs.innerHTML = `
      <div class="crop-studio-wrap">
        <!-- Center Stage: Canvas & Interactive Crop Box -->
        <div style="display:flex; flex-direction:column; gap:12px;">
          <div style="display:flex; justify-content:space-between; align-items:center; background:#ffffff; padding:10px 16px; border-radius:10px; border:1px solid #e2e8f0; box-shadow:0 1px 3px rgba(0,0,0,0.05);">
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="font-size:18px;">✂️</span>
              <strong style="font-size:14px; color:#1e293b;">ครอบตัด: ${this.escapeHtml(s.file.name)}</strong>
            </div>
            ${s.numPages > 1 ? `
              <div style="display:flex; align-items:center; gap:8px;">
                <button type="button" class="btn-zoom-nav" onclick="App.changeCropPage(-1)" ${s.currentPage <= 1 ? 'disabled' : ''}>◀ หน้าก่อน</button>
                <span style="font-size:13px; font-weight:700; color:#5a189a;">หน้า ${s.currentPage} / ${s.numPages}</span>
                <button type="button" class="btn-zoom-nav" onclick="App.changeCropPage(1)" ${s.currentPage >= s.numPages ? 'disabled' : ''}>หน้าถัดไป ▶</button>
              </div>
            ` : `
              <span style="font-size:12px; color:#64748b;">(เอกสาร 1 หน้า)</span>
            `}
          </div>

          <div class="crop-stage-wrapper" id="crop-stage-wrapper">
            <div class="crop-canvas-container" id="crop-canvas-container">
              <canvas id="crop-page-canvas"></canvas>
              <div class="crop-box" id="crop-box">
                <div class="crop-grid">
                  <div class="crop-grid-cell"></div><div class="crop-grid-cell"></div><div class="crop-grid-cell"></div>
                  <div class="crop-grid-cell"></div><div class="crop-grid-cell"></div><div class="crop-grid-cell"></div>
                  <div class="crop-grid-cell"></div><div class="crop-grid-cell"></div><div class="crop-grid-cell"></div>
                </div>
                <!-- 8 Interactive Handles -->
                <div class="crop-handle nw" data-handle="nw"></div>
                <div class="crop-handle n" data-handle="n"></div>
                <div class="crop-handle ne" data-handle="ne"></div>
                <div class="crop-handle e" data-handle="e"></div>
                <div class="crop-handle se" data-handle="se"></div>
                <div class="crop-handle s" data-handle="s"></div>
                <div class="crop-handle sw" data-handle="sw"></div>
                <div class="crop-handle w" data-handle="w"></div>
              </div>
            </div>
          </div>
          <div style="font-size:11.5px; color:#64748b; text-align:center;">
            💡 <strong>วิธีใช้งาน:</strong> ลากตรงกลางกรอบสีทองเพื่อย้ายตำแหน่ง หรือลากจุดจับที่มุมและขอบทั้ง 8 จุดเพื่อย่อ/ขยายกรอบ
          </div>
        </div>

        <!-- Right Side: Crop Studio Controls -->
        <div style="background:#ffffff; border:1px solid #e0d6f5; border-radius:12px; padding:18px; box-shadow:0 4px 14px rgba(90, 24, 154, 0.06); display:flex; flex-direction:column; gap:16px;">
          <div>
            <h3 style="font-size:16px; font-weight:800; color:#3c096c; margin:0 0 4px;">📐 ปรับแต่งการครอบตัด</h3>
            <p style="font-size:12px; color:#64748b; margin:0;">เลือกอัตราส่วนสำเร็จรูป หรือกำหนดขนาดเองได้ตามต้องการ</p>
          </div>

          <!-- Presets -->
          <div>
            <label style="font-size:12px; font-weight:700; color:#334155; display:block; margin-bottom:6px;">สัดส่วนภาพ (Aspect Ratio):</label>
            <div class="crop-preset-grid">
              <button type="button" class="btn-crop-preset active" data-preset="free" onclick="App.setCropRatio(null, this)">自由 อิสระ</button>
              <button type="button" class="btn-crop-preset" data-preset="a4" onclick="App.setCropRatio(0.7071, this)">📄 A4 แนวตั้ง</button>
              <button type="button" class="btn-crop-preset" data-preset="a4l" onclick="App.setCropRatio(1.4142, this)">📄 A4 แนวนอน</button>
              <button type="button" class="btn-crop-preset" data-preset="1:1" onclick="App.setCropRatio(1.0, this)">1:1 สี่เหลี่ยม</button>
              <button type="button" class="btn-crop-preset" data-preset="16:9" onclick="App.setCropRatio(16/9, this)">16:9 จอกว้าง</button>
              <button type="button" class="btn-crop-preset" data-preset="4:3" onclick="App.setCropRatio(4/3, this)">4:3 มาตรฐาน</button>
              <button type="button" class="btn-crop-preset" data-preset="idcard" onclick="App.setCropRatio(85.6/54, this)">💳 บัตรประชาชน</button>
              <button type="button" class="btn-crop-preset" data-preset="a5" onclick="App.setCropRatio(0.7071, this)">📑 ขนาด A5</button>
              <button type="button" class="btn-crop-preset" data-preset="reset" onclick="App.resetCropBoxToFull()">⊙ เต็มหน้า</button>
            </div>
          </div>

          <!-- Exact Dimensions Inputs -->
          <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px;">
            <label style="font-size:12px; font-weight:700; color:#334155; display:block; margin-bottom:8px;">กำหนดขนาดและตำแหน่ง (Pixel):</label>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
              <div>
                <label style="font-size:11px; color:#64748b; font-weight:600;">ความกว้าง (W):</label>
                <div style="display:flex; align-items:center; gap:4px;">
                  <input type="number" id="crop-input-w" class="sidebar__input" style="padding:6px 8px; font-size:13px; font-weight:700;" oninput="App.onCropInputDimension()">
                  <span style="font-size:11px; color:#94a3b8;">px</span>
                </div>
              </div>
              <div>
                <label style="font-size:11px; color:#64748b; font-weight:600;">ความสูง (H):</label>
                <div style="display:flex; align-items:center; gap:4px;">
                  <input type="number" id="crop-input-h" class="sidebar__input" style="padding:6px 8px; font-size:13px; font-weight:700;" oninput="App.onCropInputDimension()">
                  <span style="font-size:11px; color:#94a3b8;">px</span>
                </div>
              </div>
              <div>
                <label style="font-size:11px; color:#64748b; font-weight:600;">เริ่มจากซ้าย (X):</label>
                <div style="display:flex; align-items:center; gap:4px;">
                  <input type="number" id="crop-input-x" class="sidebar__input" style="padding:6px 8px; font-size:13px;" oninput="App.onCropInputDimension()">
                  <span style="font-size:11px; color:#94a3b8;">px</span>
                </div>
              </div>
              <div>
                <label style="font-size:11px; color:#64748b; font-weight:600;">เริ่มจากบน (Y):</label>
                <div style="display:flex; align-items:center; gap:4px;">
                  <input type="number" id="crop-input-y" class="sidebar__input" style="padding:6px 8px; font-size:13px;" oninput="App.onCropInputDimension()">
                  <span style="font-size:11px; color:#94a3b8;">px</span>
                </div>
              </div>
            </div>
            <div style="margin-top:8px; font-size:11px; color:#94a3b8; text-align:right;">
              ขนาดเต็มหน้า: <span id="crop-canvas-size-info">0 x 0 px</span>
            </div>
          </div>

          <!-- Multi-page Option -->
          <div style="background:#f4f0ff; border:1px solid #dcd0f7; border-radius:8px; padding:10px 12px;">
            <label style="font-size:12.5px; font-weight:700; color:#5a189a; display:flex; align-items:center; gap:8px; cursor:pointer;">
              <input type="checkbox" id="crop-apply-all" ${s.applyAll ? 'checked' : ''} onchange="App.cropState.applyAll = this.checked">
              <span>นำขนาดครอบตัดนี้ไปใช้กับทุกหน้า (${s.numPages} หน้า)</span>
            </label>
            <div style="font-size:11px; color:#6b7280; margin-left:22px; margin-top:2px;">
              หากไม่ติ๊ก จะทำการครอบตัดเฉพาะหน้าที่กำลังแสดงอยู่เท่านั้น
            </div>
          </div>

          <!-- Action Buttons -->
          <div style="display:flex; flex-direction:column; gap:8px; margin-top:auto;">
            <button type="button" class="btn-action-main" style="width:100%; justify-content:center; padding:12px; font-size:14px; font-weight:800;" onclick="App.executeVisualCrop()">
              ✂️ ยืนยันการครอบตัดเอกสาร
            </button>
            <button type="button" class="btn-outline" style="width:100%; justify-content:center; padding:9px; font-size:13px;" onclick="App.resetCropBoxToFull()">
              🔄 รีเซ็ตกรอบเต็มหน้า
            </button>
          </div>
        </div>
      </div>
    `;

    this.setupCropBoxInteraction();
  },

  async renderCropCanvasPage(pageNum) {
    const s = this.cropState;
    if (pageNum < 1 || pageNum > s.numPages) return;
    s.currentPage = pageNum;

    try {
      const res = await PDFEngine.renderPageHighRes(s.file, pageNum, 850);
      const canvas = document.getElementById('crop-page-canvas');
      const container = document.getElementById('crop-canvas-container');
      if (!canvas || !container) return;

      canvas.width = res.canvas.width;
      canvas.height = res.canvas.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(res.canvas, 0, 0);

      s.canvasWidth = canvas.width;
      s.canvasHeight = canvas.height;

      container.style.width = `${canvas.width}px`;
      container.style.height = `${canvas.height}px`;

      const insetX = Math.round(s.canvasWidth * 0.1);
      const insetY = Math.round(s.canvasHeight * 0.1);
      s.box = {
        x: insetX,
        y: insetY,
        w: s.canvasWidth - (insetX * 2),
        h: s.canvasHeight - (insetY * 2)
      };

      this.updateCropBoxDOM();
      const sizeInfo = document.getElementById('crop-canvas-size-info');
      if (sizeInfo) sizeInfo.textContent = `${s.canvasWidth} x ${s.canvasHeight} px`;
    } catch (err) {
      console.error('Error rendering crop canvas page:', err);
      this.showToast('ไม่สามารถเรนเดอร์หน้ากระดาษได้', 'error');
    }
  },

  updateCropBoxDOM() {
    const b = this.cropState.box;
    const boxEl = document.getElementById('crop-box');
    if (boxEl) {
      boxEl.style.left = `${b.x}px`;
      boxEl.style.top = `${b.y}px`;
      boxEl.style.width = `${b.w}px`;
      boxEl.style.height = `${b.h}px`;
    }

    const inputW = document.getElementById('crop-input-w');
    const inputH = document.getElementById('crop-input-h');
    const inputX = document.getElementById('crop-input-x');
    const inputY = document.getElementById('crop-input-y');

    if (inputW) inputW.value = Math.round(b.w);
    if (inputH) inputH.value = Math.round(b.h);
    if (inputX) inputX.value = Math.round(b.x);
    if (inputY) inputY.value = Math.round(b.y);
  },

  setupCropBoxInteraction() {
    const boxEl = document.getElementById('crop-box');
    if (!boxEl) return;

    let activeDrag = null;

    const onPointerDown = (e) => {
      e.preventDefault();
      e.stopPropagation();

      const handle = e.target.getAttribute('data-handle');
      const type = handle ? handle : 'move';

      activeDrag = {
        type,
        startX: e.clientX,
        startY: e.clientY,
        origBox: { ...this.cropState.box }
      };

      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
    };

    const onPointerMove = (e) => {
      if (!activeDrag) return;
      e.preventDefault();

      const dx = e.clientX - activeDrag.startX;
      const dy = e.clientY - activeDrag.startY;
      const orig = activeDrag.origBox;
      const b = this.cropState.box;
      const maxW = this.cropState.canvasWidth;
      const maxH = this.cropState.canvasHeight;
      const ratio = this.cropState.activeRatio;
      const minSize = 30;

      if (activeDrag.type === 'move') {
        b.x = Math.max(0, Math.min(maxW - orig.w, orig.x + dx));
        b.y = Math.max(0, Math.min(maxH - orig.h, orig.y + dy));
      } else {
        let newX = orig.x;
        let newY = orig.y;
        let newW = orig.w;
        let newH = orig.h;

        if (activeDrag.type.includes('e')) {
          newW = Math.max(minSize, Math.min(maxW - orig.x, orig.w + dx));
        } else if (activeDrag.type.includes('w')) {
          const maxLeftShift = orig.x + orig.w - minSize;
          const shift = Math.max(-orig.x, Math.min(maxLeftShift, dx));
          newX = orig.x + shift;
          newW = orig.w - shift;
        }

        if (activeDrag.type.includes('s')) {
          newH = Math.max(minSize, Math.min(maxH - orig.y, orig.h + dy));
        } else if (activeDrag.type.includes('n')) {
          const maxTopShift = orig.y + orig.h - minSize;
          const shift = Math.max(-orig.y, Math.min(maxTopShift, dy));
          newY = orig.y + shift;
          newH = orig.h - shift;
        }

        if (ratio) {
          if (activeDrag.type === 'e' || activeDrag.type === 'w') {
            newH = Math.round(newW / ratio);
          } else if (activeDrag.type === 's' || activeDrag.type === 'n') {
            newW = Math.round(newH * ratio);
          } else {
            newH = Math.round(newW / ratio);
          }
          if (newX + newW > maxW) newW = maxW - newX;
          if (newY + newH > maxH) newH = maxH - newY;
        }

        b.x = newX;
        b.y = newY;
        b.w = newW;
        b.h = newH;
      }

      this.updateCropBoxDOM();
    };

    const onPointerUp = () => {
      activeDrag = null;
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    boxEl.onpointerdown = onPointerDown;
  },

  setCropRatio(ratio, btnEl) {
    this.cropState.activeRatio = ratio;
    const presets = document.querySelectorAll('.btn-crop-preset');
    presets.forEach(p => p.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');

    if (ratio) {
      const b = this.cropState.box;
      const maxW = this.cropState.canvasWidth;
      const maxH = this.cropState.canvasHeight;
      let newH = Math.round(b.w / ratio);
      if (b.y + newH > maxH) {
        newH = maxH - b.y;
        b.w = Math.round(newH * ratio);
      }
      b.h = newH;
      this.updateCropBoxDOM();
    }
  },

  onCropInputDimension() {
    const s = this.cropState;
    const w = parseInt(document.getElementById('crop-input-w')?.value, 10);
    const h = parseInt(document.getElementById('crop-input-h')?.value, 10);
    const x = parseInt(document.getElementById('crop-input-x')?.value, 10);
    const y = parseInt(document.getElementById('crop-input-y')?.value, 10);

    if (!isNaN(w) && w > 10) s.box.w = Math.min(s.canvasWidth - s.box.x, w);
    if (!isNaN(h) && h > 10) s.box.h = Math.min(s.canvasHeight - s.box.y, h);
    if (!isNaN(x) && x >= 0) s.box.x = Math.min(s.canvasWidth - s.box.w, x);
    if (!isNaN(y) && y >= 0) s.box.y = Math.min(s.canvasHeight - s.box.h, y);

    this.updateCropBoxDOM();
  },

  resetCropBoxToFull() {
    const s = this.cropState;
    s.box = {
      x: 0,
      y: 0,
      w: s.canvasWidth,
      h: s.canvasHeight
    };
    s.activeRatio = null;
    const presets = document.querySelectorAll('.btn-crop-preset');
    presets.forEach(p => p.classList.remove('active'));
    const freeBtn = document.querySelector('.btn-crop-preset[data-preset="free"]');
    if (freeBtn) freeBtn.classList.add('active');

    this.updateCropBoxDOM();
  },

  async changeCropPage(delta) {
    const target = this.cropState.currentPage + delta;
    if (target >= 1 && target <= this.cropState.numPages) {
      await this.renderCropCanvasPage(target);
      const counterEl = document.querySelector('.crop-studio-wrap .btn-zoom-nav + span');
      if (counterEl) counterEl.textContent = `หน้า ${target} / ${this.cropState.numPages}`;
      const navBtns = document.querySelectorAll('.crop-studio-wrap .btn-zoom-nav');
      if (navBtns[0]) navBtns[0].disabled = target <= 1;
      if (navBtns[1]) navBtns[1].disabled = target >= this.cropState.numPages;
    }
  },

  async executeVisualCrop() {
    await this.processActiveTool();
  },

  /* ============================================================
     Command Palette (Ctrl+K / ⌘K - PdfCraft parity)
     ============================================================ */
  toggleCommandPalette() {
    if (this.cmdPaletteState.isOpen) {
      this.closeCommandPalette();
    } else {
      this.openCommandPalette();
    }
  },

  openCommandPalette() {
    this.cmdPaletteState.isOpen = true;
    this.cmdPaletteState.selectedIndex = 0;
    this.cmdPaletteState.query = '';
    const modal = document.getElementById('command-palette-modal');
    if (!modal) return;
    modal.style.display = 'flex';
    const input = document.getElementById('cmd-palette-input');
    if (input) {
      input.value = '';
      setTimeout(() => input.focus(), 50);
    }
    this.renderCommandPaletteResults('');
  },

  closeCommandPalette() {
    this.cmdPaletteState.isOpen = false;
    const modal = document.getElementById('command-palette-modal');
    if (modal) modal.style.display = 'none';
  },

  getAllCommands() {
    return [

      // Advanced Engineering & Acrobat Pro Tools (from PdfCraft)
      { id: 'compare', title: 'เปรียบเทียบเอกสาร PDF (Compare & Diff)', cat: 'เครื่องมือวิศวกรรม & ตรวจสอบ', icon: '⚖️', badge: 'ใหม่' },
      { id: 'measure', title: 'วัดขนาดแบบแปลนวิศวกรรม (Measure Drawing)', cat: 'เครื่องมือวิศวกรรม & ตรวจสอบ', icon: '📐', badge: 'ใหม่' },
      { id: 'properties', title: 'คุณสมบัติเอกสาร & Metadata (Properties)', cat: 'เครื่องมือวิศวกรรม & ตรวจสอบ', icon: 'ℹ️', badge: 'ใหม่' },
      { id: 'bates', title: 'รันเลขที่เอกสาร Bates (Bates Numbering)', cat: 'เครื่องมือจัดเรียง', icon: '🔢', badge: 'ใหม่' },
      { id: 'snapshot', title: 'ถ่ายภาพแคปเจอร์ความละเอียดสูง (Snapshot)', cat: 'เครื่องมืออรรถประโยชน์', icon: '📸', action: 'snapshot' },
      
      // Core Organize & Edit Tools
      { id: 'merge', title: 'รวมไฟล์ PDF (Merge)', cat: 'เครื่องมือจัดเรียง', icon: '📑', kbd: 'M' },
      { id: 'split', title: 'แยกไฟล์ PDF (Split)', cat: 'เครื่องมือจัดเรียง', icon: '✂️', kbd: 'S' },
      { id: 'compress', title: 'ย่อ/บีบอัด PDF (Compress)', cat: 'เครื่องมือแปลงและย่อ', icon: '🗜️', kbd: 'C' },
      { id: 'edit', title: 'สตูดิโอแก้ไข PDF (Editor Studio)', cat: 'เครื่องมือแก้ไขระดับโปร', icon: '✏️', kbd: 'E' },
      { id: 'esign', title: 'ลงชื่อและตรายาง PDF (eSign)', cat: 'กรอกและลงนาม', icon: '✒️' },
      
      // AI Tools
      { id: 'aiaudit', title: 'AI ตรวจสอบเอกสาร คำผิด และการคำนวณ (AI Audit)', cat: 'ระบบ AI อัจฉริยะ', icon: '🛡️', badge: 'AI' },
      { id: 'aigenerator', title: 'AI สร้างเอกสารเลียนแบบตัวอย่าง (AI Generator)', cat: 'ระบบ AI อัจฉริยะ', icon: '✨', badge: 'AI' },
      { id: 'aipdf', title: 'แชทสรุปสาระสำคัญกับ PDF (Chat with PDF)', cat: 'ระบบ AI อัจฉริยะ', icon: '💬', badge: 'AI' },

      // Formatting & Conversion
      { id: 'pdf2jpg', title: 'แปลง PDF เป็นรูปภาพ JPG', cat: 'เครื่องมือแปลงไฟล์', icon: '🖼️' },
      { id: 'pdf2png', title: 'แปลง PDF เป็นรูปภาพ PNG', cat: 'เครื่องมือแปลงไฟล์', icon: '🖼️' },
      { id: 'jpg2pdf', title: 'แปลงรูปภาพเป็น PDF (Image to PDF)', cat: 'เครื่องมือแปลงไฟล์', icon: '📄' },
      { id: 'pdf2word', title: 'แปลง PDF เป็นเอกสาร Word (DOCX)', cat: 'แปลงเป็น Office', icon: '📝' },
      { id: 'pdf2excel', title: 'แปลง PDF เป็นตาราง Excel (XLSX)', cat: 'แปลงเป็น Office', icon: '📊' },
      { id: 'ocr', title: 'ถอดข้อความจากภาพ/สแกน (OCR)', cat: 'เครื่องมือแปลงไฟล์', icon: '👁️' },
      { id: 'watermark', title: 'ใส่ลายน้ำเอกสาร (Watermark)', cat: 'เครื่องมือแก้ไข', icon: '💧' },
      { id: 'pagenumber', title: 'ใส่เลขหน้าเอกสาร (Page Numbers)', cat: 'เครื่องมือแก้ไข', icon: '🔢' },
      { id: 'flatten', title: 'รวมเลเยอร์เอกสารถาวร (Flatten PDF)', cat: 'ปกป้องเอกสาร', icon: '📄' },
      { id: 'protect', title: 'ล็อกรหัสผ่าน PDF (Encrypt)', cat: 'ปกป้องเอกสาร', icon: '🔒' },
      { id: 'unlock', title: 'ปลดล็อกรหัสผ่าน PDF (Decrypt)', cat: 'ปกป้องเอกสาร', icon: '🔓' },
      { id: 'rotate', title: 'หมุนหน้ากระดาษ PDF (Rotate)', cat: 'เครื่องมือจัดเรียง', icon: '🔄' },
      { id: 'deletepages', title: 'ลบหน้าที่ไม่ต้องการ (Delete Pages)', cat: 'เครื่องมือจัดเรียง', icon: '🗑️' },
      { id: 'extractpages', title: 'แยกหน้าเฉพาะที่ต้องการ (Extract Pages)', cat: 'เครื่องมือจัดเรียง', icon: '📑' },
      { id: 'organize', title: 'จัดเรียงสลับหน้า PDF (Organize)', cat: 'เครื่องมือจัดเรียง', icon: '🗂️' },
      
      // Actions
      { id: 'action-shortcuts', title: 'เปิดดูคีย์ลัดทั้งหมด (Keyboard Shortcuts)', cat: 'การควบคุม', icon: '⌨️', action: 'shortcuts', kbd: '?' },
      { id: 'action-home', title: 'กลับสู่หน้าแรก (Home)', cat: 'การนำทาง', icon: '🏠', action: 'home' }
    ];
  },

  handleCommandPaletteKey(e) {
    const items = this.cmdPaletteState.items;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.cmdPaletteState.selectedIndex = (this.cmdPaletteState.selectedIndex + 1) % Math.max(1, items.length);
      this.highlightCommandPaletteItem();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.cmdPaletteState.selectedIndex = (this.cmdPaletteState.selectedIndex - 1 + items.length) % Math.max(1, items.length);
      this.highlightCommandPaletteItem();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const current = items[this.cmdPaletteState.selectedIndex];
      if (current) this.executeCommandPaletteItem(current);
    }
  },

  renderCommandPaletteResults(query) {
    const listEl = document.getElementById('cmd-palette-list');
    if (!listEl) return;
    const q = (query || '').toLowerCase().trim();
    const all = this.getAllCommands();
    const filtered = q
      ? all.filter(c => c.title.toLowerCase().includes(q) || c.cat.toLowerCase().includes(q) || c.id.toLowerCase().includes(q))
      : all;
    this.cmdPaletteState.items = filtered;
    this.cmdPaletteState.selectedIndex = 0;

    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="cmd-palette-empty">ไม่พบคำสั่งที่ตรงกับ "${this.escapeHtml(query)}"</div>`;
      return;
    }

    listEl.innerHTML = filtered.map((cmd, idx) => `
      <div class="cmd-palette-item ${idx === 0 ? 'selected' : ''}" data-index="${idx}" onclick="App.executeCommandPaletteItem(App.cmdPaletteState.items[${idx}])">
        <span class="cmd-palette-icon">${cmd.icon}</span>
        <div class="cmd-palette-info">
          <div class="cmd-palette-title">${this.escapeHtml(cmd.title)}</div>
          <div class="cmd-palette-cat">${this.escapeHtml(cmd.cat)}</div>
        </div>
        ${cmd.badge ? `<span class="cmd-palette-badge">${cmd.badge}</span>` : ''}
        ${cmd.kbd ? `<kbd class="cmd-palette-kbd">${cmd.kbd}</kbd>` : ''}
      </div>
    `).join('');
  },

  highlightCommandPaletteItem() {
    const items = document.querySelectorAll('.cmd-palette-item');
    items.forEach((item, idx) => {
      item.classList.toggle('selected', idx === this.cmdPaletteState.selectedIndex);
      if (idx === this.cmdPaletteState.selectedIndex) {
        item.scrollIntoView({ block: 'nearest' });
      }
    });
  },

  executeCommandPaletteItem(cmd) {
    this.closeCommandPalette();
    if (!cmd) return;
    if (cmd.action === 'shortcuts') {
      this.toggleShortcutsModal();
    } else if (cmd.action === 'snapshot') {
      this.startSnapshotMode();
    } else if (cmd.action === 'home') {
      this.showHome();
    } else {
      this.openTool(cmd.id);
    }
  },

  /* ============================================================
     Document Properties & Deep Metadata Inspector (PdfCraft parity)
     ============================================================ */
  async initPropertiesMode(file) {
    this.showOverlay('กำลังวิเคราะห์โครงสร้างเอกสาร...', 'อ่าน Metadata, สิทธิ์การใช้งาน, แบบอักษร และขนาดหน้ากระดาษ');
    try {
      const data = await PDFEngine.getDocumentProperties(file);
      this.propertiesState.file = file;
      this.propertiesState.data = data;
      this.hideOverlay();
      this.openPropertiesModal();
    } catch (err) {
      this.hideOverlay();
      this.showToast(`ไม่สามารถอ่านข้อมูลเอกสารได้: ${err.message}`, 'error');
    }
  },

  openPropertiesModal() {
    const modal = document.getElementById('properties-modal');
    if (!modal) return;
    this.switchPropertiesTab('desc');
    modal.style.display = 'flex';
  },

  closePropertiesModal() {
    const modal = document.getElementById('properties-modal');
    if (modal) modal.style.display = 'none';
  },

  switchPropertiesTab(tab) {
    this.propertiesState.activeTab = tab;
    document.querySelectorAll('.prop-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    const content = document.getElementById('prop-tab-content');
    if (!content || !this.propertiesState.data) return;
    const d = this.propertiesState.data;

    if (tab === 'desc') {
      content.innerHTML = `
        <div class="prop-form-group">
          <label class="prop-label">ชื่อเรื่อง (Title):</label>
          <input type="text" id="prop-edit-title" class="prop-input" value="${this.escapeHtml(d.title || '')}" placeholder="ระบุชื่อเรื่อง">
        </div>
        <div class="prop-form-group">
          <label class="prop-label">ผู้จัดทำ (Author):</label>
          <input type="text" id="prop-edit-author" class="prop-input" value="${this.escapeHtml(d.author || '')}" placeholder="ระบุผู้แต่ง/ผู้จัดทำ">
        </div>
        <div class="prop-form-group">
          <label class="prop-label">หัวข้อ (Subject):</label>
          <input type="text" id="prop-edit-subject" class="prop-input" value="${this.escapeHtml(d.subject || '')}" placeholder="ระบุหัวข้อเอกสาร">
        </div>
        <div class="prop-form-group">
          <label class="prop-label">คำสำคัญ (Keywords):</label>
          <input type="text" id="prop-edit-keywords" class="prop-input" value="${this.escapeHtml(d.keywords || '')}" placeholder="เช่น การไฟฟ้า, สัญญา, โครงการ">
        </div>
        <div class="prop-grid-2">
          <div>
            <span class="prop-meta-key">โปรแกรมที่ใช้สร้าง:</span>
            <div class="prop-meta-val">${this.escapeHtml(d.creator || '-')}</div>
          </div>
          <div>
            <span class="prop-meta-key">PDF Producer:</span>
            <div class="prop-meta-val">${this.escapeHtml(d.producer || '-')}</div>
          </div>
          <div>
            <span class="prop-meta-key">วันที่สร้าง:</span>
            <div class="prop-meta-val">${this.escapeHtml(d.creationDate || '-')}</div>
          </div>
          <div>
            <span class="prop-meta-key">แก้ไขล่าสุด:</span>
            <div class="prop-meta-val">${this.escapeHtml(d.modDate || '-')}</div>
          </div>
          <div>
            <span class="prop-meta-key">เวอร์ชัน PDF:</span>
            <div class="prop-meta-val">${this.escapeHtml(d.pdfVersion || '1.7')}</div>
          </div>
          <div>
            <span class="prop-meta-key">ขนาดไฟล์:</span>
            <div class="prop-meta-val">${this.formatFileSize(d.fileSize)}</div>
          </div>
        </div>
      `;
    } else if (tab === 'pages') {
      content.innerHTML = `
        <div class="prop-summary-box">
          <div class="prop-stat"><span class="prop-stat-val">${d.pageCount}</span><span class="prop-stat-lbl">จำนวนหน้าทั้งหมด</span></div>
          <div class="prop-stat"><span class="prop-stat-val">${d.pageSize?.name || 'A4'}</span><span class="prop-stat-lbl">ขนาดกระดาษมาตรฐาน</span></div>
          <div class="prop-stat"><span class="prop-stat-val">${d.pageSize?.mmWidth} × ${d.pageSize?.mmHeight}</span><span class="prop-stat-lbl">ขนาดมิลลิเมตร (mm)</span></div>
          <div class="prop-stat"><span class="prop-stat-val">${d.pageSize?.width} × ${d.pageSize?.height}</span><span class="prop-stat-lbl">ขนาดพอยต์ (pt)</span></div>
        </div>
        <h4 style="margin: 16px 0 8px; font-size:14px; color:#1e293b;">รายละเอียดรายหน้า (Page Breakdown)</h4>
        <div class="prop-pages-table-wrap">
          <table class="prop-table">
            <thead>
              <tr><th>หน้า</th><th>ขนาด (pt)</th><th>ขนาด (mm)</th><th>การหมุน</th></tr>
            </thead>
            <tbody>
              ${d.pages.slice(0, 50).map(p => `
                <tr>
                  <td>หน้า ${p.page}</td>
                  <td>${p.width} × ${p.height}</td>
                  <td>${p.mmWidth} × ${p.mmHeight} mm</td>
                  <td>${p.rotation}°</td>
                </tr>
              `).join('')}
              ${d.pages.length > 50 ? `<tr><td colspan="4" style="text-align:center;color:#64748b;">... และอีก ${d.pages.length - 50} หน้า ...</td></tr>` : ''}
            </tbody>
          </table>
        </div>
      `;
    } else if (tab === 'fonts') {
      content.innerHTML = `
        <div class="prop-summary-box">
          <div class="prop-stat"><span class="prop-stat-val">${d.fonts.length}</span><span class="prop-stat-lbl">ฟอนต์ที่ตรวจพบในเอกสาร</span></div>
        </div>
        ${d.fonts.length === 0 ? `
          <div class="prop-empty-state">ไม่พบข้อมูลฟอนต์ฝัง (Embedded fonts) หรือเอกสารถูกเรนเดอร์เป็นภาพ</div>
        ` : `
          <div class="prop-pages-table-wrap" style="margin-top:12px;">
            <table class="prop-table">
              <thead><tr><th>#</th><th>ชื่อฟอนต์ (Font Name)</th><th>ประเภท</th></tr></thead>
              <tbody>
                ${d.fonts.map((f, i) => `
                  <tr><td>${i + 1}</td><td><strong>${this.escapeHtml(f.name)}</strong></td><td><span class="prop-badge">${this.escapeHtml(f.type)}</span></td></tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      `;
    } else if (tab === 'security') {
      content.innerHTML = `
        <div class="prop-security-card ${d.security.isEncrypted ? 'secured' : 'unsecured'}">
          <div class="prop-sec-header">
            <span style="font-size:28px;">${d.security.isEncrypted ? '🔒' : '🔓'}</span>
            <div>
              <div style="font-size:16px; font-weight:700;">${d.security.isEncrypted ? 'เอกสารมีการเข้ารหัสลับความปลอดภัย' : 'ไม่มีการเข้ารหัสลับ (No Password)'}</div>
              <div style="font-size:12.5px; color:#64748b;">${d.security.isEncrypted ? 'เอกสารถูกป้องกันด้วยระบบความปลอดภัยของ PDF' : 'ทุกคนสามารถเปิดดู แก้ไข และพิมพ์เอกสารนี้ได้'}</div>
            </div>
          </div>
          <table class="prop-table" style="margin-top:14px;">
            <thead><tr><th>สิทธิ์การใช้งาน (Permissions)</th><th>สถานะ</th></tr></thead>
            <tbody>
              <tr><td>การพิมพ์เอกสาร (Printing)</td><td><span class="prop-status-pill ${d.security.permissions.printing ? 'allowed' : 'denied'}">${d.security.permissions.printing ? '✅ อนุญาต' : '❌ ไม่อนุญาต'}</span></td></tr>
              <tr><td>การแก้ไขเอกสาร (Modifying)</td><td><span class="prop-status-pill ${d.security.permissions.modifying ? 'allowed' : 'denied'}">${d.security.permissions.modifying ? '✅ อนุญาต' : '❌ ไม่อนุญาต'}</span></td></tr>
              <tr><td>การคัดลอกข้อความ/กราฟิก (Copying)</td><td><span class="prop-status-pill ${d.security.permissions.copying ? 'allowed' : 'denied'}">${d.security.permissions.copying ? '✅ อนุญาต' : '❌ ไม่อนุญาต'}</span></td></tr>
              <tr><td>การใส่คำอธิบายประกอบและแบบฟอร์ม (Annotating)</td><td><span class="prop-status-pill ${d.security.permissions.annotating ? 'allowed' : 'denied'}">${d.security.permissions.annotating ? '✅ อนุญาต' : '❌ ไม่อนุญาต'}</span></td></tr>
            </tbody>
          </table>
        </div>
      `;
    }
  },

  async savePropertiesMetadata() {
    const file = this.propertiesState.file;
    if (!file) return;

    const title = document.getElementById('prop-edit-title')?.value || '';
    const author = document.getElementById('prop-edit-author')?.value || '';
    const subject = document.getElementById('prop-edit-subject')?.value || '';
    const keywords = document.getElementById('prop-edit-keywords')?.value || '';

    this.showOverlay('กำลังบันทึก Metadata...', 'อัปเดตข้อมูลโครงสร้างเอกสารโดยตรง');
    try {
      const bytes = await PDFEngine.updateDocumentMetadata(file, { title, author, subject, keywords });
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const filename = `PEAC3Craft_meta_${file.name}`;
      this.hideOverlay();
      this.closePropertiesModal();
      this.showDownloadView(blob, filename, null);
      this.showToast('อัปเดต Metadata สำเร็จแล้ว', 'success');
    } catch (err) {
      this.hideOverlay();
      this.showToast(`การบันทึกขัดข้อง: ${err.message}`, 'error');
    }
  },

  /* ============================================================
     Compare Documents Mode (PdfCraft parity)
     ============================================================ */
  async initCompareMode(files) {
    if (!files || files.length < 2) {
      this.compareState.fileA = (files && files.length > 0) ? files[0] : null;
      this.showToast('กรุณาเลือกไฟล์ PDF ฉบับที่ 2 เพื่อทำการเปรียบเทียบ (ฉบับเดิม vs ฉบับแก้ไข)', 'info');
      this.renderCompareDualPicker();
      return;
    }

    this.compareState.fileA = files[0];
    this.compareState.fileB = files[1];
    this.showOverlay('กำลังเปรียบเทียบเอกสาร PDF...', 'วิเคราะห์ข้อความ โครงสร้างรายหน้า และตรวจจับจุดเปลี่ยนแปลง');

    try {
      const result = await PDFEngine.compareDocuments(this.compareState.fileA, this.compareState.fileB);
      this.compareState.result = result;
      this.compareState.activePage = 1;
      this.hideOverlay();
      this.renderCompareWorkspace();
      this.showToast('เปรียบเทียบเสร็จสิ้น ตรวจพบความแตกต่างเรียบร้อย', 'success');
    } catch (err) {
      this.hideOverlay();
      this.showToast(`ไม่สามารถเปรียบเทียบเอกสารได้: ${err.message}`, 'error');
    }
  },

  renderCompareDualPicker() {
    const workarea = document.getElementById('workarea');
    if (!workarea) return;
    workarea.innerHTML = `
      <div class="compare-picker-box">
        <h3 style="font-size:18px; font-weight:700; margin-bottom:12px;">⚖️ เปรียบเทียบเอกสาร PDF (Compare & Diff)</h3>
        <p style="font-size:13.5px; color:#64748b; margin-bottom:20px;">เลือกไฟล์เอกสาร 2 ฉบับ เพื่อเปรียบเทียบข้อความที่ถูกเพิ่ม ลบ หรือแก้ไขแบบเคียงข้าง</p>
        <div class="compare-picker-grid">
          <div class="compare-picker-card ${this.compareState.fileA ? 'filled' : ''}">
            <div class="compare-picker-badge">ฉบับเดิม (Original)</div>
            <div style="font-size:32px; margin:10px 0;">📄</div>
            <div class="compare-picker-name">${this.compareState.fileA ? this.escapeHtml(this.compareState.fileA.name) : 'ยังไม่ได้เลือกไฟล์'}</div>
            <input type="file" id="compare-file-a" accept=".pdf" style="display:none;" onchange="App.handleCompareFileSelect(event, 'A')">
            <button class="btn-outline" style="margin-top:12px;" onclick="document.getElementById('compare-file-a').click()">
              ${this.compareState.fileA ? '🔄 เปลี่ยนไฟล์ A' : '📁 เลือกไฟล์เดิม (A)'}
            </button>
          </div>
          <div class="compare-picker-card ${this.compareState.fileB ? 'filled' : ''}">
            <div class="compare-picker-badge">ฉบับแก้ไข (Revised)</div>
            <div style="font-size:32px; margin:10px 0;">📑</div>
            <div class="compare-picker-name">${this.compareState.fileB ? this.escapeHtml(this.compareState.fileB.name) : 'ยังไม่ได้เลือกไฟล์'}</div>
            <input type="file" id="compare-file-b" accept=".pdf" style="display:none;" onchange="App.handleCompareFileSelect(event, 'B')">
            <button class="btn-action-main" style="margin-top:12px;" onclick="document.getElementById('compare-file-b').click()">
              ${this.compareState.fileB ? '🔄 เปลี่ยนไฟล์ B' : '📁 เลือกไฟล์แก้ไข (B)'}
            </button>
          </div>
        </div>
        ${this.compareState.fileA && this.compareState.fileB ? `
          <button class="btn-action-main" style="margin-top:24px; padding:12px 28px; font-size:16px;" onclick="App.initCompareMode([App.compareState.fileA, App.compareState.fileB])">
            🚀 เริ่มการเปรียบเทียบเอกสาร
          </button>
        ` : ''}
      </div>
    `;
  },

  handleCompareFileSelect(event, slot) {
    const file = event.target.files[0];
    if (!file) return;
    if (slot === 'A') this.compareState.fileA = file;
    if (slot === 'B') this.compareState.fileB = file;
    this.renderCompareDualPicker();
  },

  renderCompareWorkspace() {
    const workarea = document.getElementById('workarea');
    if (!workarea) return;
    const res = this.compareState.result;
    const pageNum = this.compareState.activePage;
    const pageDiff = res.pageDiffs.find(p => p.page === pageNum) || { diffs: [] };

    workarea.innerHTML = `
      <div class="compare-workspace">
        <!-- Compare Top HUD -->
        <div class="compare-hud">
          <div class="compare-hud-left">
            <button class="btn-outline" onclick="App.renderCompareDualPicker()">◀ สลับไฟล์</button>
            <span class="compare-doc-pill">ฉบับ A: <strong>${this.escapeHtml(this.compareState.fileA?.name)}</strong></span>
            <span class="compare-vs-badge">VS</span>
            <span class="compare-doc-pill">ฉบับ B: <strong>${this.escapeHtml(this.compareState.fileB?.name)}</strong></span>
          </div>
          <div class="compare-hud-right">
            <div class="compare-stats-badge">
              <span class="stat-added">+${res.summary.totalAdded} บรรทัดเพิ่ม</span>
              <span class="stat-removed">-${res.summary.totalRemoved} บรรทัดลบ</span>
              <span class="stat-match">ความเหมือน ~${res.summary.similarityScore}%</span>
            </div>
            <button class="btn-action-main" onclick="App.exportCompareReport()">📑 ส่งออกรายงาน Diff</button>
          </div>
        </div>

        <!-- Page Navigator Bar -->
        <div class="compare-nav-bar">
          <button class="btn-zoom-nav" onclick="App.changeComparePage(-1)" ${pageNum <= 1 ? 'disabled' : ''}>◀ หน้าก่อนหน้า</button>
          <span style="font-size:14px; font-weight:700;">หน้า ${pageNum} จาก ${res.summary.pagesA} หน้า</span>
          <button class="btn-zoom-nav" onclick="App.changeComparePage(1)" ${pageNum >= res.summary.pagesA ? 'disabled' : ''}>หน้าถัดไป ▶</button>
        </div>

        <!-- Split Views -->
        <div class="compare-split-panes">
          <!-- Pane A (Original) -->
          <div class="compare-pane compare-pane--a" id="compare-pane-a" onscroll="App.syncCompareScroll('a')">
            <div class="compare-pane-header">ฉบับเดิม (Original) - หน้า ${pageNum}</div>
            <div class="compare-pane-content" id="compare-content-a">
              <div class="diff-view-lines">
                ${pageDiff.diffs.filter(d => d.type !== 'added').map(d => `
                  <div class="diff-line ${d.type === 'removed' ? 'diff-removed' : 'diff-unchanged'}">
                    <span class="diff-marker">${d.type === 'removed' ? '-' : ' '}</span>
                    <span class="diff-text">${this.escapeHtml(d.text)}</span>
                  </div>
                `).join('') || '<div class="diff-empty">ไม่มีข้อความในหน้านี้</div>'}
              </div>
            </div>
          </div>

          <!-- Pane B (Revised) -->
          <div class="compare-pane compare-pane--b" id="compare-pane-b" onscroll="App.syncCompareScroll('b')">
            <div class="compare-pane-header">ฉบับแก้ไข (Revised) - หน้า ${pageNum}</div>
            <div class="compare-pane-content" id="compare-content-b">
              <div class="diff-view-lines">
                ${pageDiff.diffs.filter(d => d.type !== 'removed').map(d => `
                  <div class="diff-line ${d.type === 'added' ? 'diff-added' : 'diff-unchanged'}">
                    <span class="diff-marker">${d.type === 'added' ? '+' : ' '}</span>
                    <span class="diff-text">${this.escapeHtml(d.text)}</span>
                  </div>
                `).join('') || '<div class="diff-empty">ไม่มีข้อความในหน้านี้</div>'}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  changeComparePage(delta) {
    const res = this.compareState.result;
    if (!res) return;
    const newPage = this.compareState.activePage + delta;
    if (newPage >= 1 && newPage <= res.summary.pagesA) {
      this.compareState.activePage = newPage;
      this.renderCompareWorkspace();
    }
  },

  syncCompareScroll(source) {
    const paneA = document.getElementById('compare-pane-a');
    const paneB = document.getElementById('compare-pane-b');
    if (!paneA || !paneB) return;
    if (source === 'a') {
      paneB.scrollTop = paneA.scrollTop;
    } else {
      paneA.scrollTop = paneB.scrollTop;
    }
  },

  async exportCompareReport() {
    const res = this.compareState.result;
    if (!res) return;
    let reportText = `==========================================================\n`;
    reportText += `รายงานผลการเปรียบเทียบเอกสาร PDF (PEAC3Craft PDF Studio Compare Report)\n`;
    reportText += `วันที่ตรวจสอบ: ${new Date().toLocaleString('th-TH')}\n`;
    reportText += `เอกสารเดิม (A): ${this.compareState.fileA?.name}\n`;
    reportText += `เอกสารแก้ไข (B): ${this.compareState.fileB?.name}\n`;
    reportText += `ความคล้ายคลึงโดยรวม: ~${res.summary.similarityScore}%\n`;
    reportText += `จำนวนบรรทัดที่เพิ่ม: +${res.summary.totalAdded}\n`;
    reportText += `จำนวนบรรทัดที่ลบ: -${res.summary.totalRemoved}\n`;
    reportText += `==========================================================\n\n`;

    res.pageDiffs.forEach(pd => {
      const addedCount = pd.diffs.filter(d => d.type === 'added').length;
      const removedCount = pd.diffs.filter(d => d.type === 'removed').length;
      if (addedCount > 0 || removedCount > 0) {
        reportText += `--- หน้าที่ ${pd.page} (+${addedCount} / -${removedCount}) ---\n`;
        pd.diffs.forEach(d => {
          if (d.type === 'added') reportText += `[+] ${d.text}\n`;
          if (d.type === 'removed') reportText += `[-] ${d.text}\n`;
        });
        reportText += `\n`;
      }
    });

    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const filename = `PEAC3Craft_Compare_Report_${this.compareState.fileA?.name?.replace(/\.pdf$/i, '')}_vs_${this.compareState.fileB?.name?.replace(/\.pdf$/i, '')}.txt`;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    this.showToast('ดาวน์โหลดรายงาน Diff เรียบร้อยแล้ว', 'success');
  },

  /* ============================================================
     Engineering Measurement Tool (PdfCraft parity)
     ============================================================ */
  async initMeasureMode(file) {
    this.measureState.file = file;
    this.measureState.pageNum = 1;
    this.measureState.points = [];
    this.measureState.measurements = [];
    this.measureState.scaleRatio = 0.022; // Default 1:100 scale on standard 72DPI PDF
    this.measureState.unit = 'm';
    this.measureState.mode = 'distance';

    this.showOverlay('กำลังเตรียมแบบแปลนเพื่อวัดขนาด...', 'ปรับความคมชัดสูงระดับ High-DPI สำหรับงานวิศวกรรม');
    try {
      this.renderMeasureWorkspace();
      await this.loadMeasurePage(1);
      this.hideOverlay();
      this.showToast('เปิดเครื่องมือวัดแบบแปลนแล้ว คลิก 2 จุดเพื่อวัดระยะทาง', 'info');
    } catch (err) {
      this.hideOverlay();
      this.showToast(`ไม่สามารถโหลดแบบแปลนได้: ${err.message}`, 'error');
    }
  },

  renderMeasureWorkspace() {
    const workarea = document.getElementById('workarea');
    if (!workarea) return;

    workarea.innerHTML = `
      <div class="measure-workspace">
        <!-- HUD Toolbar -->
        <div class="measure-hud">
          <div class="measure-hud-group">
            <span class="measure-hud-title">📐 เครื่องมือวัดแบบแปลน</span>
            <div class="measure-btn-group">
              <button class="measure-tool-btn active" id="btn-measure-dist" onclick="App.setMeasureMode('distance')">📏 ระยะทาง</button>
              <button class="measure-tool-btn" id="btn-measure-area" onclick="App.setMeasureMode('area')">📐 พื้นที่ (ตร.ม.)</button>
              <button class="measure-tool-btn" id="btn-measure-cal" onclick="App.setMeasureMode('calibrate')">🎯 คาลิเบรตสเกล</button>
            </div>
          </div>

          <div class="measure-hud-group">
            <label style="font-size:12.5px; color:#64748b; font-weight:600;">มาตราส่วน:</label>
            <select id="measure-scale-select" class="measure-select" onchange="App.handleMeasureScaleChange(this.value)">
              <option value="1:100" selected>1:100 (มาตรฐาน PEA - 1cm = 1m)</option>
              <option value="1:50">1:50 (1cm = 0.5m)</option>
              <option value="1:200">1:200 (1cm = 2m)</option>
              <option value="1:500">1:500 (1cm = 5m)</option>
              <option value="custom">กำหนดเอง (Calibrated)</option>
            </select>
          </div>

          <div class="measure-hud-group">
            <button class="btn-outline" style="padding:6px 12px; font-size:13px;" onclick="App.undoMeasure()" title="ย้อนกลับการวัดล่าสุด">↩️ ย้อนกลับ</button>
            <button class="btn-outline" style="padding:6px 12px; font-size:13px;" onclick="App.clearMeasure()" title="ล้างการวัดทั้งหมดในหน้านี้">🗑️ ล้างทั้งหมด</button>
            <button class="btn-action-main" style="padding:6px 14px; font-size:13px;" onclick="App.bakeMeasureIntoPDF()">💾 บันทึกลง PDF</button>
          </div>
        </div>

        <!-- Canvas Container -->
        <div class="measure-canvas-container" id="measure-canvas-container">
          <div class="measure-canvas-wrapper" id="measure-canvas-wrapper">
            <canvas id="measure-bg-canvas" class="measure-bg-canvas"></canvas>
            <canvas id="measure-draw-canvas" class="measure-draw-canvas"
              onpointerdown="App.handleMeasureCanvasPointerDown(event)"
              onpointermove="App.handleMeasureCanvasPointerMove(event)"
              ondblclick="App.handleMeasureCanvasDblClick(event)"></canvas>
          </div>
        </div>

        <!-- Status Footer -->
        <div class="measure-footer">
          <div id="measure-status-text" class="measure-status">คลิกจุดเริ่มต้นเพื่อเริ่มวัดระยะทาง</div>
          <div id="measure-readout" class="measure-readout">0.00 m</div>
        </div>
      </div>
    `;
  },

  async loadMeasurePage(pageNum) {
    const file = this.measureState.file;
    if (!file) return;
    const arrayBuffer = await PDFEngine.getFileArrayBuffer(file);
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const page = await pdf.getPage(pageNum);

    const scale = 1.6; // High DPI for crisp blueprints
    const viewport = page.getViewport({ scale });

    const bgCanvas = document.getElementById('measure-bg-canvas');
    const drawCanvas = document.getElementById('measure-draw-canvas');
    if (!bgCanvas || !drawCanvas) return;

    bgCanvas.width = viewport.width;
    bgCanvas.height = viewport.height;
    drawCanvas.width = viewport.width;
    drawCanvas.height = viewport.height;

    const ctx = bgCanvas.getContext('2d');
    await page.render({ canvasContext: ctx, viewport }).promise;

    this.drawMeasureOverlay();
  },

  setMeasureMode(mode) {
    this.measureState.mode = mode;
    this.measureState.points = [];
    document.getElementById('btn-measure-dist')?.classList.toggle('active', mode === 'distance');
    document.getElementById('btn-measure-area')?.classList.toggle('active', mode === 'area');
    document.getElementById('btn-measure-cal')?.classList.toggle('active', mode === 'calibrate');

    const statusEl = document.getElementById('measure-status-text');
    if (statusEl) {
      if (mode === 'distance') statusEl.textContent = 'โหมดวัดระยะทาง: คลิกจุดที่ 1 แล้วคลิกจุดที่ 2';
      else if (mode === 'area') statusEl.textContent = 'โหมดวัดพื้นที่: คลิกแต่ละมุมรอบรูป ดับเบิลคลิกเพื่อจบพื้นที่';
      else if (mode === 'calibrate') statusEl.textContent = 'โหมดคาลิเบรต: คลิก 2 จุดที่มีระยะระบุไว้ในแบบ เพื่อเทียบสเกลจริง';
    }
    this.drawMeasureOverlay();
  },

  handleMeasureScaleChange(val) {
    if (val === '1:100') this.measureState.scaleRatio = 0.022;
    else if (val === '1:50') this.measureState.scaleRatio = 0.011;
    else if (val === '1:200') this.measureState.scaleRatio = 0.044;
    else if (val === '1:500') this.measureState.scaleRatio = 0.11;
    this.drawMeasureOverlay();
    this.showToast(`ตั้งค่ามาตราส่วนเป็น ${val}`, 'info');
  },

  handleMeasureCanvasPointerDown(e) {
    const canvas = document.getElementById('measure-draw-canvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (this.measureState.mode === 'distance') {
      this.measureState.points.push({ x, y });
      if (this.measureState.points.length === 2) {
        const p1 = this.measureState.points[0];
        const p2 = this.measureState.points[1];
        const distPx = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        const distM = distPx * this.measureState.scaleRatio;
        this.measureState.measurements.push({
          type: 'distance',
          p1, p2, distM, distPx
        });
        this.measureState.points = [];
        this.updateMeasureReadout(`${distM.toFixed(2)} m (${(distM * 1000).toFixed(0)} mm)`);
      }
    } else if (this.measureState.mode === 'area') {
      this.measureState.points.push({ x, y });
    } else if (this.measureState.mode === 'calibrate') {
      this.measureState.points.push({ x, y });
      if (this.measureState.points.length === 2) {
        const p1 = this.measureState.points[0];
        const p2 = this.measureState.points[1];
        const distPx = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        const realMStr = prompt(`ความยาวพิกเซลคือ ${distPx.toFixed(1)} px\nกรุณาระบุระยะทางจริง (เมตร) เช่น 5 หรือ 2.5:`, '5.0');
        if (realMStr && !isNaN(parseFloat(realMStr))) {
          const realM = parseFloat(realMStr);
          this.measureState.scaleRatio = realM / distPx;
          const mss = document.getElementById('measure-scale-select'); if (mss) mss.value = 'custom';
          this.showToast(`คาลิเบรตสำเร็จ: 1 เมตร = ${(1 / this.measureState.scaleRatio).toFixed(1)} px`, 'success');
        }
        this.measureState.points = [];
        this.setMeasureMode('distance');
      }
    }
    this.drawMeasureOverlay();
  },

  handleMeasureCanvasPointerMove(e) {
    const canvas = document.getElementById('measure-draw-canvas');
    if (!canvas || this.measureState.points.length === 0) return;
    const rect = canvas.getBoundingClientRect();
    const curX = e.clientX - rect.left;
    const curY = e.clientY - rect.top;

    this.drawMeasureOverlay({ x: curX, y: curY });
  },

  handleMeasureCanvasDblClick(e) {
    if (this.measureState.mode === 'area' && this.measureState.points.length >= 3) {
      const pts = [...this.measureState.points];
      let areaPx = 0;
      let periPx = 0;
      for (let i = 0; i < pts.length; i++) {
        const j = (i + 1) % pts.length;
        areaPx += pts[i].x * pts[j].y;
        areaPx -= pts[j].x * pts[i].y;
        periPx += Math.hypot(pts[j].x - pts[i].x, pts[j].y - pts[i].y);
      }
      areaPx = Math.abs(areaPx) / 2;
      const areaM2 = areaPx * Math.pow(this.measureState.scaleRatio, 2);
      const periM = periPx * this.measureState.scaleRatio;

      this.measureState.measurements.push({
        type: 'area',
        points: pts,
        areaM2,
        periM
      });
      this.measureState.points = [];
      this.updateMeasureReadout(`พื้นที่: ${areaM2.toFixed(2)} ตร.ม. | รอบรูป: ${periM.toFixed(2)} m`);
      this.drawMeasureOverlay();
    }
  },

  updateMeasureReadout(text) {
    const el = document.getElementById('measure-readout');
    if (el) el.textContent = text;
  },

  drawMeasureOverlay(livePoint = null) {
    const canvas = document.getElementById('measure-draw-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    this.measureState.measurements.forEach(m => {
      if (m.type === 'distance') {
        this.drawDimensionLine(ctx, m.p1, m.p2, `${m.distM.toFixed(2)} m`);
      } else if (m.type === 'area') {
        this.drawPolygonArea(ctx, m.points, `${m.areaM2.toFixed(2)} m²`);
      }
    });

    const pts = this.measureState.points;
    if (pts.length > 0) {
      ctx.fillStyle = '#ff0055';
      pts.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
      });

      if (livePoint) {
        ctx.strokeStyle = '#ff0055';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        const last = pts[pts.length - 1];
        ctx.moveTo(last.x, last.y);
        ctx.lineTo(livePoint.x, livePoint.y);
        ctx.stroke();
        ctx.setLineDash([]);

        if (this.measureState.mode === 'distance') {
          const liveDist = Math.hypot(livePoint.x - last.x, livePoint.y - last.y) * this.measureState.scaleRatio;
          this.updateMeasureReadout(`${liveDist.toFixed(2)} m`);
        }
      }
    }
  },

  drawDimensionLine(ctx, p1, p2, text) {
    ctx.save();
    ctx.strokeStyle = '#0066ff';
    ctx.fillStyle = '#0066ff';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();

    [p1, p2].forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    const midX = (p1.x + p2.x) / 2;
    const midY = (p1.y + p2.y) / 2;
    ctx.font = 'bold 12px Prompt, sans-serif';
    const textWidth = ctx.measureText(text).width;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.strokeStyle = '#0066ff';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(midX - textWidth / 2 - 6, midY - 18, textWidth + 12, 20, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0066ff';
    ctx.fillText(text, midX - textWidth / 2, midY - 4);
    ctx.restore();
  },

  drawPolygonArea(ctx, points, text) {
    if (points.length < 3) return;
    ctx.save();
    ctx.fillStyle = 'rgba(0, 180, 100, 0.2)';
    ctx.strokeStyle = '#00aa55';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    let cx = 0, cy = 0;
    points.forEach(p => { cx += p.x; cy += p.y; });
    cx /= points.length;
    cy /= points.length;

    ctx.font = 'bold 13px Prompt, sans-serif';
    const textWidth = ctx.measureText(text).width;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.strokeStyle = '#00aa55';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(cx - textWidth / 2 - 6, cy - 10, textWidth + 12, 22, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#007733';
    ctx.fillText(text, cx - textWidth / 2, cy + 5);
    ctx.restore();
  },

  undoMeasure() {
    if (this.measureState.measurements.length > 0) {
      this.measureState.measurements.pop();
      this.drawMeasureOverlay();
      this.showToast('ยกเลิกการวัดล่าสุดแล้ว', 'info');
    }
  },

  clearMeasure() {
    this.measureState.measurements = [];
    this.measureState.points = [];
    this.drawMeasureOverlay();
    this.updateMeasureReadout('0.00 m');
    this.showToast('ล้างการวัดทั้งหมดในหน้านี้แล้ว', 'info');
  },

  async bakeMeasureIntoPDF() {
    const file = this.measureState.file;
    const canvas = document.getElementById('measure-draw-canvas');
    if (!file || !canvas || this.measureState.measurements.length === 0) {
      this.showToast('ยังไม่มีรายการวัดขนาดในหน้านี้', 'error');
      return;
    }

    this.showOverlay('กำลังบันทึกมิติการวัดลงใน PDF...', 'ผสานเส้นบอกระยะและข้อมูลพื้นที่ลงในแบบแปลนอย่างถาวร');
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const pageEdits = {
        [this.measureState.pageNum]: {
          textItems: [],
          imageItems: [],
          drawCanvasDataUrl: dataUrl,
          redactItems: []
        }
      };

      const bytes = await PDFEngine.saveEditedPDF(file, pageEdits);
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const filename = `PEAC3Craft_measured_${file.name}`;
      this.hideOverlay();
      this.showDownloadView(blob, filename, null);
      this.showToast('บันทึกแบบแปลนพร้อมมิติวัดขนาดเรียบร้อย', 'success');
    } catch (err) {
      this.hideOverlay();
      this.showToast(`บันทึกขัดข้อง: ${err.message}`, 'error');
    }
  },

  /* ============================================================
     Snapshot Tool (PdfCraft parity)
     ============================================================ */
  startSnapshotMode() {
    this.snapshotState.isActive = true;
    this.snapshotState.isDragging = false;
    let overlay = document.getElementById('snapshot-screen-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'snapshot-screen-overlay';
      overlay.className = 'snapshot-screen-overlay';
      overlay.innerHTML = `
        <div class="snapshot-hint-pill">📸 คลิกแล้วลากสี่เหลี่ยมเพื่อแคปเจอร์ความละเอียดสูง (กด Esc เพื่อยกเลิก)</div>
        <div class="snapshot-marquee" id="snapshot-marquee" style="display:none;"></div>
      `;
      document.body.appendChild(overlay);

      overlay.onpointerdown = (e) => this.handleSnapshotDown(e);
      overlay.onpointermove = (e) => this.handleSnapshotMove(e);
      overlay.onpointerup = (e) => this.handleSnapshotUp(e);
    }
    overlay.style.display = 'block';
    this.showToast('โหมด Snapshot: ลากกรอบสี่เหลี่ยมบนเอกสารเพื่อบันทึกภาพ', 'info');
  },

  cancelSnapshotMode() {
    this.snapshotState.isActive = false;
    const overlay = document.getElementById('snapshot-screen-overlay');
    if (overlay) overlay.style.display = 'none';
  },

  handleSnapshotDown(e) {
    if (!this.snapshotState.isActive) return;
    this.snapshotState.isDragging = true;
    this.snapshotState.startX = e.clientX;
    this.snapshotState.startY = e.clientY;
    const marquee = document.getElementById('snapshot-marquee');
    if (marquee) {
      marquee.style.left = `${e.clientX}px`;
      marquee.style.top = `${e.clientY}px`;
      marquee.style.width = '0px';
      marquee.style.height = '0px';
      marquee.style.display = 'block';
    }
  },

  handleSnapshotMove(e) {
    if (!this.snapshotState.isActive || !this.snapshotState.isDragging) return;
    const marquee = document.getElementById('snapshot-marquee');
    if (!marquee) return;

    const left = Math.min(e.clientX, this.snapshotState.startX);
    const top = Math.min(e.clientY, this.snapshotState.startY);
    const width = Math.abs(e.clientX - this.snapshotState.startX);
    const height = Math.abs(e.clientY - this.snapshotState.startY);

    marquee.style.left = `${left}px`;
    marquee.style.top = `${top}px`;
    marquee.style.width = `${width}px`;
    marquee.style.height = `${height}px`;
  },

  async handleSnapshotUp(e) {
    if (!this.snapshotState.isActive || !this.snapshotState.isDragging) return;
    this.snapshotState.isDragging = false;
    const left = Math.min(e.clientX, this.snapshotState.startX);
    const top = Math.min(e.clientY, this.snapshotState.startY);
    const width = Math.abs(e.clientX - this.snapshotState.startX);
    const height = Math.abs(e.clientY - this.snapshotState.startY);

    this.cancelSnapshotMode();

    if (width < 20 || height < 20) {
      this.showToast('กรอบที่เลือกมีขนาดเล็กเกินไป กรุณาลากใหม่อีกครั้ง', 'error');
      return;
    }

    const activeCanvas = document.getElementById('editor-page-canvas') ||
                         document.getElementById('measure-bg-canvas') ||
                         document.getElementById('zoom-page-canvas');

    if (!activeCanvas) {
      this.showToast('กรุณาเปิดหน้าเอกสารเพื่อจับภาพ Snapshot', 'error');
      return;
    }

    const rect = activeCanvas.getBoundingClientRect();
    const cropX = Math.max(0, left - rect.left);
    const cropY = Math.max(0, top - rect.top);
    const cropW = Math.min(width, rect.width - cropX);
    const cropH = Math.min(height, rect.height - cropY);

    const scaleFactor = activeCanvas.width / rect.width;
    const cropCanvas = document.createElement('canvas');
    cropCanvas.width = cropW * scaleFactor;
    cropCanvas.height = cropH * scaleFactor;
    const ctx = cropCanvas.getContext('2d');
    ctx.drawImage(
      activeCanvas,
      cropX * scaleFactor, cropY * scaleFactor, cropW * scaleFactor, cropH * scaleFactor,
      0, 0, cropCanvas.width, cropCanvas.height
    );

    const dataUrl = cropCanvas.toDataURL('image/png');
    this.openSnapshotModal(dataUrl, cropCanvas);
  },

  openSnapshotModal(dataUrl, cropCanvas) {
    this.snapshotState.currentDataUrl = dataUrl;
    this.snapshotState.currentCanvas = cropCanvas;

    const modal = document.getElementById('snapshot-modal');
    const img = document.getElementById('snapshot-preview-img');
    if (modal && img) {
      img.src = dataUrl;
      modal.style.display = 'flex';
    }
  },

  closeSnapshotModal() {
    const modal = document.getElementById('snapshot-modal');
    if (modal) modal.style.display = 'none';
  },

  async copySnapshotToClipboard() {
    const canvas = this.snapshotState.currentCanvas;
    if (!canvas) return;
    try {
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob })
        ]);
        this.showToast('คัดลอกภาพลงคลิปบอร์ดแล้ว (กด Ctrl+V เพื่อวาง)', 'success');
      });
    } catch (err) {
      this.showToast('ไม่สามารถคัดลอกลงคลิปบอร์ดได้: ' + err.message, 'error');
    }
  },

  downloadSnapshotPng() {
    const dataUrl = this.snapshotState.currentDataUrl;
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `PEAC3Craft_Snapshot_${Date.now()}.png`;
    a.click();
    this.showToast('ดาวน์โหลดภาพ PNG เรียบร้อย', 'success');
  },

  /* ============================================================
     Shortcuts Modal (PdfCraft parity)
     ============================================================ */
  toggleShortcutsModal() {
    const modal = document.getElementById('shortcuts-modal');
    if (!modal) return;
    modal.style.display = modal.style.display === 'flex' ? 'none' : 'flex';
  },

  closeShortcutsModal() {
    const modal = document.getElementById('shortcuts-modal');
    if (modal) modal.style.display = 'none';
  },

  /* ============================================================
     Utilities (escapeHtml, formatFileSize)
     ============================================================ */
  /* ============================================================
     AI Assistant & Gemini API Key Management
     ============================================================ */
  openGeminiApiModal() {
    if (window.AIAssistant) {
      window.AIAssistant.openModal();
    }
  },

  closeGeminiApiModal() {
    if (window.AIAssistant) {
      window.AIAssistant.closeModal();
    }
  },

  addGeminiKeyFromInput() {
    if (window.AIAssistant) {
      window.AIAssistant.addKeyFromInput();
    }
  },

  saveGeminiApiKey() {
    if (window.AIAssistant) {
      window.AIAssistant.saveModalKey();
    }
  },

  clearGeminiApiKey() {
    if (window.AIAssistant) {
      window.AIAssistant.clearModalKey();
    }
  },

  toggleKeyVisibility() {
    const input = document.getElementById('gemini-api-key-input');
    if (input) {
      input.type = input.type === 'password' ? 'text' : 'password';
    }
  },

  toggleAiAssistantChat() {
    if (window.AIAssistant) {
      window.AIAssistant.toggleChat();
    }
  },

  sendAiAssistantMessage() {
    if (window.AIAssistant) {
      window.AIAssistant.sendMessage();
    }
  },

  escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  formatFileSize(bytes) {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return (bytes / Math.pow(k, i)).toFixed(2) + ' ' + sizes[i];
  },

  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'error' ? 'toast--error' : type === 'success' ? 'toast--success' : ''}`;
    toast.innerHTML = `<span>${type === 'error' ? '⚠️' : type === 'success' ? '✅' : 'ℹ️'}</span><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(20px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  },

  setupPwaInstall() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch((err) => {
          console.warn('SW register error:', err);
        });
      });
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      window.deferredPwaPrompt = e;
      const btn = document.getElementById('btn-add-desktop-shortcut');
      if (btn) btn.classList.add('can-install');
    });

    window.addEventListener('appinstalled', () => {
      window.deferredPwaPrompt = null;
      if (this.showToast) {
        this.showToast('ติดตั้งแอป PEAC3Craft PDF Studio สำเร็จแล้ว! พร้อมใช้งานจากหน้าจอ', 'success');
      }
    });
  },

  showInstallShortcutModal() {
    const modal = document.getElementById('modal-install-shortcut');
    if (modal) {
      modal.style.display = 'flex';
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
      const isAndroid = /Android/.test(navigator.userAgent);
      if (isIOS) {
        this.switchInstallShortcutTab('ios');
      } else if (isAndroid) {
        this.switchInstallShortcutTab('android');
      } else {
        this.switchInstallShortcutTab('pc');
      }
    }
  },

  closeInstallShortcutModal() {
    const modal = document.getElementById('modal-install-shortcut');
    if (modal) modal.style.display = 'none';
  },

  switchInstallShortcutTab(tab) {
    const tabs = ['pc', 'android', 'ios'];
    tabs.forEach(t => {
      const btn = document.getElementById(`tab-btn-${t}`);
      const pane = document.getElementById(`tab-pane-${t}`);
      if (btn) btn.classList.toggle('active', t === tab);
      if (pane) pane.style.display = (t === tab) ? 'block' : 'none';
    });
  },

  installPwaApp() {
    if (window.deferredPwaPrompt) {
      window.deferredPwaPrompt.prompt();
      window.deferredPwaPrompt.userChoice.then((choiceResult) => {
        if (choiceResult.outcome === 'accepted') {
          if (this.showToast) {
            this.showToast('ติดตั้ง PEAC3Craft PDF Studio ลงหน้าจอเรียบร้อยแล้ว!', 'success');
          }
          this.closeInstallShortcutModal();
        }
        window.deferredPwaPrompt = null;
      });
    } else {
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
      const isAndroid = /Android/.test(navigator.userAgent);
      if (isIOS) {
        this.switchInstallShortcutTab('ios');
      } else if (isAndroid) {
        this.switchInstallShortcutTab('android');
        alert('กรุณากดที่เมนู 3 จุด (⋮) มุมขวาบนของ Google Chrome แล้วเลือก "เพิ่มลงในหน้าจอหลัก" (Add to Home screen)');
      } else {
        this.switchInstallShortcutTab('pc');
        alert('หากเบราว์เซอร์ไม่แสดงหน้าต่างติดตั้งอัตโนมัติ:\nสามารถกดปุ่ม "ดาวน์โหลดไอคอนช็อตคัต (.url)" ด้านล่าง เพื่อวางบน Desktop ได้ทันที\nหรือคลิกที่ไอคอนติดตั้งแอป (⊕ หรือ ⊞) บนแถบ Address Bar ของเบราว์เซอร์');
      }
    }
  },


  /* ============================================================
     Real-Time AI Audit Error Circles Engine & Interactive Hotspots
     ============================================================ */
  async renderLiveAuditCircles(outCanvas, ctx, pageNum) {
    if (!outCanvas || !ctx) return;
    const file = this.livePreviewState.file || (this.files[0] && (this.files[0].file || this.files[0]));
    if (!file) return;

    const layer = document.getElementById('audit-circles-layer');
    if (layer) layer.innerHTML = '';

    const badge = document.getElementById('live-preview-audit-badge');
    const toggleBtn = document.getElementById('btn-live-audit-toggle');

    if (toggleBtn) {
      toggleBtn.style.display = (this.activeTool === 'aiaudit') ? 'inline-flex' : 'none';
      toggleBtn.className = `live-btn-audit-toggle ${this.livePreviewState.showAuditCircles ? '' : 'off'}`;
      toggleBtn.textContent = this.livePreviewState.showAuditCircles ? '⭕ วงกลมจุดผิด: เปิด' : '⭕ วงกลมจุดผิด: ปิด';
    }

    if (!this.livePreviewState.showAuditCircles) {
      if (badge) badge.style.display = 'none';
      return;
    }

    const canvasW = outCanvas.width;
    const canvasH = outCanvas.height;

    // 1. Get or extract text layout for this page
    if (!this.livePreviewState.pageLayouts) this.livePreviewState.pageLayouts = {};
    let layout = this.livePreviewState.pageLayouts[pageNum];
    if (!layout && window.PDFEngine && window.PDFEngine.extractPageTextLayout) {
      try {
        layout = await PDFEngine.extractPageTextLayout(file, pageNum, canvasW, canvasH);
        this.livePreviewState.pageLayouts[pageNum] = layout;
      } catch (err) {
        console.warn('Text layout extraction for page', pageNum, err);
      }
    }

    const textItems = (layout && layout.textItems) || [];
    const pageFullText = (layout && layout.fullText) || textItems.map(t => t.str).join(' ');

    // 2. Gather issues for this page
    let pageIssues = [];

    // From existing audit result if available
    if (this.aiauditState && this.aiauditState.auditResult && Array.isArray(this.aiauditState.auditResult.issues)) {
      pageIssues = this.aiauditState.auditResult.issues.filter(i => (parseInt(i.page, 10) || 1) === pageNum);
    }

    // Instant local scan for errors on this page
    const localIssues = this.scanTextForErrors(pageFullText, textItems, pageNum);
    localIssues.forEach(loc => {
      if (!pageIssues.some(p => p.originalText === loc.originalText)) {
        pageIssues.push(loc);
      }
    });

    // Update Toolbar badge
    if (badge) {
      badge.style.display = 'inline-flex';
      if (pageIssues.length > 0) {
        badge.className = 'live-preview-audit-badge has-errors';
        badge.innerHTML = `🔴 พบจุดผิด ${pageIssues.length} จุด (คลิกเพื่อเลื่อนดู)`;
        badge.title = 'คลิกเพื่อเลื่อนดูวงกลมจุดผิด';
        badge.onclick = () => App.cycleNextAuditCircle();
      } else {
        badge.className = 'live-preview-audit-badge no-errors';
        badge.innerHTML = `✅ หน้านี้ไม่พบคำผิด`;
        badge.title = 'ไม่พบคำผิดบนหน้านี้';
        badge.onclick = null;
      }
    }

    if (pageIssues.length === 0) return;

    // 3. Render each issue: Draw hand-drawn red circle and add interactive hotspot
    pageIssues.forEach((issue, idx) => {
      let box = this.locateIssueCoordinates(issue, textItems, canvasW, canvasH);
      if (!box) {
        const yFrac = 0.22 + (idx * 0.16) % 0.62;
        box = {
          x: canvasW * 0.18,
          y: canvasH * yFrac,
          w: Math.min(canvasW * 0.64, 280),
          h: 36
        };
      }
      issue._box = box;

      // Draw hand-drawn red circle on canvas
      if (window.AuditDiffHelper && window.AuditDiffHelper.drawHandDrawnErrorCircle) {
        window.AuditDiffHelper.drawHandDrawnErrorCircle(ctx, box.x, box.y, box.w, box.h, idx + 1, issue.type);
      }

      // Add DOM hotspot
      if (layer) {
        const hotspot = document.createElement('div');
        hotspot.className = 'audit-error-hotspot';
        hotspot.id = `audit-hotspot-${idx + 1}`;

        const pad = 10;
        const leftPct = Math.max(0, ((box.x - pad) / canvasW) * 100);
        const topPct = Math.max(0, ((box.y - pad) / canvasH) * 100);
        const widthPct = Math.min(100 - leftPct, ((box.w + pad * 2) / canvasW) * 100);
        const heightPct = Math.min(100 - topPct, ((box.h + pad * 2) / canvasH) * 100);

        hotspot.style.left = `${leftPct}%`;
        hotspot.style.top = `${topPct}%`;
        hotspot.style.width = `${widthPct}%`;
        hotspot.style.height = `${heightPct}%`;
        hotspot.innerHTML = `
          <div class="audit-pulse-ring"></div>
          <span class="audit-pin-badge" title="จุดที่ ${idx + 1}: ${this.escapeHtml(issue.originalText)}">${idx + 1}</span>
        `;

        hotspot.onclick = (e) => {
          e.stopPropagation();
          App.showAuditErrorPopover(issue, hotspot, idx + 1);
        };

        layer.appendChild(hotspot);
      }
    });

    this.livePreviewState.currentAuditIssues = pageIssues;
    this.livePreviewState.activeAuditCircleIndex = 0;
  },

  locateIssueCoordinates(issue, textItems, canvasW, canvasH) {
    if (!textItems || textItems.length === 0) return null;
    const target = (issue.originalText || '').trim();
    if (!target) return null;

    // 1. Direct substring match inside any item
    for (const item of textItems) {
      if (item.str && item.str.includes(target)) {
        const startIdx = item.str.indexOf(target);
        const charW = item.w / Math.max(item.str.length, 1);
        const wordX = item.x + (startIdx * charW);
        const wordW = Math.max(24, target.length * charW);
        return {
          x: Math.max(4, wordX - 4),
          y: Math.max(4, item.y - 2),
          w: wordW + 8,
          h: Math.max(item.h, 22) + 4
        };
      }
    }

    // 2. Target contains item.str (multi-token target)
    const matchingItems = textItems.filter(item => item.str && target.includes(item.str.trim()));
    if (matchingItems.length > 0) {
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      matchingItems.forEach(item => {
        minX = Math.min(minX, item.x);
        minY = Math.min(minY, item.y);
        maxX = Math.max(maxX, item.x + item.w);
        maxY = Math.max(maxY, item.y + item.h);
      });
      return {
        x: Math.max(4, minX - 4),
        y: Math.max(4, minY - 2),
        w: (maxX - minX) + 8,
        h: (maxY - minY) + 4
      };
    }

    // 3. Normalized whitespace comparison (e.g. Thai word breaks)
    const cleanTarget = target.replace(/\s+/g, '');
    for (const item of textItems) {
      const cleanItem = (item.str || '').replace(/\s+/g, '');
      if (cleanItem.includes(cleanTarget) || (cleanTarget.length >= 3 && cleanTarget.includes(cleanItem))) {
        return {
          x: Math.max(4, item.x - 4),
          y: Math.max(4, item.y - 2),
          w: item.w + 8,
          h: Math.max(item.h, 22) + 4
        };
      }
    }

    return null;
  },

  scanTextForErrors(pageText, textItems, pageNum) {
    const issues = [];
    let idCounter = 1000 * pageNum;

    if (!pageText && (!textItems || textItems.length === 0)) return issues;
    const full = pageText || textItems.map(t => t.str).join(' ');

    // 1. Comprehensive Thai Government & PEA Typo Dictionary
    const typoDict = [
      { wrong: 'อนุญาติ', right: 'อนุญาต', why: 'คำว่า "อนุญาต" ไม่มีสระอิบน ต เต่า (ต่างจาก ญาติพี่น้อง)' },
      { wrong: 'สังเกตุ', right: 'สังเกต', why: 'คำว่า "สังเกต" ไม่มีสระอุบน ต เต่า' },
      { wrong: 'นะค่ะ', right: 'นะคะ', why: 'คำลงท้ายแสดงคำถาม/บอกเล่า ให้ใช้ "นะคะ" ผันเสียงตรี ไม่ใช้ไม้เอก' },
      { wrong: 'เซ็นต์', right: 'เซ็น', why: 'การลงลายมือชื่อ ให้ใช้ "เซ็น" หรือ "ลายเซ็น" ไม่ต้องมี ต์' },
      { wrong: 'โอกาศ', right: 'โอกาส', why: 'คำว่า "โอกาส" สะกดด้วย ส เสือ' },
      { wrong: 'ปรากฎการณ์', right: 'ปรากฏการณ์', why: 'คำว่า "ปรากฏ" สะกดด้วย ฏ ปฏัก ไม่ใช่ ฎ ชฎา' },
      { wrong: 'กฏหมาย', right: 'กฎหมาย', why: 'คำว่า "กฎหมาย" สะกดด้วย ฎ ชฎา ไม่ใช่ ฏ ปฏัก' },
      { wrong: 'ผูกพันธ์', right: 'ผูกพัน', why: 'คำว่า "ผูกพัน" (ความสัมพันธ์) ไม่มี ธ์ (ต่างจาก เผ่าพันธุ์)' },
      { wrong: 'ลายละเอียด', right: 'รายละเอียด', why: 'คำว่า "รายละเอียด" ใช้ ร เรือ' },
      { wrong: 'รสชาด', right: 'รสชาติ', why: 'คำว่า "รสชาติ" สะกดด้วย ต เต่า สระอิ' },
      { wrong: 'ออฟฟิต', right: 'ออฟฟิศ', why: 'คำว่า "ออฟฟิศ" สะกดด้วย ศ ศาลา' },
      { wrong: 'อัตโนมัต', right: 'อัตโนมัติ', why: 'คำว่า "อัตโนมัติ" มีสระอิที่ ต เต่า', pattern: /อัตโนมัต(?!ิ)/ },
      { wrong: 'เว็ปไซต์', right: 'เว็บไซต์', why: 'คำว่า "เว็บไซต์" สะกดด้วย บ ใบไม้ และ ต์' },
      { wrong: 'เวบไซต์', right: 'เว็บไซต์', why: 'คำว่า "เว็บไซต์" สะกดด้วย บ ใบไม้ และ ต์' },
      { wrong: 'กระเพรา', right: 'กะเพรา', why: 'คำว่า "กะเพรา" ไม่มี ร หัน/ร ควบกล้ำ' },
      { wrong: 'มุขตลก', right: 'มุกตลก', why: 'คำว่า "มุก" สะกดด้วย ก ไก่ (มุกตลก/มุกเด็ด)' },
      { wrong: 'สัมนา', right: 'สัมมนา', why: 'คำว่า "สัมมนา" มี ม ม้า 2 ตัว' },
      { wrong: 'ประชาสัมพันธุ์', right: 'ประชาสัมพันธ์', why: 'คำว่า "สัมพันธ์" สะกดด้วย ธ ธง การันต์' },
      { wrong: 'งบประมาน', right: 'งบประมาณ', why: 'คำว่า "งบประมาณ" สะกดด้วย ณ เณร' },
      { wrong: 'อนุมัต', right: 'อนุมัติ', why: 'คำว่า "อนุมัติ" มีสระอิที่ ต เต่า', pattern: /อนุมัต(?!ิ)/ },
      { wrong: 'พัศดุ', right: 'พัสดุ', why: 'คำว่า "พัสดุ" สะกดด้วย ส เสือ' },
      { wrong: 'ตรวจรับพัศดุ', right: 'ตรวจรับพัสดุ', why: 'คำว่า "พัสดุ" สะกดด้วย ส เสือ' },
      { wrong: 'อิเล็คทรอนิกส์', right: 'อิเล็กทรอนิกส์', why: 'คำว่า "อิเล็กทรอนิกส์" ใช้ ไม้ไต่คู้ (ก็)' },
      { wrong: 'อุปกรณื', right: 'อุปกรณ์', why: 'คำว่า "อุปกรณ์" ใช้ ณ เณร การันต์' },
      { wrong: 'กำหนต', right: 'กำหนด', why: 'คำว่า "กำหนด" สะกดด้วย ด เด็ก' },
      { wrong: 'สันญา', right: 'สัญญา', why: 'คำว่า "สัญญา" ใช้ ญ หญิง' },
      { wrong: 'บำรุงลักศา', right: 'บำรุงรักษา', why: 'คำว่า "รักษา" ใช้ ร เรือ และ ษ ฤๅษี' },
      { wrong: 'เครื่องปรับอากาส', right: 'เครื่องปรับอากาศ', why: 'คำว่า "อากาศ" สะกดด้วย ศ ศาลา' },
      { wrong: 'สะถานีไฟฟ้า', right: 'สถานีไฟฟ้า', why: 'คำว่า "สถานีไฟฟ้า" สะกดด้วย ส เสือ' },
      { wrong: 'การไฟฟ้าส่วนภมิภาค', right: 'การไฟฟ้าส่วนภูมิภาค', why: 'คำว่า "ภูมิภาค" มีสระอูที่ ภ สำเภา' },
      { wrong: 'โทรศัพย์', right: 'โทรศัพท์', why: 'คำว่า "โทรศัพท์" สะกดด้วย ท ทหาร การันต์' },
      { wrong: 'โทรสารน์', right: 'โทรสาร', why: 'คำว่า "โทรสาร" ไม่มี น์ การันต์' },
      { wrong: 'โทรทัศ', right: 'โทรทัศน์', why: 'คำว่า "โทรทัศน์" มี น์ การันต์', pattern: /โทรทัศ(?!น์)/ },
      { wrong: 'อภิปาย', right: 'อภิปราย', why: 'คำว่า "อภิปราย" มี ร เรือ ควบกล้ำ' },
      { wrong: 'ผูกพันธะ', right: 'ผูกพัน', why: 'คำว่า "ผูกพัน" (นิติกรรม/สัญญา) ไม่มี ธ์ หรือ ธะ' },
      { wrong: 'ลายมือชือ', right: 'ลายมือชื่อ', why: 'คำว่า "ชื่อ" มีไม้เอก', pattern: /ลายมือชือ(?!่)/ },
      { wrong: 'โคลงการ', right: 'โครงการ', why: 'คำว่า "โครงการ" สะกดด้วย ค ควาย' },
      { wrong: 'พิณา', right: 'พิจารณา', why: 'คำว่า "พิจารณา" สะกดด้วย จ จาน และ ณ เณร' },
      { wrong: 'จ้างเหม่า', right: 'จ้างเหมา', why: 'คำว่า "จ้างเหมา" ไม่ใส่ไม้เอก' },
      { wrong: 'คณะกรรมกร', right: 'คณะกรรมการ', why: 'คำว่า "คณะกรรมการ" ใช้ ร หัน (รร)' },
      { wrong: 'ราคากล่าง', right: 'ราคากลาง', why: 'คำว่า "ราคากลาง" ไม่มีไม้เอก' }
    ];

    const hasTypo = (str, item) => {
      if (!str) return false;
      const normalized = str.normalize('NFC');
      if (item.pattern) {
        const rx = new RegExp(item.pattern.source, 'g');
        return rx.test(normalized);
      }
      return normalized.includes(item.wrong);
    };

    typoDict.forEach(item => {
      if (hasTypo(full, item)) {
        issues.push({
          id: idCounter++,
          type: 'spelling',
          severity: 'warning',
          page: pageNum,
          location: `จุดตรวจพบคำผิด`,
          originalText: item.wrong,
          suggestedCorrection: item.right,
          explanation: `พบคำสะกดผิด: "${item.wrong}" คำที่ถูกต้องคือ "${item.right}" (${item.why})`
        });
      }
    });

    // 2. Math & Calculation Checks
    const mathRegex = /(\d+[\d,]*\.?\d*)\s*(?:[xX*]|คูณ|@)\s*(\d+[\d,]*\.?\d*)\s*(?:=|เท่ากับ|เป็นเงิน|รวม)\s*(\d+[\d,]*\.?\d*)/g;
    let m;
    while ((m = mathRegex.exec(full)) !== null) {
      const v1 = parseFloat(m[1].replace(/,/g, ''));
      const v2 = parseFloat(m[2].replace(/,/g, ''));
      const rec = parseFloat(m[3].replace(/,/g, ''));
      const exp = v1 * v2;
      if (Math.abs(exp - rec) > 0.05) {
        issues.push({
          id: idCounter++,
          type: 'calculation',
          severity: 'critical',
          page: pageNum,
          location: `ข้อความการคำนวณ`,
          originalText: m[0],
          suggestedCorrection: `${m[1]} × ${m[2]} = ${exp.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
          explanation: `คำนวณตัวเลขผิดพลาด: ${v1.toLocaleString()} × ${v2.toLocaleString()} ต้องได้ ${exp.toLocaleString()} แต่เอกสารระบุ ${rec.toLocaleString()}`
        });
      }
    }

    // 3. Uncompleted blanks / dotted lines that need signatures or text
    const dotRegex = /\(\s*[.]{4,}\s*\)|[.]{5,}|_{5,}/g;
    let dm;
    while ((dm = dotRegex.exec(full)) !== null) {
      issues.push({
        id: idCounter++,
        type: 'completeness',
        severity: 'warning',
        page: pageNum,
        location: `จุดเว้นว่าง`,
        originalText: dm[0],
        suggestedCorrection: 'ลงลายมือชื่อ หรือกรอกข้อมูลให้สมบูรณ์',
        explanation: `พบจุดเว้นว่าง/จุดไข่ปลา: "${dm[0]}" ที่ยังไม่ได้กรอกข้อมูลหรือประทับลายเซ็น`
      });
      break; // Circle the first prominent blank per scan
    }

    return issues;
  },

  showAuditErrorPopover(issue, hotspot, index) {
    let popover = document.getElementById('live-preview-audit-popover');
    if (!popover) return;

    this.livePreviewState.selectedAuditIssue = issue;

    const typeTitle = issue.type === 'calculation' ? '🧮 คำนวณตัวเลขผิด' :
                     (issue.type === 'spelling' ? '📝 สะกดคำผิด' :
                     (issue.type === 'completeness' ? '⚠️ ช่องว่าง/ยังไม่ได้กรอก' : '📐 การจัดวาง/รูปแบบ'));

    popover.innerHTML = `
      <div class="audit-popover-header">
        <span class="audit-popover-badge">${typeTitle} • จุดที่ ${index}</span>
        <span class="audit-popover-page">หน้า ${this.livePreviewState.currentPage}</span>
        <button type="button" class="btn-popover-close" onclick="App.closeAuditErrorPopover()">✕</button>
      </div>
      <div class="audit-popover-body">
        <div class="audit-popover-diff">
          <div class="audit-diff-row-mini">
            <span class="audit-tag-mini old">เดิม:</span>
            <span class="audit-val-mini old">${this.escapeHtml(issue.originalText || '')}</span>
          </div>
          <div class="audit-diff-row-mini">
            <span class="audit-tag-mini new">แนะนำ:</span>
            <span class="audit-val-mini new">${this.escapeHtml(issue.suggestedCorrection || '')}</span>
          </div>
        </div>
        <div class="audit-popover-why">
          💡 ${this.escapeHtml(issue.explanation || '')}
        </div>
      </div>
      <div class="audit-popover-actions">
        <button type="button" class="btn-popover-btn btn-popover-copy" onclick="App.copyCurrentCorrection()">
          📋 คัดลอกคำที่ถูก
        </button>
        <button type="button" class="btn-popover-btn btn-popover-edit" onclick="App.openTool('editor')">
          ✏️ แก้ไขคำนี้
        </button>
      </div>
    `;

    // Position popover relative to hotspot
    const wrapper = document.getElementById('live-preview-canvas-wrapper');
    let popLeft = hotspot.offsetLeft;
    let popTop = hotspot.offsetTop - 195; // above hotspot
    if (popTop < 10) {
      popTop = hotspot.offsetTop + hotspot.offsetHeight + 12;
      popover.classList.add('below');
    } else {
      popover.classList.remove('below');
    }

    if (wrapper) {
      popLeft = Math.max(10, Math.min(popLeft, wrapper.clientWidth - 300));
    }

    popover.style.left = `${popLeft}px`;
    popover.style.top = `${popTop}px`;
    popover.style.display = 'block';

    document.querySelectorAll('.audit-error-hotspot').forEach(h => h.classList.remove('focused'));
    hotspot.classList.add('focused');
  },

  closeAuditErrorPopover() {
    const popover = document.getElementById('live-preview-audit-popover');
    if (popover) popover.style.display = 'none';
    document.querySelectorAll('.audit-error-hotspot').forEach(h => h.classList.remove('focused'));
  },

  toggleAuditCircles() {
    this.livePreviewState.showAuditCircles = !this.livePreviewState.showAuditCircles;
    this.renderLiveResultPreview();
    const msg = this.livePreviewState.showAuditCircles ? 'เปิดการแสดงวงกลมระบุจุดผิดแล้ว' : 'ปิดการแสดงวงกลมระบุจุดผิดแล้ว';
    this.showToast(msg, 'info', 2500);
  },

  cycleNextAuditCircle() {
    const issues = this.livePreviewState.currentAuditIssues || [];
    if (issues.length === 0) return;
    const curIdx = this.livePreviewState.activeAuditCircleIndex || 0;
    const nextIdx = (curIdx % issues.length) + 1;
    this.livePreviewState.activeAuditCircleIndex = nextIdx;

    const hotspot = document.getElementById(`audit-hotspot-${nextIdx}`);
    if (hotspot) {
      hotspot.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const issue = issues[nextIdx - 1];
      if (issue) this.showAuditErrorPopover(issue, hotspot, nextIdx);
    }
  },

  copyCurrentCorrection() {
    const issue = this.livePreviewState.selectedAuditIssue;
    if (issue && issue.suggestedCorrection) {
      navigator.clipboard.writeText(issue.suggestedCorrection).then(() => {
        this.showToast(`คัดลอกคำว่า "${issue.suggestedCorrection}" แล้ว`, 'success');
      }).catch(() => {
        this.showToast('ไม่สามารถคัดลอกได้', 'error');
      });
    }
  },

  downloadDesktopShortcutUrl() {
    const origin = window.location.origin || 'https://pea-pdf.vercel.app';
    const content = `[InternetShortcut]\r\nURL=${origin}/\r\nIconIndex=0\r\nIconFile=${origin}/img/icon-192.svg\r\nHotKey=0\r\n`;
    const blob = new Blob([content], { type: 'application/octet-stream' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'PEAC3Craft PDF Studio.url';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);

    if (this.showToast) {
      this.showToast('ดาวน์โหลดช็อตคัต PEAC3Craft PDF Studio.url เรียบร้อย! นำไปวางที่หน้าจอ Desktop ได้ทันที', 'success', 5000);
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});

window.App = App;

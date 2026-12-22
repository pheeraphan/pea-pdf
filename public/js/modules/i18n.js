/**
 * PEAC3@PDF - Internationalization (i18n) Module
 * Seamless Thai (TH) and English (EN) Localization
 * 100% Client-Side Pure JavaScript
 */
(function(window) {
  'use strict';

  const translations = {
    th: {
      siteTitle: 'PEAC3Craft PDF Studio | มนุษย์สายฟ้า ชุดเครื่องมือจัดการเอกสาร PDF อัจฉริยะภาษาไทย',
      brandSubtitle: '⚡ มนุษย์สายฟ้า พลังจัดการเอกสารอัจฉริยะ',
      privacyBadge: '🔒 Client-Side 100% ปลอดภัย',
      searchPlaceholder: 'ค้นหาเครื่องมือ เช่น รวม, แยก, บีบอัด, ลายเซ็น...',
      searchNoResults: 'ไม่พบเครื่องมือที่ตรงกับคำค้นหา',
      
      // Top Navigation
      nav: {
        qrcode: '📱 สร้าง QR Code',
        stats: '📊 สถิติการใช้งาน',
        merge: 'รวม PDF',
        split: 'แยก PDF',
        compress: 'บีบอัด PDF',
        esign: 'ลงชื่อ PDF',
        pdf2jpg: 'PDF เป็น JPG',
        allTools: 'เครื่องมือทั้งหมด ▼',
        cmdPalette: 'ค้นหาด่วน (Ctrl+K)'
      },

      // Hero Section
      hero: {
        title: 'ชุดเครื่องมือ PDF ครบวงจร',
        subtitle: 'รวม แยก บีบอัด แก้ไข แปลงไฟล์ และจัดการเอกสาร PDF ได้อย่างปลอดภัย 100% บนเบราว์เซอร์ของคุณ ไม่ส่งไฟล์ออกนอกเครื่อง',
        categoryAll: 'ทั้งหมด',
        categoryCompress: 'ย่อไฟล์',
        categoryConvert: 'แปลงไฟล์',
        categoryOrganize: 'จัดเรียง',
        categoryEdit: 'แก้ไข',
        categorySign: 'ลงนามและปกป้อง',
        categoryAi: 'AI PDF & สแกน'
      },

      // Category Section Headers
      categories: {
        ai: 'AI อัจฉริยะ & สร้างเอกสารอัตโนมัติ',
        organize: 'จัดเรียงและจัดการหน้า PDF',
        convert: 'แปลงไฟล์ PDF, Office & รูปภาพ',
        edit: 'แก้ไขและปรับแต่งเอกสาร',
        sign: 'ความปลอดภัยและลงนามดิจิทัล',
        compress: 'ย่อและบีบอัดไฟล์ PDF',
        toolsCount: '{n} เครื่องมือ'
      },

      // Staging & Workspace
      workspace: {
        backHome: '← หน้าแรก',
        selectedFiles: 'ไฟล์ที่เลือก ({n})',
        addMoreFiles: '➕ เพิ่มไฟล์อีก',
        clearAll: '🗑️ ล้างทั้งหมด',
        dropTitle: 'ลากและวางไฟล์ที่นี่ หรือ',
        chooseFile: 'เลือกไฟล์จากเครื่อง',
        processingTitle: 'กำลังประมวลผล PDF ของคุณ...',
        processingDesc: 'เอกสารกำลังถูกจัดการบนเครื่องของคุณอย่างปลอดภัย ไม่มีการส่งไฟล์ออกนอกเครื่อง',
        reAudit: '🔄 ทวนสอบเอกสารอีกครั้ง',
        addMoreAuditFiles: '➕ เพิ่มไฟล์ตรวจอีก',
        changeSample: '📑 เปลี่ยนไฟล์ตัวอย่าง',
        uploadSample: '+ อัปโหลดตัวอย่างเทียบเคียง',
        downloadAuditReport: '📥 ดาวน์โหลดรายงานผลการตรวจ (.doc)'
      },

      // Download Area
      download: {
        completeTitle: 'ประมวลผลสำเร็จแล้ว!',
        completeDesc: 'เอกสารของคุณพร้อมให้ดาวน์โหลดเรียบร้อยแล้ว',
        btnDownload: '📥 ดาวน์โหลดเอกสาร PDF',
        btnAnother: '🔄 ทำรายการอื่นต่อ',
        safeNotice: '🛡️ ประมวลผลบนเครื่องของคุณ 100% เอกสารไม่ถูกส่งขึ้นเซิร์ฟเวอร์'
      },

      // Satisfaction & Stats Modals
      satisfaction: {
        title: 'แบบประเมินความพึงพอใจการใช้งาน',
        subtitle: 'กรุณาให้คะแนนความพึงพอใจเพื่อช่วยพัฒนาบริการ PEAC3@PDF ให้ดียิ่งขึ้น',
        scoreLabel: 'ระดับความพึงพอใจ:',
        r5: '😍 พึงพอใจมากที่สุด',
        r4: '😊 พึงพอใจมาก',
        r3: '😐 ปานกลาง',
        r2: '🙁 ควรปรับปรุง',
        r1: '😞 ควรปรับปรุงมาก',
        suggestionLabel: 'ข้อเสนอแนะเพิ่มเติม (ถ้ามี):',
        suggestionPlaceholder: 'พิมพ์ข้อเสนอแนะ หรือฟีเจอร์ที่อยากให้เพิ่มเติม...',
        btnSubmit: '⭐ ส่งคะแนนและดาวน์โหลดเอกสาร',
        btnSkip: 'ข้ามและดาวน์โหลดทันที'
      },

      statsModal: {
        title: '📊 สถิติการใช้งาน & ความพึงพอใจ PEAC3@PDF',
        subtitle: 'ข้อมูลสถิติเริ่มนับใหม่จากวันนี้ (23/10/2026) เก็บข้อมูลในเครื่อง (LocalStorage) ไม่ส่งออกนอกหน่วยงาน',
        totalUsage: 'การใช้งานสะสมทั้งหมด',
        times: 'ครั้ง',
        satisfactionAvg: 'คะแนนความพึงพอใจเฉลี่ย',
        fullScore: 'เต็ม 5.00 คะแนน',
        btnReset: '🗑️ รีเซ็ตเริ่มใหม่',
        btnClose: 'ปิดหน้าต่าง'
      },

      // Common Badges
      badges: {
        new: 'ใหม่',
        peaNew: 'ฟีเจอร์ใหม่ PEA',
        popular: 'ยอดนิยม',
        aiDeep: 'ตรวจเชิงลึก AI',
        multiFormat: 'Multi-Format',
        aiSmart: 'AI อัจฉริยะ',
        camera: 'กล้อง',
        report: 'รายงานสถิติ',
        active: 'ใช้งานได้',
        recommended: 'แนะนำ',
        secure: 'ปลอดภัย',
        highRes: 'คมชัดสูง',
        cad: 'วิศวกรรม/CAD',
        official: 'งานสารบรรณ กฟภ.'
      }
    },

    en: {
      siteTitle: 'PEAC3Craft PDF | Lightning Hero Smart PDF Suite',
      brandSubtitle: '⚡ Lightning Hero PDF Suite',
      privacyBadge: '🔒 100% Client-Side & Secure',
      searchPlaceholder: 'Search tools e.g. merge, split, compress, e-sign...',
      searchNoResults: 'No tools match your search criteria',

      // Top Navigation
      nav: {
        qrcode: '📱 QR Code Studio',
        stats: '📊 Usage Stats',
        merge: 'Merge PDF',
        split: 'Split PDF',
        compress: 'Compress PDF',
        esign: 'e-Sign PDF',
        pdf2jpg: 'PDF to JPG',
        allTools: 'All Tools ▼',
        cmdPalette: 'Quick Search (Ctrl+K)'
      },

      // Hero Section
      hero: {
        title: 'All-in-One Enterprise PDF Suite for PEA',
        subtitle: 'Merge, split, compress, edit, convert, and manage PDFs 100% securely inside your browser. No files are uploaded to any external server.',
        categoryAll: 'All',
        categoryCompress: 'Compress',
        categoryConvert: 'Convert',
        categoryOrganize: 'Organize',
        categoryEdit: 'Edit',
        categorySign: 'Sign & Protect',
        categoryAi: 'AI PDF & Scanner'
      },

      // Category Section Headers
      categories: {
        ai: 'AI & Automated Document Generation',
        organize: 'Organize & Manage PDF Pages',
        convert: 'Convert PDF, Office & Images',
        edit: 'Edit & Customize Documents',
        sign: 'Security & Digital Signature',
        compress: 'Compress & Reduce PDF Size',
        toolsCount: '{n} Tools'
      },

      // Staging & Workspace
      workspace: {
        backHome: '← Home',
        selectedFiles: 'Selected Files ({n})',
        addMoreFiles: '➕ Add More Files',
        clearAll: '🗑️ Clear All',
        dropTitle: 'Drag & drop files here, or',
        chooseFile: 'Browse files from device',
        processingTitle: 'Processing your PDF...',
        processingDesc: 'Your documents are processed securely 100% client-side without leaving your browser.',
        reAudit: '🔄 Re-Verify Document',
        addMoreAuditFiles: '➕ Add More Files',
        changeSample: '📑 Change Benchmark',
        uploadSample: '+ Upload Benchmark Sample',
        downloadAuditReport: '📥 Download Audit Report (.doc)'
      },

      // Download Area
      download: {
        completeTitle: 'Processing Complete!',
        completeDesc: 'Your document is ready for download.',
        btnDownload: '📥 Download PDF Document',
        btnAnother: '🔄 Process Another File',
        safeNotice: '🛡️ 100% client-side processing. Your file never touches external servers.'
      },

      // Satisfaction & Stats Modals
      satisfaction: {
        title: 'User Satisfaction Survey',
        subtitle: 'Please rate your experience to help us continuously enhance PEAC3@PDF.',
        scoreLabel: 'Satisfaction Rating:',
        r5: '😍 Extremely Satisfied',
        r4: '😊 Very Satisfied',
        r3: '😐 Neutral',
        r2: '🙁 Needs Improvement',
        r1: '😞 Dissatisfied',
        suggestionLabel: 'Suggestions & Feedback (Optional):',
        suggestionPlaceholder: 'Write suggestions or requested features...',
        btnSubmit: '⭐ Submit & Download Document',
        btnSkip: 'Skip & Download Immediately'
      },

      statsModal: {
        title: '📊 PEAC3@PDF Usage & Satisfaction Statistics',
        subtitle: 'Statistics cleanly track from today (23/10/2026). Stored locally (LocalStorage) without external tracking.',
        totalUsage: 'Total Operations Processed',
        times: 'operations',
        satisfactionAvg: 'Average Satisfaction Rating',
        fullScore: 'out of 5.00 stars',
        btnReset: '🗑️ Reset Statistics',
        btnClose: 'Close Window'
      },

      // Common Badges
      badges: {
        new: 'New',
        peaNew: 'New PEA Feature',
        popular: 'Popular',
        aiDeep: 'AI Deep Audit',
        multiFormat: 'Multi-Format',
        aiSmart: 'Smart AI',
        camera: 'Camera',
        report: 'Report',
        active: 'Active',
        recommended: 'Recommended',
        secure: 'Secure',
        highRes: 'High-Res',
        cad: 'Engineering/CAD',
        official: 'PEA Official'
      }
    }
  };

  // Bilingual Tool Dictionary (All 50 Tools)
  const toolTranslations = {
    aiaudit: {
      th: {
        name: 'AI ตรวจสอบเอกสาร & คำผิด',
        desc: 'ตรวจคำผิด ไวยากรณ์ ตรวจสอบผลรวมการคำนวณตัวเลขในตาราง และตรวจการจัดวางโครงสร้างเอกสารเทียบกับตัวอย่าง',
        actionText: 'ทวนสอบเอกสารอีกครั้ง',
        fileLabel: 'เลือกไฟล์ PDF ที่ต้องการตรวจสอบ',
        formats: 'รองรับไฟล์ .PDF หลายไฟล์ พร้อมเก็บประวัติและสลับตรวจได้',
        badge: 'ตรวจเชิงลึก AI'
      },
      en: {
        name: 'AI Document Audit & Proofreader',
        desc: 'Detect typos, grammar issues, audit mathematical table calculations, and verify structural differences against benchmark samples.',
        actionText: 'Re-Verify Document',
        fileLabel: 'Select PDF file to audit',
        formats: 'Supports multiple PDF files with document switcher',
        badge: 'AI Deep Audit'
      }
    },
    aigenerator: {
      th: {
        name: 'AI สร้าง/ปรับเอกสารตามตัวอย่าง',
        desc: 'ป้อนไฟล์ตัวอย่างแล้วสั่ง AI ปรับแต่งข้อมูลตามต้องการ โดยคงโครงสร้างเดิมไว้ ส่งออกเป็น PDF, Word, Excel ได้ทันที',
        actionText: 'สร้างเอกสารตามตัวอย่าง',
        fileLabel: 'เลือกไฟล์ PDF ตัวอย่างแม่แบบ',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์',
        badge: 'Multi-Format'
      },
      en: {
        name: 'AI Document Generator from Sample',
        desc: 'Provide a sample document and prompt AI to tailor contents while strictly maintaining layout. Export to PDF, Word, or Excel.',
        actionText: 'Generate from Sample',
        fileLabel: 'Select sample PDF template',
        formats: 'Supports 1 PDF file',
        badge: 'Multi-Format'
      }
    },
    aipdf: {
      th: {
        name: 'แชทกับ PDF & AI Summarizer',
        desc: 'ให้ AI ช่วยสรุปเนื้อหาหลัก ดึงประเด็นสำคัญ สถิติคำ และตอบคำถามจากเนื้อหาในเอกสาร',
        actionText: 'ส่งออกบทสรุปเป็น PDF',
        fileLabel: 'เลือกไฟล์ PDF สำหรับให้ AI วิเคราะห์',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'Chat with PDF & AI Summarizer',
        desc: 'Empower AI to summarize core contents, extract key takeaways, vocabulary stats, and answer inquiries directly from your document.',
        actionText: 'Export Summary to PDF',
        fileLabel: 'Select PDF file for AI analysis',
        formats: 'Supports 1 PDF file'
      }
    },
    scanner: {
      th: {
        name: 'PDF Scanner',
        desc: 'สแกนเอกสารจริงด้วยกล้องถ่ายรูปหรือเว็บแคมบนเครื่องคุณ แล้วแปลงเป็นไฟล์ PDF ได้ทันที',
        actionText: 'สร้าง PDF จากภาพสแกน',
        fileLabel: 'เปิดกล้องถ่ายภาพเอกสาร',
        formats: 'รองรับกล้องถ่ายภาพ และรูปภาพทุกชนิด'
      },
      en: {
        name: 'PDF Scanner',
        desc: 'Scan physical paper documents directly using your device camera or webcam, then compile them into crisp PDF documents.',
        actionText: 'Compile PDF from Scans',
        fileLabel: 'Open Camera to Scan',
        formats: 'Supports webcam, phone camera and photos'
      }
    },
    translate: {
      th: {
        name: 'แปลภาษา PDF ด้วย AI',
        desc: 'แปลเนื้อหาและข้อความในเอกสาร PDF ข้ามภาษาด้วย AI อัจฉริยะ',
        actionText: 'เริ่มแปลเอกสาร',
        fileLabel: 'เลือกไฟล์ PDF ที่ต้องการแปล',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'AI PDF Translator',
        desc: 'Translate contents and paragraphs in your PDF document across multiple languages utilizing smart AI.',
        actionText: 'Translate Document',
        fileLabel: 'Select PDF file to translate',
        formats: 'Supports 1 PDF file'
      }
    },
    merge: {
      th: {
        name: 'รวมไฟล์ PDF (รองรับทุกรูปแบบไฟล์)',
        desc: 'รวมไฟล์ PDF, รูปภาพ (JPG, PNG, WebP) และเอกสารต่างๆ เข้าเป็นไฟล์ PDF เดียวกันตามลำดับที่ต้องการ',
        actionText: 'รวม PDF',
        fileLabel: 'เลือกไฟล์ PDF หรือรูปภาพ/เอกสารที่ต้องการรวม',
        formats: 'รองรับไฟล์ .PDF, รูปภาพ (JPG, PNG, WebP), Word, Excel, ข้อความ'
      },
      en: {
        name: 'Merge PDF & Universal Converter',
        desc: 'Combine multiple PDF files, images (JPG, PNG, WebP), Word, and Excel documents into one seamless PDF.',
        actionText: 'Merge PDFs',
        fileLabel: 'Select PDF, Image, or Document files to merge',
        formats: 'Supports PDF, Images (JPG/PNG/WebP), Word, Excel, Text'
      }
    },
    split: {
      th: {
        name: 'แยกไฟล์ PDF',
        desc: 'แยกหน้า PDF ที่ต้องการ หรือแยกทุกหน้าเป็นไฟล์เดี่ยวได้อย่างอิสระ',
        actionText: 'แยกไฟล์ PDF',
        fileLabel: 'เลือกไฟล์ PDF ที่ต้องการแยก',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'Split PDF',
        desc: 'Extract specific page ranges or split each page into standalone individual PDF files with ease.',
        actionText: 'Split PDF',
        fileLabel: 'Select PDF file to split',
        formats: 'Supports 1 PDF file'
      }
    },
    deletepages: {
      th: {
        name: 'ลบหน้า PDF',
        desc: 'ลบหน้าเอกสาร PDF ที่ไม่ต้องการออก แล้วดาวน์โหลดไฟล์ใหม่ทันที',
        actionText: 'ลบหน้าที่เลือก',
        fileLabel: 'เลือกไฟล์ PDF ที่ต้องการลบหน้า',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'Delete PDF Pages',
        desc: 'Remove unnecessary or obsolete pages from your PDF document and download the cleaned version instantly.',
        actionText: 'Delete Selected Pages',
        fileLabel: 'Select PDF file to remove pages',
        formats: 'Supports 1 PDF file'
      }
    },
    extractpages: {
      th: {
        name: 'สกัดหน้า PDF',
        desc: 'เลือกเฉพาะหน้าที่ต้องการออกจากเอกสารเดิม รวมเป็นไฟล์ใหม่หรือแยกไฟล์',
        actionText: 'สกัดหน้าที่เลือก',
        fileLabel: 'เลือกไฟล์ PDF ที่ต้องการสกัดหน้า',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'Extract PDF Pages',
        desc: 'Extract chosen pages out of an existing PDF and bundle them into a fresh document or separate files.',
        actionText: 'Extract Selected Pages',
        fileLabel: 'Select PDF file to extract pages from',
        formats: 'Supports 1 PDF file'
      }
    },
    organize: {
      th: {
        name: 'จัดเรียงและหมุนหน้า PDF',
        desc: 'จัดเรียงลำดับหน้าใหม่ ลบหน้า และหมุนหน้ากระดาษ PDF แบบเห็นภาพ',
        actionText: 'บันทึกการจัดเรียง',
        fileLabel: 'เลือกไฟล์ PDF ที่ต้องการจัดเรียง',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'Organize & Rotate Pages',
        desc: 'Visually reorder pages, rotate orientations, and discard pages in an interactive page grid.',
        actionText: 'Save Organized PDF',
        fileLabel: 'Select PDF file to organize',
        formats: 'Supports 1 PDF file'
      }
    },
    rotate: {
      th: {
        name: 'หมุนไฟล์ PDF',
        desc: 'หมุนหน้ากระดาษ PDF ของคุณให้ถูกต้องตามต้องการ 90, 180 หรือ 270 องศา',
        actionText: 'หมุน PDF',
        fileLabel: 'เลือกไฟล์ PDF ที่ต้องการหมุน',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'Rotate PDF',
        desc: 'Rotate PDF pages to the correct orientation by 90, 180, or 270 degrees in seconds.',
        actionText: 'Rotate PDF',
        fileLabel: 'Select PDF file to rotate',
        formats: 'Supports 1 PDF file'
      }
    },
    bates: {
      th: {
        name: 'เลขที่สารบรรณ (Bates Numbering)',
        desc: 'ประทับเลขรหัสกำกับเอกสารราชการ ลำดับคดี และรหัสฝ่ายสารบรรณ กฟภ. ลงในทุกหน้าอย่างแม่นยำ',
        actionText: 'ประทับเลข Bates',
        fileLabel: 'เลือกไฟล์ PDF ที่ต้องการใส่เลข Bates',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'Bates Numbering',
        desc: 'Stamp official consecutive serial numbers, legal codes, and PEA document identifiers across all pages precisely.',
        actionText: 'Apply Bates Stamp',
        fileLabel: 'Select PDF file to apply Bates numbering',
        formats: 'Supports 1 PDF file'
      }
    },
    compress: {
      th: {
        name: 'ย่อ/บีบอัดไฟล์ PDF',
        desc: 'ลดขนาดไฟล์ PDF ให้เล็กลง พร้อมบอกขนาดที่จะลดได้ล่วงหน้า และบีบได้สูงสุดโดยรักษาคุณภาพ',
        actionText: 'บีบอัด PDF',
        fileLabel: 'เลือกไฟล์ PDF ที่ต้องการบีบอัด',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'Compress PDF',
        desc: 'Reduce PDF file size with live pre-compression size estimation and maximum reduction capability while preserving quality.',
        actionText: 'Compress PDF',
        fileLabel: 'Select PDF file to compress',
        formats: 'Supports 1 PDF file'
      }
    },
    pdfconverter: {
      th: {
        name: 'แปลงไฟล์ PDF ครบวงจร',
        desc: 'แปลงไฟล์ PDF ไปเป็น Word, Excel, PPT, JPG หรือแปลงเอกสารต่างๆ ให้เป็น PDF ในที่เดียว',
        actionText: 'แปลงเอกสาร',
        fileLabel: 'เลือกไฟล์เอกสารที่ต้องการแปลง',
        formats: 'รองรับไฟล์เอกสารและรูปภาพทุกประเภท'
      },
      en: {
        name: 'All-in-One PDF Converter',
        desc: 'Convert PDF to Word, Excel, PPT, JPG or convert any document into PDF seamlessly in one place.',
        actionText: 'Convert Document',
        fileLabel: 'Select file to convert',
        formats: 'Supports all document and image formats'
      }
    },
    pdf2word: {
      th: {
        name: 'PDF เป็น Word',
        desc: 'สกัดข้อความและแปลงไฟล์ PDF ให้เป็นเอกสาร Word (.DOC) สำหรับแก้ไขเนื้อหาได้ทันที',
        actionText: 'แปลงเป็น Word (.DOC)',
        fileLabel: 'เลือกไฟล์ PDF',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'PDF to Word',
        desc: 'Extract text and transform PDF into an editable Microsoft Word (.DOC) document instantly.',
        actionText: 'Convert to Word (.DOC)',
        fileLabel: 'Select PDF file',
        formats: 'Supports 1 PDF file'
      }
    },
    word2pdf: {
      th: {
        name: 'Word เป็น PDF',
        desc: 'แปลงไฟล์เอกสาร Microsoft Word (.doc, .docx) ให้เป็นเอกสาร PDF มาตรฐาน',
        actionText: 'แปลงเป็น PDF',
        fileLabel: 'เลือกไฟล์ Word',
        formats: 'รองรับไฟล์ .DOC, .DOCX'
      },
      en: {
        name: 'Word to PDF',
        desc: 'Convert Microsoft Word (.doc, .docx) documents into standardized PDF files cleanly.',
        actionText: 'Convert to PDF',
        fileLabel: 'Select Word file',
        formats: 'Supports .DOC, .DOCX'
      }
    },
    pdf2excel: {
      th: {
        name: 'PDF เป็น Excel',
        desc: 'ดึงข้อมูลตารางใน PDF ออกมาเป็นสเปรดชีต Excel (.XLSX) เพื่อนำไปคำนวณต่อได้ทันที',
        actionText: 'แปลงเป็น Excel (.XLSX)',
        fileLabel: 'เลือกไฟล์ PDF ที่มีตารางข้อมูล',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'PDF to Excel',
        desc: 'Extract table data from PDF into Microsoft Excel (.XLSX) spreadsheets for immediate calculation.',
        actionText: 'Convert to Excel (.XLSX)',
        fileLabel: 'Select PDF file with tables',
        formats: 'Supports 1 PDF file'
      }
    },
    excel2pdf: {
      th: {
        name: 'Excel เป็น PDF',
        desc: 'แปลงสเปรดชีตตาราง Excel (.xls, .xlsx) และ CSV ให้เป็นเอกสาร PDF',
        actionText: 'แปลงเป็น PDF',
        fileLabel: 'เลือกไฟล์ Excel/CSV',
        formats: 'รองรับไฟล์ .XLS, .XLSX, .CSV'
      },
      en: {
        name: 'Excel to PDF',
        desc: 'Convert Excel spreadsheets (.xls, .xlsx) and CSV tables into PDF documents.',
        actionText: 'Convert to PDF',
        fileLabel: 'Select Excel/CSV file',
        formats: 'Supports .XLS, .XLSX, .CSV'
      }
    },
    pdf2ppt: {
      th: {
        name: 'PDF เป็น PPT',
        desc: 'แปลงหน้าเอกสาร PDF แต่ละหน้าให้เป็นสไลด์นำเสนอ Presentation',
        actionText: 'แปลงเป็น PPT',
        fileLabel: 'เลือกไฟล์ PDF',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'PDF to PowerPoint',
        desc: 'Convert each page of your PDF into presentation presentation slides.',
        actionText: 'Convert to PPT',
        fileLabel: 'Select PDF file',
        formats: 'Supports 1 PDF file'
      }
    },
    ppt2pdf: {
      th: {
        name: 'PPT เป็น PDF',
        desc: 'แปลงสไลด์งานนำเสนอ PowerPoint (.ppt, .pptx) ให้เป็นเอกสาร PDF',
        actionText: 'แปลงเป็น PDF',
        fileLabel: 'เลือกไฟล์ PPT',
        formats: 'รองรับไฟล์ .PPT, .PPTX'
      },
      en: {
        name: 'PowerPoint to PDF',
        desc: 'Convert PowerPoint slides (.ppt, .pptx) into crisp, shareable PDF files.',
        actionText: 'Convert to PDF',
        fileLabel: 'Select PPT file',
        formats: 'Supports .PPT, .PPTX'
      }
    },
    pdf2jpg: {
      th: {
        name: 'PDF เป็น JPG',
        desc: 'แปลงหน้า PDF แต่ละหน้าให้เป็นรูปภาพ JPG ความคมชัดสูง หรือดาวน์โหลดเป็นไฟล์ ZIP',
        actionText: 'แปลงเป็น JPG',
        fileLabel: 'เลือกไฟล์ PDF ที่ต้องการแปลงเป็นรูปภาพ',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'PDF to JPG',
        desc: 'Convert every PDF page into high-resolution JPG images or download bundled as ZIP.',
        actionText: 'Convert to JPG',
        fileLabel: 'Select PDF file to convert to image',
        formats: 'Supports 1 PDF file'
      }
    },
    pdf2png: {
      th: {
        name: 'PDF เป็น PNG',
        desc: 'แปลงเอกสาร PDF เป็นรูปภาพ PNG คมชัดสูง รองรับพื้นหลังโปร่งใส',
        actionText: 'แปลงเป็น PNG',
        fileLabel: 'เลือกไฟล์ PDF',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'PDF to PNG',
        desc: 'Convert PDF documents into crisp PNG images with transparent background support.',
        actionText: 'Convert to PNG',
        fileLabel: 'Select PDF file',
        formats: 'Supports 1 PDF file'
      }
    },
    jpg2pdf: {
      th: {
        name: 'JPG เป็น PDF',
        desc: 'แปลงรูปภาพ JPG, JPEG, PNG หรือ WEBP หลายๆ รูป มารวมเป็นเอกสาร PDF ไฟล์เดียว',
        actionText: 'แปลงเป็น PDF',
        fileLabel: 'เลือกรูปภาพ JPG หรือ PNG',
        formats: 'รองรับไฟล์ .JPG, .JPEG, .PNG, .WEBP หลายไฟล์'
      },
      en: {
        name: 'JPG to PDF',
        desc: 'Convert JPG, JPEG, PNG, or WEBP images and combine them into a single PDF document.',
        actionText: 'Convert to PDF',
        fileLabel: 'Select JPG or PNG images',
        formats: 'Supports multiple .JPG, .PNG, .WEBP files'
      }
    },
    ocr: {
      th: {
        name: 'OCR และแก้ไขข้อความใน PDF',
        desc: 'สแกนถอดข้อความจาก PDF เลือกข้อความ แก้ไขคำ ปรับขนาดตัวอักษร และเปลี่ยนฟอนต์ได้ทันที',
        actionText: 'เริ่มสแกน OCR & แก้ไขข้อความ',
        fileLabel: 'เลือกไฟล์ PDF หรือรูปภาพสแกน',
        formats: 'รองรับไฟล์ .PDF และรูปภาพสแกน'
      },
      en: {
        name: 'PDF OCR & Text Editor',
        desc: 'Scan and extract text from PDF, select text, edit words, resize fonts, and change typography.',
        actionText: 'Start OCR & Text Editor',
        fileLabel: 'Select PDF or scanned image',
        formats: 'Supports PDF and scanned images'
      }
    },
    pdfa: {
      th: {
        name: 'PDF เป็น PDF/A (จัดเก็บระยะยาว)',
        desc: 'แปลงไฟล์ PDF ให้เป็นไปตามมาตรฐาน ISO PDF/A สำหรับการจัดเก็บเอกสารระยะยาวของหน่วยงาน',
        actionText: 'แปลงเป็น PDF/A',
        fileLabel: 'เลือกไฟล์ PDF',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'PDF to PDF/A (Archival Standard)',
        desc: 'Convert PDF to ISO-compliant PDF/A format suitable for long-term governmental archiving.',
        actionText: 'Convert to PDF/A',
        fileLabel: 'Select PDF file',
        formats: 'Supports 1 PDF file'
      }
    },
    txt2pdf: {
      th: {
        name: 'Text เป็น PDF',
        desc: 'แปลงไฟล์ข้อความบริสุทธิ์ .TXT ให้เป็นเอกสาร PDF ที่จัดหน้าสวยงาม',
        actionText: 'แปลงเป็น PDF',
        fileLabel: 'เลือกไฟล์ Text (.txt)',
        formats: 'รองรับไฟล์ .TXT'
      },
      en: {
        name: 'Text to PDF',
        desc: 'Convert plain text .TXT files into beautifully formatted PDF documents.',
        actionText: 'Convert to PDF',
        fileLabel: 'Select Text file (.txt)',
        formats: 'Supports .TXT'
      }
    },
    csv2pdf: {
      th: {
        name: 'CSV เป็น PDF',
        desc: 'แปลงไฟล์ตารางข้อมูล CSV ให้กลายเป็นตาราง PDF สวยงามอ่านง่าย',
        actionText: 'แปลงเป็น PDF',
        fileLabel: 'เลือกไฟล์ CSV',
        formats: 'รองรับไฟล์ .CSV'
      },
      en: {
        name: 'CSV to PDF',
        desc: 'Convert CSV tabular data into formatted, easy-to-read PDF tables.',
        actionText: 'Convert to PDF',
        fileLabel: 'Select CSV file',
        formats: 'Supports .CSV'
      }
    },
    html2pdf: {
      th: {
        name: 'HTML เป็น PDF',
        desc: 'แปลงโค้ดและไฟล์เว็บเพจ HTML ให้เป็นเอกสาร PDF',
        actionText: 'แปลงเป็น PDF',
        fileLabel: 'เลือกไฟล์ HTML',
        formats: 'รองรับไฟล์ .HTML'
      },
      en: {
        name: 'HTML to PDF',
        desc: 'Convert HTML code and webpage files into PDF documents.',
        actionText: 'Convert to PDF',
        fileLabel: 'Select HTML file',
        formats: 'Supports .HTML'
      }
    },
    odt2pdf: {
      th: {
        name: 'ODT เป็น PDF',
        desc: 'แปลงไฟล์ OpenOffice / LibreOffice Writer (.odt) ให้เป็น PDF',
        actionText: 'แปลงเป็น PDF',
        fileLabel: 'เลือกไฟล์ ODT',
        formats: 'รองรับไฟล์ .ODT'
      },
      en: {
        name: 'ODT to PDF',
        desc: 'Convert OpenOffice / LibreOffice Writer (.odt) documents into PDF.',
        actionText: 'Convert to PDF',
        fileLabel: 'Select ODT file',
        formats: 'Supports .ODT'
      }
    },
    rtf2pdf: {
      th: {
        name: 'RTF เป็น PDF',
        desc: 'แปลงไฟล์ Rich Text Format (.rtf) ให้เป็น PDF',
        actionText: 'แปลงเป็น PDF',
        fileLabel: 'เลือกไฟล์ RTF',
        formats: 'รองรับไฟล์ .RTF'
      },
      en: {
        name: 'RTF to PDF',
        desc: 'Convert Rich Text Format (.rtf) files into PDF documents.',
        actionText: 'Convert to PDF',
        fileLabel: 'Select RTF file',
        formats: 'Supports .RTF'
      }
    },
    epub2pdf: {
      th: {
        name: 'EPUB เป็น PDF',
        desc: 'แปลงหนังสือดิจิทัล EPUB ให้เป็น PDF สำหรับอ่านและสั่งพิมพ์',
        actionText: 'แปลงเป็น PDF',
        fileLabel: 'เลือกไฟล์ EPUB',
        formats: 'รองรับไฟล์ .EPUB'
      },
      en: {
        name: 'EPUB to PDF',
        desc: 'Convert EPUB digital eBooks into PDF for convenient reading and printing.',
        actionText: 'Convert to PDF',
        fileLabel: 'Select EPUB file',
        formats: 'Supports .EPUB'
      }
    },
    pages2pdf: {
      th: {
        name: 'Apple Pages เป็น PDF',
        desc: 'แปลงเอกสาร Apple Pages ให้เป็น PDF มาตรฐาน',
        actionText: 'แปลงเป็น PDF',
        fileLabel: 'เลือกไฟล์ Pages',
        formats: 'รองรับไฟล์ .PAGES'
      },
      en: {
        name: 'Apple Pages to PDF',
        desc: 'Convert Apple Pages documents into standardized PDF files.',
        actionText: 'Convert to PDF',
        fileLabel: 'Select Pages file',
        formats: 'Supports .PAGES'
      }
    },
    edit: {
      th: {
        name: 'แก้ไข PDF (PDF Editor)',
        desc: 'เพิ่มข้อความ วาดรูปร่าง ไฮไลต์ ปิดบังข้อมูล และแก้ไขเนื้อหาบนเอกสาร PDF',
        actionText: 'บันทึกการแก้ไข',
        fileLabel: 'เลือกไฟล์ PDF ที่ต้องการแก้ไข',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'Edit PDF (PDF Editor)',
        desc: 'Add custom text, draw shapes, highlight, redact, and edit contents directly onto PDF pages.',
        actionText: 'Save Edits',
        fileLabel: 'Select PDF file to edit',
        formats: 'Supports 1 PDF file'
      }
    },
    annotator: {
      th: {
        name: 'เครื่องมือใส่คำอธิบายประกอบ',
        desc: 'ใส่โน้ต มาร์กอัป วาดปากกา ไฮไลต์ข้อความ และตรวจทานบนเอกสาร PDF',
        actionText: 'บันทึกคำอธิบายประกอบ',
        fileLabel: 'เลือกไฟล์ PDF ที่ต้องการใส่คำอธิบาย',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'PDF Annotator',
        desc: 'Add sticky notes, markup, freehand drawing, text highlights, and review stamps onto PDF.',
        actionText: 'Save Annotations',
        fileLabel: 'Select PDF file to annotate',
        formats: 'Supports 1 PDF file'
      }
    },
    formfiller: {
      th: {
        name: 'โปรแกรมกรอกแบบฟอร์ม PDF',
        desc: 'กรอกข้อมูลลงในช่องฟอร์ม PDF ติ๊กถูก ตรวจสอบ และลงชื่อได้อย่างสะดวก',
        actionText: 'บันทึกฟอร์ม',
        fileLabel: 'เลือกไฟล์ PDF แบบฟอร์ม',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'PDF Form Filler',
        desc: 'Fill out interactive PDF forms, check boxes, and add signatures conveniently.',
        actionText: 'Save Form',
        fileLabel: 'Select PDF form file',
        formats: 'Supports 1 PDF file'
      }
    },
    qrcode: {
      th: {
        name: 'สร้าง QR Code ระดับมืออาชีพ',
        desc: 'สร้างคิวอาร์โค้ดแบบถาวรและแบบตั้งเวลาหมดอายุ ตกแต่งโลโก้ กฟภ. สี และกรอบข้อความได้อย่างสวยงาม',
        actionText: 'สร้าง QR Code',
        fileLabel: 'เลือกไฟล์หรือกำหนดข้อความ',
        formats: 'เครื่องมือสตูดิโอแบบโต้ตอบ'
      },
      en: {
        name: 'Professional QR Code Studio',
        desc: 'Generate permanent and expiring QR codes with PEA branding, custom colors, frames, and logo icons.',
        actionText: 'Generate QR Code',
        fileLabel: 'Select file or set text',
        formats: 'Interactive Studio Tool'
      }
    },
    pdfreader: {
      th: {
        name: 'อ่านเอกสาร PDF',
        desc: 'เปิดอ่านเอกสาร PDF ปรับซูม เลื่อนหน้า และตรวจสอบรายละเอียดเอกสารได้อย่างคมชัด',
        actionText: 'เปิดอ่าน PDF',
        fileLabel: 'เลือกไฟล์ PDF ที่ต้องการอ่าน',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'PDF Reader',
        desc: 'Read, zoom, paginate, and inspect PDF documents with high-definition rendering.',
        actionText: 'Open PDF Reader',
        fileLabel: 'Select PDF file to read',
        formats: 'Supports 1 PDF file'
      }
    },
    pagenumber: {
      th: {
        name: 'ใส่เลขหน้า PDF',
        desc: 'เพิ่มหมายเลขหน้าลงในเอกสาร PDF เลือกรูปแบบ ตำแหน่ง และขนาดตัวอักษรได้',
        actionText: 'ใส่เลขหน้า',
        fileLabel: 'เลือกไฟล์ PDF ที่ต้องการใส่เลขหน้า',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'Add Page Numbers',
        desc: 'Stamp consecutive page numbers onto PDF pages with custom position, format, and typography.',
        actionText: 'Add Page Numbers',
        fileLabel: 'Select PDF file to number',
        formats: 'Supports 1 PDF file'
      }
    },
    watermark: {
      th: {
        name: 'ลายน้ำ PDF',
        desc: 'เพิ่มข้อความประทับตราหรือลายน้ำลงในเอกสาร PDF เลือกตำแหน่ง ความโปร่งใส และขนาดตัวอักษรได้',
        actionText: 'ใส่ลายน้ำ',
        fileLabel: 'เลือกไฟล์ PDF ที่ต้องการใส่ลายน้ำ',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'Watermark PDF',
        desc: 'Stamp security watermarks or confidential text across PDF pages with customizable opacity, angle, and size.',
        actionText: 'Apply Watermark',
        fileLabel: 'Select PDF file to watermark',
        formats: 'Supports 1 PDF file'
      }
    },
    crop: {
      th: {
        name: 'ครอบตัด PDF (Visual Crop Studio)',
        desc: 'ครอบตัดขอบกระดาษ PDF แบบโปรแกรมแต่งรูปภาพ ลากปรับกรอบและเลือกขนาดสำเร็จรูปได้ตามต้องการ',
        actionText: 'ครอบตัด PDF',
        fileLabel: 'เลือกไฟล์ PDF ที่ต้องการครอบตัด',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'Crop PDF (Visual Crop Studio)',
        desc: 'Crop PDF margins like a photo editor with visual draggable handles, presets (A4, 1:1, 16:9, ID card), and exact pixel inputs.',
        actionText: 'Crop PDF',
        fileLabel: 'Select PDF file to crop',
        formats: 'Supports 1 PDF file'
      }
    },
    redact: {
      th: {
        name: 'ปิดบังข้อมูลลับ (Redact)',
        desc: 'ถมดำปิดบังข้อมูลส่วนบุคคล ข้อมูลลับทางการเงิน หรือเลขบัตรประชาชนใน PDF อย่างถาวร',
        actionText: 'ปิดบังข้อมูล',
        fileLabel: 'เลือกไฟล์ PDF ที่ต้องการเซนเซอร์',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'Redact PDF',
        desc: 'Permanently censor confidential credentials, personal info, or sensitive numbers with blackout redactions.',
        actionText: 'Redact Data',
        fileLabel: 'Select PDF file to redact',
        formats: 'Supports 1 PDF file'
      }
    },
    compare: {
      th: {
        name: 'เปรียบเทียบเอกสาร PDF (Diff)',
        desc: 'เปรียบเทียบความแตกต่างระหว่างเอกสาร 2 ฉบับ ไฮไลต์จุดแก้ไข จุดที่ถูกลบ และข้อความที่เปลี่ยนไป',
        actionText: 'เปรียบเทียบเอกสาร',
        fileLabel: 'เลือกไฟล์ PDF ทั้ง 2 ฉบับ',
        formats: 'รองรับไฟล์ .PDF 2 ไฟล์'
      },
      en: {
        name: 'Compare PDF Documents (Diff)',
        desc: 'Compare differences between two document versions with visual side-by-side overlays and highlighted changes.',
        actionText: 'Compare Documents',
        fileLabel: 'Select 2 PDF versions to compare',
        formats: 'Supports 2 PDF files'
      }
    },
    measure: {
      th: {
        name: 'วัดขนาดแบบแปลน & แผนผัง (CAD)',
        desc: 'วัดระยะทาง คำนวณพื้นที่ตารางเมตร และคาลิเบรตมาตราส่วนบนแบบแปลนวิศวกรรมไฟฟ้า กฟภ.',
        actionText: 'บันทึกการวัดลง PDF',
        fileLabel: 'เลือกไฟล์แบบแปลน PDF',
        formats: 'รองรับไฟล์แบบแปลน .PDF'
      },
      en: {
        name: 'Blueprint Measurement (CAD)',
        desc: 'Measure linear distances, calculate square-meter areas, and calibrate scale on electrical engineering blueprints.',
        actionText: 'Save Measurements to PDF',
        fileLabel: 'Select blueprint PDF file',
        formats: 'Supports blueprint .PDF'
      }
    },
    properties: {
      th: {
        name: 'ตรวจสอบคุณสมบัติเอกสาร (Metadata)',
        desc: 'ดูข้อมูลเชิงลึก เวอร์ชัน PDF สิทธิ์ความปลอดภัย ฟอนต์ที่ฝัง และขนาดหน้ากระดาษ พร้อมแก้ไขข้อมูลได้',
        actionText: 'ดูข้อมูลเอกสาร',
        fileLabel: 'เลือกไฟล์ PDF ที่ต้องการตรวจสอบ',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'PDF Properties & Metadata',
        desc: 'Inspect deep PDF metadata, versions, permissions, embedded fonts, and page dimensions with metadata editor.',
        actionText: 'Inspect Properties',
        fileLabel: 'Select PDF file to inspect',
        formats: 'Supports 1 PDF file'
      }
    },
    share: {
      th: {
        name: 'แชร์ PDF เป็น QR Code',
        desc: 'ส่งต่อเอกสาร PDF ได้อย่างรวดเร็ว พร้อมสร้าง QR Code สำหรับเปิดดูและดาวน์โหลดบนสมาร์ทโฟนได้ทันที',
        actionText: 'สร้าง QR Code แชร์เอกสาร',
        fileLabel: 'เลือกไฟล์ PDF เพื่อสร้าง QR Code',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'Share PDF as QR Code',
        desc: 'Share PDF documents swiftly by generating QR codes for smartphone scanning and instant download.',
        actionText: 'Generate QR Code to Share',
        fileLabel: 'Select PDF file to share',
        formats: 'Supports 1 PDF file'
      }
    },
    esign: {
      th: {
        name: 'ลงชื่อและประทับลายเซ็น (e-Sign)',
        desc: 'เซ็นชื่อ วาดลายเซ็น พิมพ์ชื่อ หรืออัปโหลดรูปภาพตรายางประทับลงบนเอกสาร PDF ได้ทันที',
        actionText: '📥 ดาวน์โหลดเอกสาร (ลงลายเซ็นเรียบร้อย)',
        fileLabel: 'เลือกไฟล์ PDF ที่ต้องการลงชื่อ',
        formats: 'รองรับไฟล์ .PDF (สามารถเพิ่มหลายไฟล์ได้)'
      },
      en: {
        name: 'e-Sign PDF (Digital Signature)',
        desc: 'Sign documents, draw signatures, type stylized names, or stamp official seals directly onto PDF pages.',
        actionText: '📥 Download Signed PDF',
        fileLabel: 'Select PDF file(s) to sign',
        formats: 'Supports .PDF file(s)'
      }
    },
    flatten: {
      th: {
        name: 'รวมชั้นเอกสาร (Flatten PDF)',
        desc: 'รวมเลเยอร์ฟอร์ม คำอธิบายประกอบ และลายเซ็น ให้กลายเป็นเนื้อหากราฟิกถาวร ป้องกันการแก้ไข',
        actionText: 'Flatten PDF',
        fileLabel: 'เลือกไฟล์ PDF ที่ต้องการ Flatten',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'Flatten PDF',
        desc: 'Merge interactive form fields, annotations, and signatures into permanent graphics to prevent modification.',
        actionText: 'Flatten PDF',
        fileLabel: 'Select PDF file to flatten',
        formats: 'Supports 1 PDF file'
      }
    },
    protect: {
      th: {
        name: 'ตั้งรหัสผ่านล็อก PDF',
        desc: 'เข้ารหัสเอกสาร PDF ของคุณด้วยรหัสผ่าน ป้องกันการเปิดอ่านและคัดลอกโดยไม่ได้รับอนุญาต',
        actionText: 'ล็อกไฟล์ PDF',
        fileLabel: 'เลือกไฟล์ PDF ที่ต้องการใส่รหัสผ่าน',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'Protect PDF with Password',
        desc: 'Encrypt your PDF documents with passwords to prevent unauthorized reading and data copying.',
        actionText: 'Protect PDF',
        fileLabel: 'Select PDF file to encrypt',
        formats: 'Supports 1 PDF file'
      }
    },
    unlock: {
      th: {
        name: 'ปลดล็อกรหัสผ่าน PDF',
        desc: 'ถอดรหัสผ่านและสิทธิ์ความปลอดภัยออกจากไฟล์ PDF เพื่อให้สามารถเปิดใช้งานและแก้ไขได้อย่างอิสระ',
        actionText: 'ปลดล็อก PDF',
        fileLabel: 'เลือกไฟล์ PDF ที่ติดรหัสผ่าน',
        formats: 'รองรับไฟล์ .PDF 1 ไฟล์'
      },
      en: {
        name: 'Unlock PDF',
        desc: 'Remove security passwords and restrictions from your PDF document for unrestricted access.',
        actionText: 'Unlock PDF',
        fileLabel: 'Select password-protected PDF',
        formats: 'Supports 1 PDF file'
      }
    }
  };

  const I18n = {
    currentLang: 'th',

    init() {
      // Check saved language or default to Thai
      const saved = localStorage.getItem('peac3_lang');
      if (saved === 'en' || saved === 'th') {
        this.currentLang = saved;
      } else {
        this.currentLang = 'th';
      }
      this.applyLanguage(this.currentLang);
    },

    setLanguage(lang) {
      if (lang !== 'th' && lang !== 'en') return;
      this.currentLang = lang;
      localStorage.setItem('peac3_lang', lang);
      this.applyLanguage(lang);
      
      // Notify components
      if (window.App && typeof window.App.onLanguageChange === 'function') {
        window.App.onLanguageChange(lang);
      }
    },

    toggleLanguage() {
      const next = this.currentLang === 'th' ? 'en' : 'th';
      this.setLanguage(next);
      return next;
    },

    t(key) {
      const parts = key.split('.');
      let cur = translations[this.currentLang];
      for (const p of parts) {
        if (!cur || cur[p] === undefined) return key;
        cur = cur[p];
      }
      return cur;
    },

    getTool(toolKey, lang) {
      const l = lang || this.currentLang;
      if (toolTranslations[toolKey] && toolTranslations[toolKey][l]) {
        return toolTranslations[toolKey][l];
      }
      return null;
    },

    applyLanguage(lang) {
      document.documentElement.lang = lang;
      const t = translations[lang] || translations.th;

      // Update Page Title
      document.title = t.siteTitle;

      // Update Language Switcher Button
      const langBtns = document.querySelectorAll('.btn-lang');
      langBtns.forEach(btn => {
        btn.innerHTML = lang === 'th' ? '🇹🇭 ไทย (TH)' : '🇬🇧 English (EN)';
        btn.setAttribute('title', lang === 'th' ? 'คลิกเพื่อเปลี่ยนเป็นภาษาอังกฤษ' : 'Click to switch to Thai');
      });

      // Update Brand subtitle
      const brandSub = document.querySelector('.brand-subtitle');
      if (brandSub) brandSub.textContent = t.brandSubtitle;

      // Update Privacy Badge
      const privacyBadges = document.querySelectorAll('.badge-privacy');
      privacyBadges.forEach(b => b.textContent = t.privacyBadge);

      // Update Search Placeholder
      const searchInput = document.getElementById('search-tools');
      if (searchInput) searchInput.placeholder = t.searchPlaceholder;

      // Update Nav Links
      const navLinks = {
        qrcode: t.nav.qrcode,
        stats: t.nav.stats,
        merge: t.nav.merge,
        split: t.nav.split,
        compress: t.nav.compress,
        esign: t.nav.esign,
        pdf2jpg: t.nav.pdf2jpg
      };
      
      const navEl = document.querySelector('.nav');
      if (navEl) {
        const links = navEl.querySelectorAll('.nav__link');
        links.forEach(l => {
          const onclick = l.getAttribute('onclick') || '';
          if (onclick.includes("'qrcode'")) l.textContent = navLinks.qrcode;
          else if (onclick.includes('StatsManager')) l.textContent = navLinks.stats;
          else if (onclick.includes("'merge'")) l.textContent = navLinks.merge;
          else if (onclick.includes("'split'")) l.textContent = navLinks.split;
          else if (onclick.includes("'compress'")) l.textContent = navLinks.compress;
          else if (onclick.includes("'esign'")) l.textContent = navLinks.esign;
          else if (onclick.includes("'pdf2jpg'")) l.textContent = navLinks.pdf2jpg;
          else if (l.id === 'btn-toggle-mega-menu') l.textContent = t.nav.allTools;
        });
      }

      // Update Hero Text
      const heroTitle = document.querySelector('.hero__title');
      if (heroTitle) heroTitle.textContent = t.hero.title;
      const heroSubtitle = document.querySelector('.hero__subtitle');
      if (heroSubtitle) heroSubtitle.textContent = t.hero.subtitle;

      // Update Category Filter Tabs
      const catTabs = document.querySelectorAll('.category-tab');
      catTabs.forEach(tab => {
        const onclick = tab.getAttribute('onclick') || '';
        if (onclick.includes("'all'")) tab.textContent = t.hero.categoryAll;
        else if (onclick.includes("'compress'")) tab.textContent = t.hero.categoryCompress;
        else if (onclick.includes("'convert'")) tab.textContent = t.hero.categoryConvert;
        else if (onclick.includes("'organize'")) tab.textContent = t.hero.categoryOrganize;
        else if (onclick.includes("'edit'")) tab.textContent = t.hero.categoryEdit;
        else if (onclick.includes("'sign'")) tab.textContent = t.hero.categorySign;
        else if (onclick.includes("'ai'")) tab.textContent = t.hero.categoryAi;
      });

      // Update Category Section Headers
      const catBlocks = document.querySelectorAll('.category-block');
      catBlocks.forEach(block => {
        const grp = block.getAttribute('data-category-group');
        const titleEl = block.querySelector('.category-block__title');
        if (titleEl && t.categories[grp]) {
          // Remove any leading emoji to prevent duplicate logo
          const cleanTitle = t.categories[grp].replace(/^[\p{Extended_Pictographic}\uD800-\uDBFF\uDC00-\uDFFF\s]+/u, '');
          titleEl.textContent = cleanTitle;
        }
      });

      // Update Tool Cards (All 50)
      const toolCards = document.querySelectorAll('.tool-card');
      toolCards.forEach(card => {
        const onclick = card.getAttribute('onclick') || '';
        const match = onclick.match(/App\.openTool\('([^']+)'\)/);
        if (match) {
          const toolKey = match[1];
          const info = this.getTool(toolKey, lang);
          if (info) {
            const titleEl = card.querySelector('.tool-card__title');
            const descEl = card.querySelector('.tool-card__desc');
            const badgeEl = card.querySelector('.tool-card__badge');
            if (titleEl) titleEl.textContent = info.name;
            if (descEl) descEl.textContent = info.desc;
            if (badgeEl && info.badge) badgeEl.textContent = info.badge;
          }
        }
      });

      // Update Mega Menu Items
      const megaItems = document.querySelectorAll('.mega-menu__item');
      megaItems.forEach(item => {
        const onclick = item.getAttribute('onclick') || '';
        const match = onclick.match(/App\.openTool\('([^']+)'\)/);
        if (match) {
          const toolKey = match[1];
          const info = this.getTool(toolKey, lang);
          if (info) {
            const labelEl = item.querySelector('.mega-menu__label');
            if (labelEl) labelEl.textContent = info.name;
          }
        }
      });

      // Update Mega Menu Headers
      const megaHeaders = document.querySelectorAll('.mega-menu__header');
      megaHeaders.forEach(header => {
        const raw = header.getAttribute('data-th') || header.textContent.trim();
        if (!header.getAttribute('data-th')) {
          header.setAttribute('data-th', raw);
        }
        if (lang === 'en') {
          if (raw.includes('ย่อไฟล์')) header.textContent = 'Compress';
          else if (raw.includes('แปลงไฟล์ PDF เป็นไฟล์รูปภาพ')) header.textContent = 'PDF to Image';
          else if (raw.includes('แปลงไฟล์รูปภาพเป็น PDF')) header.textContent = 'Image to PDF';
          else if (raw.includes('แปลงไฟล์ PDF เป็นเอกสาร')) header.textContent = 'PDF to Office';
          else if (raw.includes('แปลงเอกสารเป็นไฟล์ PDF')) header.textContent = 'Office to PDF';
          else if (raw.includes('แปลงไฟล์อื่นๆ เป็น PDF')) header.textContent = 'Other formats to PDF';
          else if (raw.includes('แปลง')) header.textContent = 'Convert';
          else if (raw.includes('จัดเรียง')) header.textContent = 'Organize';
          else if (raw.includes('ดูและแก้ไข')) header.textContent = 'View & Edit';
          else if (raw.includes('แบบฟอร์ม')) header.textContent = 'Forms & Contracts';
          else if (raw.includes('ลายเซ็น')) header.textContent = 'Signatures';
          else if (raw.includes('ความปลอดภัย')) header.textContent = 'Security';
          else if (raw.includes('AI PDF')) header.textContent = 'AI PDF';
          else if (raw.includes('สแกน')) header.textContent = 'Scanner';
        } else {
          header.textContent = raw;
        }
      });

      // Update Staging Area labels
      const addMoreBtn = document.getElementById('btn-add-more-files');
      if (addMoreBtn) addMoreBtn.textContent = t.workspace.addMoreFiles;
      const clearBtn = document.getElementById('btn-clear-all-files');
      if (clearBtn) clearBtn.textContent = t.workspace.clearAll;
      const dropzonePrompt = document.querySelector('.dropzone__prompt');
      if (dropzonePrompt) {
        dropzonePrompt.innerHTML = `${t.workspace.dropTitle} <span class="dropzone__browse" id="btn-select-files">${t.workspace.chooseFile}</span>`;
      }

      // Update Download Screen
      const dlTitle = document.querySelector('.download-box__title');
      if (dlTitle) dlTitle.textContent = t.download.completeTitle;
      const dlDesc = document.querySelector('.download-box__desc');
      if (dlDesc) dlDesc.textContent = t.download.completeDesc;
      const dlBtn = document.getElementById('btn-download-file');
      const dlLabel = document.getElementById('download-btn-label');
      if (dlLabel) {
        dlLabel.textContent = t.download.btnDownload.replace(/^[📥⬇️]\s*/, '');
      } else if (dlBtn) {
        dlBtn.innerHTML = `<span>⬇️</span> <span id="download-btn-label">${t.download.btnDownload.replace(/^[📥⬇️]\s*/, '')}</span>`;
      }
      const restartBtn = document.getElementById('btn-restart');
      if (restartBtn) restartBtn.textContent = t.download.btnAnother;
      const privacyNotice = document.querySelector('.privacy-notice');
      if (privacyNotice) privacyNotice.textContent = t.download.safeNotice;
    }
  };

  window.I18n = I18n;
})(window);

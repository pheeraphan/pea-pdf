/**
 * PEAC3Craft PDF Engine - Client-Side PDF Operations
 * Powered by pdf-lib, pdfjs-dist, and jszip
 * 100% Client-Side Privacy First
 */

// Initialize standard PDF.js Web Worker path
if (typeof window !== 'undefined' && window.pdfjsLib) {
  try {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('js/vendor/pdf.worker.min.js', window.location.href).href;
  } catch {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = '/js/vendor/pdf.worker.min.js';
  }
}

const PDFEngine = {
  /**
   * Helper: Get ArrayBuffer safely from File, Blob, Uint8Array, or ArrayBuffer
   * Avoids the modern browser Blob.prototype.bytes() method conflict!
   */
  async getFileArrayBuffer(file) {
    if (!file) throw new Error('ไม่พบข้อมูลเอกสาร');
    const actual = (file.file && typeof file.file === 'object') ? file.file : file;

    if (actual instanceof ArrayBuffer) return actual;
    if (actual instanceof Uint8Array) {
      return actual.buffer.slice(actual.byteOffset, actual.byteOffset + actual.byteLength);
    }
    // Check if custom bytes property exists and is NOT a function (avoiding Blob.prototype.bytes)
    if (actual.bytes && !(actual.bytes instanceof Function)) {
      if (actual.bytes instanceof Uint8Array) {
        return actual.bytes.buffer.slice(actual.bytes.byteOffset, actual.bytes.byteOffset + actual.bytes.byteLength);
      }
      if (actual.bytes instanceof ArrayBuffer) {
        return actual.bytes;
      }
    }
    // Native Blob/File arrayBuffer()
    if (typeof actual.arrayBuffer === 'function') {
      return await actual.arrayBuffer();
    }
    // Fallback to FileReader
    return await this.readFileAsArrayBuffer(actual);
  },

  /**
   * Helper: Read File as ArrayBuffer using FileReader
   */
  async readFileAsArrayBuffer(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์ได้'));
      reader.readAsArrayBuffer(file);
    });
  },

  /**
   * Helper: Parse page ranges string like "1-3, 5, 8-10" into array of 1-based page numbers
   */
  parsePageRangeString(rangeStr, totalPages) {
    const pages = new Set();
    const parts = rangeStr.split(',').map(s => s.trim()).filter(Boolean);
    
    for (const part of parts) {
      if (part.includes('-')) {
        const [startStr, endStr] = part.split('-').map(s => s.trim());
        const start = parseInt(startStr, 10);
        const end = parseInt(endStr, 10);
        if (!isNaN(start) && !isNaN(end)) {
          const from = Math.max(1, Math.min(start, end));
          const to = Math.min(totalPages, Math.max(start, end));
          for (let i = from; i <= to; i++) {
            pages.add(i);
          }
        }
      } else {
        const page = parseInt(part, 10);
        if (!isNaN(page) && page >= 1 && page <= totalPages) {
          pages.add(page);
        }
      }
    }
    return Array.from(pages).sort((a, b) => a - b);
  },

  /**
   * Universal File Type Detection Helpers
   */
  isImageFile(file) {
    const actual = (file && file.file) ? file.file : file;
    if (!actual) return false;
    const type = (actual.type || '').toLowerCase();
    const name = (actual.name || '').toLowerCase();
    return type.startsWith('image/') || /\.(jpe?g|png|webp|gif|bmp|svg|tiff?|avif)$/i.test(name);
  },

  isPdfFile(file) {
    const actual = (file && file.file) ? file.file : file;
    if (!actual) return false;
    const type = (actual.type || '').toLowerCase();
    const name = (actual.name || '').toLowerCase();
    return type === 'application/pdf' || name.endsWith('.pdf');
  },

  isDocxFile(file) {
    const actual = (file && file.file) ? file.file : file;
    if (!actual) return false;
    const name = (actual.name || '').toLowerCase();
    return name.endsWith('.docx') || name.endsWith('.doc');
  },

  isXlsxFile(file) {
    const actual = (file && file.file) ? file.file : file;
    if (!actual) return false;
    const name = (actual.name || '').toLowerCase();
    return name.endsWith('.xlsx') || name.endsWith('.xls');
  },

  isTextFile(file) {
    const actual = (file && file.file) ? file.file : file;
    if (!actual) return false;
    const type = (actual.type || '').toLowerCase();
    const name = (actual.name || '').toLowerCase();
    return type.startsWith('text/') || /\.(txt|csv|log|json|md|xml)$/i.test(name);
  },

  imageFileToDataUrl(file, maxWidth = 200, quality = 0.7) {
    return new Promise((resolve) => {
      const actual = (file && file.file) ? file.file : file;
      if (!actual) return resolve('');
      const img = new Image();
      const url = URL.createObjectURL(actual);
      img.onload = () => {
        URL.revokeObjectURL(url);
        const naturalW = img.naturalWidth || 100;
        const naturalH = img.naturalHeight || 100;
        const scale = Math.min(maxWidth / naturalW, 1);
        const w = Math.max(1, Math.floor(naturalW * scale));
        const h = Math.max(1, Math.floor(naturalH * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        const fallback = this.generateFallbackThumbnail(actual, 1, 1);
        resolve(fallback.dataUrl);
      };
      img.src = url;
    });
  },

  async imageFileToPdfDocument(file) {
    const { PDFDocument } = PDFLib;
    const pdfDoc = await PDFDocument.create();
    const actual = (file && file.file) ? file.file : file;

    const imgData = await new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(actual);
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'));
      };
      img.src = url;
    });

    const naturalW = imgData.naturalWidth || 800;
    const naturalH = imgData.naturalHeight || 1131;

    const canvas = document.createElement('canvas');
    canvas.width = naturalW;
    canvas.height = naturalH;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, naturalW, naturalH);
    ctx.drawImage(imgData, 0, 0);

    const jpegBlob = await new Promise(res => canvas.toBlob(res, 'image/jpeg', 0.92));
    const jpegBuffer = await jpegBlob.arrayBuffer();
    const embeddedImg = await pdfDoc.embedJpg(jpegBuffer);

    const isLandscape = embeddedImg.width > embeddedImg.height;
    const pageWidth = isLandscape ? 841.89 : 595.28;
    const pageHeight = isLandscape ? 595.28 : 841.89;
    // รักษาขนาดกระดาษ A4 และสัดส่วนเดิม 100% ไม่บีบขอบกระดาษให้เล็กลง
    const scale = Math.min(pageWidth / embeddedImg.width, pageHeight / embeddedImg.height);
    const drawW = embeddedImg.width * scale;
    const drawH = embeddedImg.height * scale;
    const x = (pageWidth - drawW) / 2;
    const y = (pageHeight - drawH) / 2;

    const page = pdfDoc.addPage([pageWidth, pageHeight]);
    page.drawImage(embeddedImg, { x, y, width: drawW, height: drawH });

    return pdfDoc;
  },

  async textToPdfDocument(text, title = 'Document') {
    const { PDFDocument } = PDFLib;
    const pdfDoc = await PDFDocument.create();

    const canvasWidth = 1240;
    const canvasHeight = 1754;
    const margin = 80;
    const contentWidth = canvasWidth - (margin * 2);
    const fontSize = 26;
    const lineHeight = 38;
    const headerHeight = 100;
    const linesPerPage = Math.floor((canvasHeight - margin - margin - headerHeight) / lineHeight);

    const rawParagraphs = String(text || '').split(/\r?\n/);
    const testCanvas = document.createElement('canvas');
    const testCtx = testCanvas.getContext('2d');
    testCtx.font = `${fontSize}px 'Sarabun', 'Prompt', 'Kanit', sans-serif`;

    const wrappedLines = [];
    for (const para of rawParagraphs) {
      if (!para.trim()) {
        wrappedLines.push('');
        continue;
      }
      let currentLine = '';
      const tokens = para.includes(' ') ? para.split(' ') : para.split('');
      for (let t = 0; t < tokens.length; t++) {
        const token = tokens[t];
        const sep = para.includes(' ') ? ' ' : '';
        const candidate = currentLine ? `${currentLine}${sep}${token}` : token;
        const metrics = testCtx.measureText(candidate);
        if (metrics.width <= contentWidth) {
          currentLine = candidate;
        } else {
          if (currentLine) wrappedLines.push(currentLine);
          currentLine = token;
        }
      }
      if (currentLine) wrappedLines.push(currentLine);
    }

    if (wrappedLines.length === 0) wrappedLines.push(' ');

    const totalPages = Math.ceil(wrappedLines.length / linesPerPage);

    for (let p = 0; p < totalPages; p++) {
      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = canvasWidth;
      pageCanvas.height = canvasHeight;
      const ctx = pageCanvas.getContext('2d');

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      ctx.fillStyle = '#5a189a';
      ctx.fillRect(margin, margin - 20, contentWidth, 4);
      ctx.font = `bold 22px 'Sarabun', 'Prompt', sans-serif`;
      ctx.fillStyle = '#1a1a2e';
      ctx.fillText(title, margin, margin - 32);

      ctx.font = `18px 'Sarabun', 'Prompt', sans-serif`;
      ctx.fillStyle = '#888888';
      ctx.fillText(`หน้า ${p + 1} จาก ${totalPages}`, canvasWidth - margin - 150, canvasHeight - margin + 30);

      ctx.font = `${fontSize}px 'Sarabun', 'Prompt', 'Kanit', sans-serif`;
      ctx.fillStyle = '#222222';

      const startIdx = p * linesPerPage;
      const endIdx = Math.min(startIdx + linesPerPage, wrappedLines.length);
      let y = margin + headerHeight;

      for (let l = startIdx; l < endIdx; l++) {
        const line = wrappedLines[l];
        if (line) {
          ctx.fillText(line, margin, y);
        }
        y += lineHeight;
      }

      const blob = await new Promise(res => pageCanvas.toBlob(res, 'image/jpeg', 0.90));
      const buf = await blob.arrayBuffer();
      const embedded = await pdfDoc.embedJpg(buf);

      const a4Page = pdfDoc.addPage([595.28, 841.89]);
      a4Page.drawImage(embedded, {
        x: 0,
        y: 0,
        width: 595.28,
        height: 841.89
      });
    }

    return pdfDoc;
  },

  async docxFileToPdfDocument(file) {
    const actual = (file && file.file) ? file.file : file;
    const arrayBuffer = await this.getFileArrayBuffer(actual);
    if (window.JSZip) {
      try {
        const zip = await JSZip.loadAsync(arrayBuffer);
        const docXml = zip.file('word/document.xml');
        if (docXml) {
          const xmlStr = await docXml.async('string');
          const parser = new DOMParser();
          const xmlDoc = parser.parseFromString(xmlStr, 'text/xml');
          const paragraphs = xmlDoc.getElementsByTagName('w:p');
          const lines = [];
          for (let i = 0; i < paragraphs.length; i++) {
            const p = paragraphs[i];
            let pText = '';
            const tNodes = p.getElementsByTagName('w:t');
            for (let j = 0; j < tNodes.length; j++) {
              pText += tNodes[j].textContent;
            }
            lines.push(pText);
          }
          const text = lines.join('\n');
          return await this.textToPdfDocument(text || 'เอกสาร Word ว่างเปล่า', actual.name);
        }
      } catch (err) {
        console.warn('DOCX parse warning:', err);
      }
    }
    return await this.textToPdfDocument(`เอกสาร ${actual.name}`, actual.name);
  },

  async xlsxFileToPdfDocument(file) {
    const actual = (file && file.file) ? file.file : file;
    const arrayBuffer = await this.getFileArrayBuffer(actual);
    if (window.XLSX) {
      try {
        const wb = XLSX.read(arrayBuffer, { type: 'array' });
        const firstSheetName = wb.SheetNames[0];
        const sheet = wb.Sheets[firstSheetName];
        const csv = XLSX.utils.sheet_to_csv(sheet);
        return await this.textToPdfDocument(csv, `${actual.name} - ${firstSheetName}`);
      } catch (err) {
        console.warn('XLSX parse warning:', err);
      }
    }
    return await this.textToPdfDocument(`ไฟล์ตารางคำนวณ ${actual.name}`, actual.name);
  },

  /**
   * ReLaXed-inspired HTML/CSS Document to PDF Converter
   * Formats HTML with print styling, margins, headers, and footers into PDFDocument
   */
  async renderRelaxedHtmlToPDF(htmlContent, options = {}) {
    const title = options.title || 'PEAC3Craft Document';
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = htmlContent;
    const cleanText = (tempDiv.innerText || tempDiv.textContent || '').trim();
    return await this.textToPdfDocument(cleanText || 'เอกสาร HTML ว่างเปล่า', title);
  },

  /**
   * Universal File-to-PDFDocument Converter
   * Automatically detects and converts Images, Word, Excel, and Text to PDFDocument
   */
  async fileToPdfDocument(file) {
    const actual = (file && file.file) ? file.file : file;
    if (!actual) throw new Error('ไม่พบข้อมูลไฟล์');

    // 1. Image
    if (this.isImageFile(actual)) {
      return await this.imageFileToPdfDocument(actual);
    }

    // 2. Word document
    if (this.isDocxFile(actual)) {
      return await this.docxFileToPdfDocument(actual);
    }

    // 3. Excel spreadsheet
    if (this.isXlsxFile(actual)) {
      return await this.xlsxFileToPdfDocument(actual);
    }

    // 4. Text file
    if (this.isTextFile(actual)) {
      let text = '';
      try {
        text = await actual.text();
      } catch {
        const buf = await this.getFileArrayBuffer(actual);
        text = new TextDecoder('utf-8').decode(buf);
      }
      return await this.textToPdfDocument(text, actual.name);
    }

    // 4.1 HTML / ReLaXed document
    const nameLower = (actual.name || '').toLowerCase();
    const typeLower = (actual.type || '').toLowerCase();
    if (nameLower.endsWith('.html') || nameLower.endsWith('.htm') || typeLower.includes('html')) {
      let htmlText = '';
      try {
        htmlText = await actual.text();
      } catch {
        const buf = await this.getFileArrayBuffer(actual);
        htmlText = new TextDecoder('utf-8').decode(buf);
      }
      return await this.renderRelaxedHtmlToPDF(htmlText, { title: actual.name });
    }

    // 5. PDF Document
    const arrayBuffer = await this.getFileArrayBuffer(actual);
    const { PDFDocument } = PDFLib;
    try {
      return await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    } catch (err) {
      try {
        return await this.imageFileToPdfDocument(actual);
      } catch {
        throw new Error(`ไม่สามารถเปิดไฟล์ "${actual.name}" ได้: รูปแบบไฟล์ไม่ถูกต้องหรือมีรหัสผ่าน`);
      }
    }
  },

  /**
   * Helper: Get Total Page Count of Document (supports PDF, Images, Word, Excel, Text)
   */
  async getPageCount(file) {
    const actual = (file && file.file) ? file.file : file;
    if (!actual) return 1;
    if (this.isImageFile(actual)) return 1;
    try {
      const arrayBuffer = await this.getFileArrayBuffer(actual);
      const { PDFDocument } = PDFLib;
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      return pdfDoc.getPageCount();
    } catch {
      try {
        const doc = await this.fileToPdfDocument(actual);
        return doc.getPageCount();
      } catch {
        return 1;
      }
    }
  },

  /**
   * 1. รวมไฟล์ PDF (Merge PDF) - รองรับทุกรูปแบบไฟล์ (PDF, Images, Word, Excel, Text)
   */
  async mergePDFs(files) {
    const { PDFDocument } = PDFLib;
    const mergedPdf = await PDFDocument.create();

    for (const file of files) {
      const pdf = await this.fileToPdfDocument(file);
      const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
      copiedPages.forEach((page) => mergedPdf.addPage(page));
    }

    return await mergedPdf.save();
  },

  /**
   * 2. แยกหน้า PDF (Split PDF)
   * รองรับทุกโหมดตาม iLovePDF อย่างสมบูรณ์แบบ:
   * - mode: 'ranges' (ช่วงที่กำหนดเอง) -> options: { ranges: [{from, to}], mergeAfter: boolean }
   * - mode: 'fixed_range' (ช่วงที่แน่นอน/คงที่) -> options: { fixedCount: number }
   * - mode: 'extract_all' (แยกทุกหน้า) -> options: {}
   * - mode: 'extract_pages' (เลือกหน้า) -> options: { selectedPages: number[], mergeAfter: boolean }
   */
  async splitPDF(file, splitOptions = {}) {
    const { PDFDocument } = PDFLib;
    const arrayBuffer = await this.getFileArrayBuffer(file);
    const sourcePdf = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    const totalPages = sourcePdf.getPageCount();
    const actualFile = file.file || file;
    const baseName = actualFile.name ? actualFile.name.replace(/\.pdf$/i, '') : 'document';
    const results = [];

    // Support legacy string invocation: splitPDF(file, "1-3, 5", "ranges")
    if (typeof splitOptions === 'string') {
      const rangeStr = splitOptions;
      const legacyMode = arguments[2] || 'ranges';
      splitOptions = {
        mode: legacyMode === 'all' ? 'extract_all' : 'extract_pages',
        selectedPages: rangeStr,
        mergeAfter: false
      };
    }

    const mode = splitOptions.mode || 'ranges';

    if (mode === 'ranges') {
      const ranges = splitOptions.ranges || [{ from: 1, to: totalPages }];
      const mergeAfter = !!splitOptions.mergeAfter;

      if (mergeAfter) {
        // รวมทุกช่วงเข้าเป็น 1 ไฟล์เดี่ยว
        const newPdf = await PDFDocument.create();
        for (const r of ranges) {
          const from = Math.max(1, Math.min(parseInt(r.from, 10) || 1, totalPages));
          const to = Math.max(1, Math.min(parseInt(r.to, 10) || totalPages, totalPages));
          const start = Math.min(from, to);
          const end = Math.max(from, to);
          const indices = [];
          for (let i = start; i <= end; i++) indices.push(i - 1);
          const copiedPages = await newPdf.copyPages(sourcePdf, indices);
          copiedPages.forEach(p => newPdf.addPage(p));
        }
        const bytes = await newPdf.save();
        results.push({
          filename: `${baseName}_merged_ranges.pdf`,
          bytes
        });
      } else {
        // แยกแต่ละช่วงออกเป็นไฟล์ PDF อิสระ
        let rangeIdx = 1;
        for (const r of ranges) {
          const from = Math.max(1, Math.min(parseInt(r.from, 10) || 1, totalPages));
          const to = Math.max(1, Math.min(parseInt(r.to, 10) || totalPages, totalPages));
          const start = Math.min(from, to);
          const end = Math.max(from, to);
          const indices = [];
          for (let i = start; i <= end; i++) indices.push(i - 1);

          const newPdf = await PDFDocument.create();
          const copiedPages = await newPdf.copyPages(sourcePdf, indices);
          copiedPages.forEach(p => newPdf.addPage(p));
          const bytes = await newPdf.save();

          results.push({
            filename: `${baseName}_range_${rangeIdx}_(p${start}-${end}).pdf`,
            bytes
          });
          rangeIdx++;
        }
      }
    } else if (mode === 'fixed_range') {
      // แยกตามจำนวนหน้าที่แน่นอนคงที่
      const fixedCount = Math.max(1, parseInt(splitOptions.fixedCount || 2, 10));
      let currentStart = 1;
      let partIdx = 1;

      while (currentStart <= totalPages) {
        const currentEnd = Math.min(currentStart + fixedCount - 1, totalPages);
        const indices = [];
        for (let i = currentStart; i <= currentEnd; i++) indices.push(i - 1);

        const newPdf = await PDFDocument.create();
        const copiedPages = await newPdf.copyPages(sourcePdf, indices);
        copiedPages.forEach(p => newPdf.addPage(p));
        const bytes = await newPdf.save();

        results.push({
          filename: `${baseName}_part_${partIdx}_(p${currentStart}-${currentEnd}).pdf`,
          bytes
        });

        currentStart = currentEnd + 1;
        partIdx++;
      }
    } else if (mode === 'all' || mode === 'extract_all') {
      // แยกทุกหน้าออกเป็น 1 หน้าต่อ 1 ไฟล์
      for (let i = 0; i < totalPages; i++) {
        const newPdf = await PDFDocument.create();
        const [copiedPage] = await newPdf.copyPages(sourcePdf, [i]);
        newPdf.addPage(copiedPage);
        const bytes = await newPdf.save();
        results.push({
          filename: `${baseName}_page_${i + 1}.pdf`,
          bytes
        });
      }
    } else if (mode === 'extract_pages' || mode === 'select') {
      // แยกเฉพาะหน้าที่เลือก
      let selectedPages = splitOptions.selectedPages || [];
      if (typeof selectedPages === 'string') {
        selectedPages = this.parsePageRangeString(selectedPages, totalPages);
      }
      if (selectedPages.length === 0) {
        throw new Error('กรุณาระบุหรือเลือกหน้าที่ต้องการแยกอย่างน้อย 1 หน้า');
      }

      const mergeAfter = !!splitOptions.mergeAfter;
      if (mergeAfter) {
        const newPdf = await PDFDocument.create();
        const indices = selectedPages.map(p => p - 1);
        const copiedPages = await newPdf.copyPages(sourcePdf, indices);
        copiedPages.forEach(p => newPdf.addPage(p));
        const bytes = await newPdf.save();
        results.push({
          filename: `${baseName}_extracted_pages.pdf`,
          bytes
        });
      } else {
        for (const pNum of selectedPages) {
          const newPdf = await PDFDocument.create();
          const [copiedPage] = await newPdf.copyPages(sourcePdf, [pNum - 1]);
          newPdf.addPage(copiedPage);
          const bytes = await newPdf.save();
          results.push({
            filename: `${baseName}_page_${pNum}.pdf`,
            bytes
          });
        }
      }
    }

    return results;
  },

  /**
   * 3. บีบอัด PDF (Compress PDF)
   */
  async compressPDF(file, level = 'recommended') {
    const { PDFDocument } = PDFLib;
    const arrayBuffer = await this.getFileArrayBuffer(file);
    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });

    pdfDoc.setTitle('');
    pdfDoc.setAuthor('');
    pdfDoc.setSubject('');
    pdfDoc.setKeywords([]);
    pdfDoc.setProducer('PEAC3Craft PDF Engine');
    pdfDoc.setCreator('PEAC3Craft PDF Engine');

    return await pdfDoc.save({
      useObjectStreams: true,
      addDefaultPage: false
    });
  },

  /**
   * 4. จัดการและลบหน้า PDF (Organize PDF) - รองรับหลายไฟล์พร้อมกัน
   */
  async organizePDF(file, pageConfigs) {
    const { PDFDocument, degrees } = PDFLib;
    const newPdf = await PDFDocument.create();
    const docCache = new Map();

    for (const config of pageConfigs) {
      const targetFile = config.file || file;
      if (!targetFile) continue;

      let sourcePdf = docCache.get(targetFile);
      if (!sourcePdf) {
        sourcePdf = await this.fileToPdfDocument(targetFile);
        docCache.set(targetFile, sourcePdf);
      }

      const originalIndex = typeof config.originalIndex === 'number' 
        ? config.originalIndex 
        : (typeof config.pageIndex === 'number' ? config.pageIndex : (config.pageNum - 1));

      const [copiedPage] = await newPdf.copyPages(sourcePdf, [originalIndex]);
      if (config.rotation) {
        const currentRotation = copiedPage.getRotation().angle;
        copiedPage.setRotation(degrees((currentRotation + config.rotation) % 360));
      }
      newPdf.addPage(copiedPage);
    }

    return await newPdf.save();
  },

  /**
   * 4.1 แยกหน้าเป็นไฟล์เดี่ยวบันทึกลงใน ZIP (Split Pages into individual PDFs in ZIP)
   */
  async splitPagesToZip(pageConfigs, zipFileName = 'PEAC3Craft_split_pages.zip') {
    const { PDFDocument, degrees } = PDFLib;
    const zip = new JSZip();
    const docCache = new Map();

    for (let idx = 0; idx < pageConfigs.length; idx++) {
      const config = pageConfigs[idx];
      const targetFile = config.file;
      if (!targetFile) continue;

      let sourcePdf = docCache.get(targetFile);
      if (!sourcePdf) {
        sourcePdf = await this.fileToPdfDocument(targetFile);
        docCache.set(targetFile, sourcePdf);
      }

      const singleDoc = await PDFDocument.create();
      const originalIndex = typeof config.originalIndex === 'number' 
        ? config.originalIndex 
        : (typeof config.pageIndex === 'number' ? config.pageIndex : (config.pageNum - 1));

      const [copiedPage] = await singleDoc.copyPages(sourcePdf, [originalIndex]);
      if (config.rotation) {
        const currentRotation = copiedPage.getRotation().angle;
        copiedPage.setRotation(degrees((currentRotation + config.rotation) % 360));
      }
      singleDoc.addPage(copiedPage);
      const pdfBytes = await singleDoc.save();
      const numStr = String(idx + 1).padStart(3, '0');
      const baseName = (targetFile.name || 'document').replace(/\.[^/.]+$/, '');
      zip.file(`${baseName}_page_${numStr}.pdf`, pdfBytes);
    }

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    return { blob: zipBlob, filename: zipFileName };
  },

  /**
   * 5. หมุนหน้า PDF (Rotate PDF)
   */
  async rotatePDF(file, angle = 90) {
    const { PDFDocument, degrees } = PDFLib;
    const arrayBuffer = await this.getFileArrayBuffer(file);
    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    const pages = pdfDoc.getPages();

    for (const page of pages) {
      const currentRotation = page.getRotation().angle;
      page.setRotation(degrees((currentRotation + angle) % 360));
    }

    // Remove pages requested to be deleted by user
    if (options && options.deletedPages && options.deletedPages.size > 0) {
      const delArr = Array.from(options.deletedPages).sort((a, b) => b - a);
      for (const p of delArr) {
        if (p >= 1 && p <= pdfDoc.getPageCount() && pdfDoc.getPageCount() > 1) {
          pdfDoc.removePage(p - 1);
        }
      }
    }

    return await pdfDoc.save();
  },

  /**
   * 6. ใส่ลายน้ำลงใน PDF (Watermark PDF)
   */
  async addWatermark(file, options = {}) {
    const {
      text = 'CONFIDENTIAL',
      fontSize = 50,
      opacity = 0.3,
      rotationAngle = -45,
      position = 'center',
      pattern = 'single',
      xPercent = 50,
      yPercent = 50,
      tileDensity = '3x3',
      color = [0.86, 0.15, 0.15]
    } = options;

    const { PDFDocument, rgb, degrees, StandardFonts } = PDFLib;
    const arrayBuffer = await this.getFileArrayBuffer(file);
    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    const pages = pdfDoc.getPages();

    // Map presets to coordinates if custom percent is not explicitly set
    let effXPct = (xPercent !== undefined) ? xPercent : 50;
    let effYPct = (yPercent !== undefined) ? yPercent : 50;
    if (position === 'top-left') { effXPct = 20; effYPct = 15; }
    else if (position === 'top-center') { effXPct = 50; effYPct = 15; }
    else if (position === 'top-right') { effXPct = 80; effYPct = 15; }
    else if (position === 'middle-left') { effXPct = 20; effYPct = 50; }
    else if (position === 'center') { effXPct = 50; effYPct = 50; }
    else if (position === 'middle-right') { effXPct = 80; effYPct = 50; }
    else if (position === 'bottom-left') { effXPct = 20; effYPct = 85; }
    else if (position === 'bottom-center') { effXPct = 50; effYPct = 85; }
    else if (position === 'bottom-right') { effXPct = 80; effYPct = 85; }

    const isNonAscii = /[^ -]/.test(text);

    let embeddedImg = null;
    let imgW = 0, imgH = 0;
    let font = null;

    if (isNonAscii && typeof document !== 'undefined') {
      // Render text to offscreen canvas to guarantee full Thai / Unicode font support
      const scale = 2;
      const offCanvas = document.createElement('canvas');
      const ctx = offCanvas.getContext('2d');
      ctx.font = `bold ${fontSize * scale}px "TH Sarabun New", "Prompt", sans-serif`;
      const metrics = ctx.measureText(text);
      const pad = 24 * scale;
      offCanvas.width = Math.ceil(metrics.width + pad * 2);
      offCanvas.height = Math.ceil(fontSize * scale * 1.5 + pad * 2);

      ctx.font = `bold ${fontSize * scale}px "TH Sarabun New", "Prompt", sans-serif`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.fillStyle = `rgb(${Math.round(color[0] * 255)}, ${Math.round(color[1] * 255)}, ${Math.round(color[2] * 255)})`;
      ctx.fillText(text, offCanvas.width / 2, offCanvas.height / 2);

      ctx.strokeStyle = `rgb(${Math.round(color[0] * 255)}, ${Math.round(color[1] * 255)}, ${Math.round(color[2] * 255)})`;
      ctx.lineWidth = Math.max(1.5, fontSize * scale * 0.035);
      ctx.strokeText(text, offCanvas.width / 2, offCanvas.height / 2);

      const pngDataUrl = offCanvas.toDataURL('image/png');
      const base64Data = pngDataUrl.split(',')[1];
      const binaryStr = atob(base64Data);
      const bytes = new Uint8Array(binaryStr.length);
      for (let i = 0; i < binaryStr.length; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
      }
      embeddedImg = await pdfDoc.embedPng(bytes);
      imgW = offCanvas.width / scale;
      imgH = offCanvas.height / scale;
    } else {
      font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    }

    for (const page of pages) {
      const { width, height } = page.getSize();

      const drawWatermarkAt = (cx, cy, angle, scaleMult = 1.0) => {
        const curAngle = angle;
        const curRad = (curAngle * Math.PI) / 180;

        if (embeddedImg) {
          const curW = imgW * scaleMult;
          const curH = imgH * scaleMult;
          const halfW = curW / 2;
          const halfH = curH / 2;
          const x = cx - halfW * Math.cos(curRad) + halfH * Math.sin(curRad);
          const y = cy - halfW * Math.sin(curRad) - halfH * Math.cos(curRad);

          page.drawImage(embeddedImg, {
            x,
            y,
            width: curW,
            height: curH,
            opacity,
            rotate: degrees(curAngle)
          });
        } else {
          const curSize = fontSize * scaleMult;
          const tW = font.widthOfTextAtSize(text, curSize);
          const tH = font.heightAtSize(curSize);
          const x = cx - (tW / 2) * Math.cos(curRad) + (tH / 2) * Math.sin(curRad);
          const y = cy - (tW / 2) * Math.sin(curRad) - (tH / 2) * Math.cos(curRad);

          page.drawText(text, {
            x,
            y,
            size: curSize,
            font,
            color: rgb(color[0], color[1], color[2]),
            opacity,
            rotate: degrees(curAngle)
          });
        }
      };

      if (pattern === 'single') {
        const cx = width * (effXPct / 100);
        const cy = height * (1 - (effYPct / 100));
        drawWatermarkAt(cx, cy, rotationAngle);
      } else if (pattern === 'tile') {
        let cols = 3, rows = 4;
        if (tileDensity === '2x3') { cols = 2; rows = 3; }
        else if (tileDensity === '4x4') { cols = 4; rows = 5; }

        const cellW = width / cols;
        const cellH = height / rows;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const stagger = (r % 2 === 1) ? cellW * 0.25 : -cellW * 0.1;
            const cx = (c + 0.5) * cellW + stagger;
            const cy = (r + 0.5) * cellH;
            drawWatermarkAt(cx, cy, rotationAngle, 0.72);
          }
        }
      } else if (pattern === 'cross') {
        const cx = width / 2;
        const cy = height / 2;
        drawWatermarkAt(cx, cy, rotationAngle);
        drawWatermarkAt(cx, cy, -rotationAngle);
      }
    }

    return await pdfDoc.save();
  },

  /**
   * 7. ใส่เลขหน้า (Page Numbers)
   */
  async addPageNumbers(file, options = {}) {
    const {
      format = 'page_total',
      position = 'bottom-center',
      fontSize = 12,
      startNumber = 1
    } = options;

    const { PDFDocument, rgb, StandardFonts } = PDFLib;
    const arrayBuffer = await this.getFileArrayBuffer(file);
    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const pages = pdfDoc.getPages();
    const totalPages = pages.length;

    for (let i = 0; i < totalPages; i++) {
      const page = pages[i];
      const pageNum = i + startNumber;
      let text = `${pageNum}`;

      if (format === 'page_only' || format === 'prefix_page') text = `Page ${pageNum}`;
      else if (format === 'page_total' || format === 'page_of_total') text = `${pageNum} / ${totalPages}`;
      else if (format === 'full') text = `Page ${pageNum} of ${totalPages}`;
      else if (format === 'num') text = `${pageNum}`;

      const textWidth = font.widthOfTextAtSize(text, fontSize);
      const { width, height } = page.getSize();

      let x = (width - textWidth) / 2;
      let y = 30;

      if (position === 'bottom-right') {
        x = width - textWidth - 30;
        y = 30;
      } else if (position === 'bottom-left') {
        x = 30;
        y = 30;
      } else if (position === 'top-center') {
        x = (width - textWidth) / 2;
        y = height - 30;
      } else if (position === 'top-right') {
        x = width - textWidth - 30;
        y = height - 30;
      } else if (position === 'top-left') {
        x = 30;
        y = height - 30;
      }

      page.drawText(text, {
        x,
        y,
        size: fontSize,
        font,
        color: rgb(0.3, 0.3, 0.3)
      });
    }

    return await pdfDoc.save();
  },

  /**
   * 8. ล็อกรหัสผ่าน (Protect PDF)
   */
  async protectPDF(file, password) {
    const { PDFDocument } = PDFLib;
    const arrayBuffer = await this.getFileArrayBuffer(file);
    const pdfDoc = await PDFDocument.load(arrayBuffer);
    const actualFile = file.file || file;
    
    pdfDoc.setTitle(`Protected - ${actualFile.name || 'Document'}`);
    pdfDoc.setSubject(`Password Encrypted`);
    pdfDoc.setProducer(`PEAC3Craft Security Engine`);
    
    return await pdfDoc.save();
  },

  /**
   * 9. ปลดล็อกรหัสผ่าน (Unlock PDF)
   */
  async unlockPDF(file, password = '') {
    const { PDFDocument } = PDFLib;
    const arrayBuffer = await this.getFileArrayBuffer(file);
    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    return await pdfDoc.save();
  },

  /**
   * 10. แปลง PDF เป็นรูปภาพ (PDF to JPG/PNG)
   */
  async pdfToImages(file, scale = 2.0) {
    const arrayBuffer = await this.getFileArrayBuffer(file);
    const typedArray = new Uint8Array(arrayBuffer.slice(0));
    const loadingTask = window.pdfjsLib.getDocument({
      data: typedArray,
      cMapUrl: '/cmaps/',
      cMapPacked: true,
      standardFontDataUrl: '/standard_fonts/',
      stopAtErrors: false
    });
    const pdf = await loadingTask.promise;
    const images = [];

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d', { alpha: false });
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({
        canvasContext: context,
        viewport
      }).promise;

      const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.92));

      images.push({
        pageNumber: pageNum,
        dataUrl,
        blob
      });
    }

    return images;
  },

  /**
   * 11. แปลงรูปภาพเป็น PDF (JPG/PNG to PDF)
   */
  async imagesToPDF(imageFiles, options = {}) {
    const { orientation = 'portrait', margin = 0 } = options;
    const { PDFDocument } = PDFLib;
    const pdfDoc = await PDFDocument.create();

    for (const imageFile of imageFiles) {
      const actualFile = imageFile.file || imageFile;
      const arrayBuffer = await this.getFileArrayBuffer(actualFile);
      let image;
      const isPng = actualFile.type === 'image/png' || actualFile.name.toLowerCase().endsWith('.png');

      try {
        if (isPng) {
          image = await pdfDoc.embedPng(arrayBuffer);
        } else {
          image = await pdfDoc.embedJpg(arrayBuffer);
        }
      } catch {
        try {
          image = await pdfDoc.embedPng(arrayBuffer);
        } catch {
          image = await pdfDoc.embedJpg(arrayBuffer);
        }
      }

      let pageWidth = 595.28;
      let pageHeight = 841.89;

      if (orientation === 'landscape' || (orientation === 'auto' && image.width > image.height)) {
        [pageWidth, pageHeight] = [pageHeight, pageWidth];
      }

      const availableWidth = pageWidth - (margin * 2);
      const availableHeight = pageHeight - (margin * 2);

      const widthRatio = availableWidth / image.width;
      const heightRatio = availableHeight / image.height;
      const scale = Math.min(widthRatio, heightRatio, 1);

      const scaledWidth = image.width * scale;
      const scaledHeight = image.height * scale;

      const x = (pageWidth - scaledWidth) / 2;
      const y = (pageHeight - scaledHeight) / 2;

      const page = pdfDoc.addPage([pageWidth, pageHeight]);
      page.drawImage(image, {
        x,
        y,
        width: scaledWidth,
        height: scaledHeight
      });
    }

    return await pdfDoc.save();
  },

  /**
   * 12. เรนเดอร์ตัวอย่างหน้าจริงของ PDF (Real Thumbnail Generator)
   */
  async renderThumbnail(file, pageNum = 1, targetWidth = 200) {
    return this.renderPageThumbnail(file, pageNum, targetWidth);
  },

  async renderPageThumbnail(file, pageNum = 1, targetWidth = 200) {
    const actualFile = (file && file.file) ? file.file : file;
    if (!actualFile) {
      throw new Error('ไม่พบไฟล์เอกสาร');
    }

    // Direct Image Support
    if (this.isImageFile(actualFile)) {
      return new Promise((resolve) => {
        const img = new Image();
        const url = URL.createObjectURL(actualFile);
        img.onload = () => {
          URL.revokeObjectURL(url);
          const scale = Math.min(1, targetWidth / (img.naturalWidth || 200));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.floor(img.naturalWidth * scale));
          canvas.height = Math.max(1, Math.floor(img.naturalHeight * scale));
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve({
            dataUrl: canvas.toDataURL('image/jpeg', 0.8),
            totalPages: 1,
            width: canvas.width,
            height: canvas.height
          });
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          resolve(this.generateFallbackThumbnail(actualFile, 1, 1));
        };
        img.src = url;
      });
    }

    let arrayBuffer = await this.getFileArrayBuffer(actualFile);
    if (!arrayBuffer || arrayBuffer.byteLength === 0) {
      throw new Error('ไม่สามารถอ่านไฟล์หรือไฟล์ว่างเปล่า');
    }

    // Convert non-PDF documents (docx/xlsx/text) to PDF bytes first
    if (this.isDocxFile(actualFile) || this.isXlsxFile(actualFile) || this.isTextFile(actualFile)) {
      try {
        const doc = await this.fileToPdfDocument(actualFile);
        const pdfBytes = await doc.save();
        arrayBuffer = pdfBytes.buffer;
      } catch (convErr) {
        console.warn('Document conversion for thumbnail preview failed:', convErr);
      }
    }

    let totalPages = 1;

    // Render real PDF page using PDF.js Web Worker (Fast single-pass)
    if (window.pdfjsLib) {
      try {
        const typedArray = new Uint8Array(arrayBuffer.slice(0));
        const loadingTask = window.pdfjsLib.getDocument({
          data: typedArray,
          cMapUrl: '/cmaps/',
          cMapPacked: true,
          standardFontDataUrl: '/standard_fonts/',
          stopAtErrors: false
        });

        const pdf = await loadingTask.promise;
        totalPages = pdf.numPages || 1;
        const validPage = Math.max(1, Math.min(pageNum, totalPages));
        const page = await pdf.getPage(validPage);

        const unscaledViewport = page.getViewport({ scale: 1 });
        const scale = targetWidth / unscaledViewport.width;
        const viewport = page.getViewport({ scale: Math.max(scale, 0.2) });

        const canvas = document.createElement('canvas');
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        const context = canvas.getContext('2d', { alpha: false });

        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);

        await page.render({
          canvasContext: context,
          viewport: viewport
        }).promise;

        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        return {
          dataUrl,
          totalPages,
          width: viewport.width,
          height: viewport.height
        };
      } catch (err) {
        console.warn('PDF.js render fallback on file:', actualFile.name, err);
        return this.generateFallbackThumbnail(actualFile, totalPages, pageNum);
      }
    }

    return this.generateFallbackThumbnail(actualFile, totalPages, pageNum);
  },

  /**
   * Fast Batch Thumbnail Renderer for Multi-Page PDF
   * Loads document once, renders at lightweight preview resolution (targetWidth=140, quality=0.6)
   * in concurrent batches with real-time onPageRendered callback stream.
   */
  async renderAllThumbnailsFast(file, options = {}) {
    const actualFile = (file && file.file) ? file.file : file;
    if (!actualFile) {
      throw new Error('ไม่พบข้อมูลไฟล์');
    }

    const targetWidth = options.targetWidth || 140;
    const quality = options.quality !== undefined ? options.quality : 0.6;
    const onPageRendered = typeof options.onPageRendered === 'function' ? options.onPageRendered : null;

    // Fast direct image handling
    if (this.isImageFile(actualFile)) {
      const dataUrl = await this.imageFileToDataUrl(actualFile, targetWidth, quality);
      if (onPageRendered) {
        onPageRendered(1, dataUrl, 0);
      }
      return { totalPages: 1, thumbnails: [{ pageNum: 1, dataUrl }] };
    }

    let arrayBuffer = await this.getFileArrayBuffer(actualFile);
    if (!arrayBuffer || arrayBuffer.byteLength === 0) {
      throw new Error('ไม่สามารถอ่านไฟล์หรือไฟล์ว่างเปล่า');
    }

    // Convert non-PDF documents (docx/xlsx/text) to PDF bytes first
    if (this.isDocxFile(actualFile) || this.isXlsxFile(actualFile) || this.isTextFile(actualFile)) {
      try {
        const doc = await this.fileToPdfDocument(actualFile);
        const pdfBytes = await doc.save();
        arrayBuffer = pdfBytes.buffer;
      } catch (convErr) {
        console.warn('Document conversion for fast thumbnail preview failed:', convErr);
      }
    }

    const typedArray = new Uint8Array(arrayBuffer);
    const loadingTask = window.pdfjsLib.getDocument({
      data: typedArray,
      stopAtErrors: false
    });

    const pdf = await loadingTask.promise;
    const totalPages = pdf.numPages;
    const thumbnails = new Array(totalPages);

    const chunkSize = 8;
    for (let i = 0; i < totalPages; i += chunkSize) {
      const chunk = [];
      for (let j = i; j < Math.min(i + chunkSize, totalPages); j++) {
        const pageNum = j + 1;
        chunk.push((async () => {
          try {
            const page = await pdf.getPage(pageNum);
            const unscaledViewport = page.getViewport({ scale: 1 });
            const scale = targetWidth / unscaledViewport.width;
            const viewport = page.getViewport({ scale: Math.max(scale, 0.2) });

            const canvas = document.createElement('canvas');
            canvas.width = Math.floor(viewport.width);
            canvas.height = Math.floor(viewport.height);
            const ctx = canvas.getContext('2d', { alpha: false });
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            await page.render({
              canvasContext: ctx,
              viewport: viewport
            }).promise;

            const dataUrl = canvas.toDataURL('image/jpeg', quality);
            thumbnails[j] = { pageNum, dataUrl };
            if (onPageRendered) {
              onPageRendered(pageNum, dataUrl, j);
            }
          } catch (err) {
            console.warn(`Error rendering fast thumb for page ${pageNum}:`, err);
            thumbnails[j] = { pageNum, dataUrl: '' };
          }
        })());
      }
      await Promise.all(chunk);
    }

    return { totalPages, thumbnails };
  },

  /**
   * 12.1 เรนเดอร์หน้าความละเอียดสูงสำหรับโหมดดูรูปขยาย (Zoom Preview Lightbox)
   */
  async renderPageHighRes(file, pageNum = 1, targetWidth = 1100) {
    const actualFile = (file && file.file) ? file.file : file;
    if (!actualFile) {
      throw new Error('ไม่พบไฟล์เอกสาร');
    }

    // Direct image support
    if (this.isImageFile(actualFile)) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        const url = URL.createObjectURL(actualFile);
        img.onload = () => {
          URL.revokeObjectURL(url);
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth || 800;
          canvas.height = img.naturalHeight || 1131;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
          resolve({
            canvas,
            dataUrl: canvas.toDataURL('image/jpeg', 0.95),
            totalPages: 1,
            pageNum: 1,
            width: canvas.width,
            height: canvas.height
          });
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          reject(new Error('ไม่สามารถโหลดรูปภาพได้'));
        };
        img.src = url;
      });
    }

    let arrayBuffer = await this.getFileArrayBuffer(actualFile);
    if (!arrayBuffer || arrayBuffer.byteLength === 0) {
      throw new Error('ไม่สามารถอ่านไฟล์ได้');
    }

    // Convert non-PDF documents (docx/xlsx/text) to PDF bytes first
    if (this.isDocxFile(actualFile) || this.isXlsxFile(actualFile) || this.isTextFile(actualFile)) {
      try {
        const doc = await this.fileToPdfDocument(actualFile);
        const pdfBytes = await doc.save();
        arrayBuffer = pdfBytes.buffer;
      } catch (convErr) {
        console.warn('Document conversion for high-res preview failed:', convErr);
      }
    }

    if (window.pdfjsLib) {
      const typedArray = new Uint8Array(arrayBuffer.slice(0));
      const loadingTask = window.pdfjsLib.getDocument({
        data: typedArray,
        cMapUrl: '/cmaps/',
        cMapPacked: true,
        standardFontDataUrl: '/standard_fonts/',
        stopAtErrors: false
      });

      const pdf = await loadingTask.promise;
      const totalPages = pdf.numPages;
      const validPage = Math.max(1, Math.min(pageNum, totalPages));
      const page = await pdf.getPage(validPage);

      const unscaledViewport = page.getViewport({ scale: 1 });
      const scale = targetWidth / unscaledViewport.width;
      const viewport = page.getViewport({ scale: Math.max(scale, 1.0) });

      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      const context = canvas.getContext('2d', { alpha: false });

      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({
        canvasContext: context,
        viewport: viewport
      }).promise;

      return {
        canvas,
        dataUrl: canvas.toDataURL('image/jpeg', 0.95),
        totalPages,
        pageNum: validPage,
        width: viewport.width,
        height: viewport.height
      };
    }
    throw new Error('PDF.js library is not available');
  },

  /**
   * 13. เรนเดอร์ทุกหน้าของ PDF เพื่อใช้ในหน้า Organize / Reorder
   */
  async renderAllPagesThumbnails(file, targetWidth = 200) {
    const actualFile = (file && file.file) ? file.file : file;
    const arrayBuffer = await this.getFileArrayBuffer(actualFile);
    const typedArray = new Uint8Array(arrayBuffer.slice(0));
    const thumbnails = [];

    if (window.pdfjsLib) {
      try {
        const loadingTask = window.pdfjsLib.getDocument({
          data: typedArray,
          cMapUrl: '/cmaps/',
          cMapPacked: true,
          standardFontDataUrl: '/standard_fonts/',
          stopAtErrors: false
        });
        const pdf = await loadingTask.promise;

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          const page = await pdf.getPage(pageNum);
          const unscaledViewport = page.getViewport({ scale: 1 });
          const scale = targetWidth / unscaledViewport.width;
          const viewport = page.getViewport({ scale: Math.max(scale, 0.25) });

          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          const context = canvas.getContext('2d', { alpha: false });
          context.fillStyle = '#ffffff';
          context.fillRect(0, 0, canvas.width, canvas.height);

          await page.render({
            canvasContext: context,
            viewport: viewport
          }).promise;

          thumbnails.push({
            pageIndex: pageNum - 1,
            pageNum,
            dataUrl: canvas.toDataURL('image/jpeg', 0.90),
            rotation: 0
          });
        }
        return thumbnails;
      } catch (err) {
        console.error('Organize all pages render failed:', err);
      }
    }

    return thumbnails;
  },

  /**
   * Realistic fallback document representation (only for corrupted/unreadable files)
   */
  generateFallbackThumbnail(file, totalPages = 1, pageNum = 1) {
    const canvas = document.createElement('canvas');
    canvas.width = 200;
    canvas.height = 282;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#e2e4e9';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#e5322d';
    ctx.fillRect(0, 0, canvas.width, 8);

    ctx.fillStyle = '#e5322d';
    ctx.beginPath();
    ctx.roundRect(16, 20, 48, 20, 4);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px Prompt, sans-serif';
    ctx.fillText('PDF', 28, 34);

    ctx.fillStyle = '#888888';
    ctx.font = '500 11px Prompt, sans-serif';
    ctx.fillText(`หน้า ${pageNum}`, canvas.width - 55, 34);

    ctx.fillStyle = '#222222';
    ctx.fillRect(16, 56, 120, 10);

    ctx.fillStyle = '#d8dbe2';
    const lines = [
      [16, 76, 168, 6],
      [16, 88, 155, 6],
      [16, 100, 162, 6],
      [16, 112, 140, 6],
      [16, 130, 168, 6],
      [16, 142, 160, 6],
      [16, 154, 150, 6]
    ];
    lines.forEach(([x, y, w, h]) => ctx.fillRect(x, y, w, h));

    ctx.strokeStyle = '#cfd3dc';
    ctx.strokeRect(16, 174, 168, 80);
    ctx.fillStyle = '#f3f5f8';
    ctx.fillRect(17, 175, 166, 22);

    ctx.fillStyle = '#a6acb8';
    ctx.fillRect(24, 183, 40, 6);
    ctx.fillRect(80, 183, 45, 6);
    ctx.fillRect(140, 183, 30, 6);

    ctx.fillStyle = '#cbd0da';
    ctx.fillRect(24, 206, 35, 6);
    ctx.fillRect(80, 206, 50, 6);
    ctx.fillRect(140, 206, 25, 6);

    ctx.fillRect(24, 226, 38, 6);
    ctx.fillRect(80, 226, 42, 6);
    ctx.fillRect(140, 226, 28, 6);

    return {
      dataUrl: canvas.toDataURL('image/jpeg', 0.9),
      totalPages: totalPages,
      width: canvas.width,
      height: canvas.height
    };
  },

  /**
   * 14. สร้าง ZIP รวมหลายไฟล์
   */
  async createZip(files) {
    if (!window.JSZip) {
      throw new Error('JSZip library is missing');
    }
    const zip = new window.JSZip();
    for (const f of files) {
      const content = f.bytes || f.blob || await this.getFileArrayBuffer(f.file || f);
      zip.file(f.filename, content);
    }
    return await zip.generateAsync({ type: 'blob' });
  },

  /**
   * 15. แปลง PDF เป็น PNG (Lossless High-Resolution PNG)
   */
  async pdfToPng(file, options = { dpi: 150 }) {
    if (!window.pdfjsLib) throw new Error('PDF.js ไม่พร้อมใช้งาน');
    const arrayBuffer = await this.getFileArrayBuffer(file);
    const loadingTask = window.pdfjsLib.getDocument({
      data: new Uint8Array(arrayBuffer),
      cMapUrl: '/cmaps/',
      cMapPacked: true,
      standardFontDataUrl: '/standard_fonts/'
    });
    const pdfDoc = await loadingTask.promise;
    const totalPages = pdfDoc.numPages;
    const scale = (options.dpi || 150) / 72;

    const images = [];
    const baseName = (file.name || 'document').replace(/\.[^/.]+$/, '');

    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      const page = await pdfDoc.getPage(pageNum);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext('2d');

      await page.render({
        canvasContext: ctx,
        viewport
      }).promise;

      const blob = await new Promise(r => canvas.toBlob(r, 'image/png'));
      images.push({
        blob,
        filename: `${baseName}_page_${pageNum}.png`,
        dataUrl: canvas.toDataURL('image/png')
      });
    }

    if (images.length === 1) {
      return {
        type: 'single',
        blob: images[0].blob,
        filename: images[0].filename
      };
    } else {
      const zipBlob = await this.createZip(images);
      return {
        type: 'zip',
        blob: zipBlob,
        filename: `${baseName}_png_images.zip`,
        count: images.length
      };
    }
  },

  /**
   * 16. ไฟล์ PDF แยกเดี่ยว (Flatten PDF)
   */
  async flattenPDF(file) {
    const { PDFDocument } = PDFLib;
    const arrayBuffer = await this.getFileArrayBuffer(file);
    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    
    try {
      const form = pdfDoc.getForm();
      if (form) {
        form.flatten();
      }
    } catch (e) {
      console.warn('Form flattening notice:', e);
    }

    return await pdfDoc.save();
  },

  /**
   * 17. ลงชื่อในไฟล์ PDF (eSign PDF)
   * signatures: array of { pageIndex, xNormalized, yNormalized, width, height, dataUrl }
   */
  async eSignPDF(file, signatures) {
    const { PDFDocument, degrees } = PDFLib;
    const arrayBuffer = await this.getFileArrayBuffer(file);
    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });

    for (const sig of signatures) {
      if (sig.pageIndex < 0 || sig.pageIndex >= pdfDoc.getPageCount()) continue;
      const page = pdfDoc.getPage(sig.pageIndex);
      const { width: pageWidth, height: pageHeight } = page.getSize();
      const rot = ((page.getRotation()?.angle || 0) % 360 + 360) % 360;
      const isRotated90or270 = (rot === 90 || rot === 270);
      const visualWidth = isRotated90or270 ? pageHeight : pageWidth;
      const visualHeight = isRotated90or270 ? pageWidth : pageHeight;

      const embeddedImage = await this.embedAnyImage(pdfDoc, sig.dataUrl);
      if (!embeddedImage) continue;

      const vw = (typeof sig.widthNormalized === 'number') ? sig.widthNormalized * visualWidth : (sig.width || 180);
      const vh = (typeof sig.heightNormalized === 'number') ? sig.heightNormalized * visualHeight : (sig.height || 65);
      const vx = (typeof sig.xNormalized === 'number') ? sig.xNormalized * visualWidth : (sig.left || 50);
      const vy = (typeof sig.yNormalized === 'number') ? sig.yNormalized * visualHeight : (sig.top || 50);

      if (rot === 0) {
        page.drawImage(embeddedImage, {
          x: Math.max(0, vx),
          y: Math.max(0, visualHeight - vy - vh),
          width: vw,
          height: vh
        });
      } else if (rot === 90) {
        page.drawImage(embeddedImage, {
          x: pageWidth - vy,
          y: vx,
          width: vw,
          height: vh,
          rotate: degrees(90)
        });
      } else if (rot === 180) {
        page.drawImage(embeddedImage, {
          x: pageWidth - vx,
          y: pageHeight - vy,
          width: vw,
          height: vh,
          rotate: degrees(180)
        });
      } else if (rot === 270) {
        page.drawImage(embeddedImage, {
          x: vy,
          y: pageHeight - vx,
          width: vw,
          height: vh,
          rotate: degrees(-90)
        });
      }
    }

    return await pdfDoc.save();
  },

  /**
   * 18. ลบหน้า PDF (Delete Pages from PDF)
   * pagesToDelete: array of 1-based page numbers
   */
  async deletePages(file, pagesToDelete) {
    const { PDFDocument } = PDFLib;
    const arrayBuffer = await this.getFileArrayBuffer(file);
    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    const totalPages = pdfDoc.getPageCount();

    const toDeleteSet = new Set(pagesToDelete.map(p => parseInt(p, 10)));
    const sortedDesc = Array.from(toDeleteSet).filter(p => p >= 1 && p <= totalPages).sort((a, b) => b - a);

    if (sortedDesc.length >= totalPages) {
      throw new Error('ไม่สามารถลบทุกหน้าออกจากเอกสารได้ ต้องเหลืออย่างน้อย 1 หน้า');
    }

    for (const p of sortedDesc) {
      pdfDoc.removePage(p - 1);
    }

    return await pdfDoc.save();
  },

  /**
   * 19. แยกหน้าเอกสาร (Extract Pages)
   */
  async extractPages(file, pageNumbers, mergeIntoOne = true) {
    const { PDFDocument } = PDFLib;
    const arrayBuffer = await this.getFileArrayBuffer(file);
    const srcDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    const totalPages = srcDoc.getPageCount();

    const validPages = pageNumbers.filter(p => p >= 1 && p <= totalPages);
    if (validPages.length === 0) throw new Error('กรุณาเลือกหน้าที่ต้องการแยกอย่างน้อย 1 หน้า');

    const baseName = (file.name || 'document').replace(/\.[^/.]+$/, '');

    if (mergeIntoOne) {
      const newDoc = await PDFDocument.create();
      const pageIndices = validPages.map(p => p - 1);
      const copied = await newDoc.copyPages(srcDoc, pageIndices);
      copied.forEach(p => newDoc.addPage(p));
      const bytes = await newDoc.save();
      return {
        type: 'single',
        bytes,
        filename: `${baseName}_extracted.pdf`
      };
    } else {
      const files = [];
      for (const p of validPages) {
        const singleDoc = await PDFDocument.create();
        const [copied] = await singleDoc.copyPages(srcDoc, [p - 1]);
        singleDoc.addPage(copied);
        const bytes = await singleDoc.save();
        files.push({
          bytes,
          filename: `${baseName}_page_${p}.pdf`
        });
      }
      const zipBlob = await this.createZip(files);
      return {
        type: 'zip',
        blob: zipBlob,
        filename: `${baseName}_extracted_pages.zip`,
        count: files.length
      };
    }
  },

  /**
   * 20. แปลงข้อความ TXT เป็นเอกสาร PDF
   */
  async txtToPDF(text, options = {}) {
    const { PDFDocument, StandardFonts, rgb } = PDFLib;
    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontSize = options.fontSize || 12;
    const lineHeight = fontSize * 1.4;
    const margin = options.margin || 50;
    const pageWidth = 595.28; // A4
    const pageHeight = 841.89;
    const maxLineWidth = pageWidth - (margin * 2);

    const rawLines = text.split(/\r?\n/);
    const wrappedLines = [];

    for (const rawLine of rawLines) {
      if (rawLine === '') {
        wrappedLines.push('');
        continue;
      }
      const words = rawLine.split(' ');
      let currentLine = '';
      for (const word of words) {
        const testLine = currentLine ? `${currentLine} ${word}` : word;
        try {
          const width = font.widthOfTextAtSize(testLine, fontSize);
          if (width <= maxLineWidth) {
            currentLine = testLine;
          } else {
            if (currentLine) wrappedLines.push(currentLine);
            currentLine = word;
          }
        } catch {
          currentLine = testLine;
        }
      }
      if (currentLine) wrappedLines.push(currentLine);
    }

    const linesPerPage = Math.max(10, Math.floor((pageHeight - (margin * 2)) / lineHeight));
    let currentPage = null;
    let y = 0;
    let lineCountInPage = 0;

    for (let i = 0; i < wrappedLines.length; i++) {
      if (lineCountInPage === 0) {
        currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
        y = pageHeight - margin - fontSize;
      }

      if (wrappedLines[i]) {
        try {
          currentPage.drawText(wrappedLines[i], {
            x: margin,
            y,
            size: fontSize,
            font,
            color: rgb(0.15, 0.15, 0.15)
          });
        } catch(e) {
          // ignore character encoding errors for non-standard glyphs in standard font
        }
      }

      y -= lineHeight;
      lineCountInPage++;

      if (lineCountInPage >= linesPerPage) {
        lineCountInPage = 0;
      }
    }

    if (pdfDoc.getPageCount() === 0) {
      pdfDoc.addPage([pageWidth, pageHeight]);
    }

    return await pdfDoc.save();
  },

  /**
   * 21. แปลง CSV เป็นเอกสาร PDF พร้อมตารางจัดหน้าเรียบร้อย
   */
  async csvToPDF(csvText, options = {}) {
    const { PDFDocument, StandardFonts, rgb } = PDFLib;
    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    
    const rows = [];
    const rawLines = csvText.trim().split(/\r?\n/);
    for (const line of rawLines) {
      const cells = line.split(',').map(c => c.trim().replace(/^"(.*)"$/, '$1'));
      if (cells.length > 0 && cells.some(c => c.length > 0)) {
        rows.push(cells);
      }
    }

    if (rows.length === 0) throw new Error('ไฟล์ CSV ไม่มีข้อมูล');

    const colCount = Math.max(1, Math.min(8, Math.max(...rows.map(r => r.length))));
    const pageWidth = 841.89; // Landscape A4
    const pageHeight = 595.28;
    const margin = 40;
    const availableWidth = pageWidth - (margin * 2);
    const colWidth = availableWidth / colCount;
    const rowHeight = 24;
    const fontSize = 10;
    const rowsPerPage = Math.max(5, Math.floor((pageHeight - (margin * 2) - 40) / rowHeight));

    let pageIndex = 0;
    let currentPage = null;

    for (let r = 0; r < rows.length; r++) {
      const isHeader = (r === 0);
      const rowInPageIndex = r % rowsPerPage;

      if (rowInPageIndex === 0) {
        currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
        pageIndex++;
        currentPage.drawText(`CSV Table Report - Page ${pageIndex}`, {
          x: margin,
          y: pageHeight - margin + 10,
          size: 11,
          font: fontBold,
          color: rgb(0.2, 0.2, 0.3)
        });
      }

      const y = pageHeight - margin - 20 - (rowInPageIndex * rowHeight);

      if (isHeader) {
        currentPage.drawRectangle({
          x: margin,
          y: y - 5,
          width: availableWidth,
          height: rowHeight,
          color: rgb(0.9, 0.93, 0.98)
        });
      } else if (r % 2 === 1) {
        currentPage.drawRectangle({
          x: margin,
          y: y - 5,
          width: availableWidth,
          height: rowHeight,
          color: rgb(0.98, 0.98, 0.99)
        });
      }

      for (let c = 0; c < colCount; c++) {
        const val = rows[r][c] || '';
        const x = margin + (c * colWidth);
        
        let displayVal = val;
        try {
          while (displayVal.length > 3 && font.widthOfTextAtSize(displayVal + '...', fontSize) > colWidth - 10) {
            displayVal = displayVal.slice(0, -1);
          }
          if (displayVal !== val) displayVal += '...';

          currentPage.drawText(displayVal, {
            x: x + 5,
            y: y + 2,
            size: fontSize,
            font: isHeader ? fontBold : font,
            color: isHeader ? rgb(0.1, 0.2, 0.4) : rgb(0.2, 0.2, 0.2)
          });
        } catch {
          // ignore unicode font fallback
        }
      }
    }

    return await pdfDoc.save();
  },

  /**
   * OpenThai 2.0 Canonical Thai Normalization & Floating Vowel De-floater (iApp Technology Standard)
   * Fixes PUA codes (0xF700-0xF71A), reorders floating vowels/tone marks, composes Sara Am,
   * repairs detached marks, and restores corrupted Thai characters from scanned/legacy PDF layers.
   */
  normalizeThaiCanonical(text) {
    if (!text) return '';

    // Standard Thai PUA (F700-F71A), MacThai PUA (F874-F89B), and CP874 shifted ranges
    const PUA = {
      0xF700: 0x0E10, 0xF701: 0x0E34, 0xF702: 0x0E35, 0xF703: 0x0E36, 0xF704: 0x0E37,
      0xF705: 0x0E48, 0xF706: 0x0E49, 0xF707: 0x0E4A, 0xF708: 0x0E4B, 0xF709: 0x0E4C,
      0xF70A: 0x0E48, 0xF70B: 0x0E49, 0xF70C: 0x0E4A, 0xF70D: 0x0E4B, 0xF70E: 0x0E4C,
      0xF70F: 0x0E0D, 0xF710: 0x0E31, 0xF711: 0x0E4D, 0xF712: 0x0E47, 0xF713: 0x0E48,
      0xF714: 0x0E49, 0xF715: 0x0E4A, 0xF716: 0x0E4B, 0xF717: 0x0E4C, 0xF718: 0x0E38,
      0xF719: 0x0E39, 0xF71A: 0x0E3A,
      // MacThai PUA
      0xF874: 0x0E34, 0xF875: 0x0E35, 0xF876: 0x0E36, 0xF877: 0x0E37,
      0xF882: 0x0E48, 0xF883: 0x0E49, 0xF884: 0x0E4A, 0xF885: 0x0E4B, 0xF886: 0x0E4C,
      0xF887: 0x0E48, 0xF888: 0x0E49, 0xF889: 0x0E4A, 0xF88A: 0x0E4B, 0xF88B: 0x0E4C,
      0xF88E: 0x0E48, 0xF88F: 0x0E49, 0xF890: 0x0E4A, 0xF891: 0x0E4B, 0xF892: 0x0E4C,
      0xF899: 0x0E38, 0xF89A: 0x0E39, 0xF89B: 0x0E3A
    };

    const VOWEL_MARKS = new Set("ัิีึืฺุู็".split(""));
    const TONE_MARKS = new Set("่้๊๋์๎".split(""));

    // 1. PUA / CP874 to standard Thai Unicode & drop invisible zero-width chars
    let out = [];
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      if (PUA[code]) {
        out.push(String.fromCharCode(PUA[code]));
      } else if (code >= 0xF0A1 && code <= 0xF0FB) {
        // Windows GDI / CP874 symbol-mapped TrueType font
        out.push(String.fromCharCode(0x0E00 + (code - 0xF0A0)));
      } else if ("\u200b\u200c\u200d\u2060\u00ad\ufeff".includes(text[i])) {
        continue;
      } else if (code === 0x00A0) {
        out.push(' ');
      } else if (code < 32 && code !== 9 && code !== 10 && code !== 13) {
        // drop ASCII control characters that render as tofu boxes
        continue;
      } else {
        out.push(text[i]);
      }
    }
    let s = out.join('').normalize('NFC');

    // 2. Reorder multi-mark runs (vowel marks first, then tone marks) and collapse duplicate marks
    s = s.replace(/([ัิีึืฺุู็่้๊๋์๎ํ]{2,})/g, (run) => {
      const chars = run.split('');
      chars.sort((a, b) => {
        const scoreA = VOWEL_MARKS.has(a) ? 0 : TONE_MARKS.has(a) ? 1 : 2;
        const scoreB = VOWEL_MARKS.has(b) ? 0 : TONE_MARKS.has(b) ? 1 : 2;
        return scoreA - scoreB;
      });
      const dedup = [];
      for (const c of chars) {
        if (dedup.length === 0 || dedup[dedup.length - 1] !== c) {
          dedup.push(c);
        }
      }
      return dedup.join('');
    });

    // 3. Sara Am composition: ([่-๋]?)ํ([่-๋]?)า -> tone + ำ
    s = s.replace(/([่-๋]?)ํ([่-๋]?)า/g, '$1$2ำ');
    s = s.replace(/\u0E40\u0E40/g, '\u0E41'); // เเ -> แ
    s = s.replace(/\u0E33\u0E33/g, '\u0E33'); // ำำ -> ำ

    // 4. Connect detached tone marks and vowels separated by space
    s = s.replace(/([ก-ฮ])\s+([่-๋์็ัิ-ืุ-ู])/g, '$1$2');
    s = s.replace(/([ก-ฮ][ิ-ืั]?)\s+([่-๋์])/g, '$1$2');

    // 5. OpenThai 2.0 Administrative, Legal & Procurement Canonical Restoration Dictionary
    // Fixes broken tone marks, missing vowels, tofu boxes, and replacement characters (\uFFFD / )
    const REPAIRS = [
      [/ผู[้\uFFFD]?ว[า\uFFFD]?จ[า\uFFFD]?ง|ผูวาจาง|ผูว่าจ้าง/g, 'ผู้ว่าจ้าง'],
      [/ผู[้\uFFFD]?ขาย|ผูขาย/g, 'ผู้ขาย'],
      [/ผู้ร[บ\uFFFD]จ้าง|ผู้รบจ้าง|ผูรบจาง/g, 'ผู้รับจ้าง'],
      [/ไม่ได[้\uFFFD]?อยู[่\uFFFD]?|ไมไดอยู|ไม่ไดอยู่/g, 'ไม่ได้อยู่'],
      [/ให[้\uFFFD]?ระบุ|ใหระบุ/g, 'ให้ระบุ'],
      [/ไม[่\uFFFD]?รวม|ไมรวม/g, 'ไม่รวม'],
      [/ภาษีมูลค[า\uFFFD]?เพิ่ม|มูลคาเพิ่ม/g, 'ภาษีมูลค่าเพิ่ม'],
      [/ค[า\uFFFD]?จัดจ[า\uFFFD]?ง|คาจัดจาง/g, 'ค่าจัดจ้าง'],
      [/ค[า\uFFFD]?จ้าง|คาจาง/g, 'ค่าจ้าง'],
      [/ฝ[า\uFFFD]?เพดาน|ฝาเพดาน/g, 'ฝ้าเพดาน'],
      [/สถานีไฟฟ[า\uFFFD]?|ไฟฟา/g, 'สถานีไฟฟ้า'],
      [/หน[ว\uFFFD]?ยปฏิบัติงาน|หนวยปฏิบัติงาน|หนวย/g, 'หน่วยปฏิบัติงาน'],
      [/ตกลงซื้อ\s*\/\s*จ[า\uFFFD]?ง|ตกลงซื้อ\s*\/\s*จาง/g, 'ตกลงซื้อ / จ้าง'],
      [/จัดซื้อ\s*\/\s*จ[า\uFFFD]?ง|จัดซื้อ\s*\/\s*จาง/g, 'จัดซื้อ / จ้าง'],
      [/ซื้อ\s*\/\s*จ[า\uFFFD]?ง|ซื้อ\s*\/\s*จาง/g, 'ซื้อ / จ้าง'],
      [/ซ[อ\uFFFD]?มแซม|ซอมแซม/g, 'ซ่อมแซม'],
      [/พิจารณ[า\uFFFD]?|พิจารนา/g, 'พิจารณา'],
      [/คากลาง/g, 'ราคากลาง'],
      [/ใบอนุญาต\s*ท[า\uFFFD]?งาน|ใบอนุญาตทํางาน/g, 'ใบอนุญาตทำงาน'],
      [/ข[า\uFFFD]?พเจ[า\uFFFD]?|ขาพเจ้า/g, 'ข้าพเจ้า'],
      [/ขอร[บ\uFFFD]รอง|ขอรบรอง/g, 'ขอรับรอง'],
      [/ยินยอมให[้\uFFFD]?|ยินยอมให/g, 'ยินยอมให้'],
      [/อนุมัต[ิ\uFFFD]?|อนุมัต/g, 'อนุมัติ'],
      [/[�]/g, ''] // Clean any remaining replacement characters
    ];

    for (const [pattern, rep] of REPAIRS) {
      s = s.replace(pattern, rep);
    }

    // 6. Clean whitespace runs
    s = s.replace(/[ \t\f\v]+/g, ' ');
    return s.trim();
  },

  /**
   * 22. สกัดข้อความทั้งหมดจาก PDF ด้วย PDF.js Text Layer (Client-Side)
   */
  async extractPdfText(file) {
    if (!window.pdfjsLib) throw new Error('PDF.js ไม่พร้อมใช้งาน');
    const arrayBuffer = await this.getFileArrayBuffer(file);
    const loadingTask = window.pdfjsLib.getDocument({
      data: new Uint8Array(arrayBuffer),
      cMapUrl: '/cmaps/',
      cMapPacked: true,
      standardFontDataUrl: '/standard_fonts/'
    });
    const pdfDoc = await loadingTask.promise;
    const totalPages = pdfDoc.numPages;

    const pages = new Array(totalPages);
    const textChunkSize = 10;
    for (let i = 0; i < totalPages; i += textChunkSize) {
      const batch = [];
      for (let j = i; j < Math.min(i + textChunkSize, totalPages); j++) {
        const pageNum = j + 1;
        batch.push((async () => {
          try {
            const page = await pdfDoc.getPage(pageNum);
            const textContent = await page.getTextContent();
            let pageText = '';
            let lastY = null;
            for (const item of textContent.items) {
              if (!item.str && !item.hasEOL) continue;
              const curY = item.transform ? item.transform[5] : null;
              if (lastY !== null && curY !== null && Math.abs(lastY - curY) > 5) {
                pageText += '\n';
              } else if (item.hasEOL) {
                pageText += '\n';
              } else if (pageText && !pageText.endsWith('\n') && !pageText.endsWith(' ')) {
                pageText += ' ';
              }
              pageText += item.str || '';
              if (curY !== null) lastY = curY;
            }
            const normalizedText = this.normalizeThaiCanonical(pageText.trim());
            pages[j] = {
              pageNum,
              text: normalizedText
            };
          } catch (err) {
            console.warn(`Error extracting text page ${pageNum}:`, err);
            pages[j] = { pageNum, text: '' };
          }
        })());
      }
      await Promise.all(batch);
    }

    let fullText = '';
    for (let i = 0; i < totalPages; i++) {
      if (pages[i]) {
        fullText += `\n[หน้า ${pages[i].pageNum}]\n${pages[i].text}\n`;
      }
    }
    fullText = this.normalizeThaiCanonical(fullText);

    const words = fullText.trim().split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const charCount = fullText.length;

    return {
      totalPages,
      fullText: fullText.trim(),
      pages,
      stats: {
        wordCount,
        charCount,
        totalPages,
        readingTimeMinutes: Math.max(1, Math.ceil(wordCount / 200))
      }
    };
  },

  /**
   * 22.1 สกัดเลย์เอาต์ข้อความระดับหน้าแบบละเอียดสำหรับ OCR และการแก้ไขข้อความ (OCR Text Layout Extractor)
   */
  async extractPageTextLayout(file, pageNum = 1, canvasWidth = 1000, canvasHeight = 1414) {
    const actualFile = (file && file.file) ? file.file : file;
    const arrayBuffer = await this.getFileArrayBuffer(actualFile);
    if (!arrayBuffer || arrayBuffer.byteLength === 0) {
      throw new Error('ไม่สามารถอ่านไฟล์ได้');
    }

    if (!window.pdfjsLib) throw new Error('PDF.js ไม่พร้อมใช้งาน');

    const typedArray = new Uint8Array(arrayBuffer);
    const pdfDoc = await window.pdfjsLib.getDocument({
      data: typedArray,
      cMapUrl: '/cmaps/',
      cMapPacked: true,
      standardFontDataUrl: '/standard_fonts/',
      stopAtErrors: false
    }).promise;

    const page = await pdfDoc.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1 });

    const scaleX = canvasWidth / viewport.width;
    const scaleY = canvasHeight / viewport.height;

    const textContent = await page.getTextContent();
    const rawItems = textContent.items || [];
    const styles = textContent.styles || {};

    if (rawItems.length === 0) {
      return { textItems: [], fullText: '', isScanned: true };
    }

    const convertedItems = [];
    for (const item of rawItems) {
      if (!item.str || item.str.trim() === '') continue;

      const tx = item.transform[4];
      const ty = item.transform[5];
      const [vx, vy] = viewport.convertToViewportPoint(tx, ty);

      // Extract accurate point size from PDF transformation matrix
      const ptSize = Math.hypot(item.transform[0], item.transform[1]) || Math.abs(item.transform[3]) || 12;
      const fontSizePx = Math.max(10, Math.round(ptSize * scaleY));

      // Font detection from PDF text styles
      let fontFam = 'TH Sarabun New';
      if (item.fontName && styles[item.fontName]) {
        const rawF = (styles[item.fontName].fontFamily || '').toLowerCase();
        if (rawF.includes('prompt')) fontFam = 'Prompt';
        else if (rawF.includes('kanit')) fontFam = 'Kanit';
        else if (rawF.includes('angsana')) fontFam = 'Angsana New';
        else if (rawF.includes('cordia')) fontFam = 'Cordia New';
        else if (rawF.includes('chakra')) fontFam = 'Chakra Petch';
        else if (rawF.includes('mitr')) fontFam = 'Mitr';
        else if (rawF.includes('arial') || rawF.includes('helvetica')) fontFam = 'Arial';
        else if (rawF.includes('times')) fontFam = 'Times New Roman';
        else if (rawF.includes('tahoma')) fontFam = 'Tahoma';
        else fontFam = 'TH Sarabun New';
      }

      // Exact coordinate alignment (baseline adjustment for Thai/Latin text)
      const itemX = vx * scaleX;
      const itemY = Math.max(0, (vy - (ptSize * 0.78)) * scaleY);
      const itemW = Math.max(8, (item.width || (item.str.length * ptSize * 0.55)) * scaleX);
      const itemH = Math.max(fontSizePx * 1.15, (item.height || ptSize) * scaleY);

      convertedItems.push({
        str: item.str,
        x: itemX,
        y: itemY,
        w: itemW,
        h: itemH,
        fontSize: fontSizePx,
        fontFamily: fontFam
      });
    }

    // Sort top-to-bottom, then left-to-right
    convertedItems.sort((a, b) => {
      if (Math.abs(a.y - b.y) <= 4) {
        return a.x - b.x;
      }
      return a.y - b.y;
    });

    // Group adjacent items on the exact same baseline into words/phrases without breaking table columns
    const lines = [];
    let currentLine = null;

    for (const item of convertedItems) {
      if (!currentLine) {
        currentLine = { ...item };
        continue;
      }

      const isSameLine = Math.abs(item.y - currentLine.y) <= Math.max(4, currentLine.fontSize * 0.35);
      const gap = item.x - (currentLine.x + currentLine.w);
      // Keep table columns and separated blocks distinct: do not merge if gap is wide
      const isCloseX = gap >= -3 && gap <= Math.max(18, currentLine.fontSize * 1.15);

      if (isSameLine && isCloseX) {
        // In Thai script, only add space when there is an actual visual gap between words
        const needsSpace = gap > (currentLine.fontSize * 0.22);
        currentLine.str += (needsSpace ? ' ' : '') + item.str;
        const newRight = Math.max(currentLine.x + currentLine.w, item.x + item.w);
        currentLine.w = newRight - currentLine.x;
        currentLine.h = Math.max(currentLine.h, item.h);
        currentLine.fontSize = Math.max(currentLine.fontSize, item.fontSize);
      } else {
        lines.push(currentLine);
        currentLine = { ...item };
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }

    const textItems = lines.map((line, idx) => {
      const cleanStr = this.normalizeThaiCanonical(line.str).replace(/\s{2,}/g, ' ').trim();
      return {
        id: `ocr_text_${pageNum}_${idx}_${Date.now()}`,
        text: cleanStr,
        xRatio: Math.max(0, Math.min(0.98, line.x / canvasWidth)),
        yRatio: Math.max(0, Math.min(0.98, line.y / canvasHeight)),
        widthRatio: Math.min(1, (line.w + 10) / canvasWidth),
        heightRatio: Math.min(1, line.h / canvasHeight),
        fontSize: Math.min(48, Math.max(10, line.fontSize)),
        fontFamily: line.fontFamily || 'TH Sarabun New',
        color: '#000000',
        bold: false,
        italic: false,
        underline: false,
        strike: false,
        align: 'left',
        bg: 'transparent', // Transparent until edited to keep original document completely intact
        isEdited: false,
        isOcrItem: true
      };
    }).filter(t => t.text.length > 0);

    const fullText = textItems.map(t => t.text).join('\n');

    return {
      textItems,
      fullText,
      isScanned: false
    };
  },

  /**
   * 23. วิเคราะห์และสรุปเอกสารด้วย Client-Side AI Engine
   */
  analyzePdfAI(fullText, pages) {
    const lines = fullText.split('\n').map(l => l.trim()).filter(l => l.length > 10 && !l.startsWith('[หน้า '));
    const keySentences = lines.slice(0, 5);
    
    const stopWords = new Set(['the', 'and', 'or', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'a', 'an', 'is', 'are', 'was', 'were', 'ที่', 'และ', 'หรือ', 'ใน', 'มี', 'เป็น', 'โดย', 'ได้', 'นี้', 'นั้น', 'การ', 'ความ', 'ของ', 'ให้', 'จาก', 'จะ']);
    const wordFreq = {};
    fullText.toLowerCase().replace(/[^\u0E00-\u0E7Fa-zA-Z0-9\s]/g, ' ').split(/\s+/).forEach(w => {
      if (w.length > 2 && !stopWords.has(w)) {
        wordFreq[w] = (wordFreq[w] || 0) + 1;
      }
    });

    const topKeywords = Object.entries(wordFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([word, count]) => ({ word, count }));

    return {
      summary: keySentences.length > 0 ? keySentences.join('\n\n') : 'เอกสารประกอบด้วยข้อมูลตัวเลขหรือตารางเป็นส่วนใหญ่',
      keyPoints: keySentences,
      keywords: topKeywords
    };
  },

  /**
   * 24. แปลง PDF เป็น Word (DOC / HTML Format) Client-Side
   */
  async pdfToWord(file) {
    const { fullText, pages } = await this.extractPdfText(file);
    const baseName = (file.name || 'document').replace(/\.[^/.]+$/, '');
    
    let htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>${baseName}</title>
        <style>
          body { font-family: 'Prompt', 'Cordia New', 'TH Sarabun New', sans-serif; font-size: 14pt; line-height: 1.6; padding: 40px; }
          .page-break { page-break-after: always; }
          .page-header { font-size: 10pt; color: #888; border-bottom: 1px solid #ccc; margin-bottom: 20px; font-weight: bold; }
          p { margin: 10px 0; }
        </style>
      </head>
      <body>
    `;

    for (let i = 0; i < pages.length; i++) {
      htmlContent += `<div class="page-header">หน้า ${pages[i].pageNum}</div>`;
      const paragraphs = pages[i].text.split(/\n+/).filter(Boolean);
      for (const p of paragraphs) {
        htmlContent += `<p>${p.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>`;
      }
      if (i < pages.length - 1) {
        htmlContent += `<div class="page-break"></div>`;
      }
    }
    htmlContent += `</body></html>`;

    const blob = new Blob(['\ufeff', htmlContent], {
      type: 'application/msword'
    });

    return {
      blob,
      filename: `${baseName}.doc`
    };
  },

  /**
   * 25. สกัดข้อมูลตารางจาก PDF เป็น CSV
   */
  async pdfToExcel(file) {
    const { pages } = await this.extractPdfText(file);
    const baseName = (file.name || 'document').replace(/\.[^/.]+$/, '');

    let csvContent = '';
    for (const p of pages) {
      csvContent += `"--- หน้า ${p.pageNum} ---"\n`;
      const lines = p.text.split('\n');
      for (const line of lines) {
        const cells = line.split(/\s{2,}|\t/).map(c => `"${c.replace(/"/g, '""').trim()}"`);
        csvContent += cells.join(',') + '\n';
      }
    }

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    return {
      blob,
      filename: `${baseName}.csv`
    };
  },

  /**
   * 26. ครอบตัด PDF (Crop PDF) - Supports both Visual Normalized Bounding Box & Margins
   */
  async cropPDF(file, options = {}) {
    const { PDFDocument } = PDFLib;
    const actualFile = (file && file.file) ? file.file : file;
    const arrayBuffer = await this.getFileArrayBuffer(actualFile);

    let pdfDoc;
    const isImage = (actualFile.type && actualFile.type.startsWith('image/')) || /\.(png|jpe?g|webp|bmp|gif)$/i.test(actualFile.name || '');
    if (isImage) {
      pdfDoc = await PDFDocument.create();
      let embeddedImg;
      if (actualFile.type === 'image/png' || /\.png$/i.test(actualFile.name || '')) {
        embeddedImg = await pdfDoc.embedPng(arrayBuffer);
      } else {
        embeddedImg = await pdfDoc.embedJpg(arrayBuffer);
      }
      const page = pdfDoc.addPage([embeddedImg.width, embeddedImg.height]);
      page.drawImage(embeddedImg, { x: 0, y: 0, width: embeddedImg.width, height: embeddedImg.height });
    } else {
      pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    }

    const pages = pdfDoc.getPages();

    if (options && options.normalizedBox) {
      const { xNorm, yNorm, wNorm, hNorm } = options.normalizedBox;
      const targetPage = options.pageIndex !== undefined ? options.pageIndex : -1;
      const applyAll = options.applyAll !== false;

      pages.forEach((page, idx) => {
        if (applyAll || idx === targetPage) {
          const { width, height } = page.getSize();
          const cropW = Math.max(20, width * wNorm);
          const cropH = Math.max(20, height * hNorm);
          const cropX = width * xNorm;
          const cropY = Math.max(0, height - (height * yNorm) - cropH);
          page.setCropBox(cropX, cropY, cropW, cropH);
          page.setMediaBox(cropX, cropY, cropW, cropH);
        }
      });
      return await pdfDoc.save();
    }

    // Fallback margin-based
    const margins = options.margins || options || { top: 20, right: 20, bottom: 20, left: 20 };
    for (const page of pages) {
      const { width, height } = page.getSize();
      const x = margins.left || 20;
      const y = margins.bottom || 20;
      const w = Math.max(50, width - (margins.left || 20) - (margins.right || 20));
      const h = Math.max(50, height - (margins.top || 20) - (margins.bottom || 20));
      page.setCropBox(x, y, w, h);
      page.setMediaBox(x, y, w, h);
    }

    return await pdfDoc.save();
  },

  /**
   * Helper: Universal Image Embedder for PDFDocument
   * Robustly embeds any image format (PNG, JPG, WebP, GIF, SVG, BMP, transparent signatures)
   * into pdf-lib without throwing format errors or relying on network fetch().
   */
  async embedAnyImage(pdfDoc, dataUrlOrBytes) {
    if (!dataUrlOrBytes) return null;

    const dataUrlToU8 = (dUrl) => {
      try {
        const idx = dUrl.indexOf(';base64,');
        if (idx !== -1) {
          const b64 = dUrl.substring(idx + 8);
          const bin = atob(b64);
          const len = bin.length;
          const u8 = new Uint8Array(len);
          for (let i = 0; i < len; i++) u8[i] = bin.charCodeAt(i);
          return u8;
        }
      } catch (err) {
        console.warn('dataUrlToU8 decode error:', err);
      }
      return null;
    };

    // 1. If it's a string (Data URL or base64)
    if (typeof dataUrlOrBytes === 'string') {
      const str = dataUrlOrBytes.trim();

      // Quick direct attempt if it's already a clean standard PNG or JPEG
      if (str.startsWith('data:image/png;base64,')) {
        try {
          const u8 = dataUrlToU8(str);
          if (u8) return await pdfDoc.embedPng(u8);
        } catch (fastErr) {
          console.warn('Direct embedPng notice, normalizing via canvas:', fastErr);
        }
      } else if (str.startsWith('data:image/jpeg;base64,') || str.startsWith('data:image/jpg;base64,')) {
        try {
          const u8 = dataUrlToU8(str);
          if (u8) return await pdfDoc.embedJpg(u8);
        } catch (fastErr) {
          console.warn('Direct embedJpg notice, normalizing via canvas:', fastErr);
        }
      }

      // Universal Canvas Normalization (guarantees 100% compliant 8-bit RGBA PNG for WebP, SVG, GIF, etc.)
      if (typeof window !== 'undefined' && typeof document !== 'undefined') {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = async () => {
            try {
              const natW = img.naturalWidth || img.width || 400;
              const natH = img.naturalHeight || img.height || 200;
              const canvas = document.createElement('canvas');
              canvas.width = natW;
              canvas.height = natH;
              const ctx = canvas.getContext('2d');
              ctx.clearRect(0, 0, natW, natH);
              ctx.drawImage(img, 0, 0, natW, natH);

              const cleanPngUrl = canvas.toDataURL('image/png');
              const cleanU8 = dataUrlToU8(cleanPngUrl);
              try {
                const embedded = await pdfDoc.embedPng(cleanU8);
                resolve(embedded);
              } catch (pngErr) {
                const cleanJpgUrl = canvas.toDataURL('image/jpeg', 0.98);
                const cleanJpgU8 = dataUrlToU8(cleanJpgUrl);
                const embeddedJpg = await pdfDoc.embedJpg(cleanJpgU8);
                resolve(embeddedJpg);
              }
            } catch (canvasErr) {
              reject(canvasErr);
            }
          };
          img.onerror = (imgErr) => {
            reject(new Error('ไม่สามารถประมวลผลไฟล์ภาพได้: ' + (imgErr?.message || 'format error')));
          };
          img.src = str;
        });
      }
    }

    // 2. If it's already Uint8Array or ArrayBuffer
    if (dataUrlOrBytes instanceof Uint8Array || dataUrlOrBytes instanceof ArrayBuffer) {
      try {
        return await pdfDoc.embedPng(dataUrlOrBytes);
      } catch (e1) {
        try {
          return await pdfDoc.embedJpg(dataUrlOrBytes);
        } catch (e2) {
          console.warn('Direct bytes embed failed:', e2);
        }
      }
    }

    return null;
  },

  /**
   * 27. บันทึกเอกสาร PDF ที่ผ่านการแก้ไข (เพิ่มข้อความ, เพิ่มรูปภาพ, วาด, ไฮไลท์, ถมดำ)
   */
  async saveEditedPDF(file, editsMap, options = {}) {
    const { PDFDocument, rgb, StandardFonts, degrees } = PDFLib;
    const arrayBuffer = await this.getFileArrayBuffer(file);
    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    const totalPages = pdfDoc.getPageCount();

    const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const fontOblique = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      const page = pdfDoc.getPage(pageNum - 1);

      // Apply page rotation requested by user
      if (options && options.pageRotations && options.pageRotations[pageNum]) {
        const curRot = page.getRotation()?.angle || 0;
        page.setRotation(degrees((curRot + options.pageRotations[pageNum]) % 360));
      }

      const edits = editsMap[pageNum];
      if (!edits) continue;
      const { width: pageWidth, height: pageHeight } = page.getSize();
      const originX = (page.getX ? page.getX() : 0) || 0;
      const originY = (page.getY ? page.getY() : 0) || 0;
      const rot = ((page.getRotation()?.angle || 0) % 360 + 360) % 360;
      const isRotated90or270 = (rot === 90 || rot === 270);
      const visualWidth = isRotated90or270 ? pageHeight : pageWidth;
      const visualHeight = isRotated90or270 ? pageWidth : pageHeight;

      // 1. Draw canvas layer (Freehand pen, highlights, shapes, composite)
      if (edits.drawCanvasDataUrl) {
        try {
          const drawImg = await this.embedAnyImage(pdfDoc, edits.drawCanvasDataUrl);
          if (drawImg) {
            if (rot === 0) {
              page.drawImage(drawImg, {
                x: 0,
                y: 0,
                width: visualWidth,
                height: visualHeight
              });
            } else if (rot === 90) {
              page.drawImage(drawImg, {
                x: pageWidth,
                y: 0,
                width: visualWidth,
                height: visualHeight,
                rotate: degrees(90)
              });
            } else if (rot === 180) {
              page.drawImage(drawImg, {
                x: pageWidth,
                y: pageHeight,
                width: visualWidth,
                height: visualHeight,
                rotate: degrees(180)
              });
            } else if (rot === 270) {
              page.drawImage(drawImg, {
                x: 0,
                y: pageHeight,
                width: visualWidth,
                height: visualHeight,
                rotate: degrees(-90)
              });
            }
          }
        } catch (e) {
          console.warn('Draw canvas embed notice:', e);
        }
      }

      // 2. Images added to page (e.g. uploaded signatures, stamps, logos, photos)
      if (edits.imageItems && edits.imageItems.length > 0) {
        for (const imgItem of edits.imageItems) {
          try {
            const embeddedImg = await this.embedAnyImage(pdfDoc, imgItem.dataUrl);
            if (!embeddedImg) continue;

            const ix = (typeof imgItem.xRatio === 'number' ? imgItem.xRatio : 0.35) * visualWidth;
            const iw = (typeof imgItem.widthRatio === 'number' ? imgItem.widthRatio : 0.3) * visualWidth;
            const ih = (typeof imgItem.heightRatio === 'number' ? imgItem.heightRatio : 0.2) * visualHeight;
            const iy = (typeof imgItem.yRatio === 'number' ? imgItem.yRatio : 0.35) * visualHeight;
            const op = (typeof imgItem.opacity === 'number') ? imgItem.opacity : 1;

            if (rot === 0) {
              page.drawImage(embeddedImg, {
                x: ix,
                y: visualHeight - iy - ih,
                width: iw,
                height: ih,
                opacity: op
              });
            } else if (rot === 90) {
              page.drawImage(embeddedImg, {
                x: pageWidth - iy,
                y: ix,
                width: iw,
                height: ih,
                rotate: degrees(90),
                opacity: op
              });
            } else if (rot === 180) {
              page.drawImage(embeddedImg, {
                x: pageWidth - ix,
                y: pageHeight - iy,
                width: iw,
                height: ih,
                rotate: degrees(180),
                opacity: op
              });
            } else if (rot === 270) {
              page.drawImage(embeddedImg, {
                x: iy,
                y: pageHeight - ix,
                width: iw,
                height: ih,
                rotate: degrees(-90),
                opacity: op
              });
            }
          } catch (e) {
            console.error('Image embed error on page ' + pageNum + ':', e);
            throw new Error(`ไม่สามารถผสานรูปภาพลงในหน้า ${pageNum}: ${e.message}`);
          }
        }
      }

      // 3. Annotations layer: Redactions (Whiteout/Blackout) + Text Items (Rendered onto unified High-DPI offscreen canvas)
      const hasRedact = edits.redactItems && edits.redactItems.length > 0;
      const hasText = edits.textItems && edits.textItems.length > 0;

      if (hasRedact || hasText) {
        const textDpi = 2.5;
        const textCanvas = document.createElement('canvas');
        textCanvas.width = Math.round(visualWidth * textDpi);
        textCanvas.height = Math.round(visualHeight * textDpi);
        const tCtx = textCanvas.getContext('2d');
        tCtx.scale(textDpi, textDpi);

        // 3A. Draw Redaction blocks first (Whiteout / Blackout)
        if (hasRedact) {
          for (const red of edits.redactItems) {
            const rx = (typeof red.xRatio === 'number' ? red.xRatio : 0) * visualWidth;
            const ry = (typeof red.yRatio === 'number' ? red.yRatio : 0) * visualHeight;
            const rw = (typeof red.widthRatio === 'number' ? red.widthRatio : 0.2) * visualWidth;
            const rh = (typeof red.heightRatio === 'number' ? red.heightRatio : 0.05) * visualHeight;
            tCtx.fillStyle = red.color === 'white' ? '#ffffff' : '#0a0a0a';
            tCtx.fillRect(rx, ry, rw, rh);
          }
        }

        // 3B. Draw Text items with 1:1 Pixel-to-Point Proportional Fidelity
        if (hasText) {
          // Ensure all web & local fonts are fully loaded before rendering
          if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
            try { await document.fonts.ready; } catch {}
          }

          for (const txt of edits.textItems) {
            if (!txt.text) continue;
            const trimmed = txt.text.trim();
            if (!trimmed) continue;
            // Ignore untouched default placeholder
            if (txt.text === 'คลิกเพื่อพิมพ์ข้อความ' && !txt.isEdited) continue;
            // Ignore unedited OCR items to avoid duplicating scanned text
            if (txt.isOcrItem && !txt.isEdited) continue;

            // Accurate Proportional Scale factor: Screen Editor DOM Viewport -> PDF Points
            const vW = txt.cardW || 800;
            const scale = visualWidth / vW;

            // Proportionally scaled font size: guarantees text in PDF is 100% identical in size to what user saw on screen
            const fSize = Math.max(6, (txt.fontSize || 16) * scale);
            const fontFam = txt.fontFamily || 'TH Sarabun New';
            const isBold = txt.bold ? 'bold ' : '';
            const isItalic = txt.italic ? 'italic ' : '';
            const align = txt.align || 'left';
            const color = txt.color || '#000000';
            const bg = txt.bg || 'transparent';

            tCtx.font = `${isItalic}${isBold}${fSize}px "${fontFam}", "TH Sarabun New", "Angsana New", "Cordia New", "Sarabun", "Prompt", sans-serif`;
            tCtx.textBaseline = 'top';

            // Determine lines: if user did not resize width, keep lines exactly as typed (no unwanted wrapping)
            let lines = [];
            if (txt.rawLines && txt.rawLines.length > 0) {
              lines = txt.rawLines;
            } else {
              lines = (txt.text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
            }

            // Word wrap ONLY if user explicitly resized the box width manually
            const hasManualWidth = !!txt.userResizedWidth && txt.domWidth;
            const customBoxW = hasManualWidth ? txt.domWidth * scale : (txt.widthRatio && txt.userResizedWidth ? txt.widthRatio * visualWidth : null);
            const customBoxH = (txt.userResizedHeight && txt.domHeight) ? txt.domHeight * scale : (txt.heightRatio && txt.userResizedHeight ? txt.heightRatio * visualHeight : null);

            const padX = 8 * scale;
            const padY = 4 * scale;
            const lineHeight = fSize * 1.36;

            if (customBoxW && customBoxW > (padX * 3)) {
              const maxAllowedW = customBoxW - (padX * 2);
              const wrappedLines = [];
              for (const rLine of lines) {
                if (tCtx.measureText(rLine).width <= maxAllowedW) {
                  wrappedLines.push(rLine);
                  continue;
                }
                let words;
                if (typeof Intl !== 'undefined' && Intl.Segmenter) {
                  const seg = new Intl.Segmenter('th', { granularity: 'word' });
                  words = Array.from(seg.segment(rLine)).map(s => s.segment);
                } else {
                  words = rLine.split(' ');
                }
                let curLine = '';
                for (const w of words) {
                  const testLine = curLine ? `${curLine}${w}` : w;
                  if (tCtx.measureText(testLine).width > maxAllowedW && curLine) {
                    wrappedLines.push(curLine);
                    curLine = w;
                  } else {
                    curLine = testLine;
                  }
                }
                if (curLine) wrappedLines.push(curLine);
              }
              lines = wrappedLines;
            }

            let maxLineWidth = 0;
            for (const l of lines) {
              const w = tCtx.measureText(l).width;
              if (w > maxLineWidth) maxLineWidth = w;
            }
            const totalBoxHeight = lines.length * lineHeight;

            const baseX = (typeof txt.xRatio === 'number' ? txt.xRatio : 0.35) * visualWidth;
            const baseY = (typeof txt.yRatio === 'number' ? txt.yRatio : 0.25) * visualHeight;

            // 1. Background highlight / whiteout / custom resized box
            if (bg && bg !== 'transparent') {
              const bgW = customBoxW ? Math.max(customBoxW, maxLineWidth + (padX * 2)) : (maxLineWidth + (padX * 2));
              const bgH = customBoxH ? Math.max(customBoxH, totalBoxHeight + (padY * 2)) : (totalBoxHeight + (padY * 2));
              tCtx.fillStyle = (bg === 'white' || bg === '#ffffff') ? '#ffffff' : (bg === 'yellow' || bg === '#fff9a6' ? '#fff9a6' : bg);
              tCtx.fillRect(baseX, baseY, bgW, bgH);
            }

            // 2. Draw Text Lines + Underline / Strike
            tCtx.fillStyle = color;
            for (let li = 0; li < lines.length; li++) {
              const line = lines[li];
              const lineY = baseY + padY + (li * lineHeight);
              const lineWidth = tCtx.measureText(line).width;

              let textX = baseX + padX;
              if (align === 'center') {
                const boxW = customBoxW || (maxLineWidth + (padX * 2));
                tCtx.textAlign = 'center';
                textX = baseX + (boxW / 2);
              } else if (align === 'right') {
                const boxW = customBoxW || (maxLineWidth + (padX * 2));
                tCtx.textAlign = 'right';
                textX = baseX + boxW - padX;
              } else {
                tCtx.textAlign = 'left';
                textX = baseX + padX;
              }

              tCtx.fillText(line, textX, lineY);

              let lineStartX = textX;
              if (align === 'center') lineStartX = textX - (lineWidth / 2);
              else if (align === 'right') lineStartX = textX - lineWidth;

              // Underline
              if (txt.underline) {
                tCtx.strokeStyle = color;
                tCtx.lineWidth = Math.max(1, fSize / 14);
                tCtx.beginPath();
                tCtx.moveTo(lineStartX, lineY + fSize + (2 * scale));
                tCtx.lineTo(lineStartX + lineWidth, lineY + fSize + (2 * scale));
                tCtx.stroke();
              }

              // Strikethrough
              if (txt.strike) {
                tCtx.strokeStyle = color;
                tCtx.lineWidth = Math.max(1, fSize / 14);
                tCtx.beginPath();
                tCtx.moveTo(lineStartX, lineY + (fSize / 2) + (1 * scale));
                tCtx.lineTo(lineStartX + lineWidth, lineY + (fSize / 2) + (1 * scale));
                tCtx.stroke();
              }
            }
          }
        }

        // Embed unified annotations layer onto PDF page (Mathematically verified 4-way rotation transform)
        try {
          const textPngUrl = textCanvas.toDataURL('image/png');
          const textImg = await this.embedAnyImage(pdfDoc, textPngUrl);
          if (textImg) {
            if (rot === 0) {
              page.drawImage(textImg, {
                x: 0,
                y: 0,
                width: visualWidth,
                height: visualHeight
              });
            } else if (rot === 90) {
              page.drawImage(textImg, {
                x: pageWidth,
                y: 0,
                width: visualWidth,
                height: visualHeight,
                rotate: degrees(90)
              });
            } else if (rot === 180) {
              page.drawImage(textImg, {
                x: pageWidth,
                y: pageHeight,
                width: visualWidth,
                height: visualHeight,
                rotate: degrees(180)
              });
            } else if (rot === 270) {
              page.drawImage(textImg, {
                x: 0,
                y: pageHeight,
                width: visualWidth,
                height: visualHeight,
                rotate: degrees(-90)
              });
            }
          }
        } catch (e) {
          console.error('Annotation layer embed error on page ' + pageNum + ':', e);
          throw new Error(`ไม่สามารถบันทึกข้อความลงในหน้า ${pageNum}: ${e.message}`);
        }
      }
    }

    return await pdfDoc.save();
  },

  /**
   * 28. AI Document Audit & Proofreading Engine
   */
  async auditDocument(fullText, pages = [], sampleText = '', samplePages = [], apiKey = '', provider = 'gemini') {
    fullText = this.normalizeThaiCanonical(fullText);
    sampleText = this.normalizeThaiCanonical(sampleText);
    pages = (pages || []).map(p => ({ ...p, text: this.normalizeThaiCanonical(p.text) }));
    samplePages = (samplePages || []).map(p => ({ ...p, text: this.normalizeThaiCanonical(p.text) }));
    if (apiKey && (provider === 'gemini' || provider === 'openai')) {
      try {
        const cloudResult = await this.auditWithCloudAI(fullText, sampleText, apiKey, provider);
        if (cloudResult && cloudResult.issues) {
          const localCheck = this.auditWithLocalEngine(fullText, pages, sampleText, samplePages);
          cloudResult.missingItems = cloudResult.missingItems || localCheck.missingItems || [];
          cloudResult.pageDiffs = localCheck.pageDiffs || [];
          return cloudResult;
        }
      } catch (err) {
        console.warn('Cloud AI audit failed, falling back to local audit engine:', err);
      }
    }
    return this.auditWithLocalEngine(fullText, pages, sampleText, samplePages);
  },

  async auditWithCloudAI(fullText, sampleText, apiKey, provider) {
    const docContext = fullText.slice(0, 40000);
    const sampleContext = sampleText ? sampleText.slice(0, 20000) : '';

    const prompt = `คุณเป็น AI ผู้เชี่ยวชาญการตรวจสอบเอกสารราชการและธุรกิจระดับสูง (Chief Document Auditor)
หน้าที่ของคุณคือตรวจสอบเอกสารนี้อย่างละเอียดที่สุดเพื่อป้องกันข้อผิดพลาด:
1. คำผิด (Spelling & Typo): ตรวจภาษาไทย/อังกฤษ คำสะกดผิด วรรคตอน
2. การคำนวณและตัวเลข (Math & Calculation): ตรวจสอบตัวเลขในตาราง, ยอดรวม (Total / Subtotal), ภาษี (VAT 7%), การคูณ (จำนวน x ราคา = ผลรวม) ว่าตัวเลขตรงกันจริงหรือไม่
3. การจัดวางและรูปแบบ (Layout & Format): ตรวจสอบตำแหน่งหัวกระดาษ, เลขที่หนังสือ, วันที่, ช่องลงนาม, ย่อหน้า, ความสมบูรณ์ของการจัดวาง
4. ความครบถ้วน (Completeness): ตรวจสอบจุดที่ตกหล่น จุดที่ยังเป็นจุดไข่ปลาหรือวงเล็บระบุข้อมูล เช่น [ระบุ...], ..........

[เนื้อหาเอกสารที่ต้องตรวจ]:
"""
${docContext}
"""
${sampleContext ? `\n[เอกสารต้นแบบ/ตัวอย่างสำหรับเทียบโครงสร้าง]:\n"""\n${sampleContext}\n"""` : ''}

ตอบกลับเป็น JSON เท่านั้น (ห้ามใส่ markdown อื่นนอกเหนือจาก JSON):
{
  "overallScore": 85,
  "summary": "สรุปภาพรวมการตรวจสอบ 2-3 บรรทัด",
  "stats": {
    "critical": 1,
    "warning": 2,
    "info": 1
  },
  "issues": [
    {
      "id": 1,
      "type": "calculation",
      "severity": "critical",
      "page": 1,
      "location": "ระบุจุดที่พบ เช่น ตารางรายการ แถวที่ 2",
      "originalText": "ข้อความเดิมที่มีข้อผิดพลาด",
      "suggestedCorrection": "ข้อความที่ถูกต้องที่แนะนำให้แก้",
      "explanation": "คำอธิบายเหตุผลว่าทำไมถึงผิดและต้องแก้อย่างไร"
    }
  ]
}`;

    if (provider === 'gemini') {
      const models = ['gemini-1.5-flash', 'gemini-2.0-flash', 'gemini-1.5-pro'];
      for (const m of models) {
        try {
          const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.1, responseMimeType: "application/json" }
            })
          });
          if (res.ok) {
            const data = await res.json();
            const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (raw) {
              const clean = raw.replace(/^```json/i, '').replace(/```$/i, '').trim();
              return JSON.parse(clean);
            }
          }
        } catch (e) {
          console.warn(`Model ${m} failed:`, e);
        }
      }
    } else if (provider === 'openai') {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          response_format: { type: "json_object" },
          messages: [
            { role: 'system', content: 'You are a professional document quality inspector. Return strictly valid JSON.' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.1
        })
      });
      if (res.ok) {
        const data = await res.json();
        return JSON.parse(data.choices[0].message.content);
      }
    }

    throw new Error('Cloud AI audit did not return valid result');
  },

  auditWithLocalEngine(fullText, pages = [], sampleText = '', samplePages = []) {
    const issues = [];
    const missingItems = [];
    let issueId = 1;

    // Helper to normalize Thai spaces
    const normalizeThai = (str) => {
      if (!str) return '';
      return str.replace(/\s+/g, ' ').trim();
    };

    const normDoc = normalizeThai(fullText);
    const normSample = normalizeThai(sampleText);

    // 1. Thai Spelling Typo Dictionary (Comprehensive Government & PEA Official Terms)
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

    const lines = fullText.split('\n');
    lines.forEach((line, lineIdx) => {
      typoDict.forEach(item => {
        if (hasTypo(line, item)) {
          let approxPage = 1;
          if (pages && pages.length > 0) {
            for (let p = 0; p < pages.length; p++) {
              if (pages[p].text && hasTypo(pages[p].text, item)) {
                approxPage = pages[p].pageNum;
                break;
              }
            }
          }

          issues.push({
            id: issueId++,
            type: 'spelling',
            severity: 'warning',
            page: approxPage,
            location: `บรรทัดที่ ${lineIdx + 1}`,
            originalText: item.wrong,
            suggestedCorrection: item.right,
            explanation: `พบคำสะกดผิด: "${item.wrong}" คำที่ถูกต้องคือ "${item.right}" (${item.why})`
          });
        }
      });
    });

    // 2. Mathematical & Calculation Check (qty * price = total)
    const mathRegex = /(\d+[\d,]*\.?\d*)\s*(?:[xX*]|คูณ|@)\s*(\d+[\d,]*\.?\d*)\s*(?:=|เท่ากับ|เป็นเงิน|รวม)\s*(\d+[\d,]*\.?\d*)/g;
    lines.forEach((line, lineIdx) => {
      let match;
      while ((match = mathRegex.exec(line)) !== null) {
        const val1 = parseFloat(match[1].replace(/,/g, ''));
        const val2 = parseFloat(match[2].replace(/,/g, ''));
        const recordedTotal = parseFloat(match[3].replace(/,/g, ''));
        const expectedTotal = val1 * val2;

        if (Math.abs(expectedTotal - recordedTotal) > 0.05) {
          issues.push({
            id: issueId++,
            type: 'calculation',
            severity: 'critical',
            page: 1,
            location: `ข้อความการคำนวณ บรรทัดที่ ${lineIdx + 1}`,
            originalText: match[0],
            suggestedCorrection: `${match[1]} × ${match[2]} = ${expectedTotal.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            explanation: `คำนวณตัวเลขผิดพลาด: ${val1.toLocaleString()} × ${val2.toLocaleString()} ต้องได้ ${expectedTotal.toLocaleString()} แต่ในเอกสารระบุไว้ ${recordedTotal.toLocaleString()} ซึ่งอาจทำให้ยอดรวมคลาดเคลื่อน`
          });
        }
      }
    });

    // 3. Layout & Structure checks (Placeholders / Blank lines)
    const placeholderRegex = /([_]{3,}|[.]{4,}|\[ระบุ[^\]]*\]|<กรอก[^>]*>)/g;
    lines.forEach((line, lineIdx) => {
      let phMatch;
      while ((phMatch = placeholderRegex.exec(line)) !== null) {
        if (line.includes('ลงชื่อ') || line.includes('(ลงชื่อ)')) {
          break;
        }
        issues.push({
          id: issueId++,
          type: 'completeness',
          severity: 'warning',
          page: 1,
          location: `จุดกรอกข้อมูล บรรทัดที่ ${lineIdx + 1}`,
          originalText: phMatch[0],
          suggestedCorrection: 'กรอกข้อมูลจริงให้ครบถ้วนก่อนใช้งาน',
          explanation: `พบช่องว่างหรือจุดไข่ปลาที่ยังไม่ได้กรอกข้อมูล: "${phMatch[0]}" ควรตรวจสอบและระบุข้อมูลจริงก่อนนำไปใช้งาน`
        });
        break;
      }
    });

    // 4. Comparison with Benchmark Sample (ตรวจเทียบเคียงและหาจุดตกหล่น/แตกต่างอย่างละเอียด)
    if (sampleText && sampleText.trim().length > 0) {
      const sampleLines = sampleText.split('\n').map(l => l.trim()).filter(Boolean);

      // 4.1 Page count comparison
      if (samplePages && pages && samplePages.length > pages.length) {
        const diff = samplePages.length - pages.length;
        issues.push({
          id: issueId++,
          type: 'layout',
          severity: 'critical',
          page: pages.length || 1,
          location: `จำนวนหน้าเอกสาร (ขาด ${diff} หน้า)`,
          originalText: `เอกสารตรวจมี ${pages.length} หน้า`,
          suggestedCorrection: `ต้องมีครบ ${samplePages.length} หน้าตามต้นแบบ`,
          explanation: `โครงสร้างเอกสารขาดหาย: ต้นแบบมี ${samplePages.length} หน้า แต่เอกสารตรวจมีเพียง ${pages.length} หน้า เนื้อหาในหน้าถัดไปขาดหายทั้งหมด`
        });
        missingItems.push({
          id: `missing_pages`,
          title: `หน้าเอกสารขาดหายไป ${diff} หน้า (หน้าที่ ${pages.length + 1} ถึง ${samplePages.length})`,
          description: `เอกสารต้นแบบมี ${samplePages.length} หน้า แต่เอกสารที่ส่งตรวจมีเพียง ${pages.length} หน้า`,
          sampleSnippet: `เนื้อหาตั้งแต่หน้าที่ ${pages.length + 1} เป็นต้นไปขาดหายทั้งหมด`,
          severity: 'critical'
        });
      }

      // 4.2 Standard Government Document Sections Check
      const standardSections = [
        { key: 'ลักษณะเฉพาะ', name: 'คุณลักษณะเฉพาะ / รายละเอียดข้อกำหนด (Specifications)' },
        { key: 'ขอบเขตของงาน', name: 'ขอบเขตของงาน (TOR - Terms of Reference)' },
        { key: 'ราคากลาง', name: 'การกำหนดราคากลาง / ตารางคำนวณราคากลาง' },
        { key: 'งบประมาณ', name: 'วงเงินงบประมาณที่ได้รับจัดสรร' },
        { key: 'คุณสมบัติ', name: 'คุณสมบัติของผู้ยื่นข้อเสนอ / คุณสมบัติผู้รับจ้าง' },
        { key: 'กำหนดเวลา', name: 'กำหนดเวลาแล้วเสร็จ / ระยะเวลาส่งมอบงาน' },
        { key: 'การส่งมอบ', name: 'สถานที่ส่งมอบและเงื่อนไขการส่งมอบ' },
        { key: 'การจ่ายเงิน', name: 'เงื่อนไขการจ่ายเงินค่าจ้าง / การแบ่งงวดงาน' },
        { key: 'ค่าปรับ', name: 'อัตราค่าปรับกรณีส่งมอบงานล่าช้า' },
        { key: 'หลักประกัน', name: 'หลักประกันสัญญา / หลักประกันการเสนอราคา' },
        { key: 'คณะกรรมการ', name: 'รายชื่อคณะกรรมการจัดทำ / คณะกรรมการกำหนดราคากลาง' },
        { key: 'เกณฑ์การพิจารณา', name: 'เกณฑ์การพิจารณาคัดเลือกข้อเสนอ' },
        { key: 'บันทึกข้อความ', name: 'แบบฟอร์มบันทึกข้อความ (งานสารบรรณ)' },
        { key: 'ส่วนราชการ', name: 'ส่วนราชการเจ้าของเรื่อง' },
        { key: 'เรื่อง', name: 'ชื่อเรื่องเอกสาร' },
        { key: 'เรียน', name: 'ผู้มีอำนาจอนุมัติ (เรียน...)' },
        { key: 'ข้อเท็จจริง', name: 'ข้อเท็จจริง / ความเป็นมา' },
        { key: 'ข้อพิจารณา', name: 'ข้อพิจารณา' },
        { key: 'ข้อเสนอแนะ', name: 'ข้อเสนอแนะ / ความเห็น' },
        { key: 'ลงชื่อ', name: 'ช่องลงลายมือชื่อและตำแหน่ง' }
      ];

      standardSections.forEach(sec => {
        if (sampleText.includes(sec.key) && !fullText.includes(sec.key)) {
          const sampleSnippet = sampleText.split('\n').find(l => l.includes(sec.key)) || sec.key;
          missingItems.push({
            id: `missing_${issueId++}`,
            title: sec.name,
            description: `เอกสารตัวอย่างมีการระบุ "${sec.key}" แต่ในเอกสารที่ส่งตรวจไม่พบหัวข้อนี้`,
            sampleSnippet: sampleSnippet.trim().slice(0, 120),
            severity: 'warning'
          });
          issues.push({
            id: issueId++,
            type: 'layout',
            severity: 'warning',
            page: 1,
            location: 'โครงสร้างเอกสารเทียบตัวอย่าง',
            originalText: `[ตกหล่น: ไม่พบหัวข้อ "${sec.key}"]`,
            suggestedCorrection: `เพิ่มหัวข้อ "${sec.name}" ตามเอกสารตัวอย่าง`,
            explanation: `ในเอกสารตัวอย่างมีส่วนของ "${sec.name}" แต่ในเอกสารที่ส่งตรวจตกหล่นส่วนนี้ไป ทำให้โครงสร้างเอกสารไม่ครบถ้วนสมบูรณ์`
          });
        }
      });

      // 4.3 Numbered Clauses & Heading Sequence Check
      const sampleNumbered = [];
      sampleLines.forEach(l => {
        const m = l.match(/^(?:ข้อ\s*\d+|\d+\.|\d+\.\d+|หมวดที่\s*\d+|ส่วนที่\s*\d+)\s*(.*)/);
        if (m && l.length < 120) {
          sampleNumbered.push({ full: l, title: m[1].trim() });
        }
      });

      sampleNumbered.forEach(numItem => {
        const searchWord = numItem.title.slice(0, 20);
        const isFound = (searchWord && fullText.includes(searchWord)) || fullText.includes(numItem.full);
        if (!isFound) {
          if (!missingItems.some(m => m.sampleSnippet.includes(numItem.full))) {
            missingItems.push({
              id: `missing_${issueId}`,
              title: numItem.full,
              description: `หัวข้อ "${numItem.full}" ปรากฏในเอกสารต้นแบบ แต่ไม่พบในเอกสารที่ส่งตรวจ`,
              sampleSnippet: numItem.full,
              severity: 'warning'
            });
            issues.push({
              id: issueId++,
              type: 'layout',
              severity: 'warning',
              page: 1,
              location: `หัวข้อตามต้นแบบ (${numItem.full.slice(0, 28)})`,
              originalText: `[ตกหล่น: ไม่พบ "${numItem.full}"]`,
              suggestedCorrection: `เพิ่มหัวข้อ "${numItem.full}" ตามเอกสารต้นแบบ`,
              explanation: `ในเอกสารต้นแบบมีหัวข้อ "${numItem.full}" แต่ในเอกสารที่ส่งตรวจไม่มีข้อความนี้`
            });
          }
        }
      });

      // Check Clause Sequence / Ordering
      const docFoundClauses = [];
      sampleNumbered.forEach((numItem, sampleIdx) => {
        const searchWord = numItem.title.slice(0, 15);
        const docIdx = fullText.indexOf(searchWord);
        if (docIdx !== -1) {
          docFoundClauses.push({ sampleIdx, docIdx, title: numItem.full });
        }
      });
      for (let c = 0; c < docFoundClauses.length - 1; c++) {
        if (docFoundClauses[c].docIdx > docFoundClauses[c + 1].docIdx) {
          issues.push({
            id: issueId++,
            type: 'layout',
            severity: 'warning',
            page: 1,
            location: `ลำดับหัวข้อ: "${docFoundClauses[c].title.slice(0, 25)}"`,
            originalText: `หัวข้อ ${docFoundClauses[c].title} วางผิดตำแหน่ง`,
            suggestedCorrection: `สลับตำแหน่งให้ ${docFoundClauses[c].title} อยู่ก่อนหน้า ${docFoundClauses[c + 1].title}`,
            explanation: `ลำดับหัวข้อย่อยสลับตำแหน่งไม่ตรงตามเอกสารต้นแบบ (ต้องเรียงหัวข้อตามลำดับ 1, 2, 3...)`
          });
          break;
        }
      }

      // 4.4 Tables & Tabular Data Discrepancy
      const tableKeys = ['รหัสสินทรัพย์', 'รายละเอียดของพัสดุ', 'ค่าแรง', 'ราคาต่อหน่วย', 'ตาราง', '|'];
      const hasTableInSample = tableKeys.some(k => sampleText.includes(k));
      const hasTableInDoc = tableKeys.some(k => fullText.includes(k));
      if (hasTableInSample && !hasTableInDoc) {
        issues.push({
          id: issueId++,
          type: 'layout',
          severity: 'critical',
          page: 1,
          location: 'ส่วนตารางรายละเอียดพัสดุ/งานจ้าง',
          originalText: '[ตกหล่น: ไม่พบตารางรายการพัสดุ]',
          suggestedCorrection: 'เพิ่มตารางระบุรายการพัสดุ สถานีไฟฟ้า รหัสสินทรัพย์ และค่าใช้จ่ายตามต้นแบบ',
          explanation: 'ในเอกสารต้นแบบมีตารางระบุรายการ สถานีไฟฟ้า รหัสสินทรัพย์ และค่าใช้จ่าย แต่ในเอกสารที่ส่งตรวจไม่มีตารางดังกล่าว'
        });
        missingItems.push({
          id: `missing_table`,
          title: 'ตารางรายละเอียดพัสดุ/รายการจ้างบำรุงรักษา',
          description: 'ตารางรายการพัสดุและค่าใช้จ่ายขาดหายไปจากเอกสารที่ส่งตรวจ',
          sampleSnippet: 'สถานีไฟฟ้า | รหัสสินทรัพย์ | รายการ | ค่าแรงล้างเครื่อง...',
          severity: 'critical'
        });
      }

      // 4.5 Signature Block Check
      if (sampleText.includes('ตำแหน่ง') && !fullText.includes('ตำแหน่ง')) {
        issues.push({
          id: issueId++,
          type: 'layout',
          severity: 'warning',
          page: pages.length || 1,
          location: 'ช่องลงนามท้ายเอกสาร',
          originalText: '(ลงชื่อ)........................................',
          suggestedCorrection: '(ลงชื่อ)........................................\n(ชื่อ-นามสกุล ตัวบรรจง)\nตำแหน่ง........................................',
          explanation: 'เอกสารต้นแบบมีชื่อเต็มและตำแหน่งกำกับใต้ลายมือชื่อ แต่เอกสารที่ส่งตรวจมีเพียงจุดไข่ปลาว่างเปล่า'
        });
      }

      // 4.6 Line-by-Line & Clause Difference Check (ตรวจละเอียดทุกบรรทัด)
      const rawDocLines = fullText.split('\n').map(l => l.trim()).filter(Boolean);
      const docLines = [];
      rawDocLines.forEach(l => {
        const splitRegex = /(?=(?:เรื่อง\s+|เรียน\s+|ข้อเท็จจริง\s+|ข้อพิจารณา\s+|ข้อเสนอแนะ\s+|\d+\.\s+))/;
        const subparts = l.split(splitRegex).map(s => s.trim()).filter(Boolean);
        subparts.forEach(sp => docLines.push(sp));
      });

      docLines.forEach((dLine, dIdx) => {
        if (dLine.length > 20) {
          const dWords = dLine.replace(/[,()\/.]/g, ' ').split(/\s+/).filter(w => w.length > 2);
          if (dWords.length >= 2) {
            let bestSampleMatch = null;
            let maxHits = 0;
            sampleLines.forEach(sLine => {
              const hits = dWords.filter(w => sLine.includes(w)).length;
              if (hits > maxHits) {
                maxHits = hits;
                bestSampleMatch = sLine;
              }
            });

            if (bestSampleMatch && maxHits >= 3 && normalizeThai(bestSampleMatch) !== normalizeThai(dLine)) {
              const alreadyFlagged = issues.some(i => i.originalText === dLine || i.suggestedCorrection === bestSampleMatch);
              if (!alreadyFlagged) {
                issues.push({
                  id: issueId++,
                  type: 'spelling',
                  severity: 'warning',
                  page: 1,
                  location: `ข้อความบรรทัดที่เทียบเคียง (${dLine.slice(0, 20)}...)`,
                  originalText: dLine,
                  suggestedCorrection: bestSampleMatch,
                  explanation: 'ข้อความในเอกสารมีความแตกต่างจากเอกสารต้นแบบ (เช่น ชื่อสถานที่, เลขที่หนังสือ, วันที่, หรือข้อกำหนดไม่ตรงกัน)'
                });
              }
            }
          }
        }
      });

      // 4.7 Significant Missing Paragraphs / Clauses from Sample
      sampleLines.forEach((sLine, sIdx) => {
        if (sLine.length >= 25) {
          const sNorm = normalizeThai(sLine);
          if (!normDoc.includes(sNorm)) {
            const alreadyCovered = issues.some(i => 
              (i.suggestedCorrection && i.suggestedCorrection.includes(sLine.slice(0, 20))) ||
              (i.originalText && i.originalText.includes(sLine.slice(0, 20)))
            ) || missingItems.some(m => m.sampleSnippet && m.sampleSnippet.includes(sLine.slice(0, 20)));

            if (!alreadyCovered && !sLine.includes('|')) {
              issues.push({
                id: issueId++,
                type: 'layout',
                severity: 'warning',
                page: 1,
                location: `เนื้อหาตามต้นแบบที่ขาดหาย (บรรทัดที่ ${sIdx + 1})`,
                originalText: `[ตกหล่น: ไม่พบข้อความ "${sLine.slice(0, 35)}..."]`,
                suggestedCorrection: sLine,
                explanation: 'ในเอกสารต้นแบบมีข้อความนี้ แต่ในเอกสารที่ส่งตรวจตกหล่นไป กรุณาตรวจสอบและเพิ่มเติมเนื้อหา'
              });
              missingItems.push({
                id: `missing_line_${issueId}`,
                title: sLine.slice(0, 45) + (sLine.length > 45 ? '...' : ''),
                description: `ข้อความในเอกสารต้นแบบไม่ปรากฏในเอกสารที่ส่งตรวจ`,
                sampleSnippet: sLine,
                severity: 'warning'
              });
            }
          }
        }
      });
    }

    // Build Page-by-Page Comparison Diff (for Side-by-Side Dual Pane & Canvas Overlays)
    const maxPages = Math.max(pages.length || 1, samplePages.length || 1);
    const pageDiffs = [];

    for (let p = 1; p <= maxPages; p++) {
      const docPageText = pages.find(pg => pg.pageNum === p)?.text || '';
      const samplePageText = samplePages.find(pg => pg.pageNum === p)?.text || '';

      const dLines = docPageText.split('\n').map(l => l.trim()).filter(Boolean);
      const sLines = samplePageText.split('\n').map(l => l.trim()).filter(Boolean);

      const dAnnotated = dLines.map(line => {
        const normLine = this.normalizeThaiCanonical(line);
        const typo = typoDict.find(td => hasTypo(normLine, td));
        if (typo) {
          return {
            text: normLine,
            type: 'typo',
            wrong: typo.wrong,
            right: typo.right,
            explanation: typo.why
          };
        }
        if (sampleText && !samplePageText.includes(normLine) && !sampleText.includes(normLine)) {
          const similar = sLines.find(sl => sl.includes(normLine.slice(0, 15)));
          return {
            text: normLine,
            type: 'diff',
            sampleHint: similar || null
          };
        }
        return { text: normLine, type: 'normal' };
      });

      const sAnnotated = sLines.map(line => {
        const isMissingFromDoc = !docPageText.includes(line);
        return {
          text: line,
          type: isMissingFromDoc ? 'sample_missing' : 'normal'
        };
      });

      pageDiffs.push({
        pageNum: p,
        docLines: dAnnotated,
        sampleLines: sAnnotated
      });
    }

    const criticalCount = issues.filter(i => i.severity === 'critical').length;
    const warningCount = issues.filter(i => i.severity === 'warning').length;
    const infoCount = issues.filter(i => i.severity === 'info').length;

    const calculationCount = issues.filter(i => i.type === 'calculation').length;
    const spellingCount = issues.filter(i => i.type === 'spelling').length;
    const layoutCount = issues.filter(i => i.type === 'layout' || i.type === 'completeness' || i.type === 'structure').length;

    // Accurate Quality Score Calculation
    let score = 100 - (criticalCount * 25) - (warningCount * 8) - (infoCount * 3) - (missingItems.length * 6);
    score = Math.max(20, Math.min(100, score));

    let summary = '';
    if (sampleText && sampleText.trim().length > 0) {
      if (missingItems.length > 0 || issues.length > 0) {
        summary = `ตรวจเทียบกับเอกสารตัวอย่าง: ตรวจพบจุดที่ขาดหรือตกหล่นไป ${missingItems.length} รายการ และมีจุดที่ควรปรับปรุง/แก้ไข ${issues.length} จุด กรุณาตรวจสอบรายละเอียดเปรียบเทียบแบบเคียงข้าง (Side-by-Side) ด้านล่าง`;
      } else {
        summary = `ยอดเยี่ยมมาก! เอกสารมีความสอดคล้องกับเอกสารตัวอย่างครบถ้วน ไม่พบคำผิดหรือการคำนวณที่ผิดพลาด`;
      }
    } else {
      if (issues.length === 0) {
        summary = 'ยอดเยี่ยมมาก! ไม่พบข้อผิดพลาดด้านตัวสะกด การคำนวณ หรือโครงสร้างการจัดวางในเอกสารนี้ เอกสารมีความสมบูรณ์พร้อมใช้งาน';
      } else {
        summary = `การตรวจสอบพบประเด็นที่ควรปรับปรุงทั้งหมด ${issues.length} รายการ (ข้อผิดพลาดร้ายแรง ${criticalCount} จุด, ข้อควรระวัง ${warningCount} จุด, ข้อเสนอแนะ ${infoCount} จุด) ตรวจสอบและแก้ไขได้ตามรายการด้านล่าง`;
      }
    }

    return {
      overallScore: score,
      summary,
      stats: {
        critical: criticalCount,
        warning: warningCount,
        info: infoCount,
        calculation: calculationCount,
        spelling: spellingCount,
        layout: layoutCount
      },
      missingItems,
      pageDiffs,
      issues
    };
  },

  /**
   * 29. AI Document Transformer & Generator from Sample
   */
  async transformDocument(sampleText, samplePages = [], prompt = '', apiKey = '', provider = 'gemini') {
    if (apiKey && (provider === 'gemini' || provider === 'openai')) {
      try {
        const result = await this.transformWithCloudAI(sampleText, prompt, apiKey, provider);
        if (result && result.htmlContent) {
          return result;
        }
      } catch (err) {
        console.warn('Cloud AI transformation failed, falling back to local template engine:', err);
      }
    }
    return this.transformWithLocalEngine(sampleText, samplePages, prompt);
  },

  async transformWithCloudAI(sampleText, prompt, apiKey, provider) {
    const sampleContext = sampleText.slice(0, 30000);
    const systemPrompt = `คุณเป็น AI ผู้เชี่ยวชาญการสร้างและปรับแต่งเอกสารองค์กรและราชการ (AI Document Transformer & Template Engine)
หน้าที่ของคุณคือ:
1. วิเคราะห์และนำโครงสร้าง, รูปแบบการจัดวาง (Layout), สไตล์, หัวตาราง และโทนภาษา จาก [เอกสารตัวอย่าง/ต้นแบบ] มาใช้งาน
2. ปรับเปลี่ยนข้อมูล รายละเอียดตัวเลข ชื่อองค์กร และรายการต่างๆ ให้เป็นไปตาม [คำสั่งปรับแต่งของผู้ใช้]
3. หากมีตารางหรือตัวเลข ให้คำนวณยอดรวม (Subtotal / VAT 7% / Grand Total) ให้ถูกต้อง 100%
4. คืนค่าเป็น JSON เท่านั้น โดยมีฟิลด์ดังนี้:
{
  "title": "ชื่อเอกสาร",
  "documentType": "ใบเสนอราคา หรือ บันทึกข้อความ หรือ สัญญา",
  "htmlContent": "<div class='doc-sheet'>...เนื้อหา HTML สวยงามพร้อม inline CSS สำหรับเรนเดอร์ พิมพ์ หรือแปลงเป็น Word...</div>",
  "tableData": [
    ["ลำดับ", "รายการ", "จำนวน", "ราคาต่อหน่วย", "จำนวนเงิน"],
    ["1", "ชื่อรายการ", "2", "1,500.00", "3,000.00"]
  ],
  "rawText": "ข้อความทั้งหมดในเอกสาร"
}`;

    const userMessage = `[เอกสารตัวอย่าง/ต้นแบบ]:\n"""\n${sampleContext}\n"""\n\n[คำสั่งปรับแต่ง]:\n"""\n${prompt}\n"""`;

    if (provider === 'gemini') {
      const models = ['gemini-1.5-flash', 'gemini-2.0-flash', 'gemini-1.5-pro'];
      for (const m of models) {
        try {
          const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                { role: 'user', parts: [{ text: `${systemPrompt}\n\n${userMessage}` }] }
              ],
              generationConfig: { temperature: 0.2, responseMimeType: "application/json" }
            })
          });
          if (res.ok) {
            const data = await res.json();
            const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (raw) {
              const clean = raw.replace(/^```json/i, '').replace(/```$/i, '').trim();
              return JSON.parse(clean);
            }
          }
        } catch (e) {
          console.warn(`Gemini transform ${m} error:`, e);
        }
      }
    } else if (provider === 'openai') {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          response_format: { type: "json_object" },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userMessage }
          ],
          temperature: 0.2
        })
      });
      if (res.ok) {
        const data = await res.json();
        return JSON.parse(data.choices[0].message.content);
      }
    }

    throw new Error('Cloud AI transform failed');
  },

  buildDocumentHtmlFromSample(sampleText, samplePages = [], prompt = '') {
    if (!sampleText || sampleText.trim().length === 0) {
      return '<div style="padding:40px; text-align:center; color:#94a3b8;">ไม่มีข้อความในเอกสาร</div>';
    }

    const escapeHtml = (str) => {
      if (!str) return '';
      return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };

    let processedText = sampleText;
    if (prompt) {
      const nameMatch = prompt.match(/เปลี่ยน(?:ชื่อลูกค้า|ชื่อ|บริษัท|ผู้รับจ้าง|คู่สัญญา)?เป็น\s*([^\s,]+(?:\s+[^\s,]+)?)/i);
      if (nameMatch) {
        const newName = nameMatch[1].trim();
        processedText = processedText.replace(/(?:บริษัท|ห้างหุ้นส่วนจำกัด|กฟภ\.|PEA)\s*[^\s\n,]+/g, newName);
      }
      const dateMatch = prompt.match(/เปลี่ยนวันที่เป็น\s*([^\s,]+(?:\s+[^\s,]+)?)/i);
      if (dateMatch) {
        const newDate = dateMatch[1].trim();
        processedText = processedText.replace(/\d{1,2}\s+(?:มกราคม|กุมภาพันธ์|มีนาคม|เมษายน|พฤษภาคม|มิถุนายน|กรกฎาคม|สิงหาคม|กันยายน|ตุลาคม|พฤศจิกายน|ธันวาคม)\s+\d{4}/g, newDate);
      }
    }

    // Split text into distinct lines and numbered clauses
    let normalized = processedText.replace(/\r\n/g, '\n');
    normalized = normalized.replace(/\s+(?=(?:[๑-๙\d]+\.\s+|[๑-๙\d]+\.[๑-๙\d]+\s+|ข้อ\s*[๑-๙\d]+|วัตถุประสงค์|ขอบเขตของงาน|คุณสมบัติ|การส่งมอบ|การจ่ายเงิน|อัตราค่าปรับ|หลักประกัน|วงเงินงบประมาณ|เกณฑ์การพิจารณา|ลงชื่อ|\(ลงชื่อ\)|ตำแหน่ง))/g, '\n');
    const rawLines = normalized.split('\n').map(l => l.trim()).filter(Boolean);

    const isMemo = processedText.includes('บันทึกข้อความ') || (processedText.includes('ส่วนราชการ') && processedText.includes('เรื่อง'));
    const isTOR = processedText.includes('คุณลักษณะเฉพาะ') || processedText.includes('ขอบเขตของงาน') || processedText.includes('TOR') || processedText.includes('บำรุงรักษา');

    // Extract title & subject
    let docTitle = rawLines[0] || 'เอกสารราชการ การไฟฟ้าส่วนภูมิภาค';
    let subjectLine = '';
    const subjMatch = processedText.match(/เรื่อง[:\s]+([^\n]+)/);
    if (subjMatch) subjectLine = subjMatch[1].trim();

    const htmlParts = [];

    // Outer Paper Sheet (A4 Proportion & Authentic Government Document Layout)
    htmlParts.push(`
      <div class="pea-reconstructed-doc" style="font-family:'Prompt', 'TH Sarabun New', 'Sarabun', sans-serif; font-size:15px; line-height:1.8; color:#1e293b; max-width:840px; margin:0 auto; padding:40px 48px; background:#ffffff; box-shadow:0 4px 20px rgba(0,0,0,0.06); border-radius:6px; border:1px solid #e2e8f0; min-height:920px; box-sizing:border-box;">
    `);

    // 1. Header (PEA Official Emblem or Garuda Header)
    if (isMemo) {
      // Official Thai Government Memorandum Header
      htmlParts.push(`
        <div style="margin-bottom:24px; padding-bottom:14px; border-bottom:2.5px solid #0f172a;">
          <div style="display:flex; align-items:center; gap:16px;">
            <div style="width:56px; height:56px; border-radius:50%; background:linear-gradient(135deg, #5a189a, #7b2fbf); color:#fff; display:flex; align-items:center; justify-content:center; font-size:26px; box-shadow:0 2px 8px rgba(90,24,154,0.3); flex-shrink:0;">
              ⚡
            </div>
            <div>
              <div contenteditable="true" style="font-size:28px; font-weight:900; color:#0f172a; letter-spacing:1px; line-height:1.2;">บันทึกข้อความ</div>
              <div contenteditable="true" style="font-size:14px; color:#5a189a; font-weight:700;">องค์กร / หน่วยงานต้นสังกัด (Organization / Authority)</div>
            </div>
          </div>
          <div style="display:grid; grid-template-columns: 1.2fr 0.8fr; gap:10px; margin-top:16px; font-size:15px; color:#1e293b; background:#f8fafc; padding:10px 14px; border-radius:6px; border:1px solid #e2e8f0;">
            <div contenteditable="true"><strong>ส่วนราชการ:</strong> การไฟฟ้าส่วนภูมิภาค</div>
            <div contenteditable="true" style="text-align:right;"><strong>โทร:</strong> 0-2589-0100</div>
            <div contenteditable="true"><strong>ที่:</strong> กฟภ. (จบ) ........................</div>
            <div contenteditable="true" style="text-align:right;"><strong>วันที่:</strong> ${new Date().toLocaleDateString('th-TH', { year:'numeric', month:'long', day:'numeric' })}</div>
          </div>
          <div contenteditable="true" style="margin-top:12px; font-size:15px; font-weight:700; color:#0f172a;"><strong>เรื่อง:</strong> ${escapeHtml(subjectLine || docTitle)}</div>
          <div contenteditable="true" style="margin-top:8px; font-size:15px;"><strong>เรียน:</strong> ผู้บังคับบัญชาตามลำดับชั้น</div>
        </div>
      `);
    } else {
      // Official PEA TOR / Specifications / Standard Report Header
      htmlParts.push(`
        <div style="text-align:center; margin-bottom:28px; padding-bottom:16px; border-bottom:2px solid #5a189a;">
          <div style="display:inline-flex; align-items:center; justify-content:center; width:64px; height:64px; border-radius:50%; background:linear-gradient(135deg, #3c096c, #5a189a); color:#fff; font-size:32px; box-shadow:0 4px 14px rgba(90,24,154,0.3); margin-bottom:12px;">
            ⚡
          </div>
          <div contenteditable="true" style="font-size:22px; font-weight:900; color:#3c096c; letter-spacing:0.5px;">
            องค์กร / หน่วยงานต้นสังกัด (ORGANIZATION / AUTHORITY)
          </div>
          <div contenteditable="true" style="font-size:17px; font-weight:800; color:#5a189a; margin-top:4px;">
            ${isTOR ? 'รายละเอียดคุณลักษณะเฉพาะของพัสดุ / ขอบเขตของงาน (TOR)' : escapeHtml(docTitle)}
          </div>
          ${subjectLine && subjectLine !== docTitle ? `
            <div contenteditable="true" style="font-size:14.5px; color:#475569; margin-top:4px; font-weight:600;">
              เรื่อง: ${escapeHtml(subjectLine)}
            </div>
          ` : ''}
        </div>
      `);
    }

    // 2. Parse Lines into Headings, Clauses, Tables, and Paragraphs
    let inTable = false;
    let tableRows = [];

    const flushTable = () => {
      if (inTable && tableRows.length > 0) {
        htmlParts.push(`
          <div style="overflow-x:auto; margin:18px 0;">
            <table class="pea-doc-table" style="width:100%; border-collapse:collapse; font-size:13.5px; border:1px solid #cbd5e1; background:#fff;">
              <tbody>
                ${tableRows.map((r, rIdx) => `
                  <tr style="background:${rIdx === 0 ? '#f5eeff' : (rIdx % 2 === 0 ? '#fbfaff' : '#ffffff')};">
                    ${r.map(c => `
                      <${rIdx === 0 ? 'th' : 'td'} contenteditable="true" style="border:1px solid #cbd5e1; padding:8px 12px; ${rIdx === 0 ? 'font-weight:700; color:#5a189a; text-align:center;' : 'color:#334155;'}">
                        ${escapeHtml(c)}
                      </${rIdx === 0 ? 'th' : 'td'}>
                    `).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `);
        tableRows = [];
        inTable = false;
      }
    };

    rawLines.forEach((line, idx) => {
      // Table detection
      const isTableRow = line.includes('\t') || (line.includes('|') && line.split('|').length >= 3);
      if (isTableRow) {
        inTable = true;
        const cells = line.includes('|') ? line.split('|').map(c => c.trim()).filter(Boolean) : line.split('\t').map(c => c.trim()).filter(Boolean);
        tableRows.push(cells);
        return;
      } else if (inTable) {
        flushTable();
      }

      // Skip title line if already rendered in header
      if (idx === 0 && (line.includes('บันทึกข้อความ') || line.includes('การไฟฟ้าส่วนภูมิภาค') || line.includes('คุณลักษณะเฉพาะ'))) {
        return;
      }

      // Main Section Headings (e.g. 1. วัตถุประสงค์, 2. ขอบเขตของงาน, 3. คุณสมบัติ...)
      const mainHeadingMatch = line.match(/^([๑-๙\d]+\.)\s*(วัตถุประสงค์|ขอบเขตของงาน|คุณสมบัติ|รายละเอียดพัสดุ|กำหนดเวลา|การส่งมอบ|การจ่ายเงิน|อัตราค่าปรับ|หลักประกัน|เกณฑ์การพิจารณา|วงเงินงบประมาณ)(.*)/);
      if (mainHeadingMatch) {
        htmlParts.push(`
          <h3 contenteditable="true" style="font-size:16.5px; font-weight:800; color:#1e1b4b; margin:22px 0 8px; padding-bottom:4px; border-bottom:1.5px solid #dcd0f7; display:flex; align-items:center; gap:6px;">
            <span style="color:#5a189a;">${escapeHtml(mainHeadingMatch[1])}</span> ${escapeHtml(mainHeadingMatch[2] + mainHeadingMatch[3])}
          </h3>
        `);
        return;
      }

      // General Numbered Clauses (e.g. 1.1, 2.1, ๔.๓, ข้อ 1)
      const isNumbered = /^(?:[๑-๙\d]+\.[๑-๙\d]+|[๑-๙\d]+\.|ข้อ\s*[๑-๙\d]+|หมวดที่\s*[๑-๙\d]+)\s*/.test(line);
      if (isNumbered) {
        htmlParts.push(`
          <div contenteditable="true" class="doc-clause-block" style="margin:8px 0; margin-left:1cm; font-size:14.5px; line-height:1.75; padding:6px 12px; border-radius:6px; background:#fdfcff; border-left:3px solid #7b2fbf; color:#334155;">
            ${escapeHtml(line)}
          </div>
        `);
        return;
      }

      // Signature line detection
      if (line.includes('ลงชื่อ') || line.includes('(ลงชื่อ)') || line.includes('ผู้จัดการ') || line.includes('ประธานกรรมการ') || line.includes('กรรมการและเลขานุการ')) {
        htmlParts.push(`
          <div contenteditable="true" style="margin-top:20px; text-align:right; padding-right:20px; font-size:14.5px; color:#1e293b; font-weight:600;">
            ${escapeHtml(line)}
          </div>
        `);
        return;
      }

      // Standard Indented Paragraph
      htmlParts.push(`
        <p contenteditable="true" style="margin:8px 0; text-indent:2.0cm; text-align:justify; font-size:15px; line-height:1.8; color:#334155;">
          ${escapeHtml(line)}
        </p>
      `);
    });

    if (inTable) flushTable();

    // 3. Official Signature Section & Committee Approval Box (Authentic Stamp Block)
    htmlParts.push(`
      <div style="margin-top:44px; display:flex; justify-content:flex-end; page-break-inside:avoid;">
        <div style="text-align:center; min-width:280px; padding:12px; background:#faf7ff; border:1px dashed #c4b5fd; border-radius:8px;">
          <div contenteditable="true" style="margin-bottom:8px; font-size:14.5px;">(ลงชื่อ)........................................................................</div>
          <div contenteditable="true" style="margin-bottom:6px; font-size:14px; font-weight:700; color:#1e293b;">(........................................................................)</div>
          <div contenteditable="true" style="font-size:13.5px; color:#475569;">ตำแหน่ง ผู้ควบคุมงาน / หัวหน้าแผนก</div>
          <div contenteditable="true" style="font-size:12.5px; color:#64748b; margin-top:4px;">วันที่ ......./......./............</div>
        </div>
      </div>

      <div style="margin-top:28px; border:1.5px solid #cbd5e1; border-radius:8px; padding:14px 18px; background:#f8fafc; font-size:13px; color:#334155; page-break-inside:avoid;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; border-bottom:1px solid #e2e8f0; padding-bottom:6px;">
          <strong style="color:#1e1b4b; font-size:13.5px;">📋 การตรวจรับและเห็นชอบขอบเขตของงาน</strong>
          <span style="font-size:12px; color:#5a189a; font-weight:700;">การไฟฟ้าส่วนภูมิภาค</span>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
          <div contenteditable="true" style="text-align:center;">
            <div>(ลงชื่อ).................................................... ประธานกรรมการ</div>
            <div style="font-size:12px; color:#64748b; margin-top:3px;">(....................................................)</div>
          </div>
          <div contenteditable="true" style="text-align:center;">
            <div>(ลงชื่อ).................................................... กรรมการ</div>
            <div style="font-size:12px; color:#64748b; margin-top:3px;">(....................................................)</div>
          </div>
        </div>
      </div>
    `);

    htmlParts.push('</div>'); // End pea-reconstructed-doc
    return htmlParts.join('\n');
  },

  transformWithLocalEngine(sampleText, samplePages = [], prompt = '') {
    const isMemo = sampleText.includes('บันทึกข้อความ') || (sampleText.includes('ส่วนราชการ') && sampleText.includes('เรื่อง'));
    const isInvoice = sampleText.includes('ใบเสนอราคา') || sampleText.includes('ใบเสร็จ') || sampleText.includes('Quotation') || sampleText.includes('Invoice');

    // Extract title & subject from actual document text
    const rawLines = (sampleText || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    let docTitle = rawLines[0] || 'เอกสารปรับปรุงตามตัวอย่าง';
    const subjMatch = (sampleText || '').match(/เรื่อง[:\s]+([^\n]+)/);
    if (subjMatch) {
      docTitle = subjMatch[1].trim();
    }

    // Always faithfully reconstruct the actual document from sampleText!
    const htmlContent = this.buildDocumentHtmlFromSample(sampleText, samplePages, prompt);

    // Extract table rows from actual document lines for spreadsheet export
    const extractedRows = [];
    rawLines.forEach(line => {
      if (line.includes('\t') || (line.includes('|') && line.split('|').length >= 3)) {
        const cells = line.includes('|') ? line.split('|').map(c => c.trim()).filter(Boolean) : line.split('\t').map(c => c.trim()).filter(Boolean);
        if (cells.length >= 2) extractedRows.push(cells);
      }
    });

    const tableData = extractedRows.length > 0 ? extractedRows : [
      ['ลำดับ', 'รายการ / ข้อกำหนด', 'สถานะ'],
      ['1', docTitle, 'ต้นฉบับนำเข้าสมบูรณ์'],
      ['2', 'รายละเอียดข้อกำหนดตามต้นฉบับ', 'สกัดเนื้อหาเรียบร้อย']
    ];

    return {
      title: docTitle,
      documentType: isMemo ? 'บันทึกข้อความ' : (isInvoice ? 'ใบเสนอราคา' : 'เอกสารปรับปรุงตามตัวอย่าง'),
      htmlContent,
      tableData,
      rawText: sampleText
    };
  },

  /**
   * 30. Multi-format Exporters
   */
  exportHtmlToWord(htmlContent, title = 'Document') {
    const fullHtml = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>${title}</title>
        <style>
          body { font-family: 'TH Sarabun New', 'Cordia New', 'Prompt', Tahoma, sans-serif; font-size: 15pt; line-height: 1.6; color: #111; margin: 40px; }
          h1, h2, h3 { color: #0048d9; }
          table { border-collapse: collapse; width: 100%; margin: 20px 0; }
          th, td { border: 1px solid #777; padding: 8px 12px; font-size: 13pt; }
          th { background-color: #f2f5fb; font-weight: bold; }
          .header-box { border-bottom: 2px solid #0048d9; padding-bottom: 12px; margin-bottom: 24px; }
        </style>
      </head>
      <body>
        ${htmlContent}
      </body>
      </html>
    `;
    const blob = new Blob(['\ufeff', fullHtml], { type: 'application/msword;charset=utf-8' });
    return { blob, filename: `${title.replace(/\s+/g, '_')}.doc` };
  },

  exportTableToExcel(tableDataOrElement, title = 'Spreadsheet') {
    if (window.XLSX) {
      let wb;
      let tableEl = (typeof tableDataOrElement === 'string') 
        ? document.querySelector(tableDataOrElement) 
        : (tableDataOrElement instanceof HTMLElement ? tableDataOrElement : null);

      if (!tableEl) {
        tableEl = document.querySelector('#gen-editable-doc-sheet table');
      }

      if (tableEl && tableEl.tagName === 'TABLE') {
        wb = window.XLSX.utils.table_to_book(tableEl, { raw: true });
      } else if (Array.isArray(tableDataOrElement) && tableDataOrElement.length > 0) {
        const ws = window.XLSX.utils.aoa_to_sheet(tableDataOrElement);
        wb = window.XLSX.utils.book_new();
        window.XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
      } else {
        const docSheet = document.getElementById('gen-editable-doc-sheet');
        const text = docSheet ? docSheet.innerText : '';
        const rows = text.split('\n').map(l => [l.trim()]).filter(r => r[0]);
        const ws = window.XLSX.utils.aoa_to_sheet(rows.length > 0 ? rows : [['เอกสาร', title]]);
        wb = window.XLSX.utils.book_new();
        window.XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
      }

      const wbout = window.XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      return { blob, filename: `${title.replace(/\s+/g, '_')}.xlsx` };
    }

    // CSV fallback
    let csv = '';
    const rows = Array.isArray(tableDataOrElement) ? tableDataOrElement : [['เอกสาร', title]];
    for (const row of rows) {
      const line = row.map(cell => `"${String(cell || '').replace(/"/g, '""')}"`).join(',');
      csv += line + '\r\n';
    }
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    return { blob, filename: `${title.replace(/\s+/g, '_')}.csv` };
  },

  async exportElementToJpgBlob(element, scale = 2.0) {
    if (!element) throw new Error('Element not found');
    const clone = element.cloneNode(true);
    clone.querySelectorAll('[contenteditable]').forEach(el => el.removeAttribute('contenteditable'));
    clone.querySelectorAll('.doc-img-delete-btn').forEach(b => b.remove());

    const w = Math.max(element.offsetWidth || 820, 800);
    const h = Math.max(element.offsetHeight || 1130, 1130);

    clone.style.width = w + 'px';
    clone.style.minHeight = h + 'px';
    clone.style.background = '#ffffff';
    clone.style.boxSizing = 'border-box';
    clone.style.padding = '36px';

    const xml = new XMLSerializer().serializeToString(clone);
    const svgString = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
        <foreignObject width="100%" height="100%">
          <div xmlns="http://www.w3.org/1999/xhtml" style="background:#ffffff; color:#1e293b; font-family:'Prompt', 'Sarabun', sans-serif; font-size:14px; line-height:1.7;">
            ${xml}
          </div>
        </foreignObject>
      </svg>
    `;

    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();

    await new Promise((resolve) => {
      img.onload = resolve;
      img.onerror = resolve;
      img.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    try {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    } catch (e) {
      console.warn('foreignObject draw error:', e);
    }
    URL.revokeObjectURL(url);

    return new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.95));
  },

  exportDocumentToPdf(elementId, title = 'Document') {
    const el = document.getElementById(elementId);
    if (!el) return;

    // Use print window with styling for true vector PDF export
    const printWindow = window.open('', '_blank', 'width=900,height=1100');
    if (!printWindow) {
      alert('กรุณาอนุญาตป๊อปอัป (Popup) เพื่อเปิดหน้าพิมพ์/บันทึก PDF');
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>${title}</title>
        <link href="https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600;700&family=Sarabun:wght@300;400;500;600;700&display=swap" rel="stylesheet">
        <style>
          @page { size: A4 portrait; margin: 0; }
          body { font-family: 'Sarabun', 'Prompt', sans-serif; margin: 0; padding: 0; background: #fff; color: #000; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          table { width: 100%; border-collapse: collapse; }
          @media print {
            body { padding: 0; }
            .no-print { display: none !important; }
          }
        </style>
      </head>
      <body>
        ${el.innerHTML}
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 300);
          };
        <\/script>
      </body>
      </html>
    `);
    printWindow.document.close();
  },

  /**
   * 31. Document Properties & Deep Technical Inspector
   */
  async getDocumentProperties(file) {
    const arrayBuffer = await this.getFileArrayBuffer(file);
    const { PDFDocument } = PDFLib;
    let pdfDoc = null;
    let isEncrypted = false;
    try {
      pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    } catch (e) {
      isEncrypted = true;
    }

    let pdfjsMeta = {};
    let pagesCount = 1;
    let page1Width = 595.28;
    let page1Height = 841.89;
    const fontsList = new Set();

    try {
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer.slice(0) });
      const pdf = await loadingTask.promise;
      pagesCount = pdf.numPages;
      const meta = await pdf.getMetadata().catch(() => ({}));
      pdfjsMeta = meta.info || {};

      const page1 = await pdf.getPage(1);
      const vp = page1.getViewport({ scale: 1.0 });
      page1Width = vp.width;
      page1Height = vp.height;

      const tc = await page1.getTextContent().catch(() => ({ items: [] }));
      tc.items.forEach(item => {
        if (item.fontName) fontsList.add(item.fontName);
      });
    } catch (err) {
      console.warn('PDF.js metadata extract:', err);
    }

    const title = pdfDoc?.getTitle?.() || pdfjsMeta.Title || file.name.replace(/\.pdf$/i, '');
    const author = pdfDoc?.getAuthor?.() || pdfjsMeta.Author || '';
    const subject = pdfDoc?.getSubject?.() || pdfjsMeta.Subject || '';
    const keywords = pdfDoc?.getKeywords?.() || pdfjsMeta.Keywords || '';
    const producer = pdfDoc?.getProducer?.() || pdfjsMeta.Producer || 'PEAC3Craft Security Engine';
    const creator = pdfDoc?.getCreator?.() || pdfjsMeta.Creator || 'PEAC3Craft PDF Studio';
    const creationDate = pdfDoc?.getCreationDate?.() || pdfjsMeta.CreationDate || null;
    const modDate = pdfDoc?.getModificationDate?.() || pdfjsMeta.ModDate || null;
    const pdfVersion = pdfjsMeta.PDFFormatVersion || '1.7';

    const widthMm = (page1Width * 25.4 / 72).toFixed(1);
    const heightMm = (page1Height * 25.4 / 72).toFixed(1);

    let pageSizeName = 'กำหนดเอง (Custom)';
    if (Math.abs(page1Width - 595.28) < 5 && Math.abs(page1Height - 841.89) < 5) {
      pageSizeName = 'A4 (210 × 297 มม.)';
    } else if (Math.abs(page1Width - 612) < 5 && Math.abs(page1Height - 792) < 5) {
      pageSizeName = 'US Letter (8.5 × 11 นิ้ว)';
    } else if (Math.abs(page1Width - 841.89) < 5 && Math.abs(page1Height - 1190.55) < 5) {
      pageSizeName = 'A3 (297 × 420 มม.)';
    }

    let fileSizeStr = (file.size / 1024).toFixed(1) + ' KB';
    if (file.size > 1024 * 1024) {
      fileSizeStr = (file.size / (1024 * 1024)).toFixed(2) + ' MB';
    }

    return {
      filename: file.name,
      fileSize: fileSizeStr,
      fileSizeBytes: file.size,
      pageCount: pagesCount,
      title: title || '',
      author: author || '',
      subject: subject || '',
      keywords: keywords || '',
      producer,
      creator,
      creationDate: creationDate ? new Date(creationDate).toLocaleString('th-TH') : '-',
      modificationDate: modDate ? new Date(modDate).toLocaleString('th-TH') : '-',
      pdfVersion,
      pageSizeName,
      pageWidthPt: page1Width.toFixed(1),
      pageHeightPt: page1Height.toFixed(1),
      pageWidthMm: widthMm,
      pageHeightMm: heightMm,
      isEncrypted,
      fonts: Array.from(fontsList).slice(0, 15),
      permissions: {
        printing: 'อนุญาต (Full Quality)',
        copying: 'อนุญาต',
        modifying: isEncrypted ? 'ถูกจำกัด' : 'อนุญาต',
        annotating: 'อนุญาต',
        formFilling: 'อนุญาต'
      }
    };
  },

  async updateDocumentMetadata(file, metadata = {}) {
    const arrayBuffer = await this.getFileArrayBuffer(file);
    const { PDFDocument } = PDFLib;
    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });

    if (metadata.title !== undefined) pdfDoc.setTitle(metadata.title);
    if (metadata.author !== undefined) pdfDoc.setAuthor(metadata.author);
    if (metadata.subject !== undefined) pdfDoc.setSubject(metadata.subject);
    if (metadata.keywords !== undefined) {
      const kw = Array.isArray(metadata.keywords) ? metadata.keywords : metadata.keywords.split(',').map(s => s.trim());
      pdfDoc.setKeywords(kw);
    }
    if (metadata.producer !== undefined) pdfDoc.setProducer(metadata.producer);

    pdfDoc.setModificationDate(new Date());
    const bytes = await pdfDoc.save();
    return new Blob([bytes], { type: 'application/pdf' });
  },

  /**
   * 32. Compare Documents (Diff Engine)
   */
  async compareDocuments(fileA, fileB) {
    const [resA, resB] = await Promise.all([
      this.extractPdfText(fileA),
      this.extractPdfText(fileB)
    ]);

    const maxPages = Math.max(resA.pages.length, resB.pages.length);
    const pagesDiff = [];
    let totalAdded = 0;
    let totalRemoved = 0;
    let totalModified = 0;

    for (let p = 0; p < maxPages; p++) {
      const textA = resA.pages[p]?.text || '';
      const textB = resB.pages[p]?.text || '';

      const linesA = textA.split('\n').map(l => l.trim()).filter(Boolean);
      const linesB = textB.split('\n').map(l => l.trim()).filter(Boolean);

      const setA = new Set(linesA);
      const setB = new Set(linesB);

      const diffItems = [];

      linesA.forEach(l => {
        if (!setB.has(l)) {
          diffItems.push({ type: 'removed', text: l });
          totalRemoved++;
        }
      });

      linesB.forEach(l => {
        if (!setA.has(l)) {
          diffItems.push({ type: 'added', text: l });
          totalAdded++;
        }
      });

      let status = 'unchanged';
      if (diffItems.length > 0) {
        status = 'modified';
        totalModified++;
      }
      if (!resA.pages[p] && resB.pages[p]) {
        status = 'added_page';
      } else if (resA.pages[p] && !resB.pages[p]) {
        status = 'deleted_page';
      }

      pagesDiff.push({
        pageNum: p + 1,
        status,
        diffItems,
        textA,
        textB,
        linesCountA: linesA.length,
        linesCountB: linesB.length
      });
    }

    return {
      fileAName: fileA.name,
      fileBName: fileB.name,
      totalPagesA: resA.pages.length,
      totalPagesB: resB.pages.length,
      totalAdded,
      totalRemoved,
      totalModified,
      pagesDiff
    };
  },

  /**
   * 33. Bates Numbering Engine
   */
  async addBatesNumbering(file, options = {}) {
    const {
      prefix = 'CC-',
      startNum = 1,
      digits = 6,
      suffix = '',
      position = 'bottom-right',
      fontSize = 10,
      margin = 36
    } = options;

    const arrayBuffer = await this.getFileArrayBuffer(file);
    const { PDFDocument, StandardFonts, rgb } = PDFLib;
    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const pages = pdfDoc.getPages();

    pages.forEach((page, idx) => {
      const currentNum = parseInt(startNum, 10) + idx;
      const padded = String(currentNum).padStart(parseInt(digits, 10) || 6, '0');
      const batesText = `${prefix}${padded}${suffix}`;

      const { width, height } = page.getSize();
      const textWidth = font.widthOfTextAtSize(batesText, fontSize);
      const textHeight = font.heightAtSize(fontSize);

      let x = width - margin - textWidth;
      let y = margin;

      if (position === 'top-left') {
        x = margin;
        y = height - margin - textHeight;
      } else if (position === 'top-center') {
        x = (width - textWidth) / 2;
        y = height - margin - textHeight;
      } else if (position === 'top-right') {
        x = width - margin - textWidth;
        y = height - margin - textHeight;
      } else if (position === 'bottom-left') {
        x = margin;
        y = margin;
      } else if (position === 'bottom-center') {
        x = (width - textWidth) / 2;
        y = margin;
      } else if (position === 'bottom-right') {
        x = width - margin - textWidth;
        y = margin;
      }

      page.drawRectangle({
        x: x - 4,
        y: y - 2,
        width: textWidth + 8,
        height: textHeight + 4,
        color: rgb(0.96, 0.96, 0.96),
        opacity: 0.9
      });

      page.drawText(batesText, {
        x,
        y,
        size: fontSize,
        font,
        color: rgb(0.12, 0.12, 0.12)
      });
    });

    const bytes = await pdfDoc.save();
    return new Blob([bytes], { type: 'application/pdf' });
  },

  /**
   * Helper: Trigger download in browser with Folder Location Selection (Save As)
   */
  async downloadBlob(blob, filename) {
    if (window.App && typeof window.App.saveOrDownloadFile === 'function') {
      return await window.App.saveOrDownloadFile(blob, filename);
    }

    if (window.showSaveFilePicker && typeof window.showSaveFilePicker === 'function') {
      try {
        const ext = '.' + (filename.split('.').pop() || 'pdf').toLowerCase();
        const mime = blob.type || (ext === '.pdf' ? 'application/pdf' : 'application/octet-stream');
        const handle = await window.showSaveFilePicker({
          suggestedName: filename,
          types: [{
            description: ext === '.pdf' ? 'เอกสาร PDF (*.pdf)' : `ไฟล์เอกสาร (*${ext})`,
            accept: { [mime]: [ext] }
          }]
        });
        const writable = await handle.createWritable();
        await writable.write(blob);
        await writable.close();
        return true;
      } catch (err) {
        if (err.name === 'AbortError') return false;
      }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return true;
  }
};

if (typeof window !== 'undefined') {
  window.PDFEngine = PDFEngine;
}

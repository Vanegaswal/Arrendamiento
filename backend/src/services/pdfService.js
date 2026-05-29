const PDFDocument = require('pdfkit');
const path = require('path');
const fs = require('fs');

const FIRMA_PATH = path.join(__dirname, '../assets/firma.png');

const ARRENDADORA = 'Albi Beatris Vanegas Tejada';
const PRIMARY = '#1a73e8';
const DARK = '#202124';
const GRAY = '#5f6368';
const LIGHT_BG = '#f8f9fa';
const SUCCESS = '#34a853';

const formatMoney = (amount) =>
  `$${Number(amount).toLocaleString('es-ES', { minimumFractionDigits: 2 })}`;

const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' });

const hexToRgb = (hex) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return [r, g, b];
};

const generatePDF = (comprobante, inquilino) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    const chunks = [];
    doc.on('data', chunk => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const pageW = doc.page.width;
    const margin = 50;
    const contentW = pageW - margin * 2;

    // ── Header azul ──────────────────────────────────────────────
    doc.rect(0, 0, pageW, 100).fill(PRIMARY);

    doc.fillColor('#ffffff').fontSize(22).font('Helvetica-Bold')
      .text('COMPROBANTE DE PAGO', margin, 28, { align: 'center' });

    doc.fontSize(11).font('Helvetica')
      .text('Arrendamiento de Vivienda', margin, 56, { align: 'center' });

    const receiptNum = `Recibo #${String(comprobante.id).padStart(4, '0')}`;
    doc.fontSize(10).text(receiptNum, margin, 74, { align: 'center' });

    // ── Sello PAGADO ─────────────────────────────────────────────
    doc.save();
    doc.rotate(-15, { origin: [pageW - 80, 70] });
    doc.rect(pageW - 130, 40, 90, 30).lineWidth(2.5).strokeColor(SUCCESS).stroke();
    doc.fillColor(SUCCESS).fontSize(14).font('Helvetica-Bold')
      .text('PAGADO', pageW - 128, 47);
    doc.restore();

    let y = 120;

    // ── Datos inquilino ───────────────────────────────────────────
    doc.rect(margin, y, contentW, 110).fill(LIGHT_BG).stroke('#e8eaed');

    doc.fillColor(PRIMARY).fontSize(10).font('Helvetica-Bold')
      .text('DATOS DEL INQUILINO', margin + 14, y + 12);

    y += 30;
    const col1 = margin + 14;
    const col2 = margin + contentW / 2;

    const field = (label, value, x, cy) => {
      doc.fillColor(GRAY).fontSize(8).font('Helvetica').text(label, x, cy);
      doc.fillColor(DARK).fontSize(10).font('Helvetica-Bold').text(value, x, cy + 12);
    };

    field('Nombre completo', `${inquilino.nombre} ${inquilino.apellido}`, col1, y);
    field('Correo electrónico', inquilino.email, col2, y);
    y += 40;
    field('Propiedad', inquilino.propiedad, col1, y);
    field('Teléfono', inquilino.telefono || '—', col2, y);

    y += 50;

    // ── Detalles del pago ─────────────────────────────────────────
    doc.fillColor(PRIMARY).fontSize(10).font('Helvetica-Bold')
      .text('DETALLES DEL PAGO', margin, y);
    y += 16;
    doc.moveTo(margin, y).lineTo(margin + contentW, y).lineWidth(1).strokeColor('#e8eaed').stroke();
    y += 10;

    const row = (label, value, highlight = false) => {
      if (highlight) {
        doc.rect(margin, y - 4, contentW, 26).fill('#e8f0fe');
      }
      doc.fillColor(GRAY).fontSize(9).font('Helvetica').text(label, col1, y);
      doc.fillColor(highlight ? PRIMARY : DARK)
        .fontSize(highlight ? 13 : 10)
        .font(highlight ? 'Helvetica-Bold' : 'Helvetica')
        .text(value, col2, y - (highlight ? 1 : 0), { align: 'left' });
      doc.moveTo(margin, y + 18).lineTo(margin + contentW, y + 18).lineWidth(0.5).strokeColor('#f0f0f0').stroke();
      y += 28;
    };

    row('Periodo correspondiente', comprobante.periodo);
    row('Fecha de pago', formatDate(comprobante.fecha_pago));
    row('Método de pago', comprobante.metodo_pago);
    if (comprobante.referencia) row('Referencia bancaria', comprobante.referencia);
    if (comprobante.notas) row('Notas', comprobante.notas);
    row('TOTAL PAGADO', formatMoney(comprobante.monto), true);

    y += 10;

    // ── Validado por ──────────────────────────────────────────────
    const boxH = 110;
    doc.rect(margin, y, contentW, boxH).fill('#fff8e1');
    doc.rect(margin, y, 4, boxH).fill('#f9ab00');

    doc.fillColor('#795548').fontSize(9).font('Helvetica')
      .text('VALIDADO Y AUTORIZADO POR', margin + 16, y + 12);

    doc.fillColor(DARK).fontSize(12).font('Helvetica-Bold')
      .text(ARRENDADORA, margin + 16, y + 26);

    doc.fillColor(GRAY).fontSize(9).font('Helvetica')
      .text('Arrendadora Apoderada', margin + 16, y + 42);

    // Firma
    const sigX = margin + contentW - 175;
    const sigImgW = 62;
    const sigImgH = 32;
    const lineY = y + 93;

    if (fs.existsSync(FIRMA_PATH)) {
      doc.image(FIRMA_PATH, sigX + (155 - sigImgW) / 2, lineY - sigImgH, { width: sigImgW, height: sigImgH });
    }

    // Línea bajo la firma
    doc.moveTo(sigX, lineY).lineTo(sigX + 155, lineY).lineWidth(1).strokeColor(DARK).stroke();
    doc.fillColor(GRAY).fontSize(8)
      .text('Firma autorizada', sigX + 35, lineY + 4);

    y += boxH + 16;

    // ── Footer ────────────────────────────────────────────────────
    doc.rect(0, y + 10, pageW, 60).fill('#f1f3f4');

    doc.fillColor(GRAY).fontSize(8).font('Helvetica')
      .text(
        `Este documento es un comprobante oficial de pago de arrendamiento.\nGenerado el ${formatDate(new Date().toISOString())} · Sistema de Arrendamiento`,
        margin, y + 22,
        { align: 'center', width: contentW }
      );

    doc.end();
  });
};

module.exports = { generatePDF };

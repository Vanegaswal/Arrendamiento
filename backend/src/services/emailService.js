const transporter = require('../config/email');
const { generatePDF } = require('./pdfService');
require('dotenv').config();

const ARRENDADORA = 'Albi Beatris Vanegas Tejada';

const buildReceiptHTML = (comprobante, inquilino) => `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <style>
    body { font-family: Arial, sans-serif; background: #f4f4f4; padding: 20px; margin: 0; }
    .container { max-width: 600px; margin: auto; background: #fff; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,.12); }
    .header { background: linear-gradient(135deg, #1a73e8, #0d47a1); color: #fff; padding: 28px 32px; position: relative; }
    .header h1 { margin: 0; font-size: 22px; letter-spacing: .5px; }
    .header p { margin: 6px 0 0; font-size: 13px; opacity: .85; }
    .badge-pagado { position: absolute; top: 20px; right: 28px; border: 2.5px solid #34a853; color: #34a853; background: rgba(255,255,255,.15); padding: 4px 14px; border-radius: 20px; font-size: 13px; font-weight: 700; letter-spacing: 1px; transform: rotate(-8deg); }
    .body { padding: 28px 32px; }
    .section-title { font-size: 11px; font-weight: 700; color: #1a73e8; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 10px; }
    .info-box { background: #f8f9fa; border-radius: 8px; padding: 14px 16px; margin-bottom: 20px; }
    .row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f0f0f0; }
    .row:last-child { border-bottom: none; }
    .label { color: #5f6368; font-size: 13px; }
    .value { font-weight: 600; font-size: 13px; color: #202124; }
    .total { background: #e8f0fe; border-radius: 8px; padding: 16px 20px; margin: 16px 0; display: flex; justify-content: space-between; align-items: center; }
    .total .label { font-size: 15px; color: #1a73e8; font-weight: 700; }
    .total .value { font-size: 24px; color: #1a73e8; font-weight: 700; }
    .validated-box { background: #fff8e1; border-left: 4px solid #f9ab00; border-radius: 0 8px 8px 0; padding: 14px 18px; margin: 20px 0 0; }
    .validated-title { font-size: 10px; font-weight: 700; color: #795548; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px; }
    .validated-name { font-size: 15px; font-weight: 700; color: #202124; margin-bottom: 2px; }
    .validated-role { font-size: 12px; color: #5f6368; }
    .pdf-note { background: #e8f0fe; border-radius: 8px; padding: 12px 16px; margin-top: 16px; font-size: 12px; color: #1558b0; text-align: center; }
    .footer { background: #f9f9f9; padding: 16px 32px; font-size: 11px; color: #9aa0a6; text-align: center; border-top: 1px solid #f0f0f0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Comprobante de Pago</h1>
      <p>Arrendamiento de Vivienda &bull; Recibo #${String(comprobante.id).padStart(4, '0')}</p>
      <div class="badge-pagado">PAGADO</div>
    </div>
    <div class="body">

      <p class="section-title">Datos del inquilino</p>
      <div class="info-box">
        <div class="row"><span class="label">Nombre</span><span class="value">${inquilino.nombre} ${inquilino.apellido}</span></div>
        <div class="row"><span class="label">Propiedad</span><span class="value">${inquilino.propiedad}</span></div>
        <div class="row"><span class="label">Correo</span><span class="value">${inquilino.email}</span></div>
      </div>

      <p class="section-title">Detalles del pago</p>
      <div class="row"><span class="label">Periodo correspondiente</span><span class="value">${comprobante.periodo}</span></div>
      <div class="row"><span class="label">Fecha de pago</span><span class="value">${new Date(comprobante.fecha_pago).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}</span></div>
      <div class="row"><span class="label">Método de pago</span><span class="value">${comprobante.metodo_pago}</span></div>
      ${comprobante.referencia ? `<div class="row"><span class="label">Referencia bancaria</span><span class="value" style="font-family:monospace">${comprobante.referencia}</span></div>` : ''}
      ${comprobante.notas ? `<div class="row"><span class="label">Notas</span><span class="value">${comprobante.notas}</span></div>` : ''}

      <div class="total">
        <span class="label">Total pagado</span>
        <span class="value">$${Number(comprobante.monto).toLocaleString('es-ES', { minimumFractionDigits: 2 })}</span>
      </div>

      <div class="validated-box">
        <div class="validated-title">Validado y autorizado por</div>
        <div class="validated-name">${ARRENDADORA}</div>
        <div class="validated-role">Arrendadora Apoderada</div>
      </div>

      <div class="pdf-note">
        &#x1F4CE; Se adjunta el comprobante en formato <strong>PDF</strong> para que puedas descargarlo y guardarlo.
      </div>

    </div>
    <div class="footer">
      Este correo es un comprobante oficial de pago de arrendamiento.<br/>
      Generado el ${new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}
    </div>
  </div>
</body>
</html>
`;

const sendReceipt = async (comprobante, inquilino) => {
  const pdfBuffer = await generatePDF(comprobante, inquilino);
  const filename = `Comprobante_${String(comprobante.id).padStart(4, '0')}_${inquilino.apellido}_${comprobante.periodo.replace(/\s/g, '_')}.pdf`;

  await transporter.sendMail({
    from: `"Arrendadora ${ARRENDADORA}" <${process.env.EMAIL_FROM}>`,
    to: inquilino.email,
    subject: `Comprobante de pago - ${comprobante.periodo} | ${inquilino.propiedad}`,
    html: buildReceiptHTML(comprobante, inquilino),
    attachments: [
      {
        filename,
        content: pdfBuffer,
        contentType: 'application/pdf',
      },
    ],
  });
};

module.exports = { sendReceipt };

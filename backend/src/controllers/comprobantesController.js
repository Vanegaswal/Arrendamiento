const pool = require('../config/database');
const { sendReceipt } = require('../services/emailService');

const getAll = async (req, res) => {
  const [rows] = await pool.query(`
    SELECT c.*, i.nombre, i.apellido, i.propiedad, i.email
    FROM comprobantes c
    JOIN inquilinos i ON c.inquilino_id = i.id
    ORDER BY c.fecha_pago DESC
  `);
  res.json(rows);
};

const getByInquilino = async (req, res) => {
  const [rows] = await pool.query(
    `SELECT c.*, i.nombre, i.apellido, i.propiedad, i.email
     FROM comprobantes c
     JOIN inquilinos i ON c.inquilino_id = i.id
     WHERE c.inquilino_id = ?
     ORDER BY c.fecha_pago DESC`,
    [req.params.inquilinoId]
  );
  res.json(rows);
};

const getById = async (req, res) => {
  const [rows] = await pool.query(
    `SELECT c.*, i.nombre, i.apellido, i.propiedad, i.email, i.telefono
     FROM comprobantes c
     JOIN inquilinos i ON c.inquilino_id = i.id
     WHERE c.id = ?`,
    [req.params.id]
  );
  if (!rows.length) return res.status(404).json({ message: 'Comprobante no encontrado' });
  res.json(rows[0]);
};

const create = async (req, res) => {
  const { inquilino_id, monto, fecha_pago, periodo, metodo_pago, referencia, notas } = req.body;
  const [result] = await pool.query(
    'INSERT INTO comprobantes (inquilino_id, monto, fecha_pago, periodo, metodo_pago, referencia, notas) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [inquilino_id, monto, fecha_pago, periodo, metodo_pago, referencia || null, notas || null]
  );
  res.status(201).json({ id: result.insertId, message: 'Comprobante creado' });
};

const enviarCorreo = async (req, res) => {
  const [rows] = await pool.query(
    `SELECT c.*, i.nombre, i.apellido, i.propiedad, i.email
     FROM comprobantes c
     JOIN inquilinos i ON c.inquilino_id = i.id
     WHERE c.id = ?`,
    [req.params.id]
  );
  if (!rows.length) return res.status(404).json({ message: 'Comprobante no encontrado' });

  const row = rows[0];
  const comprobante = { id: row.id, monto: row.monto, fecha_pago: row.fecha_pago, periodo: row.periodo, metodo_pago: row.metodo_pago, referencia: row.referencia, notas: row.notas };
  const inquilino = { nombre: row.nombre, apellido: row.apellido, propiedad: row.propiedad, email: row.email };

  await sendReceipt(comprobante, inquilino);

  await pool.query('UPDATE comprobantes SET correo_enviado = TRUE WHERE id = ?', [req.params.id]);

  res.json({ message: `Comprobante enviado a ${inquilino.email}` });
};

const remove = async (req, res) => {
  await pool.query('DELETE FROM comprobantes WHERE id = ?', [req.params.id]);
  res.json({ message: 'Comprobante eliminado' });
};

module.exports = { getAll, getByInquilino, getById, create, enviarCorreo, remove };

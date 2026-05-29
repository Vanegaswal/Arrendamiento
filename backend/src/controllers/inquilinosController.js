const pool = require('../config/database');

const getAll = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM inquilinos ORDER BY nombre ASC');
  res.json(rows);
};

const getById = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM inquilinos WHERE id = ?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: 'Inquilino no encontrado' });
  res.json(rows[0]);
};

const create = async (req, res) => {
  const { nombre, apellido, email, telefono, propiedad, monto_mensual, fecha_ingreso } = req.body;
  const [result] = await pool.query(
    'INSERT INTO inquilinos (nombre, apellido, email, telefono, propiedad, monto_mensual, fecha_ingreso) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [nombre, apellido, email, telefono, propiedad, monto_mensual, fecha_ingreso]
  );
  res.status(201).json({ id: result.insertId, message: 'Inquilino creado' });
};

const update = async (req, res) => {
  const { nombre, apellido, email, telefono, propiedad, monto_mensual, fecha_ingreso } = req.body;
  await pool.query(
    'UPDATE inquilinos SET nombre=?, apellido=?, email=?, telefono=?, propiedad=?, monto_mensual=?, fecha_ingreso=? WHERE id=?',
    [nombre, apellido, email, telefono, propiedad, monto_mensual, fecha_ingreso, req.params.id]
  );
  res.json({ message: 'Inquilino actualizado' });
};

const remove = async (req, res) => {
  await pool.query('DELETE FROM inquilinos WHERE id = ?', [req.params.id]);
  res.json({ message: 'Inquilino eliminado' });
};

module.exports = { getAll, getById, create, update, remove };

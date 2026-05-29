import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createInquilino, getInquilino, updateInquilino } from '../api';

const empty = { nombre: '', apellido: '', email: '', telefono: '', propiedad: '', monto_mensual: 0, fecha_ingreso: '' };

export default function InquilinoForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEdit) getInquilino(Number(id)).then(data => setForm({ ...data, fecha_ingreso: data.fecha_ingreso.split('T')[0] }));
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: name === 'monto_mensual' ? Number(value) : value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (isEdit) await updateInquilino(Number(id), form);
      else await createInquilino(form);
      navigate('/inquilinos');
    } catch {
      setError('Error al guardar. Verifica los datos.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>{isEdit ? 'Editar inquilino' : 'Nuevo inquilino'}</h1>
      </div>
      <div className="card form-card">
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Nombre</label>
              <input name="nombre" value={form.nombre} onChange={handleChange} required placeholder="Carlos" />
            </div>
            <div className="form-group">
              <label>Apellido</label>
              <input name="apellido" value={form.apellido} onChange={handleChange} required placeholder="Mendoza" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Correo electrónico</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} required placeholder="correo@ejemplo.com" />
            </div>
            <div className="form-group">
              <label>Teléfono</label>
              <input name="telefono" value={form.telefono} onChange={handleChange} placeholder="5551234567" />
            </div>
          </div>
          <div className="form-group">
            <label>Propiedad (dirección)</label>
            <input name="propiedad" value={form.propiedad} onChange={handleChange} required placeholder="Casa Av. Principal #10" />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Mensualidad ($)</label>
              <input type="number" name="monto_mensual" value={form.monto_mensual} onChange={handleChange} required min="0" step="0.01" />
            </div>
            <div className="form-group">
              <label>Fecha de ingreso</label>
              <input type="date" name="fecha_ingreso" value={form.fecha_ingreso} onChange={handleChange} required />
            </div>
          </div>
          <div className="form-actions">
            <button type="button" className="btn" onClick={() => navigate('/inquilinos')}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : 'Guardar'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

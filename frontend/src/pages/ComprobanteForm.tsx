import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Banknote, ArrowLeftRight } from 'lucide-react';
import { createComprobante, getInquilinos } from '../api';
import type { Inquilino, MetodoPago } from '../types';

const today = () => new Date().toISOString().split('T')[0];

const currentPeriod = () =>
  new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });

export default function ComprobanteForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedId = searchParams.get('inquilino');

  const [inquilinos, setInquilinos] = useState<Inquilino[]>([]);
  const [form, setForm] = useState({
    inquilino_id: preselectedId ? Number(preselectedId) : 0,
    monto: 0,
    fecha_pago: today(),
    periodo: currentPeriod(),
    metodo_pago: 'Efectivo' as MetodoPago,
    referencia: '',
    notas: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getInquilinos().then(data => {
      setInquilinos(data);
      if (preselectedId) {
        const inq = data.find(i => i.id === Number(preselectedId));
        if (inq) setForm(f => ({ ...f, monto: inq.monto_mensual }));
      }
    });
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === 'inquilino_id') {
      const inq = inquilinos.find(i => i.id === Number(value));
      setForm(f => ({ ...f, inquilino_id: Number(value), monto: inq ? inq.monto_mensual : f.monto }));
    } else {
      setForm(f => ({ ...f, [name]: name === 'monto' ? Number(value) : value }));
    }
  };

  const setMetodo = (m: MetodoPago) =>
    setForm(f => ({ ...f, metodo_pago: m, referencia: '' }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.inquilino_id) { setError('Selecciona un inquilino.'); return; }
    if (form.metodo_pago === 'Transferencia' && !form.referencia.trim()) {
      setError('Ingresa el número de referencia de la transferencia.'); return;
    }
    setError('');
    setSaving(true);
    try {
      await createComprobante(form);
      navigate('/comprobantes');
    } catch {
      setError('Error al guardar. Verifica los datos.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Nuevo comprobante de pago</h1>
      </div>
      <div className="card form-card">
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label>Inquilino</label>
            <select name="inquilino_id" value={form.inquilino_id} onChange={handleChange} required>
              <option value={0}>-- Selecciona un inquilino --</option>
              {inquilinos.map(inq => (
                <option key={inq.id} value={inq.id}>
                  {inq.nombre} {inq.apellido} — {inq.propiedad}
                </option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Monto ($)</label>
              <input type="number" name="monto" value={form.monto} onChange={handleChange} required min="0" step="0.01" />
            </div>
            <div className="form-group">
              <label>Fecha de pago</label>
              <input type="date" name="fecha_pago" value={form.fecha_pago} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group">
            <label>Periodo (ej: Junio 2025)</label>
            <input name="periodo" value={form.periodo} onChange={handleChange} required placeholder="Junio 2025" />
          </div>

          {/* Método de pago — tarjetas */}
          <div className="form-group">
            <label>Método de pago</label>
            <div className="metodo-cards">
              <button
                type="button"
                className={`metodo-card ${form.metodo_pago === 'Efectivo' ? 'metodo-card--active' : ''}`}
                onClick={() => setMetodo('Efectivo')}
              >
                <span className="metodo-icon"><Banknote size={28} strokeWidth={1.5} /></span>
                <span className="metodo-label">Efectivo</span>
                <span className="metodo-desc">Pago en mano</span>
              </button>
              <button
                type="button"
                className={`metodo-card ${form.metodo_pago === 'Transferencia' ? 'metodo-card--active' : ''}`}
                onClick={() => setMetodo('Transferencia')}
              >
                <span className="metodo-icon"><ArrowLeftRight size={28} strokeWidth={1.5} /></span>
                <span className="metodo-label">Transferencia</span>
                <span className="metodo-desc">Pago bancario</span>
              </button>
            </div>
          </div>

          {/* Referencia — solo aparece si es Transferencia */}
          {form.metodo_pago === 'Transferencia' && (
            <div className="form-group referencia-field">
              <label>Número de referencia bancaria <span className="required-mark">*</span></label>
              <input
                name="referencia"
                value={form.referencia}
                onChange={handleChange}
                placeholder="Ej: TRF-20260528-00123"
                autoFocus
              />
              <span className="field-hint">Número de confirmación que envió el banco</span>
            </div>
          )}

          <div className="form-group">
            <label>Notas (opcional)</label>
            <textarea name="notas" value={form.notas} onChange={handleChange} rows={3} placeholder="Observaciones adicionales..." />
          </div>

          <div className="form-actions">
            <button type="button" className="btn" onClick={() => navigate('/comprobantes')}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Guardando...' : 'Crear comprobante'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

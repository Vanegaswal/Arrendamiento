import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FilePlus, Send, Trash2, Banknote, ArrowLeftRight, CheckCircle, Clock } from 'lucide-react';
import { getComprobantes, deleteComprobante, enviarComprobante } from '../api';
import type { Comprobante } from '../types';

export default function Comprobantes() {
  const [comprobantes, setComprobantes] = useState<Comprobante[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState<number | null>(null);
  const [msg, setMsg] = useState('');

  const load = () => {
    setLoading(true);
    getComprobantes().then(data => { setComprobantes(data); setLoading(false); });
  };

  useEffect(() => { load(); }, []);

  const handleEnviar = async (id: number) => {
    setSending(id);
    setMsg('');
    try {
      const res = await enviarComprobante(id);
      setMsg(res.message);
      load();
    } catch {
      setMsg('Error al enviar el correo.');
    } finally {
      setSending(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Eliminar este comprobante?')) return;
    await deleteComprobante(id);
    load();
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Comprobantes de pago</h1>
        <Link to="/comprobantes/nuevo" className="btn btn-primary"><FilePlus size={15} /> Nuevo comprobante</Link>
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}

      {loading ? <p>Cargando...</p> : comprobantes.length === 0 ? (
        <div className="empty-state">
          <p>No hay comprobantes registrados.</p>
          <Link to="/comprobantes/nuevo" className="btn btn-primary"><FilePlus size={15} /> Crear primero</Link>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Inquilino</th>
                <th>Propiedad</th>
                <th>Periodo</th>
                <th>Fecha pago</th>
                <th>Monto</th>
                <th>Método</th>
                <th>Correo</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {comprobantes.map(c => (
                <tr key={c.id}>
                  <td>{String(c.id).padStart(4, '0')}</td>
                  <td><strong>{c.nombre} {c.apellido}</strong></td>
                  <td>{c.propiedad}</td>
                  <td>{c.periodo}</td>
                  <td>{new Date(c.fecha_pago).toLocaleDateString('es-ES')}</td>
                  <td>${Number(c.monto).toLocaleString('es-ES', { minimumFractionDigits: 2 })}</td>
                  <td>
                    <span className="metodo-pill">
                      {c.metodo_pago === 'Efectivo'
                        ? <><Banknote size={13} /> Efectivo</>
                        : <><ArrowLeftRight size={13} /> Transferencia</>}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${c.correo_enviado ? 'badge-success' : 'badge-gray'}`}>
                      {c.correo_enviado
                        ? <><CheckCircle size={11} /> Enviado</>
                        : <><Clock size={11} /> Pendiente</>}
                    </span>
                  </td>
                  <td className="actions-cell">
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => handleEnviar(c.id)}
                      disabled={sending === c.id}
                    >
                      <Send size={13} />
                      {sending === c.id ? 'Enviando...' : 'Enviar'}
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(c.id)}>
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

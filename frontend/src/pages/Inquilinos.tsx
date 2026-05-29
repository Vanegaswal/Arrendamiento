import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, Pencil, FilePlus, Trash2 } from 'lucide-react';
import { getInquilinos, deleteInquilino } from '../api';
import type { Inquilino } from '../types';

export default function Inquilinos() {
  const [inquilinos, setInquilinos] = useState<Inquilino[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    getInquilinos().then(data => { setInquilinos(data); setLoading(false); });
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: number, nombre: string) => {
    if (!confirm(`¿Eliminar al inquilino ${nombre}? También se eliminarán sus comprobantes.`)) return;
    await deleteInquilino(id);
    load();
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Inquilinos</h1>
        <Link to="/inquilinos/nuevo" className="btn btn-primary"><UserPlus size={15} /> Nuevo inquilino</Link>
      </div>

      {loading ? <p>Cargando...</p> : inquilinos.length === 0 ? (
        <div className="empty-state">
          <p>No hay inquilinos registrados.</p>
          <Link to="/inquilinos/nuevo" className="btn btn-primary"><UserPlus size={15} /> Agregar primero</Link>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Nombre</th>
                <th>Propiedad</th>
                <th>Email</th>
                <th>Teléfono</th>
                <th>Mensualidad</th>
                <th>Ingreso</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {inquilinos.map(inq => (
                <tr key={inq.id}>
                  <td>{inq.id}</td>
                  <td><strong>{inq.nombre} {inq.apellido}</strong></td>
                  <td>{inq.propiedad}</td>
                  <td>{inq.email}</td>
                  <td>{inq.telefono}</td>
                  <td>${Number(inq.monto_mensual).toLocaleString('es-ES', { minimumFractionDigits: 2 })}</td>
                  <td>{new Date(inq.fecha_ingreso).toLocaleDateString('es-ES')}</td>
                  <td className="actions-cell">
                    <Link to={`/inquilinos/${inq.id}/editar`} className="btn btn-sm"><Pencil size={13} /> Editar</Link>
                    <Link to={`/comprobantes/nuevo?inquilino=${inq.id}`} className="btn btn-sm btn-success"><FilePlus size={13} /> Comprobante</Link>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(inq.id, inq.nombre)}><Trash2 size={13} /></button>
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

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, FileText, DollarSign, UserPlus, FilePlus } from 'lucide-react';
import { getInquilinos, getComprobantes } from '../api';

export default function Home() {
  const [totalInquilinos, setTotalInquilinos] = useState(0);
  const [totalComprobantes, setTotalComprobantes] = useState(0);
  const [totalRecaudado, setTotalRecaudado] = useState(0);

  useEffect(() => {
    getInquilinos().then(data => setTotalInquilinos(data.length));
    getComprobantes().then(data => {
      setTotalComprobantes(data.length);
      setTotalRecaudado(data.reduce((acc, c) => acc + Number(c.monto), 0));
    });
  }, []);

  return (
    <div className="page">
      <h1>Panel de Arrendamiento</h1>
      <div className="cards-grid">
        <div className="card stat-card">
          <div className="stat-icon-wrap stat-icon-blue"><Users size={26} strokeWidth={1.8} /></div>
          <div className="stat-value">{totalInquilinos}</div>
          <div className="stat-label">Inquilinos activos</div>
          <Link to="/inquilinos" className="btn btn-sm">Ver todos</Link>
        </div>
        <div className="card stat-card">
          <div className="stat-icon-wrap stat-icon-purple"><FileText size={26} strokeWidth={1.8} /></div>
          <div className="stat-value">{totalComprobantes}</div>
          <div className="stat-label">Comprobantes emitidos</div>
          <Link to="/comprobantes" className="btn btn-sm">Ver todos</Link>
        </div>
        <div className="card stat-card">
          <div className="stat-icon-wrap stat-icon-green"><DollarSign size={26} strokeWidth={1.8} /></div>
          <div className="stat-value">${totalRecaudado.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</div>
          <div className="stat-label">Total recaudado</div>
        </div>
      </div>
      <div className="quick-actions">
        <h2>Acciones rápidas</h2>
        <div className="actions-row">
          <Link to="/inquilinos/nuevo" className="btn btn-primary"><UserPlus size={15} /> Nuevo inquilino</Link>
          <Link to="/comprobantes/nuevo" className="btn btn-success"><FilePlus size={15} /> Nuevo comprobante</Link>
        </div>
      </div>
    </div>
  );
}

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Inquilinos from './pages/Inquilinos';
import InquilinoForm from './pages/InquilinoForm';
import Comprobantes from './pages/Comprobantes';
import ComprobanteForm from './pages/ComprobanteForm';
import './App.css';

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/inquilinos" element={<Inquilinos />} />
          <Route path="/inquilinos/nuevo" element={<InquilinoForm />} />
          <Route path="/inquilinos/:id/editar" element={<InquilinoForm />} />
          <Route path="/comprobantes" element={<Comprobantes />} />
          <Route path="/comprobantes/nuevo" element={<ComprobanteForm />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

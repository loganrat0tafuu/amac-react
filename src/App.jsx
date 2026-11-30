import { Routes, Route } from 'react-router-dom'
import Encabezado from './components/Encabezado'
import Pie from './components/Pie'
import ListadoVacantes from './pages/ListadoVacantes'
import Login from './pages/Login'
import RegistroCandidato from './pages/RegistroCandidato'
import MisSolicitudes from './pages/MisSolicitudes'
import VacantesGuardadas from './pages/VacantesGuardadas'
import MiPerfil from './pages/MiPerfil'
import EmpresaVacantes from './pages/EmpresaVacantes'
import SolicitudesRecibidas from './pages/SolicitudesRecibidas'
import MiEmpresa from './pages/MiEmpresa'
import NoEncontrada from './pages/NoEncontrada'

export default function App() {
  return (
    <>
      {/* Enlace para ir directo al contenido usando Tab */}
      <a className="saltar-contenido" href="#principal">Saltar al contenido</a>

      {/* Prueba: cambien rol a "visitante", "candidato" o "empresa" para ver los 3 menus */}
      <Encabezado rol="candidato" nombre="María" />

      {/* Encabezado y Pie se quedan fijos, solo cambia lo de adentro de Routes segun la direccion */}
      <main id="principal" className="contenedor">
        <Routes>
          {/* Candidato */}
          <Route path="/" element={<ListadoVacantes />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<RegistroCandidato />} />
          <Route path="/mis-solicitudes" element={<MisSolicitudes />} />
          <Route path="/guardadas" element={<VacantesGuardadas />} />
          <Route path="/mi-perfil" element={<MiPerfil />} />

          {/* Empresa */}
          <Route path="/empresa/vacantes" element={<EmpresaVacantes />} />
          <Route path="/empresa/solicitudes" element={<SolicitudesRecibidas />} />
          <Route path="/empresa/mi-empresa" element={<MiEmpresa />} />

          {/* Si la direccion no existe sale la pagina 404 */}
          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </main>

      <Pie />
    </>
  )
}
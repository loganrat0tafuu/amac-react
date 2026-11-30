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
import RutaProtegida from './components/RutaProtegida'
import RegistroEmpresa from './pages/RegistroEmpresa'

export default function App() {
  return (
    <>
      {/* Enlace para ir directo al contenido usando Tab */}
      <a className="saltar-contenido" href="#principal">Saltar al contenido</a>

      <Encabezado />

      {/* Encabezado y Pie se quedan fijos, solo cambia lo de adentro de Routes segun la direccion */}
      <main id="principal" className="contenedor">
        <Routes>
          {/* Paginas que puede ver cualquiera, aunque no haya iniciado sesion */}
          <Route path="/" element={<ListadoVacantes />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<RegistroCandidato />} />
          <Route path="/registro-empresa" element={<RegistroEmpresa />} />

          {/* Solo entra el candidato: si no inicio sesion va a login, si es empresa va al inicio */}
          <Route path="/mis-solicitudes" element={<RutaProtegida rol="candidato"><MisSolicitudes /></RutaProtegida>} />
          <Route path="/guardadas" element={<RutaProtegida rol="candidato"><VacantesGuardadas /></RutaProtegida>} />
          <Route path="/mi-perfil" element={<RutaProtegida rol="candidato"><MiPerfil /></RutaProtegida>} />

          {/* Empresa: solo entra la empresa */}
          <Route path="/empresa/vacantes" element={<RutaProtegida rol="empresa"><EmpresaVacantes /></RutaProtegida>} />
          <Route path="/empresa/solicitudes" element={<RutaProtegida rol="empresa"><SolicitudesRecibidas /></RutaProtegida>} />
          <Route path="/empresa/mi-empresa" element={<RutaProtegida rol="empresa"><MiEmpresa /></RutaProtegida>} />

          {/* Si la direccion no existe sale la pagina 404 */}
          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </main>

      <Pie />
    </>
  )
}
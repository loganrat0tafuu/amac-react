import { Routes, Route } from 'react-router-dom'

// Componentes generales
import Encabezado from './components/Encabezado'
import Pie from './components/Pie'
import RutaProtegida from './components/RutaProtegida'

// Páginas públicas
import ListadoVacantes from './pages/ListadoVacantes'
import DetalleVacante from './pages/DetalleVacante'
import Login from './pages/Login'
import RegistroCandidato from './pages/RegistroCandidato'
import RegistroEmpresa from './pages/RegistroEmpresa'

// Páginas del candidato
import MisSolicitudes from './pages/MisSolicitudes'
import VacantesGuardadas from './pages/VacantesGuardadas'
import MiPerfil from './pages/MiPerfil'

// Páginas de la empresa
import PublicarVacante from './pages/PublicarVacante'
import EmpresaVacantes from './pages/EmpresaVacantes'
import SolicitudesRecibidas from './pages/SolicitudesRecibidas'
import MiEmpresa from './pages/MiEmpresa'

// Página de error
import NoEncontrada from './pages/NoEncontrada'

export default function App() {

  return (
    <>

      {/* Enlace para ir directo al contenido usando Tab */}

      <a className="saltar-contenido" href="#principal">
        Saltar al contenido
      </a>

      {/* Encabezado general */}

      <Encabezado />

      {/* Contenido principal de cada página */}

      <main id="principal" className="contenedor">

        <Routes>

          {/* PÁGINAS PÚBLICAS */}

          <Route
            path="/"
            element={<ListadoVacantes />}
          />

          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/registro"
            element={<RegistroCandidato />}
          />

          <Route
            path="/registro-empresa"
            element={<RegistroEmpresa />}
          />

          <Route
            path="/vacantes/:id"
            element={<DetalleVacante />}
          />

          {/* PÁGINAS PROTEGIDAS DEL CANDIDATO */}

          <Route
            path="/mis-solicitudes"
            element={
              <RutaProtegida rol="candidato">
                <MisSolicitudes />
              </RutaProtegida>
            }
          />

          <Route
            path="/guardadas"
            element={
              <RutaProtegida rol="candidato">
                <VacantesGuardadas />
              </RutaProtegida>
            }
          />

          <Route
            path="/mi-perfil"
            element={
              <RutaProtegida rol="candidato">
                <MiPerfil />
              </RutaProtegida>
            }
          />

          {/* PÁGINAS PROTEGIDAS DE LA EMPRESA */}

          {/* Publicar y editar vacantes */}

          <Route
            path="/empresa/publicar"
            element={
              <RutaProtegida rol="empresa">
                <PublicarVacante />
              </RutaProtegida>
            }
          />

          {/* Mis vacantes */}

          <Route
            path="/empresa/vacantes"
            element={
              <RutaProtegida rol="empresa">
                <EmpresaVacantes />
              </RutaProtegida>
            }
          />

          {/* Solicitudes recibidas */}

          <Route
            path="/empresa/solicitudes"
            element={
              <RutaProtegida rol="empresa">
                <SolicitudesRecibidas />
              </RutaProtegida>
            }
          />

          {/* Perfil de la empresa */}

          <Route
            path="/empresa/mi-empresa"
            element={
              <RutaProtegida rol="empresa">
                <MiEmpresa />
              </RutaProtegida>
            }
          />

          {/* Página 404 si la dirección no existe */}

          <Route
            path="*"
            element={<NoEncontrada />}
          />

        </Routes>

      </main>

      {/* Pie de página general */}

      <Pie />

    </>
  )
}

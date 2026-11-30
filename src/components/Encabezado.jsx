import { Link, NavLink } from 'react-router-dom'
import IconoTelefono from './IconoTelefono'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

// Menu de cada tipo de usuario
// Antes copiabamos el menu en cada pagina, ahora solo cambia esta lista
const menus = {
    visitante: [
        { texto: 'Vacantes', ruta: '/' },
    ],

    candidato: [
        { texto: 'Vacantes', ruta: '/' },
        { texto: 'Mis solicitudes', ruta: '/mis-solicitudes' },
        { texto: 'Guardadas', ruta: '/guardadas' },
        { texto: 'Mi perfil', ruta: '/mi-perfil' },
    ],

    empresa: [
        { texto: 'Mis vacantes', ruta: '/empresa/vacantes' },
        { texto: 'Solicitudes', ruta: '/empresa/solicitudes' },
        { texto: 'Mi empresa', ruta: '/empresa/mi-empresa' },
    ],
}

// El rol y el nombre ahora salen de la sesion de Supabase
export default function Encabezado() {
    const { perfil } = useAuth()

    // Si nadie inicio sesion es visitante. El admin por ahora ve el menu de visitante
    const rol = perfil?.rol || 'visitante'
    const nombre = perfil?.nombre
    const opciones = menus[rol] || menus.visitante
    const esEmpresa = rol === 'empresa'

    // RF-009: cierra la sesion en Supabase. El Link ya nos regresa al inicio
    async function cerrarSesion() {
        await supabase.auth.signOut()
    }

    return (
        <>
            {/* BARRA DE AYUDA */}
            <div className="barra-ayuda">
                <div className="contenedor">

                    {/* Falta agregar el numero cuando lo tengamos */}
                    <a className="barra-ayuda__telefono" href="tel:+520000000000">
                        <IconoTelefono />
                        <span>¿Necesita ayuda? <strong>Llame a AMAC al [TELÉFONO DE AMAC]</strong></span>
                    </a>

                    {/* Si es visitante sale iniciar sesion y registrarme, si no su nombre y cerrar sesion */}
                    <div className="barra-ayuda__cuenta">
                        {rol === 'visitante' ? (
                            <>
                                <Link to="/login">Iniciar sesión</Link>
                                <Link to="/registro">Registrarme</Link>
                            </>
                        ) : (
                            <>
                                <span>Hola, {nombre}</span>
                                <Link to="/" onClick={cerrarSesion}>Cerrar sesión</Link>
                            </>
                        )}
                    </div>

                </div>
            </div>


            {/* HEADER */}
            <header className="encabezado">
                <div className="contenedor encabezado__fila">

                    {/* La empresa regresa a su panel, los demas a las vacantes */}
                    <Link className="marca" to={esEmpresa ? '/empresa/vacantes' : '/'}>
                        <img src="/img/logo-amac.svg" alt="AMAC" width="200" height="23" />
                        <span className="marca__nombre">{esEmpresa ? 'Panel de empresas' : 'Bolsa de Trabajo'}</span>
                    </Link>

                    {/* MENU DE COMPUTADORA */}
                    {/* NavLink pone solo aria-current="page" en la pagina donde estamos, por eso sale la rayita coral */}
                    {/* end hace que "/" solo se marque en el inicio y no en todas las paginas */}
                    <nav className="nav-principal" aria-label="Navegación principal">
                        <ul>
                            {opciones.map((opcion) => (
                                <li key={opcion.ruta}>
                                    <NavLink to={opcion.ruta} end>{opcion.texto}</NavLink>
                                </li>
                            ))}
                            {rol === 'visitante' && <li><a href="https://somosamac.org">Sobre AMAC</a></li>}
                        </ul>
                    </nav>

                    {/* MENU DE CELULAR */}
                    <details className="menu-movil">
                        <summary>
                            <svg className="icono" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                <path d="M4 5h16" /><path d="M4 12h16" /><path d="M4 19h16" />
                            </svg> Menú
                        </summary>

                        <nav aria-label="Navegación principal (celular)">
                            <ul className="menu-movil__lista">
                                {opciones.map((opcion) => (
                                    <li key={opcion.ruta}>
                                        <NavLink to={opcion.ruta} end>{opcion.texto}</NavLink>
                                    </li>
                                ))}
                                {rol === 'visitante' ? (
                                    <>
                                        <li><a href="https://somosamac.org">Sobre AMAC</a></li>
                                        <li><Link to="/login">Iniciar sesión</Link></li>
                                        <li><Link to="/registro">Registrarme</Link></li>
                                    </>
                                ) : (
                                    <li><Link to="/" onClick={cerrarSesion}>Cerrar sesión</Link></li>
                                )}
                            </ul>
                        </nav>
                    </details>

                </div>
            </header>
        </>
    )
}
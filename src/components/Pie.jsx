import IconoTelefono from './IconoTelefono'

// Footer y boton de ayuda. Ahora si se cambia aqui, se cambia en todas las paginas
export default function Pie() {
    return (
        <>
            <footer className="pie">
                <div className="contenedor pie__columnas">

                    {/* PRIMERA COLUMNA: INFORMACION DE AMAC */}
                    <div className="pie__columna">
                        <img className="pie__logo" src="/img/logo-amac-blanco.svg" alt="AMAC" width="200" height="23" />
                        <p>
                            <strong>asociAMayores A.C.</strong><br />
                            Amatista 107<br />
                            San Pedro Garza García, N.L.
                        </p>
                        <a href="mailto:contacto@somosamac.org">contacto@somosamac.org</a>
                        <p>¿Necesita ayuda con la bolsa de trabajo? Llame al [TELÉFONO DE AMAC]</p>
                        <a href="https://somosamac.org">Aviso de privacidad</a>
                    </div>

                    {/* SEGUNDA COLUMNA: ENLACES */}
                    <nav className="pie__columna" aria-label="Sitio de AMAC">
                        <ul>
                            <li><a href="https://somosamac.org">Inicio</a></li>
                            <li><a href="https://somosamac.org">Nosotros</a></li>
                            <li><a href="https://somosamac.org">Qué hacemos</a></li>
                            <li><a href="https://somosamac.org">Apóyanos</a></li>
                            <li><a href="https://somosamac.org">Quiero donar</a></li>
                        </ul>
                    </nav>

                    {/* TERCERA COLUMNA: REDES SOCIALES */}
                    <div className="pie__columna">
                        <h2 className="pie__titulo">Síguenos</h2>
                        <ul className="pie__redes">
                            <li><a href="https://www.facebook.com">Facebook</a></li>
                            <li><a href="https://www.instagram.com">Instagram</a></li>
                        </ul>
                    </div>

                </div>
            </footer>

            {/* BOTON DE AYUDA: se queda fijo abajo de la pantalla */}
            <a className="boton-ayuda" href="tel:+520000000000">
                <IconoTelefono />
                ¿Necesita ayuda?
            </a>
        </>
    )
}
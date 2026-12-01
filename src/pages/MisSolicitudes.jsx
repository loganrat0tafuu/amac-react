import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

// Clase de la etiqueta segun el estatus (Cancelada usa la de cerrada)
const CLASES = {
    'Enviada': 'enviada',
    'En revisión': 'revision',
    'Aceptada': 'aceptada',
    'Rechazada': 'rechazada',
    'Cancelada': 'cerrada'
}

// Icono de cada estatus, los mismos de mis-solicitudes.html
const ICONOS = {
    'Enviada': <path d="M5 12h14m-7-7 7 7-7 7" />,
    'En revisión': <><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>,
    'Aceptada': <path d="M20 6 9 17l-5-5" />,
    'Rechazada': <path d="M18 6 6 18M6 6l12 12" />,
    'Cancelada': <path d="M18 6 6 18M6 6l12 12" />
}

// Lo que dice la columna "Que puede hacer" segun el estatus
const TEXTOS = {
    'Enviada': 'Puede retirarla mientras la empresa no la revise.',
    'En revisión': 'La empresa está revisando su solicitud. Ya no se puede retirar.',
    'Aceptada': '¡Felicidades! La empresa aceptó su solicitud y lo va a contactar.',
    'Rechazada': 'Esta vez no fue seleccionado. Siga buscando: hay más vacantes para usted.',
    'Cancelada': 'Usted retiró esta solicitud.'
}

// RF-005 y RF-006: mis solicitudes y cancelar
export default function MisSolicitudes() {
    const { sesion } = useAuth()

    const [solicitudes, setSolicitudes] = useState([])
    const [cargando, setCargando] = useState(true)
    const [mensaje, setMensaje] = useState('')

    // sirve para volver a cargar la lista despues de cancelar
    const [version, setVersion] = useState(0)

    // La solicitud que se va a retirar. Si tiene algo, se abre la ventana de confirmar
    const [porRetirar, setPorRetirar] = useState(null)

    useEffect(() => {
        if (!sesion) return

        async function cargar() {
            const { data, error } = await supabase
                .from('solicitudes')
                .select('id, estatus, creada_en, vacante_id, vacante:vacantes(titulo, empresa:perfiles(nombre))').
                eq('candidato_id', sesion.user.id)
                .order('creada_en', { ascending: false })

            if (error) {
                console.log(error.message)
                setMensaje('No se pudieron cargar sus solicitudes. Intente de nuevo.')
            } else {
                setSolicitudes(data)
            }
            setCargando(false)
        }

        cargar()
    }, [sesion, version])

    // RF-006: solo se llama desde el boton "Si, retirar solicitud" de la ventana
    async function cancelar(solicitud) {
        setPorRetirar(null)
        setMensaje('')

        const { error } = await supabase
            .from('solicitudes')
            .update({ estatus: 'Cancelada' })
            .eq('id', solicitud.id)

        if (error) {
            console.log(error.message)
            setMensaje('No se pudo cancelar la solicitud.')
        } else {
            setVersion(v => v + 1)
        }
    }

    return (
        <>
            <div className="titulo-pagina titulo-pagina--ancho">
                <h1>Mis solicitudes</h1>
                <p>Aquí ve en qué va cada empleo al que se postuló. Puede retirar una solicitud solo mientras diga <strong>Enviada</strong>, antes de que la empresa la revise.</p>
            </div>

            {mensaje && (
                <div className="mensaje mensaje--error" role="alert">
                    <p>{mensaje}</p>
                </div>
            )}

            {cargando && <p role="status">Cargando solicitudes…</p>}

            {!cargando && !mensaje && solicitudes.length === 0 && (
                <div className="tarjeta tarjeta--gris vacio seccion">
                    <svg className="icono" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                        <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><path d="M4 22v-7" />
                    </svg>
                    <h2>Todavía no se ha postulado a ninguna vacante</h2>
                    <p>Cuando encuentre un empleo que le interese, toque «Postularme» y aquí podrá ver cómo va su solicitud.</p>
                    <Link className="boton boton--coral" to="/">Ver vacantes</Link>
                </div>
            )}

            {solicitudes.length > 0 && (
                <section className="seccion" aria-labelledby="titulo-lista">
                    <h2 className="solo-lector" id="titulo-lista">Sus solicitudes</h2>

                    {/* titulos de la tabla, solo se ven en computadora */}
                    <div className="tabla-cabecera" aria-hidden="true">
                        <span>Vacante</span>
                        <span>Fecha</span>
                        <span>Estatus</span>
                        <span>Qué puede hacer</span>
                    </div>

                    <ul className="lista">
                        {solicitudes.map(s => {
                            // Como en el Figma: solo se retira mientras diga Enviada
                            const sePuedeRetirar = s.estatus === 'Enviada'

                            return (
                                <li key={s.id}>
                                    <article className={'tarjeta tarjeta--fila' + (sePuedeRetirar ? ' tarjeta--destacada' : '')}>
                                        <div>
                                            <h3><Link to={`/vacantes/${s.vacante_id}`}>{s.vacante?.titulo}</Link></h3>
                                            <p className="texto-2">{s.vacante?.empresa?.nombre}</p>
                                        </div>

                                        <p>
                                            <span className="etiqueta-dato">Fecha</span>
                                            <time dateTime={s.creada_en}>
                                                {new Date(s.creada_en).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </time>
                                        </p>

                                        <p>
                                            <span className="etiqueta-dato">Estatus</span>
                                            <span className={'etiqueta-estatus etiqueta-estatus--' + CLASES[s.estatus]}>
                                                <svg className="icono" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">{ICONOS[s.estatus]}</svg>
                                                {s.estatus}
                                            </span>
                                        </p>

                                        <div className="pila">
                                            <span className="etiqueta-dato">Qué puede hacer</span>
                                            <p>{TEXTOS[s.estatus]}</p>
                                            {sePuedeRetirar && (
                                                <button className="boton boton--secundario" type="button" onClick={() => setPorRetirar(s)}>
                                                    <svg className="icono" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                                        <path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" />
                                                    </svg>
                                                    Retirar solicitud<span className="solo-lector"> de {s.vacante?.titulo}</span>
                                                </button>
                                            )}
                                        </div>
                                    </article>
                                </li>
                            )
                        })}
                    </ul>
                </section>
            )}

            {/* Ventana para confirmar el retiro, la misma del Figma */}
            {porRetirar && (
                <div className="ventana ventana--abierta" role="dialog" aria-modal="true" aria-labelledby="titulo-retiro">
                    <div className="tarjeta">
                        <h2 id="titulo-retiro">¿Retirar su solicitud?</h2>
                        <p>Va a retirar su solicitud para {porRetirar.vacante?.titulo} en {porRetirar.vacante?.empresa?.nombre}. La empresa ya no la verá.</p>
                        <p><strong>Esto no se puede deshacer.</strong></p>
                        <div className="grupo-botones">
                            {/* autoFocus: el foco empieza en la opcion que no borra nada */}
                            <button className="boton boton--secundario" type="button" autoFocus onClick={() => setPorRetirar(null)}>
                                No, conservarla
                            </button>
                            <button className="boton boton--oscuro" type="button" onClick={() => cancelar(porRetirar)}>
                                Sí, retirar solicitud
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </>
    )
}

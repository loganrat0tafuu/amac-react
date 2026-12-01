import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function EmpresaVacantes() {

    const { sesion, perfil } = useAuth()

    const [vacantes, setVacantes] = useState([])
    const [solicitudes, setSolicitudes] = useState([])
    const [mensaje, setMensaje] = useState('')
    const [confirmar, setConfirmar] = useState(null)
    const [guardando, setGuardando] = useState(false)

    // Contar las solicitudes aceptadas
    const contratadas = solicitudes.filter(
        s => s.estatus === 'Aceptada'
    ).length

    // Obtener las vacantes y solicitudes
    async function cargar() {

        const { data, error } = await supabase
            .from('vacantes')
            .select('*, solicitudes(count)')
            .neq('solicitudes.estatus', 'Cancelada') // RF-006: las retiradas ya no cuentan para la empresa
            .eq('empresa_id', sesion.user.id)
            .order('creada_en', { ascending: false })

        if (error) {
            setMensaje(error.message)
            return
        }

        setVacantes(data)

        const r = await supabase
            .from('solicitudes')
            .select(`
        id,
        vacante_id,
        estatus,
        creada_en,
        vacante:vacantes(titulo),
        candidato:perfiles(nombre)
      `)
            .neq('estatus', 'Cancelada')
            .order('creada_en', { ascending: false })

        if (r.error) {

            setMensaje(r.error.message)

        } else {

            setSolicitudes(
                r.data.filter(s =>
                    data.some(v => v.id === s.vacante_id)
                )
            )

        }

    }

    // Cargar los datos al abrir la página
    useEffect(() => {

        if (sesion) cargar()

    }, [sesion])

    // Cambiar el estado de la vacante
    async function cambiar() {

        setGuardando(true)

        const { error } = await supabase
            .from('vacantes')
            .update({
                estado: confirmar.estado
            })
            .eq('id', confirmar.id)
            .eq('empresa_id', sesion.user.id)

        setGuardando(false)

        if (error) {

            setMensaje(error.message)

        } else {

            setConfirmar(null)
            cargar()

        }

    }

    // Formato de fecha
    const fecha = f =>
        new Date(f).toLocaleDateString('es-MX', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        })

    return (

        <>

            {/* Encabezado */}

            <div className="encabezado-panel">

                <div className="titulo-pagina">

                    <p className="texto-2">
                        {perfil?.nombre}
                    </p>

                    <h1>Mis vacantes</h1>

                </div>

                <Link
                    className="boton boton--coral"
                    to="/empresa/publicar"
                >
                    ＋ Publicar vacante
                </Link>

            </div>

            {/* Tarjetas de resumen */}

            <h2 className="solo-lector">
                Resumen
            </h2>

            <ul className="lista columnas columnas--3">

                {/* Vacantes activas */}

                <li className="tarjeta tarjeta--gris">

                    <span>Vacantes activas</span>

                    <strong className="cifra">

                        {vacantes.filter(
                            v => v.estado === 'activa'
                        ).length}

                    </strong>

                </li>

                {/* Solicitudes nuevas */}

                <li className="tarjeta tarjeta--gris">

                    <span>Solicitudes nuevas sin revisar</span>

                    <strong className="cifra">

                        {solicitudes.filter(
                            s => s.estatus === 'Enviada'
                        ).length}

                    </strong>

                </li>

                {/* Personas contratadas */}

                <li className="tarjeta tarjeta--gris">

                    <span>Personas contratadas</span>

                    <strong className="cifra">

                        {contratadas}

                    </strong>

                    <small>

                        {contratadas === 0
                            ? 'Sin registro de contratación'
                            : contratadas === 1
                                ? '1 persona contratada'
                                : `${contratadas} personas contratadas`}

                    </small>

                </li>

            </ul>

            {/* Avisos recientes */}

            <section className="tarjeta tarjeta--gris seccion">

                <h2>Avisos recientes</h2>

                <ul className="lista-puntos">

                    {solicitudes.slice(0, 3).map(s => (

                        <li key={s.id}>

                            {fecha(s.creada_en)}:
                            {' '}
                            {s.candidato?.nombre || 'Una persona'}
                            {' '}
                            se postuló a {s.vacante?.titulo}.

                        </li>

                    ))}

                </ul>

                {!solicitudes.length && (
                    <p>No hay avisos recientes.</p>
                )}

            </section>

            {/* Mensajes de error */}

            {mensaje && (
                <p role="alert">{mensaje}</p>
            )}

            {/* Lista de vacantes */}

            <section className="seccion">

                <h2 className="solo-lector">
                    Lista de vacantes
                </h2>

                <div
                    className="tabla-cabecera tabla-cabecera--3"
                    aria-hidden="true"
                >

                    <span>Vacante</span>
                    <span>Estado</span>
                    <span>Solicitudes</span>

                </div>

                <ul className="lista">

                    {vacantes.map(v => (

                        <li key={v.id}>

                            <article className="tarjeta tarjeta--fila-3">

                                <div className="pila">

                                    <h3>{v.titulo}</h3>

                                    <p className="texto-2">

                                        Publicada el {fecha(v.creada_en)}

                                    </p>

                                    <div className="grupo-botones">

                                        {/* Ver solicitudes */}

                                        <Link
                                            className={
                                                'boton ' +
                                                (v.estado === 'activa'
                                                    ? 'boton--coral'
                                                    : 'boton--secundario')
                                            }
                                            to={
                                                '/empresa/solicitudes?vacante=' +
                                                v.id
                                            }
                                        >
                                            Ver solicitudes
                                        </Link>

                                        {/* Botones de vacante activa */}

                                        {v.estado === 'activa' && (

                                            <>

                                                <Link
                                                    className="boton boton--secundario"
                                                    to={
                                                        '/empresa/publicar?editar=' +
                                                        v.id
                                                    }
                                                >
                                                    Editar
                                                </Link>

                                                <button
                                                    className="boton boton--secundario"
                                                    type="button"
                                                    onClick={() =>
                                                        setConfirmar({
                                                            id: v.id,
                                                            estado: 'pausada'
                                                        })
                                                    }
                                                >
                                                    Pausar
                                                </button>

                                            </>

                                        )}

                                        {/* Reactivar vacante */}

                                        {v.estado === 'pausada' && (

                                            <button
                                                className="boton boton--secundario"
                                                type="button"
                                                onClick={() =>
                                                    setConfirmar({
                                                        id: v.id,
                                                        estado: 'activa'
                                                    })
                                                }
                                            >
                                                Reactivar
                                            </button>

                                        )}

                                        {/* Cerrar vacante */}

                                        {v.estado !== 'cerrada' && (

                                            <button
                                                className="boton boton--secundario"
                                                type="button"
                                                onClick={() =>
                                                    setConfirmar({
                                                        id: v.id,
                                                        estado: 'cerrada'
                                                    })
                                                }
                                            >
                                                Cerrar
                                            </button>

                                        )}

                                    </div>

                                </div>

                                {/* Estado */}

                                <p>

                                    <span className="etiqueta-dato">
                                        Estado
                                    </span>

                                    <span
                                        className={
                                            'etiqueta-estatus etiqueta-estatus--' +
                                            v.estado
                                        }
                                    >

                                        {/* Iconos de la Entrega 2. aria-hidden para que el lector de pantalla solo diga el texto */}
                                        <svg className="icono" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                            {v.estado === 'activa' && <circle cx="12" cy="12" r="2.5" fill="currentColor" />}
                                            {v.estado === 'pausada' && <><rect x="14" y="3" width="5" height="18" rx="1" /><rect x="5" y="3" width="5" height="18" rx="1" /></>}
                                            {v.estado === 'cerrada' && <path d="M18 6 6 18M6 6l12 12" />}
                                        </svg>
                                        {{ activa: 'Activa', pausada: 'Pausada', cerrada: 'Cerrada' }[v.estado]}

                                    </span>

                                </p>

                                {/* Número de solicitudes */}

                                <p>

                                    <span className="etiqueta-dato">
                                        Solicitudes
                                    </span>

                                    <strong>
                                        {v.solicitudes?.[0]?.count ?? 0}
                                    </strong>

                                    {' '}(
                                    {solicitudes.filter(
                                        s =>
                                            s.vacante_id === v.id &&
                                            s.estatus === 'Enviada'
                                    ).length}
                                    {' '}nuevas)

                                </p>

                            </article>

                        </li>

                    ))}

                </ul>

                {!vacantes.length && (
                    <p>No hay vacantes para mostrar.</p>
                )}

            </section>

            {/* Ventana de confirmación */}

            {confirmar && (

                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: '#0008',
                        display: 'grid',
                        placeItems: 'center',
                        zIndex: 1000,
                        padding: 20
                    }}
                >

                    <div
                        className="tarjeta"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="titulo-confirmar"
                    >

                        <h2 id="titulo-confirmar">

                            ¿{{
                                pausada: 'Pausar',
                                activa: 'Reactivar',
                                cerrada: 'Cerrar'
                            }[confirmar.estado]} vacante?

                        </h2>

                        <p>

                            {confirmar.estado === 'pausada' &&
                                'La vacante dejará de aparecer en la bolsa de trabajo temporalmente.'}

                            {confirmar.estado === 'activa' &&
                                'La vacante volverá a aparecer en la bolsa de trabajo.'}

                            {confirmar.estado === 'cerrada' &&
                                'La vacante dejará de recibir nuevas solicitudes.'}

                        </p>

                        <div className="grupo-botones">

                            <button
                                className="boton boton--secundario"
                                disabled={guardando}
                                onClick={() => setConfirmar(null)}
                            >
                                Cancelar
                            </button>

                            <button
                                className="boton boton--coral"
                                disabled={guardando}
                                onClick={cambiar}
                            >

                                {guardando
                                    ? 'Guardando...'
                                    : 'Confirmar'}

                            </button>

                        </div>

                    </div>

                </div>

            )}

        </>

    )

}
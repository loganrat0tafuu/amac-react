import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { CATEGORIAS } from '../lib/opciones'

export default function SolicitudesRecibidas() {

    const { sesion } = useAuth()
    const [params] = useSearchParams()

    const [vacante, setVacante] = useState(
        params.get('vacante') || ''
    )

    const [vacantes, setVacantes] = useState([])
    const [solicitudes, setSolicitudes] = useState([])
    const [colonia, setColonia] = useState('')
    const [estatus, setEstatus] = useState('')
    const [experiencia, setExperiencia] = useState('')
    const [cambios, setCambios] = useState({})
    const [mensaje, setMensaje] = useState('')
    const [exito, setExito] = useState(false)
    const [cargando, setCargando] = useState(true)

    // Obtener vacantes y solicitudes
    async function cargar() {

        const v = await supabase
            .from('vacantes')
            .select('id, titulo')
            .eq('empresa_id', sesion.user.id)

        if (v.error) {

            setMensaje(v.error.message)
            setCargando(false)
            return

        }

        setVacantes(v.data)

        const r = await supabase
            .from('solicitudes')
            .select(`
                id,
                vacante_id,
                estatus,
                creada_en,
                contacto_por,
                vacante:vacantes(titulo),
                candidato:perfiles(
                nombre,
                apellido_paterno,
                telefono,
                edad,
                colonia,
                experiencia
                )
            `)

            .neq('estatus', 'Cancelada')
            .order('creada_en', { ascending: false })

        if (r.error) {

            setMensaje(r.error.message)

        } else {

            setSolicitudes(
                r.data.filter(s =>
                    v.data.some(x => x.id === s.vacante_id)
                )
            )

        }

        setCargando(false)

    }

    // Cargar información al abrir la página
    useEffect(() => {

        if (sesion) cargar()

    }, [sesion])

    // Guardar el nuevo estatus
    async function guardar(s) {

        setMensaje('')

        const { error } = await supabase
            .from('solicitudes')
            .update({
                estatus: cambios[s.id] || (s.estatus === 'Enviada' ? 'En revisión' : s.estatus)
            })
            .eq('id', s.id)

        if (error) {

            setMensaje(error.message)

        } else {

            setExito(true)
            cargar()

        }

    }

    // Filtrar por vacante
    const base = solicitudes.filter(s =>
        !vacante ||
        String(s.vacante_id) === vacante
    )

    // Aplicar los demás filtros
    const lista = base.filter(s =>

        (!colonia ||
            s.candidato?.colonia === colonia)

        &&

        (!estatus ||
            s.estatus === estatus)

        &&

        (!experiencia ||
            String(s.candidato?.experiencia || '')
                .toLowerCase()
                .includes(experiencia.toLowerCase()))

    )

    const estados = [
        'Enviada',
        'En revisión',
        'Aceptada',
        'Rechazada'
    ]

    const clases = {
        'Enviada': 'enviada',
        'En revisión': 'revision',
        'Aceptada': 'aceptada',
        'Rechazada': 'rechazada'
    }

    return (

        <>

            {/* Regresar a mis vacantes */}

            <Link
                className="con-icono enlace-volver"
                to="/empresa/vacantes"
            >
                ‹ Regresar a mis vacantes
            </Link>

            {/* Encabezado */}

            <div className="encabezado-panel">

                <div className="titulo-pagina">

                    <h1>Solicitudes recibidas</h1>

                </div>

                {/* Selector de vacante */}

                <div className="campo-formulario">

                    <label htmlFor="vacante">
                        Vacante
                    </label>

                    <select
                        id="vacante"
                        value={vacante}
                        onChange={e => setVacante(e.target.value)}
                    >

                        <option value="">
                            Todas
                        </option>

                        {vacantes.map(v => (

                            <option key={v.id} value={v.id}>

                                {v.titulo} (
                                {solicitudes.filter(
                                    s => s.vacante_id === v.id
                                ).length}
                                )

                            </option>

                        ))}

                    </select>

                </div>

            </div>

            {/* Filtros */}

            <form
                className="tarjeta tarjeta--gris columnas columnas--3"
                onSubmit={e => e.preventDefault()}
            >

                {/* Filtro por colonia */}

                <div className="campo-formulario">

                    <label htmlFor="colonia">
                        Colonia donde vive
                    </label>

                    <select
                        id="colonia"
                        value={colonia}
                        onChange={e => setColonia(e.target.value)}
                    >

                        <option value="">
                            Todas
                        </option>

                        {[...new Set(
                            solicitudes
                                .map(s => s.candidato?.colonia)
                                .filter(Boolean)
                        )].map(c => (

                            <option key={c}>
                                {c}
                            </option>

                        ))}

                    </select>

                </div>

                {/* Filtro por estatus */}

                <div className="campo-formulario">

                    <label htmlFor="estatus">
                        Estatus
                    </label>

                    <select
                        id="estatus"
                        value={estatus}
                        onChange={e => setEstatus(e.target.value)}
                    >

                        <option value="">
                            Todos
                        </option>

                        {estados.map(e => (

                            <option key={e}>
                                {e}
                            </option>

                        ))}

                    </select>

                </div>

                {/* Filtro por experiencia */}

                <div className="campo-formulario">

                    <label htmlFor="experiencia">
                        Experiencia en
                    </label>

                    <select
                        id="experiencia"
                        value={experiencia}
                        onChange={e =>
                            setExperiencia(e.target.value)
                        }
                    >

                        <option value="">
                            Todas
                        </option>

                        {CATEGORIAS.map(c => (

                            <option key={c}>
                                {c}
                            </option>

                        ))}

                    </select>

                </div>

            </form>

            {/* Contador de resultados */}

            <p className="seccion" role="status">

                <strong>

                    {lista.length} de {base.length}
                    {' '}solicitudes coinciden

                </strong>

            </p>

            {/* Mensajes */}

            {mensaje && (
                <p role="alert">{mensaje}</p>
            )}

            {cargando && (
                <p>Cargando solicitudes...</p>
            )}

            {/* Pantalla sin solicitudes */}

            {!cargando && !lista.length && (

                <div className="tarjeta">

                    <h2>
                        No hay solicitudes para mostrar
                    </h2>

                    <p>
                        Las postulaciones aparecerán aquí.
                    </p>

                </div>

            )}

            {/* Lista de candidatos */}

            <section className="seccion">

                <h2 className="solo-lector">
                    Personas que se postularon
                </h2>

                <ul className="lista">

                    {lista.map(s => (

                        <li key={s.id}>

                            <article className="tarjeta tarjeta--candidato">

                                {/* Datos del candidato */}

                                <div>

                                    <h3>

                                        {s.candidato?.nombre}
                                        {' '}
                                        {s.candidato?.apellido_paterno}

                                    </h3>

                                    <p className="texto-2">

                                        {/* solo pongo lo que si tenga, para que no diga "no disponible años" */}
                                        {s.candidato?.edad && `${s.candidato.edad} años`}
                                        {s.candidato?.edad && s.candidato?.colonia && ', '}
                                        {s.candidato?.colonia && `vive en ${s.candidato.colonia}`}

                                        {/* el salto de renglon solo si arriba hay edad o colonia */}
                                        {(s.candidato?.edad || s.candidato?.colonia) && <br />}


                                        Solicitud del{' '}

                                        {new Date(s.creada_en)
                                            .toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })}

                                    </p>

                                    <p>

                                        <strong>Vacante: </strong>

                                        {s.vacante?.titulo}

                                    </p>

                                    <p>

                                        <strong>Experiencia: </strong>

                                        {s.candidato?.experiencia ??
                                            'Sin especificar'}

                                    </p>

                                    <p>
                                        <strong>Prefiere que lo contacten: </strong>
                                        {s.contacto_por === 'telefono' ? `por teléfono (${s.candidato?.telefono})` : 'por correo'}
                                    </p>

                                    {/* Etiquetas de experiencia */}

                                    <ul className="etiquetas-experiencia">

                                        {CATEGORIAS.filter(c =>

                                            String(
                                                s.candidato?.experiencia || ''
                                            )
                                                .toLowerCase()
                                                .includes(c.toLowerCase())

                                        ).map(c => (

                                            <li
                                                className="etiqueta-experiencia"
                                                key={c}
                                            >
                                                {c}
                                            </li>

                                        ))}

                                    </ul>

                                </div>

                                {/* Estatus del candidato */}

                                <div className="tarjeta__estatus">

                                    <p>

                                        <strong>
                                            Estatus actual
                                        </strong>

                                    </p>

                                    <span
                                        className={
                                            'etiqueta-estatus etiqueta-estatus--' +
                                            clases[s.estatus]
                                        }
                                    >

                                        {s.estatus}

                                    </span>

                                    <div className="campo-formulario">

                                        <label htmlFor={'cambiar-' + s.id}>
                                            Cambiar estatus a
                                        </label>

                                        <select
                                            id={'cambiar-' + s.id}
                                            value={
                                                cambios[s.id] || (s.estatus === 'Enviada' ? 'En revisión' : s.estatus)
                                            }
                                            onChange={e =>
                                                setCambios({
                                                    ...cambios,
                                                    [s.id]: e.target.value
                                                })
                                            }
                                        >

                                            {estados.slice(1).map(e => (

                                                <option key={e}>
                                                    {e}
                                                </option>

                                            ))}

                                        </select>

                                        <button
                                            className="boton boton--secundario boton--bloque"
                                            type="button"
                                            onClick={() => guardar(s)}
                                        >

                                            Guardar estatus

                                        </button>

                                    </div>

                                </div>

                            </article>

                        </li>

                    ))}

                </ul>

            </section>

            {/* Ventana de confirmación */}

            {exito && (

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
                        aria-labelledby="estatus-guardado"
                    >

                        <h2 id="estatus-guardado">
                            ¡Estatus guardado!
                        </h2>

                        <p>
                            El estatus se actualizó correctamente.
                        </p>

                        <button
                            className="boton boton--coral"
                            type="button"
                            onClick={() => setExito(false)}
                        >
                            Aceptar
                        </button>

                    </div>

                </div>

            )}

        </>

    )

}
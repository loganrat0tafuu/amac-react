import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { HORARIOS, CATEGORIAS } from '../lib/opciones'

export default function PublicarVacante() {

    const { sesion } = useAuth()
    const navigate = useNavigate()
    const [params] = useSearchParams()

    const editar = params.get('editar')

    // Datos del formulario
    const [datos, setDatos] = useState({
        titulo: '',
        categoria: '',
        horario: '',
        dias_horas: '',
        sueldo: '',
        ubicacion: '',
        descripcion: '',
        requisitos: '',
        prestaciones: '',
        telefono_contacto: ''
    })

    // Áreas de experiencia y etapas
    const [areas, setAreas] = useState([])
    const [etapas, setEtapas] = useState([])
    const [nuevaEtapa, setNuevaEtapa] = useState('')

    const [porTelefono, setPorTelefono] = useState(false)
    const [mensaje, setMensaje] = useState('')
    const [guardando, setGuardando] = useState(false)
    const [publicada, setPublicada] = useState(false)
    const [lista, setLista] = useState(!editar)

    // Actualizar los campos del formulario
    const campo = (k) => ({
        value: datos[k] ?? '',
        onChange: e => setDatos(d => ({
            ...d,
            [k]: e.target.value
        }))
    })

    // Seleccionar o quitar áreas de experiencia
    function seleccionarArea(area) {

        setAreas(anteriores =>
            anteriores.includes(area)
                ? anteriores.filter(a => a !== area)
                : [...anteriores, area]
        )

    }

    // Agregar una etapa
    function agregarEtapa() {

        if (!nuevaEtapa.trim()) return

        setEtapas(anteriores => [
            ...anteriores,
            nuevaEtapa.trim()
        ])

        setNuevaEtapa('')
    }

    // Quitar una etapa
    function quitarEtapa(indice) {

        setEtapas(anteriores =>
            anteriores.filter((_, i) => i !== indice)
        )

    }

    // Recuperar los datos al editar una vacante
    useEffect(() => {

        if (!editar || !sesion?.user?.id) return

        setLista(false)

        supabase
            .from('vacantes')
            .select('*')
            .eq('id', editar)
            .eq('empresa_id', sesion.user.id)
            .single()
            .then(({ data, error }) => {

                if (error) {

                    setMensaje(
                        'No se pudo cargar la vacante: ' +
                        error.message
                    )

                    return
                }

                setDatos(d =>
                    Object.fromEntries(
                        Object.keys(d).map(k => [
                            k,
                            data[k] ?? ''
                        ])
                    )
                )

                setAreas(data.areas_experiencia ?? [])
                setEtapas(data.etapas_seleccion ?? [])

                setPorTelefono(
                    Boolean(data.telefono_contacto)
                )

                setLista(true)

            })

    }, [editar, sesion])

    // Publicar o actualizar la vacante
    async function publicar(e) {

        e.preventDefault()

        if (
            guardando ||
            publicada ||
            !lista ||
            !sesion?.user?.id
        ) return

        setMensaje('')

        // Validar el sueldo
        if (
            !Number.isFinite(Number(datos.sueldo)) ||
            Number(datos.sueldo) <= 0
        ) {
            setMensaje('El sueldo debe ser mayor a 0.')
            return
        }

        // Evitar que una etapa escrita se pierda
        if (nuevaEtapa.trim()) {
            setMensaje(
                'Presione Agregar etapa antes de guardar.'
            )
            return
        }

        setGuardando(true)

        // Información que se guarda en Supabase
        const payload = {
            ...datos,
            sueldo: Number(datos.sueldo),
            dias_horas: datos.dias_horas.trim(),
            areas_experiencia: areas,
            etapas_seleccion: etapas,
            telefono_contacto: porTelefono
                ? datos.telefono_contacto
                : null
        }

        try {

            const consulta = editar

                ? supabase
                    .from('vacantes')
                    .update(payload)
                    .eq('id', editar)
                    .eq('empresa_id', sesion.user.id)
                    .select('id')
                    .single()

                : supabase
                    .from('vacantes')
                    .insert({
                        ...payload,
                        empresa_id: sesion.user.id
                    })

            const { error } = await consulta

            if (error) {

                setMensaje(
                    'No se pudo guardar la vacante: ' +
                    error.message
                )

            } else {

                setPublicada(true)

            }

        } catch {

            setMensaje(
                'Ocurrió un error. Intente nuevamente.'
            )

        } finally {

            setGuardando(false)

        }

    }

    return (

        <div className="contenedor--angosto">

            {/* Regresar a mis vacantes */}

            <Link
                className="con-icono enlace-volver"
                to="/empresa/vacantes"
            >

                <svg
                    className="icono"
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="m15 18-6-6 6-6" />
                </svg>

                Regresar a mis vacantes

            </Link>

            <div className="titulo-pagina">

                <h1>
                    {editar
                        ? 'Editar vacante'
                        : 'Publicar vacante'}
                </h1>

                <p>
                    Llene los datos de su vacante.
                    Los campos con * son obligatorios.
                </p>

            </div>

            <form
                className="formulario"
                onSubmit={publicar}
            >

                {/* 1. DATOS DE LA VACANTE */}

                <section className="tarjeta">

                    <h2>1. Datos de la vacante</h2>

                    {/* Nombre del puesto */}

                    <div className="campo-formulario">

                        <label htmlFor="puesto">
                            Nombre del puesto *
                        </label>

                        <p className="campo-formulario__ayuda">
                            Con palabras sencillas.
                            Ejemplo: Ayudante de panadería.
                        </p>

                        <input
                            id="puesto"
                            type="text"
                            required
                            {...campo('titulo')}
                        />

                    </div>

                    {/* Categoría */}

                    <div className="campo-formulario">

                        <label htmlFor="categoria">
                            Categoría *
                        </label>

                        <select
                            id="categoria"
                            required
                            {...campo('categoria')}
                        >

                            <option value="">
                                Seleccione una categoría
                            </option>

                            {CATEGORIAS.map(c => (

                                <option key={c} value={c}>
                                    {c}
                                </option>

                            ))}

                        </select>

                    </div>

                    {/* Horario */}

                    <div className="campo-formulario">

                        <label htmlFor="horario">
                            Horario *
                        </label>

                        <select
                            id="horario"
                            required
                            {...campo('horario')}
                        >

                            <option value="">
                                Seleccione un horario
                            </option>

                            {HORARIOS.map(h => (

                                <option key={h} value={h}>
                                    {h}
                                </option>

                            ))}

                        </select>

                    </div>

                    {/* Días y horas */}

                    <div className="campo-formulario">

                        <label htmlFor="dias-horas">
                            Días y horas
                        </label>

                        <p className="campo-formulario__ayuda">
                            Ejemplo: Lunes a viernes de 7:00 a 13:00.
                        </p>

                        <input
                            type="text"
                            id="dias-horas"
                            {...campo('dias_horas')}
                        />

                    </div>

                    {/* Sueldo */}

                    <div className="campo-formulario">

                        <label htmlFor="sueldo">
                            Sueldo al mes *
                        </label>

                        <p className="campo-formulario__ayuda">
                            Escriba la cantidad sin comas
                            ni signo de pesos.
                        </p>

                        <input
                            id="sueldo"
                            type="number"
                            min="0.01"
                            step="0.01"
                            required
                            {...campo('sueldo')}
                        />

                    </div>

                    {/* Lugar de trabajo */}

                    <div className="campo-formulario">

                        <label htmlFor="lugar">
                            Lugar de trabajo *
                        </label>

                        <p className="campo-formulario__ayuda">
                            Si tiene varias sucursales,
                            escriba en cuál es.
                        </p>

                        <input
                            id="lugar"
                            type="text"
                            required
                            {...campo('ubicacion')}
                        />

                    </div>

                </section>

                {/* 2. QUÉ HARÁ Y QUÉ NECESITA */}

                <section className="tarjeta">

                    <h2>2. Qué hará y qué necesita</h2>

                    {/* Áreas de experiencia */}

                    <fieldset>

                        <legend>
                            ¿En qué áreas busca experiencia?
                        </legend>

                        <p className="campo-formulario__ayuda">
                            Elija una o más áreas.
                        </p>

                        <div className="columnas">

                            {CATEGORIAS.map(c => (

                                <label
                                    className="opcion"
                                    key={c}
                                >

                                    <input
                                        type="checkbox"
                                        value={c}
                                        checked={areas.includes(c)}
                                        onChange={() =>
                                            seleccionarArea(c)
                                        }
                                    />

                                    {c}

                                </label>

                            ))}

                        </div>

                    </fieldset>

                    {/* Descripción */}

                    <div className="campo-formulario">

                        <label htmlFor="descripcion">
                            Descripción *
                        </label>

                        <p className="campo-formulario__ayuda">
                            Qué hará la persona en su día normal.
                        </p>

                        <textarea
                            id="descripcion"
                            rows={4}
                            required
                            {...campo('descripcion')}
                        />

                    </div>

                    {/* Requisitos */}

                    <div className="campo-formulario">

                        <label htmlFor="requisitos">
                            Requisitos *
                        </label>

                        <p className="campo-formulario__ayuda">
                            Lo que la persona necesita saber o tener.
                        </p>

                        <textarea
                            id="requisitos"
                            rows={4}
                            required
                            {...campo('requisitos')}
                        />

                    </div>

                    {/* Prestaciones */}

                    <div className="campo-formulario">

                        <label htmlFor="prestaciones">
                            Prestaciones *
                        </label>

                        <p className="campo-formulario__ayuda">
                            Ejemplo: vales de despensa, transporte.
                        </p>

                        <textarea
                            id="prestaciones"
                            rows={4}
                            required
                            {...campo('prestaciones')}
                        />

                    </div>

                </section>

                {/* 3. PROCESO DE SELECCIÓN */}

                <section className="tarjeta">

                    <h2>3. Proceso de selección</h2>

                    <p className="campo-formulario__ayuda">
                        Escriba cada etapa, en orden.
                    </p>

                    {/* Mostrar las etapas agregadas */}

                    <ol className="lista lista--etapas">

                        {etapas.map((etapa, i) => (

                            <li
                                key={i}
                                className="tarjeta tarjeta--gris etapa"
                            >

                                <strong>
                                    {i + 1}. {etapa}
                                </strong>

                                <button
                                    type="button"
                                    className="boton-texto"
                                    onClick={() => quitarEtapa(i)}
                                >
                                    Quitar
                                </button>

                            </li>

                        ))}

                    </ol>

                    {/* Escribir una nueva etapa */}

                    <div className="campo-formulario">

                        <label htmlFor="nueva-etapa">
                            Nueva etapa
                        </label>

                        <input
                            id="nueva-etapa"
                            type="text"
                            placeholder="Ejemplo: Entrevista"
                            value={nuevaEtapa}
                            onChange={e =>
                                setNuevaEtapa(e.target.value)
                            }
                            onKeyDown={e => {

                                if (e.key === 'Enter') {

                                    e.preventDefault()
                                    agregarEtapa()

                                }

                            }}
                        />

                    </div>

                    <div className="grupo-botones">

                        <button
                            className="boton boton--secundario"
                            type="button"
                            onClick={agregarEtapa}
                        >
                            + Agregar etapa
                        </button>

                    </div>

                </section>

                {/* 4. CÓMO SE PUEDEN POSTULAR */}

                <section className="tarjeta">

                    <h2>4. ¿Cómo se pueden postular?</h2>

                    <fieldset>

                        <legend className="solo-lector">
                            Forma de postularse
                        </legend>

                        <label className="opcion">

                            <input
                                type="radio"
                                name="postulacion"
                                checked={!porTelefono}
                                onChange={() =>
                                    setPorTelefono(false)
                                }
                            />

                            Solo por la bolsa de trabajo

                        </label>

                        <label className="opcion">

                            <input
                                type="radio"
                                name="postulacion"
                                checked={porTelefono}
                                onChange={() =>
                                    setPorTelefono(true)
                                }
                            />

                            Por la bolsa de trabajo y también
                            por teléfono

                        </label>

                    </fieldset>

                    {/* Mostrar teléfono si se selecciona */}

                    {porTelefono && (

                        <div className="campo-formulario">

                            <label htmlFor="telefono">
                                Teléfono para recibir solicitudes *
                            </label>

                            <p className="campo-formulario__ayuda">
                                10 números. Las personas podrán
                                llamar a este número.
                            </p>

                            <input
                                id="telefono"
                                type="tel"
                                inputMode="numeric"
                                pattern="[0-9]{10}"
                                maxLength={10}
                                autoComplete="tel"
                                required
                                {...campo('telefono_contacto')}
                            />

                        </div>

                    )}

                </section>

                {/* Mensaje de error */}

                {mensaje && (

                    <div
                        className="mensaje mensaje--error"
                        role="alert"
                    >
                        <p>{mensaje}</p>
                    </div>

                )}

                {/* Botones del formulario */}

                <div className="formulario-acciones">

                    <Link
                        className="boton boton--secundario"
                        to="/empresa/vacantes"
                    >
                        Cancelar
                    </Link>

                    <button
                        className="boton boton--coral"
                        type="submit"
                        disabled={
                            guardando ||
                            publicada ||
                            !lista
                        }
                    >

                        {guardando
                            ? 'Guardando...'
                            : editar
                                ? 'Guardar cambios'
                                : 'Publicar vacante'}

                    </button>

                </div>

            </form>

            {/* VENTANA DE CONFIRMACIÓN */}

            {publicada && (

                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1000,
                        padding: '20px'
                    }}
                >

                    <div
                        className="tarjeta"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="titulo-confirmacion"
                        style={{
                            width: '100%',
                            maxWidth: '480px',
                            backgroundColor: 'white',
                            textAlign: 'center',
                            padding: '32px',
                            borderRadius: '16px'
                        }}
                    >

                        <svg
                            width="64"
                            height="64"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#32845b"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >

                            <circle cx="12" cy="12" r="10" />
                            <path d="m8 12 3 3 5-6" />

                        </svg>

                        <h2 id="titulo-confirmacion">

                            {editar
                                ? '¡Cambios guardados!'
                                : '¡Vacante publicada!'}

                        </h2>

                        <p>

                            {editar
                                ? 'Los cambios se guardaron correctamente.'
                                : 'Su vacante se ha publicado correctamente.'}

                        </p>

                        <p>
                            Puede consultar las solicitudes
                            recibidas desde Mis vacantes.
                        </p>

                        <button
                            className="boton boton--coral boton--bloque"
                            type="button"
                            autoFocus
                            onClick={() =>
                                navigate('/empresa/vacantes')
                            }
                        >
                            Ir a mis vacantes
                        </button>

                    </div>

                </div>

            )}

        </div>

    )
}
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import TarjetaVacante from '../components/TarjetaVacante'
import { HORARIOS, CATEGORIAS } from '../lib/opciones'

// Quita acentos y pasa a minusculas, para que "panaderia" encuentre "Panadería"!!!!
const limpiar = texto =>
    String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export default function ListadoVacantes() {
    const [vacantes, setVacantes] = useState([])
    const [busqueda, setBusqueda] = useState('')
    const [horario, setHorario] = useState('')
    const [categoria, setCategoria] = useState('')
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')

    // Se vuelve a consultar cada vez que cambia el horario o la categoria
    useEffect(() => {
        // si cambian el filtro rapido, ignoramos la respuesta vieja
        let vigente = true

        async function cargar() {
            setCargando(true)
            setError('')

            let consulta = supabase
                .from('vacantes')
                .select('*, empresa:perfiles(nombre)') // JOIN con la empresa
                .eq('estado', 'activa')
                .order('creada_en', { ascending: false })

            if (horario) consulta = consulta.eq('horario', horario)
            if (categoria) consulta = consulta.eq('categoria', categoria)

            const { data, error } = await consulta

            if (!vigente) return

            if (error) {
                console.log(error.message)
                setError('No se pudieron cargar las vacantes. Intente de nuevo.')
                setVacantes([])
            } else {
                setVacantes(data)
            }
            setCargando(false)
        }

        cargar()

        return () => { vigente = false }
    }, [horario, categoria])

    // La busqueda se hace aqui: por puesto, empresa o lugar, sin importar acentos
    const buscado = limpiar(busqueda.trim())
    const resultados = vacantes.filter(v =>
        limpiar(v.titulo).includes(buscado) ||
        limpiar(v.empresa?.nombre).includes(buscado) ||
        limpiar(v.ubicacion).includes(buscado)
    )

    return (
        <>
            <div className="titulo-pagina">
                <h1>Encuentre su próximo empleo</h1>
                <p>Busque por puesto, empresa o lugar, y filtre por horario o categoría.</p>
            </div>

            {/* Buscador: sin boton, se filtra solo al escribir */}
            <form className="tarjeta tarjeta--gris buscador" role="search" onSubmit={e => e.preventDefault()}>
                <div className="campo-formulario">
                    <label htmlFor="busqueda">Buscar por puesto, empresa o lugar</label>
                    <input
                        id="busqueda"
                        type="search"
                        placeholder="Ejemplo: panadero, Soriana o Monterrey"
                        value={busqueda}
                        onChange={e => setBusqueda(e.target.value)}
                    />
                </div>
            </form>

            <div className="listado seccion">
                {/* Filtros */}
                <form
                    className="tarjeta"
                    aria-label="Filtros de vacantes"
                    onSubmit={e => e.preventDefault()}
                >
                    <h2>Filtros</h2>

                    <div className="campo-formulario">
                        <label htmlFor="filtro-horario">Horario</label>
                        <select
                            id="filtro-horario"
                            value={horario}
                            onChange={e => setHorario(e.target.value)}
                        >
                            <option value="">Todos</option>
                            {HORARIOS.map(h => (
                                <option key={h} value={h}>{h}</option>
                            ))}
                        </select>
                    </div>

                    <div className="campo-formulario">
                        <label htmlFor="filtro-categoria">Categoría</label>
                        <select
                            id="filtro-categoria"
                            value={categoria}
                            onChange={e => setCategoria(e.target.value)}
                        >
                            <option value="">Todas</option>
                            {CATEGORIAS.map(c => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                    </div>

                    {/* Regresa todo a como estaba, igual que en index.html */}
                    <button
                        className="boton boton--secundario"
                        type="button"
                        onClick={() => { setBusqueda(''); setHorario(''); setCategoria('') }}
                    >
                        Quitar filtros
                    </button>


                </form>

                {/* Resultados */}
                <section>
                    <h2 className="solo-lector">Vacantes disponibles</h2>

                    {cargando && <p role="status">Cargando vacantes…</p>}

                    {error && (
                        <div className="mensaje mensaje--error" role="alert">
                            <p>{error}</p>
                        </div>
                    )}

                    {!cargando && !error && resultados.length === 0 && (
                        <p role="status">No hay vacantes para mostrar.</p>
                    )}

                    {!cargando && resultados.length > 0 && (
                        <p role="status">
                            <strong>{resultados.length}</strong>{' '}
                            {resultados.length === 1 ? 'vacante encontrada' : 'vacantes encontradas'}
                        </p>
                    )}

                    <ul className="lista seccion">
                        {resultados.map(v => (
                            <li key={v.id}>
                                <TarjetaVacante vacante={v} />
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
        </>
    )
}
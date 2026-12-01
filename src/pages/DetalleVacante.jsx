import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

// Convierte un texto con varias lineas en una lista de renglones
const lineas = texto =>
  String(texto || '')
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean)

// Muestra un texto: si trae varios renglones va como lista, si no como parrafo
function Texto({ valor }) {
  const l = lineas(valor)
  if (l.length <= 1) return <p>{l[0]}</p>
  return (
    <ul className="lista-puntos">
      {l.map((x, i) => <li key={i}>{x}</li>)}
    </ul>
  )
}

// RF-003, RF-051, RF-004 y RF-054: detalle de la vacante y boton Postularme
export default function DetalleVacante() {
  const { id } = useParams()
  const { sesion, perfil } = useAuth()

  const [vacante, setVacante] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState('')
  const [exito, setExito] = useState(false)
  const [enviando, setEnviando] = useState(false)

  // Traer la vacante de la direccion /vacantes/:id
  useEffect(() => {
    let vigente = true

    async function cargar() {
      setCargando(true)

      const { data, error } = await supabase
        .from('vacantes')
        .select('*, empresa:perfiles(nombre)')
        .eq('id', id)
        .maybeSingle()

      if (!vigente) return

      if (error) console.log(error.message)
      setVacante(data ?? null)
      setCargando(false)
    }

    cargar()

    return () => { vigente = false }
  }, [id])

  // Postularme: el candidato no aprobado lo bloquea RLS, no el codigo
  async function postularme() {
    setMensaje('')
    setExito(false)
    setEnviando(true)

    const { error } = await supabase
      .from('solicitudes')
      .insert({ vacante_id: vacante.id, candidato_id: sesion.user.id })

    setEnviando(false)

    if (error?.code === '23505') {
      setMensaje('Ya se postuló a esta vacante.')
    } else if (error) {
      console.log(error.message)
      setMensaje('Su registro aún no ha sido aprobado por AMAC. Por favor espere.')
    } else {
      setExito(true)
      setMensaje('¡Listo! Su solicitud fue enviada.')
    }
  }

  if (cargando) return <p role="status">Cargando vacante…</p>

  if (!vacante) {
    return (
      <>
        <Link className="con-icono enlace-volver" to="/">‹ Regresar a las vacantes</Link>
        <div className="tarjeta">
          <h1>No encontramos esta vacante</h1>
          <p>Puede que ya no esté disponible.</p>
        </div>
      </>
    )
  }

  const sueldo = Number(vacante.sueldo).toLocaleString('es-MX')
  const esEmpresa = perfil?.rol === 'empresa'
  const dias = vacante.dias_horas
  const areas = vacante.areas_experiencia
  const etapas = vacante.etapas_seleccion

  return (
    <>
      <Link className="con-icono enlace-volver" to="/">‹ Regresar a las vacantes</Link>

      <div className="detalle">
        {/* Informacion de la vacante */}
        <article>
          <div className="titulo-pagina">
            <h1>{vacante.titulo}</h1>
            <p className="texto-2">{vacante.empresa?.nombre}</p>
          </div>

          <ul className="etiquetas-experiencia">
            <li className="etiqueta-experiencia">{vacante.horario}</li>
            <li className="etiqueta-experiencia">{vacante.categoria}</li>
          </ul>

          <section>
            <h2>Lugar de trabajo</h2>
            <p>{vacante.ubicacion}</p>
          </section>

          {dias && (
            <section>
              <h2>Días y horas</h2>
              <p>{dias}</p>
            </section>
          )}

          <section>
            <h2>Qué hará</h2>
            <Texto valor={vacante.descripcion} />
          </section>

          <section>
            <h2>Requisitos</h2>
            <Texto valor={vacante.requisitos} />
          </section>

          <section>
            <h2>Prestaciones</h2>
            <Texto valor={vacante.prestaciones} />
          </section>

          {areas?.length > 0 && (
            <section>
              <h2>Experiencia que se busca</h2>
              <ul className="etiquetas-experiencia">
                {areas.map(a => (
                  <li className="etiqueta-experiencia" key={a}>{a}</li>
                ))}
              </ul>
            </section>
          )}

          {etapas?.length > 0 && (
            <section>
              <h2>Proceso de selección</h2>
              <ol className="lista-puntos">
                {etapas.map((e, i) => <li key={i}>{e}</li>)}
              </ol>
            </section>
          )}
        </article>

        {/* Sueldo y botones */}
        <aside className="tarjeta tarjeta--destacada" aria-label="Postulación">
          <p className="texto-2">Sueldo</p>
          <p><strong>${sueldo} al mes</strong></p>

          {mensaje && (
            <div
              className={'mensaje ' + (exito ? 'mensaje--exito' : 'mensaje--aviso')}
              role={exito ? 'status' : 'alert'}
            >
              <p>{mensaje}</p>
            </div>
          )}

          <div className="grupo-botones">
            {/* Sin sesion: el boton lleva al login */}
            {!sesion && (
              <Link className="boton boton--coral" to="/login">
                Postularme
              </Link>
            )}

            {/* Las empresas no se postulan */}
            {sesion && !esEmpresa && (
              <button
                className="boton boton--coral"
                type="button"
                onClick={postularme}
                disabled={enviando || exito}
              >
                {enviando ? 'Enviando…' : 'Postularme'}
              </button>
            )}

            {/* Llamar: solo si la vacante tiene telefono */}
            {vacante.telefono_contacto && (
              <a
                className="boton boton--secundario"
                href={`tel:${vacante.telefono_contacto}`}
              >
                Llamar
              </a>
            )}
          </div>

          {sesion && exito && (
            <Link to="/mis-solicitudes">Ver mis solicitudes</Link>
          )}
        </aside>
      </div>
    </>
  )
}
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

// RF-005 y RF-006: mis solicitudes y cancelar
export default function MisSolicitudes() {
  const { sesion } = useAuth()

  const [solicitudes, setSolicitudes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState('')

  // sirve para volver a cargar la lista despues de cancelar
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!sesion) return

    async function cargar() {
      const { data, error } = await supabase
        .from('solicitudes')
        .select('id, estatus, creada_en, vacante:vacantes(titulo, empresa:perfiles(nombre))')
        .eq('candidato_id', sesion.user.id)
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

  // Cancelar pide confirmacion
  async function cancelar(solicitud) {
    if (!window.confirm('¿Seguro que quiere cancelar esta solicitud?')) return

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
      <div className="titulo-pagina">
        <h1>Mis solicitudes</h1>
        <p>Aquí puede ver a qué vacantes se postuló y cómo van.</p>
      </div>

      {mensaje && (
        <div className="mensaje mensaje--error" role="alert">
          <p>{mensaje}</p>
        </div>
      )}

      {cargando && <p role="status">Cargando solicitudes…</p>}

      {!cargando && !mensaje && solicitudes.length === 0 && (
        <div className="tarjeta">
          <h2>Todavía no tiene solicitudes</h2>
          <p>Cuando se postule a una vacante va a aparecer aquí.</p>
          <Link className="boton boton--coral" to="/">Ver vacantes</Link>
        </div>
      )}

      <ul className="lista">
        {solicitudes.map(s => {
          // solo se puede cancelar si todavia no la resuelven
          const sePuedeCancelar = s.estatus === 'Enviada' || s.estatus === 'En revisión'

          return (
            <li key={s.id}>
              <article className={'tarjeta' + (sePuedeCancelar ? ' tarjeta--destacada' : '')}>
                <div>
                  <h2>{s.vacante?.titulo}</h2>
                  <p className="texto-2">{s.vacante?.empresa?.nombre}</p>
                </div>

                <p>
                  <span className="texto-2">Fecha de solicitud: </span>
                  {new Date(s.creada_en).toLocaleDateString('es-MX')}
                </p>

                <p>
                  <span className="texto-2">Estatus: </span>
                  <span className={'etiqueta-estatus etiqueta-estatus--' + CLASES[s.estatus]}>
                    {s.estatus}
                  </span>
                </p>

                {sePuedeCancelar && (
                  <div className="grupo-botones">
                    <button
                      className="boton boton--secundario"
                      type="button"
                      onClick={() => cancelar(s)}
                    >
                      Cancelar solicitud
                      <span className="solo-lector"> de {s.vacante?.titulo}</span>
                    </button>
                  </div>
                )}
              </article>
            </li>
          )
        })}
      </ul>
    </>
  )
}
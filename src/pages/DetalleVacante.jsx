import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import IconoTelefono from '../components/IconoTelefono'

// Convierte un texto con varias lineas en una lista de renglones
const lineas = texto =>
  String(texto || '')
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean)


// Muestra un texto: con "lista" siempre van puntitos (requisitos y prestaciones, como en Figma)
// sin "lista" va como parrafo si es un solo renglon
function Texto({ valor, lista }) {
  const l = lineas(valor)
  if (!lista && l.length <= 1) return <p>{l[0]}</p>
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
  // Como prefiere que lo contacten, empieza con lo que eligio en su registro
  const [contacto, setContacto] = useState(perfil?.aviso_por === 'celular' ? 'telefono' : 'correo')
  // Si ya se postulo a esta vacante, aqui guardo su solicitud (estatus y fecha)
  const [miSolicitud, setMiSolicitud] = useState(null)


  // Cuando llega el perfil, marco lo que eligio en su registro (solo si si tiene telefono)
  useEffect(() => {
    setContacto(perfil?.aviso_por === 'celular' && perfil?.telefono ? 'telefono' : 'correo')
  }, [perfil])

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

      // Si inicio sesion, reviso si ya se postulo a esta vacante
      if (sesion) {
        const { data: s } = await supabase
          .from('solicitudes')
          .select('estatus, creada_en')
          .eq('vacante_id', id)
          .eq('candidato_id', sesion.user.id)
          .maybeSingle()
        if (!vigente) return
        setMiSolicitud(s)
      }

      setCargando(false)
    }

    cargar()

    return () => { vigente = false }
  }, [id, sesion])

  // Postularme: el candidato no aprobado lo bloquea RLS, no el codigo
  async function postularme() {
    setMensaje('')
    setExito(false)
    setEnviando(true)

    const { error } = await supabase
      .from('solicitudes')
      .insert({ vacante_id: vacante.id, candidato_id: sesion.user.id, contacto_por: contacto })

    setEnviando(false)

    if (error?.code === '23505') {
      setMensaje('Ya se postuló a esta vacante.')
    } else if (error) {
      console.log(error.message)
      setMensaje('Su registro aún no ha sido aprobado por AMAC. Por favor espere.')
    } else {
      setExito(true)
      setMiSolicitud({ estatus: 'Enviada', creada_en: new Date().toISOString() })
    }
  }

  if (cargando) return <p role="status">Cargando vacante…</p>

  if (!vacante) {
    return (
      <>
        <p>
          <Link className="con-icono" to="/">
            <svg className="icono" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6" /></svg>
            Regresar a las vacantes
          </Link>
        </p>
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
      {/* para regresar al listado de trabajos */}
      <p>
        <Link className="con-icono" to="/">
          <svg className="icono" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6" /></svg>
          Regresar a las vacantes
        </Link>
      </p>

      {/* la info de la vacante y el cuadro para postularse, en cel uno abajo del otro */}
      <div className="detalle seccion">
        <article>
          <div className="titulo-pagina">
            <h1>{vacante.titulo}</h1>
            <p>{vacante.empresa?.nombre}</p>
          </div>

          {/* los datos mas importantes en las tarjetas grises, como en vacante.html */}
          <ul className="lista columnas">
            <li className="tarjeta tarjeta--gris">
              <span className="texto-2">Sueldo</span>
              <strong>${sueldo} al mes</strong>
            </li>
            <li className="tarjeta tarjeta--gris">
              <span className="texto-2">Lugar</span>
              <strong>{vacante.ubicacion}</strong>
            </li>
            <li className="tarjeta tarjeta--gris">
              <span className="texto-2">Horario</span>
              <strong>{vacante.horario}{dias ? `, ${dias}` : ''}</strong>
            </li>
            <li className="tarjeta tarjeta--gris">
              <span className="texto-2">Categoría</span>
              <strong>{vacante.categoria}</strong>
            </li>
          </ul>

          <section className="seccion">
            {/* solo sale si la empresa marco areas de experiencia */}
            {areas?.length > 0 && (
              <div className="con-icono">
                <p className="texto-2">Buscan experiencia en:</p>
                <ul className="etiquetas-experiencia">
                  {areas.map(a => <li className="etiqueta-experiencia" key={a}>{a}</li>)}
                </ul>
              </div>
            )}
            <h2>¿Qué hará?</h2>
            <Texto valor={vacante.descripcion} />
          </section>

          <section className="seccion">
            <h2>Requisitos</h2>
            <Texto valor={vacante.requisitos} lista />
          </section>

          <section className="seccion">
            <h2>Prestaciones</h2>
            <Texto valor={vacante.prestaciones} lista />
          </section>

          {/* RF-055: las etapas que puso la empresa al publicar */}
          {etapas?.length > 0 && (
            <section className="seccion">
              <h2>¿Qué pasa después de postularse?</h2>
              <ol className="lista-puntos">
                {etapas.map((e, i) => <li key={i}>{e}</li>)}
              </ol>
            </section>
          )}

          <div className="mensaje mensaje--aviso seccion">
            <svg className="icono" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" />
            </svg>
            <p>Ninguna empresa de esta bolsa le debe pedir dinero para contratarlo. Si se lo piden, repórtelo.</p>          </div>

          {/* Abre un correo a AMAC con el nombre de la vacante ya escrito */}
          <p className="seccion">
            <a className="con-icono texto-2" href={`mailto:contacto@somosamac.org?subject=Reporte de vacante: ${vacante.titulo}`}>
              <svg className="icono" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><path d="M4 22v-7" />
              </svg>
              Reportar esta vacante si le parece sospechosa
            </a>
          </p>

        </article>

        {/* RF-004: el cuadro para postularse */}
        <aside className="tarjeta" aria-labelledby="titulo-postular">
          <h2 id="titulo-postular">¿Le interesa este empleo?</h2>

          {/* Si ya se postulo: en vez del boton le digo como va su solicitud */}
          {sesion && !esEmpresa && miSolicitud && (
            <>
              <div className={'mensaje ' + (exito ? 'mensaje--exito' : 'mensaje--aviso')} role="status">
                <p>
                  {exito
                    ? '¡Listo! Su solicitud fue enviada.'
                    : `Ya se postuló a esta vacante el ${new Date(miSolicitud.creada_en).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })}.`}
                  {' '}Estatus: <strong>{miSolicitud.estatus}</strong>.
                </p>
                {miSolicitud.estatus === 'Cancelada' && <p>Usted retiró esta solicitud, así que ya no puede volver a postularse.</p>}
              </div>
              <Link className="boton boton--secundario boton--bloque" to="/mis-solicitudes">Ver mis solicitudes</Link>
            </>
          )}

          {/* Solo el candidato que todavia no se postula elige como lo contactan */}
          {sesion && !esEmpresa && !miSolicitud && (
            <fieldset>
              <legend>¿Cómo prefiere que la empresa lo contacte?</legend>
              {perfil?.telefono && (
                <label className="opcion">
                  <input type="radio" name="contacto" value="telefono"
                    checked={contacto === 'telefono'} onChange={e => setContacto(e.target.value)} />
                  Por teléfono: {perfil.telefono}
                </label>
              )}
              <label className="opcion">
                <input type="radio" name="contacto" value="correo"
                  checked={contacto === 'correo'} onChange={e => setContacto(e.target.value)} />
                Por correo: {sesion.user.email}
              </label>
            </fieldset>
          )}

          {/* el mensaje de error, por ejemplo si todavia no lo aprueba AMAC */}
          {mensaje && (
            <div className="mensaje mensaje--aviso" role="alert">
              <p>{mensaje}</p>
            </div>
          )}

          {/* Sin sesion: el boton lleva al login */}
          {!sesion && (
            <Link className="boton boton--coral boton--bloque" to="/login">Postularme</Link>
          )}

          {/* Las empresas no se postulan, y si ya se postulo tampoco sale */}
          {sesion && !esEmpresa && !miSolicitud && (
            <button className="boton boton--coral boton--bloque" type="button" onClick={postularme} disabled={enviando}>
              {enviando ? 'Enviando…' : 'Postularme'}
            </button>
          )}

          {/* RF-051: llamar solo si la empresa puso telefono */}
          {vacante.telefono_contacto && (
            <>
              <hr />
              <p className="texto-2">Esta empresa también recibe solicitudes por teléfono:</p>
              <p><strong>{vacante.telefono_contacto}</strong></p>
              <a className="boton boton--secundario boton--bloque" href={`tel:${vacante.telefono_contacto}`}>
                <IconoTelefono /> Llamar a la empresa
              </a>
            </>
          )}
        </aside>
      </div>
    </>
  )
}

import { Link } from 'react-router-dom'

export default function TarjetaVacante({ vacante }) {
  // 9500 -> "9,500"
  const sueldo = Number(vacante.sueldo).toLocaleString('es-MX')

  // Las prestaciones pueden ser un texto largo con varias lineas: en la tarjeta va un resumen
  const prestaciones = vacante.prestaciones.replace(/\s*\n\s*/g, ', ')
  const resumen = prestaciones.length > 90 ? prestaciones.slice(0, 90).trim() + '…' : prestaciones

  return (
    <article className="tarjeta">
      {/* nombre del puesto y empresa */}
      <div>
        <h3>{vacante.titulo}</h3>
        <p className="texto-2">{vacante.empresa?.nombre}</p>
      </div>

      {/* sueldo, lugar y prestaciones */}
      <div>
        <p>
          <span className="texto-2">Sueldo:</span> <strong>${sueldo} al mes</strong>
        </p>
        <p>
          <span className="texto-2">Lugar:</span> {vacante.ubicacion}
        </p>
        <p>
          <span className="texto-2">Prestaciones:</span> {resumen}
        </p>
      </div>

      {/* etiquetas del horario y la categoria */}
      <ul className="etiquetas-experiencia">
        <li className="etiqueta-experiencia">{vacante.horario}</li>
        <li className="etiqueta-experiencia">{vacante.categoria}</li>
      </ul>

      {/* con solo-lector aclaramos a cual vacante pertenece cada boton */}
      <div className="grupo-botones">
        <Link className="boton boton--coral" to={`/vacantes/${vacante.id}`}>
          Ver detalles<span className="solo-lector"> de {vacante.titulo}</span>
        </Link>
      </div>
    </article>
  )
}

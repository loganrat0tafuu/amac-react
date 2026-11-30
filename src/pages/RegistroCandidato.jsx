import { Fragment, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

// Opciones de los select. Las pongo en listas para no escribir 31 <option> a mano
const dias = Array.from({ length: 31 }, (_, i) => i + 1)
const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
const anios = Array.from({ length: 36 }, (_, i) => 1965 - i) // de 1965 a 1930
const nivelesEstudio = ['Sin estudios', 'Primaria', 'Secundaria', 'Preparatoria', 'Carrera técnica', 'Licenciatura', 'Posgrado']
const municipios = ['Apodaca', 'García', 'General Escobedo', 'Guadalupe', 'Juárez', 'Monterrey', 'San Nicolás de los Garza', 'San Pedro Garza García', 'Santa Catarina', 'Otro']
const areas = [
    { valor: 'almacen', texto: 'Almacén' },
    { valor: 'cocina', texto: 'Cocina' },
    { valor: 'ventas', texto: 'Ventas' },
    { valor: 'limpieza', texto: 'Limpieza' },
    { valor: 'atencion-cliente', texto: 'Atención al cliente' },
    { valor: 'seguridad', texto: 'Seguridad' },
    { valor: 'oficina', texto: 'Oficina' },
    { valor: 'otro', texto: 'Otro' },
]
const nombresPasos = ['Sus datos', 'Dirección', 'Experiencia']

// Calcula la edad con la fecha de nacimiento (la base de datos pide la edad)
function calcularEdad(anio, mes, dia) {
    const hoy = new Date()
    let edad = hoy.getFullYear() - anio
    // si todavia no llega su cumpleaños este año, le resto uno
    if (hoy.getMonth() + 1 < mes || (hoy.getMonth() + 1 === mes && hoy.getDate() < dia)) edad--
    return edad
}

// Los circulitos de los pasos. Antes los copiabamos en cada paso, ahora es un componente
function Pasos({ actual }) {
    return (
        <ol className="pasos" aria-label="Pasos del registro">
            {nombresPasos.map((nombre, i) => {
                const numero = i + 1
                const listo = numero < actual
                const esActual = numero === actual
                return (
                    <Fragment key={nombre}>
                        {i > 0 && <li className="pasos__linea" aria-hidden="true"></li>}
                        <li className={`pasos__item${listo ? ' pasos__item--listo' : ''}${esActual ? ' pasos__item--actual' : ''}`}
                            aria-current={esActual ? 'step' : undefined}>
                            {/* si ya esta listo no pongo numero, la palomita la pone el CSS con ::after */}
                            <span className="pasos__numero" aria-hidden={listo ? 'true' : undefined}>{listo ? '' : numero}</span>
                            <span>{nombre}{listo && <span className="solo-lector"> (completado)</span>}</span>
                        </li>
                    </Fragment>
                )
            })}
        </ol>
    )
}

export default function RegistroCandidato() {
    const [paso, setPaso] = useState(1)
    // Todos los datos del formulario en un solo objeto
    const [datos, setDatos] = useState({
        nombres: '', apellido_paterno: '', apellido_materno: '',
        dia: '', mes: '', anio: '', sexo: '', estudios: '',
        correo: '', celular: '', aviso: 'correo', contrasena: '',
        calle: '', colonia: '', codigo_postal: '', municipio: '',
        experiencia: '', habilidades: '',
    })
    const [areasElegidas, setAreasElegidas] = useState([])
    const [terminos, setTerminos] = useState(false)
    const [mostrar, setMostrar] = useState(false)
    const [mensaje, setMensaje] = useState('')
    const [enviando, setEnviando] = useState(false)
    const [creada, setCreada] = useState(false)

    // Un solo onChange para todos los campos: usa el name del campo para saber cual cambiar
    function cambiar(evento) {
        setDatos({ ...datos, [evento.target.name]: evento.target.value })
    }

    // Si marca la casilla la agrego a la lista, si la desmarca la quito
    function cambiarArea(evento) {
        const { value, checked } = evento.target
        setAreasElegidas(checked ? [...areasElegidas, value] : areasElegidas.filter((a) => a !== value))
    }

    // Cambia de paso y sube la pantalla para que vean el inicio del paso nuevo
    function irAlPaso(numero) {
        setPaso(numero)
        window.scrollTo(0, 0)
    }

    // Cada paso es su propio form: al dar Continuar el navegador revisa los required antes de avanzar
    function continuar(evento) {
        evento.preventDefault()
        irAlPaso(paso + 1)
    }

    async function crearCuenta(evento) {
        evento.preventDefault()
        setMensaje('')
        setEnviando(true)

        const anio = Number(datos.anio)
        const mes = Number(datos.mes)
        const dia = Number(datos.dia)

        // RF-011: los datos extra viajan en options.data y el trigger crear_perfil los guarda en perfiles
        const { error } = await supabase.auth.signUp({
            email: datos.correo,
            password: datos.contrasena,
            options: {
                data: {
                    rol: 'candidato',
                    nombre: datos.nombres,
                    apellido_paterno: datos.apellido_paterno,
                    apellido_materno: datos.apellido_materno,
                    fecha_nacimiento: `${anio}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`,
                    edad: calcularEdad(anio, mes, dia),
                    sexo: datos.sexo,
                    estudios: datos.estudios,
                    telefono: datos.celular || null,
                    aviso_por: datos.aviso,
                    calle: datos.calle,
                    colonia: datos.colonia,
                    codigo_postal: datos.codigo_postal,
                    municipio: datos.municipio,
                    areas: areasElegidas,
                    experiencia: datos.experiencia,
                    habilidades: datos.habilidades,
                },
            },
        })

        setEnviando(false)
        if (error) {
            setMensaje(error.message.includes('already')
                ? 'Ya existe una cuenta con ese correo. Intente iniciar sesión.'
                : 'No pudimos crear su cuenta. Intente de nuevo o llame a AMAC.')
            return
        }
        setCreada(true)
        window.scrollTo(0, 0)
    }

    // Cuando ya se creo la cuenta, en vez del formulario sale la confirmacion
    if (creada) {
        return (
            <div className="confirmacion">
                <div className="confirmacion__icono">
                    <svg className="icono" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5" /></svg>
                </div>
                <h1>Su cuenta está lista</h1>
                <p>AMAC revisará su registro. Mientras tanto puede ver vacantes, pero todavía no postularse.</p>
                <div className="grupo-botones">
                    <Link className="boton boton--coral" to="/">Ver vacantes</Link>
                </div>
            </div>
        )
    }

    return (
        <div className="formulario">
            <h1>Crear mi cuenta para buscar empleo</h1>

            {/* 1, SUS DATOS */}
            {paso === 1 && (
                <form className="tarjeta" onSubmit={continuar} aria-labelledby="titulo-paso-1">
                    <h2 className="solo-lector" id="titulo-paso-1">Paso 1: Sus datos</h2>
                    <Pasos actual={1} />
                    <p className="texto-2">Paso 1 de 3. Los campos con * son obligatorios.</p>

                    <div className="campo-formulario">
                        <label htmlFor="nombres">Nombre(s) *</label>
                        <input type="text" id="nombres" name="nombres" autoComplete="given-name" placeholder=" " required
                            value={datos.nombres} onChange={cambiar} />
                    </div>

                    <div className="columnas">
                        <div className="campo-formulario">
                            <label htmlFor="apellido-paterno">Apellido paterno *</label>
                            <input type="text" id="apellido-paterno" name="apellido_paterno" autoComplete="family-name" placeholder=" " required
                                value={datos.apellido_paterno} onChange={cambiar} />
                        </div>
                        <div className="campo-formulario">
                            <label htmlFor="apellido-materno">Apellido materno *</label>
                            <input type="text" id="apellido-materno" name="apellido_materno" placeholder=" " required
                                value={datos.apellido_materno} onChange={cambiar} />
                        </div>
                    </div>

                    <fieldset>
                        <legend>Fecha de nacimiento *</legend>
                        <div className="columnas columnas--3">
                            <div className="campo-formulario">
                                <label htmlFor="dia">Día</label>
                                <select id="dia" name="dia" required value={datos.dia} onChange={cambiar}>
                                    <option value="">Elija</option>
                                    {dias.map((d) => <option key={d} value={d}>{d}</option>)}
                                </select>
                            </div>
                            <div className="campo-formulario">
                                <label htmlFor="mes">Mes</label>
                                <select id="mes" name="mes" required value={datos.mes} onChange={cambiar}>
                                    <option value="">Elija</option>
                                    {meses.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                                </select>
                            </div>
                            <div className="campo-formulario">
                                <label htmlFor="anio">Año</label>
                                <select id="anio" name="anio" required value={datos.anio} onChange={cambiar}>
                                    <option value="">Elija</option>
                                    {anios.map((a) => <option key={a} value={a}>{a}</option>)}
                                </select>
                            </div>
                        </div>
                    </fieldset>

                    <div className="columnas">
                        <div className="campo-formulario">
                            <label htmlFor="sexo">Sexo *</label>
                            <select id="sexo" name="sexo" required value={datos.sexo} onChange={cambiar}>
                                <option value="">Elija</option>
                                <option>Mujer</option>
                                <option>Hombre</option>
                            </select>
                        </div>
                        <div className="campo-formulario">
                            <label htmlFor="estudios">Máximo nivel de estudios *</label>
                            <select id="estudios" name="estudios" required value={datos.estudios} onChange={cambiar}>
                                <option value="">Elija</option>
                                {nivelesEstudio.map((n) => <option key={n}>{n}</option>)}
                            </select>
                        </div>
                    </div>

                    <hr />

                    <div>
                        <h3>¿Cómo lo contactamos?</h3>
                        <p className="campo-formulario__ayuda">El correo es obligatorio porque con él inicia sesión. El celular es opcional.</p>
                    </div>

                    <div className="campo-formulario">
                        <label htmlFor="correo">Correo electrónico *</label>
                        <p className="campo-formulario__ayuda" id="ayuda-correo">Ejemplo: nombre@correo.com</p>
                        <input type="email" id="correo" name="correo" autoComplete="email" aria-describedby="ayuda-correo" placeholder=" " required
                            value={datos.correo} onChange={cambiar} />
                    </div>

                    <div className="campo-formulario">
                        <label htmlFor="celular">Número de celular</label>
                        <p className="campo-formulario__ayuda" id="ayuda-celular">10 números, sin espacios. Ejemplo: 8112345678</p>
                        <input type="tel" id="celular" name="celular" inputMode="numeric" pattern="[0-9]{10}" maxLength="10" autoComplete="tel-national" aria-describedby="ayuda-celular" placeholder=" "
                            value={datos.celular} onChange={cambiar} />
                    </div>

                    <fieldset>
                        <legend>Si escribió los dos: ¿por dónde prefiere recibir los avisos?</legend>
                        <label className="opcion">
                            <input type="radio" name="aviso" value="correo" checked={datos.aviso === 'correo'} onChange={cambiar} />
                            Por correo electrónico
                        </label>
                        <label className="opcion">
                            <input type="radio" name="aviso" value="celular" checked={datos.aviso === 'celular'} onChange={cambiar} />
                            Por mensaje al celular
                        </label>
                    </fieldset>

                    <div className="campo-formulario">
                        <label htmlFor="clave">Cree una contraseña *</label>
                        <p className="campo-formulario__ayuda" id="ayuda-clave">Mínimo 8 letras o números. Guárdela en un lugar seguro.</p>
                        <div className="campo-formulario__grupo">
                            <input type={mostrar ? 'text' : 'password'} id="clave" name="contrasena" minLength="8" autoComplete="new-password" aria-describedby="ayuda-clave" required
                                value={datos.contrasena} onChange={cambiar} />
                            <button className="boton-texto" type="button" aria-controls="clave" aria-pressed={mostrar} onClick={() => setMostrar(!mostrar)}>
                                <svg className="icono" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                    <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" /><circle cx="12" cy="12" r="3" />
                                </svg>
                                {mostrar ? 'Ocultar' : 'Mostrar'}
                            </button>
                        </div>
                    </div>

                    <div className="formulario-acciones">
                        <Link className="boton boton--secundario" to="/login">Cancelar registro</Link>
                        <button className="boton boton--coral" type="submit">Continuar al paso 2</button>
                    </div>
                </form>
            )}

            {/* 2, DIRECCION */}
            {paso === 2 && (
                <form className="tarjeta" onSubmit={continuar} aria-labelledby="titulo-paso-2">
                    <h2 className="solo-lector" id="titulo-paso-2">Paso 2: Dirección</h2>
                    <Pasos actual={2} />
                    <p className="texto-2">Paso 2 de 3. Los campos con * son obligatorios.</p>

                    <div className="campo-formulario">
                        <label htmlFor="calle">Calle y número *</label>
                        <p className="campo-formulario__ayuda" id="ayuda-calle">Ejemplo: Limón 201</p>
                        <input type="text" id="calle" name="calle" autoComplete="address-line1" aria-describedby="ayuda-calle" placeholder=" " required
                            value={datos.calle} onChange={cambiar} />
                    </div>

                    <div className="columnas">
                        <div className="campo-formulario">
                            <label htmlFor="colonia">Colonia *</label>
                            <input type="text" id="colonia" name="colonia" placeholder=" " required
                                value={datos.colonia} onChange={cambiar} />
                        </div>
                        <div className="campo-formulario">
                            <label htmlFor="codigo-postal">Código postal *</label>
                            <input type="text" id="codigo-postal" name="codigo_postal" inputMode="numeric" pattern="[0-9]{5}" maxLength="5" autoComplete="postal-code" placeholder=" " required
                                value={datos.codigo_postal} onChange={cambiar} />
                        </div>
                    </div>

                    <div className="campo-formulario">
                        <label htmlFor="municipio">Municipio donde vive *</label>
                        <select id="municipio" name="municipio" required value={datos.municipio} onChange={cambiar}>
                            <option value="">Elija</option>
                            {municipios.map((m) => <option key={m}>{m}</option>)}
                        </select>
                    </div>

                    <div className="mensaje">
                        <svg className="icono" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" />
                        </svg>
                        <p>Usamos su dirección para mostrarle qué tan lejos le queda cada empleo.</p>
                    </div>

                    <div className="formulario-acciones">
                        <button className="boton boton--secundario" type="button" onClick={() => irAlPaso(1)}>Regresar al paso 1</button>
                        <button className="boton boton--coral" type="submit">Continuar al paso 3</button>
                    </div>
                </form>
            )}

            {/* 3, EXPERIENCIA */}
            {paso === 3 && (
                <form className="tarjeta" onSubmit={crearCuenta} aria-labelledby="titulo-paso-3">
                    <h2 className="solo-lector" id="titulo-paso-3">Paso 3: Experiencia</h2>
                    <Pasos actual={3} />
                    <p className="texto-2">Paso 3 de 3. Los campos con * son obligatorios.</p>

                    <fieldset>
                        <legend>¿En qué áreas tiene experiencia?</legend>
                        <p className="campo-formulario__ayuda">Marque todas las que apliquen. Las empresas las usan para encontrarlo.</p>
                        <div className="columnas">
                            {areas.map((area) => (
                                <label className="opcion" key={area.valor}>
                                    <input type="checkbox" name="areas" value={area.valor}
                                        checked={areasElegidas.includes(area.valor)} onChange={cambiarArea} />
                                    {area.texto}
                                </label>
                            ))}
                        </div>
                    </fieldset>

                    <div className="campo-formulario">
                        <label htmlFor="experiencia">Experiencia laboral *</label>
                        <p className="campo-formulario__ayuda" id="ayuda-experiencia">Trabajos que ha tenido y cuánto tiempo. Ejemplo: "Encargada de tienda de abarrotes, 15 años".</p>
                        <textarea id="experiencia" name="experiencia" rows="4" aria-describedby="ayuda-experiencia" placeholder=" " required
                            value={datos.experiencia} onChange={cambiar} />
                    </div>

                    <div className="campo-formulario">
                        <label htmlFor="habilidades">Habilidades *</label>
                        <p className="campo-formulario__ayuda" id="ayuda-habilidades">Cosas que sabe hacer bien. Ejemplo: "Manejo de caja, atención a clientes".</p>
                        <textarea id="habilidades" name="habilidades" rows="4" aria-describedby="ayuda-habilidades" placeholder=" " required
                            value={datos.habilidades} onChange={cambiar} />
                    </div>

                    {/* Falta: subir curriculum. Necesita Supabase Storage, lo dejamos como extra */}

                    <label className="opcion">
                        <input type="checkbox" name="terminos" required checked={terminos} onChange={(e) => setTerminos(e.target.checked)} />
                        He leído y acepto los términos y condiciones y el aviso de privacidad. *
                    </label>
                    <a href="https://somosamac.org">Leer términos y aviso de privacidad</a>

                    <div className="mensaje mensaje--aviso">
                        <svg className="icono" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" />
                        </svg>
                        <p>Después de crear su cuenta, AMAC revisará su registro. Mientras tanto podrá ver vacantes, pero no postularse.</p>
                    </div>

                    {/* Solo sale si hubo un error al crear la cuenta */}
                    {mensaje && (
                        <div className="mensaje mensaje--error" role="alert">
                            <p>{mensaje}</p>
                        </div>
                    )}

                    <div className="formulario-acciones">
                        <button className="boton boton--secundario" type="button" onClick={() => irAlPaso(2)}>Regresar al paso 2</button>
                        <button className="boton boton--coral" type="submit" disabled={enviando}>
                            {enviando ? 'Creando su cuenta…' : 'Crear mi cuenta'}
                        </button>
                    </div>
                </form>
            )}
        </div>
    )
}
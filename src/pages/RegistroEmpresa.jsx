import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

const municipios = [
    'Apodaca',
    'García',
    'General Escobedo',
    'Guadalupe',
    'Juárez',
    'Monterrey',
    'San Nicolás de los Garza',
    'San Pedro Garza García',
    'Santa Catarina',
    'Otro'
]

export default function RegistroEmpresa() {

    // Todos los datos del formulario
    const [datos, setDatos] = useState({
        empresa: '',
        giro: '',
        rfc: '',
        telefono_empresa: '',
        correo_empresa: '',
        calle: '',
        colonia: '',
        codigo_postal: '',
        municipio: '',
        contacto_nombres: '',
        contacto_apellido_paterno: '',
        contacto_apellido_materno: '',
        contacto_telefono: '',
        contacto_correo: '',
        contrasena: '',
    })

    const [terminos, setTerminos] = useState(false)
    const [mostrar, setMostrar] = useState(false)
    const [mensaje, setMensaje] = useState('')
    const [enviando, setEnviando] = useState(false)
    const [creada, setCreada] = useState(false)

    // Estados para el logo y la portada
    const [logo, setLogo] = useState(null)
    const [portada, setPortada] = useState(null)
    const [errorImagen, setErrorImagen] = useState('')

    // Actualizar los datos del formulario
    function cambiar(evento) {
        setDatos({
            ...datos,
            [evento.target.name]: evento.target.value
        })
    }

    // Seleccionar y validar imágenes
    function seleccionarImagen(evento, setImagen) {

        const archivo = evento.target.files[0]

        if (!archivo) return

        setErrorImagen('')

        // Validar formato
        if (!['image/png', 'image/jpeg'].includes(archivo.type)) {
            setErrorImagen('La imagen debe ser PNG o JPG.')
            evento.target.value = ''
            return
        }

        // Validar tamaño máximo de 2 MB
        if (archivo.size > 2 * 1024 * 1024) {
            setErrorImagen('La imagen no debe pesar más de 2 MB.')
            evento.target.value = ''
            return
        }

        // Crear vista previa
        const lector = new FileReader()

        lector.onload = () => {
            setImagen(lector.result)
        }

        lector.onerror = () => {
            setErrorImagen('No se pudo leer la imagen.')
        }

        lector.readAsDataURL(archivo)
    }

    // Quitar una imagen
    function quitarImagen(setImagen, id) {

        setImagen(null)

        const input = document.getElementById(id)

        if (input) {
            input.value = ''
        }

        setErrorImagen('')
    }

    // Registrar empresa en Supabase
    async function registrarEmpresa(evento) {

        evento.preventDefault()

        if (enviando) return

        setMensaje('')
        setEnviando(true)

        // RF-015: rol empresa.
        // El trigger crear_perfil guarda los datos en perfiles.

        const { error } = await supabase.auth.signUp({

            email: datos.correo_empresa,
            password: datos.contrasena,

            options: {
                data: {
                    rol: 'empresa',
                    nombre: datos.empresa,
                    giro: datos.giro,
                    rfc: datos.rfc.toUpperCase(),
                    telefono: datos.telefono_empresa,
                    calle: datos.calle,
                    colonia: datos.colonia,
                    codigo_postal: datos.codigo_postal,
                    municipio: datos.municipio,
                    contacto_nombres: datos.contacto_nombres,
                    contacto_apellido_paterno: datos.contacto_apellido_paterno,
                    contacto_apellido_materno: datos.contacto_apellido_materno,
                    contacto_telefono: datos.contacto_telefono,
                    contacto_correo: datos.contacto_correo,
                },
            },
        })

        setEnviando(false)

        if (error) {

            setMensaje(
                error.message.includes('already')
                    ? 'Ya existe una cuenta con ese correo. Intente iniciar sesión.'
                    : 'No pudimos registrar su empresa. Intente de nuevo o llame a AMAC.'
            )

            return
        }

        setCreada(true)
        window.scrollTo(0, 0)
    }

    // Confirmación de registro exitoso
    if (creada) {

        return (

            <div className="confirmacion">

                <div className="confirmacion__icono">

                    <svg
                        className="icono"
                        aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                    >
                        <path d="M20 6 9 17l-5-5" />
                    </svg>

                </div>

                <h1>Su empresa quedó registrada</h1>

                <p>
                    Ya puede entrar a su panel y publicar
                    su primera vacante.
                </p>

                <div className="grupo-botones">

                    <Link
                        className="boton boton--coral"
                        to="/empresa/vacantes"
                    >
                        Ir a mis vacantes
                    </Link>

                </div>

            </div>

        )
    }

    return (

        <>

            {/* TÍTULO DE LA PÁGINA */}

            <div className="titulo-pagina">

                <h1>Registrar mi empresa</h1>

                <p className="texto-2">
                    Publique vacantes para personas adultas mayores.
                    Los campos con * son obligatorios.
                </p>

            </div>

            <form
                className="formulario formulario--ancho"
                onSubmit={registrarEmpresa}
            >

                {/* 1. DATOS DE LA EMPRESA */}

                <section
                    className="tarjeta"
                    aria-labelledby="titulo-datos"
                >

                    <h2 id="titulo-datos">
                        1. Datos de la empresa
                    </h2>

                    <div className="columnas">

                        <div className="campo-formulario">

                            <label htmlFor="empresa">
                                Nombre de la empresa *
                            </label>

                            <input
                                type="text"
                                id="empresa"
                                name="empresa"
                                autoComplete="organization"
                                required
                                value={datos.empresa}
                                onChange={cambiar}
                            />

                        </div>

                        <div className="campo-formulario">

                            <label htmlFor="giro">
                                Giro *
                            </label>

                            <p
                                className="campo-formulario__ayuda"
                                id="ayuda-giro"
                            >
                                A qué se dedica. Ejemplo:
                                comercio, salud, logística.
                            </p>

                            <input
                                type="text"
                                id="giro"
                                name="giro"
                                aria-describedby="ayuda-giro"
                                required
                                value={datos.giro}
                                onChange={cambiar}
                            />

                        </div>

                    </div>

                    <div className="columnas">

                        <div className="campo-formulario">

                            <label htmlFor="rfc">
                                RFC *
                            </label>

                            <p
                                className="campo-formulario__ayuda"
                                id="ayuda-rfc"
                            >
                                12 o 13 caracteres,
                                sin espacios ni guiones.
                            </p>

                            <input
                                type="text"
                                id="rfc"
                                name="rfc"
                                pattern="[A-Za-z0-9]{12,13}"
                                minLength={12}
                                maxLength={13}
                                autoCapitalize="characters"
                                spellCheck={false}
                                aria-describedby="ayuda-rfc"
                                required
                                value={datos.rfc}
                                onChange={cambiar}
                            />

                        </div>

                        <div className="campo-formulario">

                            <label htmlFor="telefono-empresa">
                                Teléfono de la empresa *
                            </label>

                            <p
                                className="campo-formulario__ayuda"
                                id="ayuda-telefono-empresa"
                            >
                                10 números, sin espacios.
                            </p>

                            <input
                                type="tel"
                                id="telefono-empresa"
                                name="telefono_empresa"
                                inputMode="numeric"
                                pattern="[0-9]{10}"
                                maxLength={10}
                                aria-describedby="ayuda-telefono-empresa"
                                required
                                value={datos.telefono_empresa}
                                onChange={cambiar}
                            />

                        </div>

                    </div>

                    <div className="columnas">

                        <div className="campo-formulario">

                            <label htmlFor="correo-empresa">
                                Correo de la empresa *
                            </label>

                            <p
                                className="campo-formulario__ayuda"
                                id="ayuda-correo-empresa"
                            >
                                Con este correo iniciará sesión.
                            </p>

                            <input
                                type="email"
                                id="correo-empresa"
                                name="correo_empresa"
                                autoComplete="email"
                                aria-describedby="ayuda-correo-empresa"
                                required
                                value={datos.correo_empresa}
                                onChange={cambiar}
                            />

                        </div>

                    </div>

                </section>

                {/* 2. DIRECCIÓN */}

                <section
                    className="tarjeta"
                    aria-labelledby="titulo-direccion"
                >

                    <h2 id="titulo-direccion">
                        2. Dirección
                    </h2>

                    <div className="columnas">

                        <div className="campo-formulario">

                            <label htmlFor="calle">
                                Calle y número *
                            </label>

                            <input
                                type="text"
                                id="calle"
                                name="calle"
                                autoComplete="address-line1"
                                required
                                value={datos.calle}
                                onChange={cambiar}
                            />

                        </div>

                        <div className="campo-formulario">

                            <label htmlFor="colonia">
                                Colonia *
                            </label>

                            <input
                                type="text"
                                id="colonia"
                                name="colonia"
                                required
                                value={datos.colonia}
                                onChange={cambiar}
                            />

                        </div>

                    </div>

                    <div className="columnas">

                        <div className="campo-formulario">

                            <label htmlFor="codigo-postal">
                                Código postal *
                            </label>

                            <input
                                type="text"
                                id="codigo-postal"
                                name="codigo_postal"
                                inputMode="numeric"
                                pattern="[0-9]{5}"
                                maxLength={5}
                                autoComplete="postal-code"
                                required
                                value={datos.codigo_postal}
                                onChange={cambiar}
                            />

                        </div>

                        <div className="campo-formulario">

                            <label htmlFor="municipio">
                                Municipio o ciudad *
                            </label>

                            <select
                                id="municipio"
                                name="municipio"
                                required
                                value={datos.municipio}
                                onChange={cambiar}
                            >

                                <option value="">
                                    Elija
                                </option>

                                {municipios.map((m) => (
                                    <option key={m} value={m}>
                                        {m}
                                    </option>
                                ))}

                            </select>

                        </div>

                    </div>

                </section>

                {/* 3. PERSONA DE CONTACTO */}

                <section
                    className="tarjeta"
                    aria-labelledby="titulo-contacto"
                >

                    <h2 id="titulo-contacto">
                        3. Persona de contacto
                    </h2>

                    <div className="columnas">

                        <div className="campo-formulario">

                            <label htmlFor="contacto-nombres">
                                Nombre(s) *
                            </label>

                            <input
                                type="text"
                                id="contacto-nombres"
                                name="contacto_nombres"
                                autoComplete="given-name"
                                required
                                value={datos.contacto_nombres}
                                onChange={cambiar}
                            />

                        </div>

                        <div className="campo-formulario">

                            <label htmlFor="contacto-paterno">
                                Apellido paterno *
                            </label>

                            <input
                                type="text"
                                id="contacto-paterno"
                                name="contacto_apellido_paterno"
                                autoComplete="family-name"
                                required
                                value={datos.contacto_apellido_paterno}
                                onChange={cambiar}
                            />

                        </div>

                    </div>

                    <div className="columnas">

                        <div className="campo-formulario">

                            <label htmlFor="contacto-materno">
                                Apellido materno *
                            </label>

                            <input
                                type="text"
                                id="contacto-materno"
                                name="contacto_apellido_materno"
                                required
                                value={datos.contacto_apellido_materno}
                                onChange={cambiar}
                            />

                        </div>

                        <div className="campo-formulario">

                            <label htmlFor="contacto-telefono">
                                Teléfono de contacto *
                            </label>

                            <input
                                type="tel"
                                id="contacto-telefono"
                                name="contacto_telefono"
                                inputMode="numeric"
                                pattern="[0-9]{10}"
                                maxLength={10}
                                required
                                value={datos.contacto_telefono}
                                onChange={cambiar}
                            />

                        </div>

                    </div>

                    <div className="columnas">

                        <div className="campo-formulario">

                            <label htmlFor="contacto-correo">
                                Correo de contacto *
                            </label>

                            <input
                                type="email"
                                id="contacto-correo"
                                name="contacto_correo"
                                required
                                value={datos.contacto_correo}
                                onChange={cambiar}
                            />

                        </div>

                    </div>

                </section>

                {/* 4. LOGO Y PORTADA */}

                <section
                    className="tarjeta"
                    aria-labelledby="titulo-imagenes"
                >

                    <h2 id="titulo-imagenes">
                        4. Logo y portada
                    </h2>

                    <div className="columnas">

                        {/* LOGO DE LA EMPRESA */}

                        <div
                            className="subida-archivo"
                            style={{
                                border: '2px dashed #85858e',
                                borderRadius: '12px',
                                padding: '20px'
                            }}
                        >

                            <p>
                                <strong>Logo de la empresa</strong>
                            </p>

                            <p id="ayuda-logo">
                                Imagen cuadrada en PNG o JPG,
                                de máximo 2 MB.
                            </p>

                            <input
                                type="file"
                                id="logo"
                                name="logo"
                                className="solo-lector"
                                accept="image/png,image/jpeg"
                                aria-describedby="ayuda-logo"
                                onChange={(e) =>
                                    seleccionarImagen(e, setLogo)
                                }
                            />

                            {/* Vista previa del logo */}

                            {logo && (

                                <div>

                                    <img
                                        src={logo}
                                        alt="Vista previa del logo"
                                        style={{
                                            width: '120px',
                                            height: '120px',
                                            objectFit: 'contain',
                                            borderRadius: '8px',
                                            marginBottom: '12px'
                                        }}
                                    />

                                </div>

                            )}

                            <div className="grupo-botones">

                                <label
                                    htmlFor="logo"
                                    className="boton boton--secundario"
                                >

                                    <svg
                                        className="icono"
                                        aria-hidden="true"
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M12 16V4m-5 5 5-5 5 5M4 20h16" />
                                    </svg>

                                    {logo
                                        ? 'Cambiar logo'
                                        : 'Subir logo'}

                                </label>

                                {logo && (

                                    <button
                                        type="button"
                                        className="boton-texto"
                                        onClick={() =>
                                            quitarImagen(setLogo, 'logo')
                                        }
                                    >
                                        Quitar logo
                                    </button>

                                )}

                            </div>

                        </div>

                        {/* IMAGEN DE PORTADA */}

                        <div
                            className="subida-archivo"
                            style={{
                                border: '2px dashed #85858e',
                                borderRadius: '12px',
                                padding: '20px'
                            }}
                        >

                            <p>
                                <strong>
                                    Imagen de portada (banner)
                                </strong>
                            </p>

                            <p id="ayuda-portada">
                                Imagen horizontal en PNG o JPG,
                                de máximo 2 MB.
                            </p>

                            <input
                                type="file"
                                id="portada"
                                name="portada"
                                className="solo-lector"
                                accept="image/png,image/jpeg"
                                aria-describedby="ayuda-portada"
                                onChange={(e) =>
                                    seleccionarImagen(e, setPortada)
                                }
                            />

                            {/* Vista previa de la portada */}

                            {portada && (

                                <div>

                                    <img
                                        src={portada}
                                        alt="Vista previa de la portada"
                                        style={{
                                            width: '100%',
                                            maxHeight: '160px',
                                            objectFit: 'contain',
                                            borderRadius: '8px',
                                            marginBottom: '12px'
                                        }}
                                    />

                                </div>

                            )}

                            <div className="grupo-botones">

                                <label
                                    htmlFor="portada"
                                    className="boton boton--secundario"
                                >

                                    <svg
                                        className="icono"
                                        aria-hidden="true"
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M12 16V4m-5 5 5-5 5 5M4 20h16" />
                                    </svg>

                                    {portada
                                        ? 'Cambiar portada'
                                        : 'Subir portada'}

                                </label>

                                {portada && (

                                    <button
                                        type="button"
                                        className="boton-texto"
                                        onClick={() =>
                                            quitarImagen(setPortada, 'portada')
                                        }
                                    >
                                        Quitar portada
                                    </button>

                                )}

                            </div>

                        </div>

                    </div>

                    {/* Mensaje de error de imágenes */}

                    {errorImagen && (

                        <div
                            className="mensaje mensaje--error"
                            role="alert"
                        >
                            <p>{errorImagen}</p>
                        </div>

                    )}

                    <p className="campo-formulario__ayuda">
                        Las imágenes se muestran como vista previa.
                        Todavía no se guardan en la base de datos.
                    </p>

                </section>

                {/* 5. CONTRASEÑA Y ACEPTACIÓN */}

                <section
                    className="tarjeta"
                    aria-labelledby="titulo-clave"
                >

                    <h2 id="titulo-clave">
                        5. Contraseña y aceptación
                    </h2>

                    <div className="columnas">

                        <div className="campo-formulario">

                            <label htmlFor="clave">
                                Contraseña *
                            </label>

                            <p
                                className="campo-formulario__ayuda"
                                id="ayuda-clave"
                            >
                                Mínimo 8 caracteres.
                            </p>

                            <div className="campo-formulario__grupo">

                                <input
                                    type={mostrar ? 'text' : 'password'}
                                    id="clave"
                                    name="contrasena"
                                    minLength={8}
                                    autoComplete="new-password"
                                    aria-describedby="ayuda-clave"
                                    required
                                    value={datos.contrasena}
                                    onChange={cambiar}
                                />

                                <button
                                    className="boton-texto"
                                    type="button"
                                    aria-controls="clave"
                                    aria-pressed={mostrar}
                                    onClick={() => setMostrar(!mostrar)}
                                >

                                    <svg
                                        className="icono"
                                        aria-hidden="true"
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 24 24"
                                    >
                                        <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                                        <circle cx="12" cy="12" r="3" />
                                    </svg>

                                    {mostrar
                                        ? 'Ocultar'
                                        : 'Mostrar'}

                                </button>

                            </div>

                        </div>

                    </div>

                    {/* Términos y condiciones */}

                    <label className="opcion">

                        <input
                            type="checkbox"
                            name="terminos"
                            required
                            checked={terminos}
                            onChange={(e) =>
                                setTerminos(e.target.checked)
                            }
                        />

                        He leído y acepto los términos y condiciones
                        y el aviso de privacidad. *

                    </label>

                    <a href="https://somosamac.org">
                        Leer términos y aviso de privacidad
                    </a>

                </section>

                {/* MENSAJE DE ERROR DEL REGISTRO */}

                {mensaje && (

                    <div
                        className="mensaje mensaje--error"
                        role="alert"
                    >
                        <p>{mensaje}</p>
                    </div>

                )}

                {/* BOTONES DEL FORMULARIO */}

                <div className="formulario-acciones">

                    <Link
                        className="boton boton--secundario"
                        to="/login"
                    >
                        Cancelar
                    </Link>

                    <button
                        className="boton boton--coral"
                        type="submit"
                        disabled={enviando}
                    >

                        {enviando
                            ? 'Registrando…'
                            : 'Registrar mi empresa'}

                    </button>

                </div>

            </form>

        </>

    )
}
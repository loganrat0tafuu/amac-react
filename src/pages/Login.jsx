import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function Login() {
    // Lo que la persona va escribiendo en cada campo
    const [correo, setCorreo] = useState('')
    const [contrasena, setContrasena] = useState('')
    // Ahora si funciona el boton de Mostrar contraseña
    const [mostrar, setMostrar] = useState(false)
    const [mensaje, setMensaje] = useState('')
    const [enviando, setEnviando] = useState(false)
    const navigate = useNavigate()

    async function iniciarSesion(evento) {
        evento.preventDefault() // evito que la pagina se recargue como en HTML
        setMensaje('')
        setEnviando(true)

        const { data, error } = await supabase.auth.signInWithPassword({ email: correo, password: contrasena })

        // RF-008: mensaje generico, no decimos si fallo el correo o la contraseña
        if (error) {
            setMensaje('Correo o contraseña incorrectos.')
            setEnviando(false)
            return
        }

        // Veo su rol para mandarlo a su pagina: la empresa a su panel, los demas a las vacantes
        const { data: perfil } = await supabase.from('perfiles').select('rol').eq('id', data.user.id).single()
        navigate(perfil?.rol === 'empresa' ? '/empresa/vacantes' : '/')
    }

    return (
        <form className="formulario formulario--login tarjeta" onSubmit={iniciarSesion}>

            <h1>Iniciar sesión</h1>
            <p className="texto-2">Para personas que buscan empleo, empresas y personal de AMAC.</p>

            {/* Solo aparece si hubo un error */}
            {mensaje && (
                <div className="mensaje mensaje--error" role="alert">
                    <p>{mensaje}</p>
                </div>
            )}

            <div className="campo-formulario">
                <label htmlFor="correo">Correo electrónico</label>
                <input type="email" id="correo" name="correo" autoComplete="email" placeholder="maria.lopez@correo.com" required
                    value={correo} onChange={(e) => setCorreo(e.target.value)} />
            </div>

            <div className="campo-formulario">
                <label htmlFor="clave">Contraseña</label>
                <div className="campo-formulario__grupo">
                    <input type={mostrar ? 'text' : 'password'} id="clave" autoComplete="current-password" required
                        value={contrasena} onChange={(e) => setContrasena(e.target.value)} />
                    <button className="boton-texto" type="button" aria-controls="clave" aria-pressed={mostrar}
                        onClick={() => setMostrar(!mostrar)}>
                        <svg className="icono" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                            <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" /><circle cx="12" cy="12" r="3" />
                        </svg>
                        {mostrar ? 'Ocultar' : 'Mostrar'}
                    </button>
                </div>
            </div>

            <button className="boton boton--coral boton--bloque" type="submit" disabled={enviando}>
                {enviando ? 'Entrando…' : 'Iniciar sesión'}
            </button>

            <Link to="/recuperar-contrasena">¿Olvidó su contraseña?</Link>

            <hr />

            <p><strong>¿Todavía no tiene cuenta?</strong></p>
            <Link className="boton boton--secundario boton--bloque" to="/registro">Registrarme para buscar empleo</Link>
            <Link className="boton boton--secundario boton--bloque" to="/registro-empresa">Registrar mi empresa</Link>

            <hr />
            {/* cualquier persona puede ver las vacantes aunque no tenga cuenta */}
            <Link className="enlace-centrado" to="/">Ver vacantes sin iniciar sesión</Link>

        </form>
    )
}
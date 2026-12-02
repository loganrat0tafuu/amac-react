# Bolsa de Trabajo AMAC

Bolsa de trabajo para personas de 60 años o más, hecha para **asociAMayores A.C. (AMAC)**. Las personas pueden buscar vacantes y postularse, y las empresas pueden publicar vacantes y revisar quién se postuló a sus vacantes.

Es la Entrega 3 del proyecto: pasamos el diseño de la Entrega 2 (HTML y CSS) a una aplicación funcional con **React**, **Supabase** y **Vercel**.

- **Página en línea:** https://amac-react-beta.vercel.app/
- **Repositorio:** https://github.com/loganrat0tafuu/amac-react
- **Video de la presentación:** https://drive.google.com/file/d/1lMUXEeE_A5p-YwpdEU640ve3X1RdThBq/view?usp=drivesdk
- **Diapositivas:** https://canva.link/wzjm6pn06fru1lw 

---

## Integrantes y qué hizo cada una

| Integrante | Qué hizo |
|---|---|
| **Anyelina Montoya** | Arranque del proyecto: limpiar la plantilla de Vite, conectar los estilos de la Entrega 2, `Encabezado`, `Pie` y las rutas. Base de datos en Supabase (`esquema.sql`, columnas extra, trigger y RLS), conexión con Supabase, `AuthContext` y `RutaProtegida`. Inicio y cierre de sesión. Registro de candidato (en 3 pasos) y registro de empresa. Ajustes para que listado, detalle y Mis solicitudes queden como en Figma: contacto preferido, aviso de "Ya se postuló" y ventana para retirar una solicitud. `vercel.json` y revisión de los Pull Requests. |
| **Isabella González** | Flujo de la empresa: Publicar y editar vacante (días y horas, áreas de experiencia y etapas del proceso), Mis vacantes (resumen, número de solicitudes, pausar, reactivar y cerrar) y Solicitudes recibidas (filtros y cambio de estatus). |
| **Eugenia Guerrero** | Creó el proyecto de React con Vite. Flujo del candidato: Listado de vacantes con búsqueda y filtros, componente `TarjetaVacante`, Detalle de vacante con los botones Postularme y Llamar, y Mis solicitudes con la opción de cancelar. |

---

## Tecnologías

- **React 19** con **Vite**: la interfaz de la página.
- **React Router 7**: las rutas (`/`, `/login`, `/vacantes/:id`, `/empresa/vacantes`...) y las rutas protegidas por rol.
- **Supabase**:
  - **Auth** para registrarse, iniciar y cerrar sesión. Las contraseñas solo las maneja Supabase.
  - **PostgreSQL** con 3 tablas: `perfiles`, `vacantes` y `solicitudes`.
  - **RLS** (seguridad por fila) en todas las tablas.
- **Vercel**: publica la página. Cada `git push` a `main` sube una versión nueva.
- Los **CSS de la Entrega 2** (`variables.css`, `base.css`, `layout.css` y `componentes.css`), casi sin cambios.

---


## Cómo correrlo

Hace falta tener Node 20 o más reciente.

```
git clone https://github.com/loganrat0tafuu/amac-react.git
cd amac-react
npm install
```

Luego hay que crear un archivo `.env.local` en la raíz del proyecto, junto a `package.json`, con la URL y la llave de Supabase:

```
VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxx
```

La URL va solo hasta `.supabase.co` (a nosotras se nos coló un `/rest/v1` al final y el login no funcionaba). Ese archivo no se sube a GitHub porque el `.gitignore` lo ignora.

Después:

```
npm run dev
```

y se abre en `http://localhost:5173`. Si cambias algo del `.env.local`, hay que apagar el servidor con Ctrl + C y volver a correrlo.

Para crear la base de datos desde cero, se corre todo `supabase/esquema.sql` en el SQL Editor de Supabase. Ahí está el SQL final que usamos.

## Cuentas de prueba


| Tipo de cuenta | Correo electrónico | Contraseña | Estatus |
|---|---|---|---|
| Usuario | rosa.prueba.amac@gmail.com | Amac2026 | Aprobado |
| Usuario | manuel.prueba.amac@gmail.com | Amac2026 | Sin aprobar |
| Usuario | carmen.prueba.amac@gmail.com | Amac2026 | Aprobado |
| Empresa | laespiga.prueba.amac@gmail.com | Amac2026 | — |
| Empresa | hotelsantalucia.prueba.amac@gmail.com | Amac2026 | — |

El candidato sin aprobar no se puede postular; le sale un aviso de que AMAC todavía no revisa su registro. Para aprobar a alguien, en Supabase se abre la tabla `perfiles` y se cambia `aprobado` a `true`.

## Base de datos

![Diagrama de la base de datos](docs/diagrama-bd.png)

Son tres tablas:

- `perfiles` guarda a cada usuario (candidato, empresa o admin). Usamos la del profe y le agregamos columnas para todo lo que piden nuestros formularios, como apellidos, fecha de nacimiento, dirección, habilidades, RFC y la persona de contacto de la empresa.
- `vacantes` tiene las vacantes de cada empresa, con su estado (activa, pausada o cerrada). Le agregamos los días y horas, las áreas de experiencia y las etapas del proceso.
- `solicitudes` une a un candidato con una vacante y guarda el estatus. No se puede repetir la misma combinación, así nadie se postula dos veces. Le agregamos `contacto_por`, para saber si el candidato prefiere teléfono o correo.

Cuando alguien se registra, el trigger `crear_perfil` le crea su fila en `perfiles` con los datos del formulario.

### Políticas RLS

Las tres tablas tienen RLS activado. Lo importante es que estas reglas las revisa Supabase y no el navegador, así que aunque alguien cambie el código desde su compu, no puede ver ni modificar datos que no son suyos.

En `perfiles`:
- Cada quien ve y edita solo su propio perfil.
- Los perfiles de empresas los puede ver cualquiera, porque su nombre sale en las vacantes.
- Una empresa solo ve los datos de los candidatos que se postularon a sus vacantes, no los de todos.
- Nadie puede cambiarse a sí mismo el rol ni marcarse como aprobado.

En `vacantes`:
- Todos ven las vacantes activas, y cada empresa ve también las suyas aunque estén pausadas o cerradas.
- Si un candidato ya se postuló, sigue viendo esa vacante en Mis solicitudes aunque la empresa la cierre.
- Solo una empresa puede publicar, y siempre a su propio nombre.
- Cada empresa solo puede editar, pausar o cerrar sus vacantes.

En `solicitudes`:
- El candidato ve solo sus solicitudes, y la empresa solo ve las solicitudes de sus propias vacantes.
- Solo un candidato aprobado se puede postular.
- El candidato puede cancelar mientras la solicitud no esté resuelta, pero no una Aceptada o Rechazada.
- La empresa puede poner En revisión, Aceptada o Rechazada, y nada más. De una solicitud solo se puede cambiar el estatus.

Una cosa que mejoraríamos: la política del profe deja ver los perfiles de empresas, y al agregar el RFC y los datos de contacto, esos datos quedan visibles para usuarios con cuenta. A los visitantes sin cuenta les quitamos el permiso y solo ven el nombre y el giro.

## Requerimientos que implementamos

| # | Funcionalidad | RF | Estado | Comentario |
|---|---|---|---|---|
| 1 | Listado de vacantes | RF-001 | Completo | Solo salen las activas |
| 2 | Búsqueda y filtros | RF-002, RF-007 | Completo | Busca por puesto, empresa o lugar, y no importan los acentos |
| 3 | Detalle de vacante | RF-003, RF-051 | Completo | El botón de llamar solo sale si la vacante tiene teléfono |
| 4 | Registro de candidato | RF-011, RF-012, RF-013 | Completo | En tres pasos |
| 5 | Iniciar y cerrar sesión | RF-008, RF-009 | Completo | Si los datos son incorrectos, no especifica si fue el correo o la contraseña |
| 6 | Postularme | RF-004, RF-054 | Completo | Solo se postulan candidatos aprobados (lo revisa RLS). Si ya te postulaste, la vacante te lo dice |
| 7 | Mis solicitudes y cancelar | RF-005, RF-006 | Completo | Pide confirmar antes de retirar |
| 8 | Registro de empresa | RF-015 | Completo | |
| 9 | Publicar vacante | RF-019 | Completo | También sirve para editar |
| 10 | Mis vacantes | RF-020, RF-021 | Completo | |
| 11 | Solicitudes recibidas | RF-022, RF-024 | Completo | La empresa cambia el estatus. Guardar la fecha del cambio es un extra aparte |
| | Rutas protegidas por rol | RF-010 | Completo | |

Extras:

| Funcionalidad | RF | Estado | Comentario |
|---|---|---|---|
| Etapas del proceso | RF-055 | Completo | La empresa las pone al publicar y el candidato las ve en el detalle |
| Panel de administrador | RF-054 | Pendiente | La aprobación funciona, pero se hace desde el Table Editor de Supabase, como indica el PDF |
| Editar perfil | RF-014, RF-017 | Pendiente | Mi perfil y Mi empresa solo tienen un aviso por ahora |
| Vacantes guardadas | RF-041 | Pendiente | Igual, solo el aviso |
| Recuperar contraseña | RF-029 | Pendiente | Las pantallas están diseñadas desde la Entrega 2 |
| Logo de la empresa | RF-016 | Pendiente | |
| Fecha del cambio de estatus | RF-024 | Pendiente | |

Sobre el RF-030 (verificar el correo con un código): la pantalla la diseñamos en la Entrega 2 y Supabase sí lo permite, pero apagamos la confirmación por correo para la demo, como dice la sección 5.4 del PDF. Si la página se usara de verdad, se volvería a prender.

## Seguridad

- El `.env.local` no está en el repositorio.
- No usamos la llave secret en ningún lado, solo la publishable.
- Las tres tablas tienen RLS.
- Las contraseñas las guarda Supabase Auth, nosotras nunca las tocamos.

---

## Accesibilidad

Como la página es para personas de 60 años o más, desde la Entrega 2 cuidamos que fuera fácil de leer y de usar. Al pasarla a React tratamos de no perder nada de eso.

| Qué cuidamos | Cómo lo hicimos |
|---|---|
| **Letra grande** | La letra base es de 18 px, y en pantallas grandes sube a 20 px (`--texto-base` en `variables.css`). |
| **Renglones cortos** | Los renglones tienen un ancho aproximado de 70 caracteres (`max-width: 70ch`), para que no cueste seguir la línea. |
| **Botones fáciles de presionar** | Miden 56 px de alto (`--alto-boton`), pensando en el celular. |
| **No depender solo del color** | Cada estatus tiene su palabra y un icono: flecha para Enviada, reloj para En revisión, palomita para Aceptada y tache para Rechazada. |
| **Campos claros** | Cada campo tiene su etiqueta y, cuando hace falta, un ejemplo, como "10 números, sin espacios. Ejemplo: 8112345678". |
| **Menos trabajo al escribir** | En teléfono y código postal sale el teclado de números (`inputMode="numeric"`), y el navegador puede autollenar nombre, correo y dirección (`autoComplete`). |
| **Formularios cortos** | El registro de candidato va en tres pasos, y lo que escribes no se borra si regresas a un paso anterior. |
| **Evitar errores** | Antes de retirar una solicitud o cerrar una vacante, la página pregunta. En la ventana de retirar, el botón que empieza seleccionado es "No, conservarla" (`autoFocus`), para que nadie borre algo por picar Enter. |
| **Ver la contraseña** | Hay un botón de Mostrar para revisar lo que escribiste. |
| **Navegar con teclado** | Todo se puede usar con Tab, y siempre se ve dónde estás por un borde azul marino de 3 px (`:focus-visible` en `base.css`). Al inicio está el enlace "Saltar al contenido". |
| **Lectores de pantalla** | La página está en español (`lang="es"`). El menú marca dónde estás con `aria-current="page"`. Los iconos tienen `aria-hidden="true"`, y los botones repetidos dicen a qué vacante pertenecen con texto `solo-lector`. Los errores usan `role="alert"` y los avisos `role="status"`. |
| **Celular** | Todo se acomoda de 320 px a 1440 px. En pantallas chicas el menú se vuelve un botón de "Menú" y las columnas se ponen una abajo de otra. |

### Resultado de Lighthouse

Lo corrimos en la página de Vercel, en una ventana de incógnito y en modo Mobile. Sacamos 100 en accesibilidad, igual que en la Entrega 2.

![Puntajes de Lighthouse: Performance 94, Accesibilidad 100, Buenas prácticas 100 y SEO 100](docs/docslighthouse-puntajes.png)

La primera vez el SEO salió en 83, porque faltaban la descripción de la página y el archivo `robots.txt`. Los agregamos y subió a 100.

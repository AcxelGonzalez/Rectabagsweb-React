# RectaBags - Frontend React

Proyecto frontend de **RectaBags**, emprendimiento dedicado a mochilas rolltop y equipamiento de bikepacking, desarrollado para **DSY1104 - Desarrollo Fullstack II**.

La aplicación comenzó como una migración de HTML, CSS, JavaScript y Bootstrap a **React + Vite**. La versión actual incorpora una **API REST con Spring Boot, autenticación JWT y persistencia en PostgreSQL**, para la Evaluación Parcial N.º 3 y EFT.

Implementa tienda, catálogo, ofertas, registro, perfil, carrito, checkout para clientes e invitados, boletas, administración por roles, reportes y cierre de período. LocalStorage conserva el carrito y la sesión; los datos de negocio se guardan en el backend.

**Actualizado al 1 de diciembre de 2026.** La versión integrada fue promovida a `main` mediante los PR [#33 del frontend](https://github.com/AcxelGonzalez/Rectabagsweb-React/pull/33) y [#4 del backend](https://github.com/fabcornejom/rectabags_backend/pull/4). La verificación técnica no sustituye la aprobación académica.

---

## Tecnologías utilizadas

| Área | Tecnologías |
|---|---|
| Frontend | React 19, React DOM 19, React Router DOM 7, JavaScript, HTML5 y CSS3 |
| Interfaz | Bootstrap 5 y estilos propios |
| Desarrollo y compilación | Vite 8, npm y ESLint 10 |
| Comunicación HTTP | Axios e interceptores de autenticación |
| Backend integrado | Java 17, Spring Boot 4.2, Spring Security, JPA y API REST |
| Persistencia de negocio | PostgreSQL; entorno local verificado con PostgreSQL 19 |
| Persistencia del navegador | LocalStorage para JWT, copia de sesión y carritos |
| Pruebas frontend | Vitest 5, jsdom 30, mocks, spies y cobertura V8 |
| Pruebas backend | JUnit, Mockito y pruebas de integración con PostgreSQL |

Las versiones exactas de las dependencias del frontend están registradas en `package-lock.json`.

---

## Funcionalidades implementadas

### Navegación y página principal

- Navegación mediante React Router, rutas dinámicas y redirecciones.
- Layout reutilizable con Header, Footer, menú responsive y contador del carrito.
- Inicio con hero, secciones informativas y accesos a la tienda y redes sociales.
- Actualización del scroll y títulos de página mediante componentes y hooks compartidos.
- Vistas diferenciadas para visitante, CLIENTE, VENDEDOR y ADMIN.
- Protección de rutas administrativas y pantalla para rutas inexistentes.
- Estados diferenciados de carga, error, ausencia de resultados y elemento inexistente.

### Catálogo y ofertas

`ProductProvider` obtiene productos y categorías desde la API. El catálogo comercial **ya no se persiste en LocalStorage**.

- Tarjetas de producto reutilizables.
- Búsqueda desde el catálogo y desde el Header mediante parámetros de URL.
- Filtros por categoría combinables con la búsqueda.
- Vista de ofertas con precio normal y precio de oferta.
- Consulta del detalle y disponibilidad de stock.
- Mensajes de error y reintentos en las vistas correspondientes.

Las categorías provienen del backend y pueden administrarse; no se limitan a una lista fija del navegador. Existe un mantenedor administrativo, pero no una página pública independiente exclusiva de categorías.

### Detalle de productos

- Ruta dinámica `/producto/:id`.
- Galería y cambio de imagen principal cuando existen imágenes complementarias.
- Selector de cantidad con entrada por teclado y controles de stock.
- Manejo de productos agotados o inexistentes.
- Precio normal y precio de oferta cuando corresponde.
- Información adicional y medidas disponibles.
- Agregar cantidades al carrito.

`src/data/productos.js` complementa los productos de la API con información visual, como galería, medidas y opiniones de presentación. Las valoraciones no son reseñas publicadas por usuarios y esos datos complementarios no reemplazan el precio ni el stock del servidor.

### Productos, categorías y stock

La comunicación de catálogo y mantenedores se concentra en `src/context/ProductProvider.jsx`. Las utilidades `src/utils/stock.js` y `src/utils/carrito.js` ayudan a controlar cantidades en la interfaz.

- ADMIN puede crear, editar y eliminar productos y categorías.
- El borrado de productos es lógico y conserva las relaciones históricas.
- Una categoría no puede eliminarse si tiene productos asociados, incluso inactivos.
- El catálogo se recarga desde el servidor; no se restaura una colección comercial ficticia desde LocalStorage.
- El backend valida la disponibilidad, calcula importes y modifica el stock de la compra transaccionalmente.
- Cancelar una boleta devuelve el stock una sola vez.

Los controles del navegador mejoran la experiencia; el servidor vuelve a validar las reglas antes de guardar.

---

## Carrito de compras

Se implementa mediante `CartContext`, `CartProvider` y `useCart`.

- Agregar productos y acumular cantidades del mismo producto.
- Aumentar, disminuir y eliminar líneas, o vaciar el carrito.
- Cantidades enteras, mínimo de una unidad y límite por stock disponible.
- Cálculo de cantidad total y subtotal; contador dinámico en el Header.
- Carrito independiente para invitado y cada usuario autenticado.
- Fusión del carrito invitado al iniciar sesión.
- Sincronización con los productos, precios y stock cargados del catálogo.
- Conservación del carrito si la API rechaza la compra.

Claves de persistencia:

```text
recta_carrito_invitado
recta_carrito_<usuarioId>
```

Guardar un carrito no reserva stock ni confirma una compra. La disponibilidad definitiva se comprueba al registrar la boleta.

---

## Usuarios y autenticación

La sesión se gestiona mediante `AuthContext`, `AuthProvider` y `useAuth`, conectados a la API real.

- Registro público de clientes con validaciones de RUN, correo, contraseña y datos personales.
- Inicio de sesión mediante `/auth/login` y cierre de sesión local.
- JWT guardado en `recta_token` y copia de usuario en `recta_usuario_actual`.
- Recuperación de la sesión mediante `/usuarios/me` al abrir la aplicación.
- Envío automático de `Authorization: Bearer <token>` desde `src/services/api.js`.
- Ante un 401 fuera de `/auth/`, eliminación de la sesión y redirección al login.
- Un 403 o un error de negocio no activa ese cierre automático por 401.
- El registro público crea CLIENTE y no permite asignarse permisos administrativos.

El backend valida el JWT y consulta al usuario para aplicar sus permisos actuales. React controla las vistas; **Spring Security autoriza las operaciones del servidor**.

La recuperación de contraseña tiene una pantalla informativa, pero **no dispone de endpoint ni envío de correo**. El cambio de contraseña de un usuario autenticado desde su perfil es una operación distinta y sí está integrado.

### Roles y permisos

| Perfil | Acceso implementado |
|---|---|
| Visitante | Tienda pública, registro, login, carrito y compra como invitado. |
| CLIENTE | Tienda, perfil, historial propio y detalle de sus boletas. |
| VENDEDOR | Panel de consulta, listado de productos, órdenes y detalle de boletas; sin mantenedores ni cambio de estado. |
| ADMIN | Productos, categorías, usuarios, órdenes, cambio de estados, reportes y cierre. |

Un CLIENTE no puede consultar boletas de otro usuario ni boletas de invitado.

### Cuentas de demostración

| Correo | Contraseña | Rol |
|---|---|---|
| admin@duoc.cl | Admin123! | ADMIN |
| vendedor@duoc.cl | Vend123! | VENDEDOR |
| cliente@gmail.com | Cli123! | CLIENTE |

El backend inicializa estas cuentas si no existen. Son credenciales públicas de demostración académica; no constituyen un login simulado del frontend ni deben reutilizarse como cuentas de producción.

### Perfil de usuario

- Consulta y edición de nombre, apellido, teléfono y ubicación.
- Cambio de contraseña desde la sesión autenticada.
- Fecha de nacimiento opcional, persistida en PostgreSQL.
- Historial de compras y acceso a sus boletas.
- RUN, correo y rol no editables desde el perfil.

La fecha de nacimiento se maneja como `AAAA-MM-DD`, sin hora. Se admite vaciarla con `null`; se rechazan fechas inválidas o futuras respecto del día de `America/Santiago`, sin imponer edad mínima. También está disponible en registro y administración.

Región, comuna y dirección son opcionales en la cuenta y obligatorias en el checkout. Los límites incluyen apellido de hasta 100 caracteres, dirección de hasta 300 y región/comuna de hasta 30. Se utiliza `Región Metropolitana` para respetar ese límite.

---

## Checkout

Disponible para clientes autenticados e invitados. Precarga los datos disponibles del perfil y solicita nombre, apellido, correo, teléfono, dirección, región, comuna y método de pago.

```text
Catálogo / detalle de producto
              ↓
           Carrito
              ↓
     Aceptación de términos
              ↓
          Checkout
              ↓
 Validación y confirmación en React
              ↓
 POST /api/v1/boletas
              ↓
 Validación, cálculo de precios y stock en el backend
              ↓
 Guardado de boleta y detalles + descuento de stock
              ↓
 Vaciar carrito y mostrar compra exitosa
```

React envía los identificadores y cantidades de productos, además de los datos del comprador. El backend calcula precios y totales; no confía en un total comercial enviado por el navegador. Los rechazos muestran el error y conservan el carrito.

### Métodos de pago y despacho

- Transferencia bancaria de demostración.
- Tarjeta bancaria simulada.
- Sin procesamiento de cargos ni almacenamiento de datos bancarios reales.
- Sin cálculo automático del costo de despacho; se coordina posteriormente con los datos del comprador.

### Compras y boletas

`src/services/compraService.js` conecta las vistas de compras, boletas, órdenes y reportes con la API.

- Registro de compras autenticadas y de invitado.
- Folio generado por el servidor con formato `RB-<año>-<UUID sin guiones>`.
- Detalles con nombre y precio históricos de cada producto.
- Historial propio del cliente e historial por usuario para administración.
- Consulta de boleta y pantalla de compra exitosa con los datos del flujo confirmado.
- Folio adaptable a móvil y tabla con desplazamiento horizontal dentro de su contenedor.

Las boletas son registros académicos del sistema. No se implementa emisión tributaria electrónica ante el SII.

### Estados de las órdenes

| Estado actual | Cambios permitidos |
|---|---|
| PENDIENTE | PAGADA o CANCELADA |
| PAGADA | ENVIADA o CANCELADA |
| ENVIADA | ENTREGADA |
| ENTREGADA | Estado final |
| CANCELADA | Estado final |

- Solo ADMIN cambia estados; VENDEDOR consulta sin selector de edición.
- Cancelar devuelve el stock una vez.
- Repetir el estado actual no vuelve a modificar el stock.
- Una compra cancelada no se reactiva.
- Una boleta cerrada no admite cambios de estado.

---

## Panel de administración

Las rutas del panel se protegen mediante `src/components/RutaAdmin.jsx`, con permisos adicionales en el backend.

| Módulo | Funcionalidades de ADMIN |
|---|---|
| Productos | Listar, crear, editar, eliminar lógicamente y gestionar precio, oferta, categoría y stock. |
| Categorías | Listar, crear, editar y eliminar cuando no existen productos asociados. |
| Usuarios | Listar, crear en `/admin/usuarios/nuevo`, editar, asignar CLIENTE/VENDEDOR/ADMIN y eliminar cuando las reglas lo permiten. |
| Órdenes | Consultar compras, abrir boletas y actualizar estados conforme a las transiciones permitidas. |
| Historiales | Consultar compras de un usuario y conservar boletas cerradas. |
| Reportes | Consultar indicadores del período abierto, imprimir y cerrar el período. |

Un administrador no puede eliminarse ni cambiar su propio rol. La API impide eliminar usuarios que tienen compras.

### Reportes y cierre de período

- Ventas totales, cantidad de órdenes válidas y unidades vendidas.
- Ticket promedio, producto más vendido y ranking de productos.
- Distribución de órdenes abiertas por estado.
- Impresión o guardado como PDF mediante el diálogo del navegador.
- Confirmación y ejecución del cierre desde la API.

Las boletas canceladas y cerradas no suman ventas del período abierto. Las canceladas todavía abiertas sí aparecen en el conteo por estado.

El cierre asigna fecha de cierre a **todas las boletas sin cerrar**, incluidas PENDIENTE, PAGADA y ENVIADA. Conserva los historiales y bloquea posteriores cambios de estado; no elimina compras ni devuelve stock por sí mismo.

### Formato de importes

```text
1000    → $1.000
1000.50 → $1.000,50
```

El formato compartido está en `src/utils/moneda.js`. El ticket promedio se calcula en el backend como ventas divididas por compras, con dos decimales y redondeo comercial `HALF_UP` al final. Por ejemplo, compras de $1.000 y $1.001 producen un promedio de $1.000,50.

---

## Contacto, Blog y páginas informativas

Contacto incorpora nombre, correo, asunto y mensaje, campos controlados, validaciones y confirmación de demostración. Nombre y correo admiten hasta 100 caracteres y el comentario hasta 500. **No envía mensajes a un servidor ni correos reales**.

También se incluyen Blog, Quiénes Somos, Impacto Ambiental, Términos de Compra y Términos de Registro. El alcance acordado conserva el listado actual del Blog, sin añadir sus dos páginas de detalle.

## Diseño responsive y accesibilidad

Bootstrap y CSS propio organizan la interfaz para escritorio, tablet y móvil mediante grid, contenedores, breakpoints, flexbox, navbar, offcanvas, tarjetas y formularios.

Se corrigieron aspectos concretos de accesibilidad: `h1` de Inicio, contraste de la nota del registro y asociación de ayudas y errores a los controles de `CampoFormulario`. Esto no equivale a una certificación integral de accesibilidad o compatibilidad entre navegadores.

---

## Arquitectura del proyecto

```text
src/
├── components/
│   ├── admin/                 # Componentes y formularios del panel
│   ├── products/              # Tarjetas, filtros y selección de cantidades
│   ├── Boleta.jsx
│   ├── ConfirmarCompraModal.jsx
│   ├── EstadoDatos.jsx
│   ├── Header.jsx / Footer.jsx / Layout.jsx
│   └── RutaAdmin.jsx
├── context/
│   ├── AuthContext.js / AuthProvider.jsx
│   ├── CartContext.js / CartProvider.jsx
│   └── ProductContext.js / ProductProvider.jsx
├── data/                     # Información visual y regiones/comunas
├── hooks/                    # useAuth, useCart, useProducts, useTitulo
├── pages/
│   ├── admin/                # Mantenedores, órdenes, historiales y reportes
│   ├── Catalogo.jsx / ProductoDetalle.jsx / Ofertas.jsx
│   ├── Login.jsx / Registro.jsx / Perfil.jsx
│   ├── Carrito.jsx / Checkout.jsx
│   ├── CompraExitosa.jsx / CompraError.jsx / MiBoleta.jsx
│   └── ...                   # Inicio y páginas informativas
├── services/
│   ├── api.js                # Axios, URL base, JWT y errores 401
│   └── compraService.js      # Boletas, estados, historiales y reportes
├── tests/                    # Pruebas *.spec.js
├── utils/                    # Carrito, stock, validaciones y moneda
├── App.jsx                   # Rutas
├── index.css
└── main.jsx                  # Montaje de React y Providers

docs/                         # Documentación académica y evidencias
public/                       # Recursos estáticos
```

Jerarquía global:

```text
AuthProvider
   └── ProductProvider
          └── CartProvider
                 └── App
```

### Persistencia e integración

| Datos | Ubicación y responsabilidad |
|---|---|
| Usuarios, categorías y productos | PostgreSQL mediante la API Spring Boot. |
| Boletas, detalles, estados y cierres | PostgreSQL; reglas y transacciones del backend. |
| JWT | LocalStorage, clave `recta_token`. |
| Copia de usuario de sesión | LocalStorage, clave `recta_usuario_actual`; se verifica con `/usuarios/me`. |
| Carritos | LocalStorage, separados por invitado y usuario. |
| Galerías, medidas y opiniones de presentación | Datos visuales complementarios del frontend. |

Las claves históricas `recta_usuarios`, `recta_productos` y `recta_compras` no son la fuente de negocio de la versión integrada. No se migran automáticamente compras de la simulación anterior a PostgreSQL.

---

## Testing con Vitest

Configuración en `vitest.config.js`: entorno jsdom, pruebas `src/tests/**/*.spec.js`, mocks y spies con `vi.fn()` y `vi.spyOn()`, y cobertura V8.

### Resultado de la última verificación

Ejecución del **01/12/2026**:

```text
Test Files  21 passed (21)
Tests       266 passed (266)
Failed      0
```

El backend aprobó además **132 pruebas**, incluidas comprobaciones con PostgreSQL. Este resultado corresponde a la versión integrada; no acredita cobertura Java ni aprobación docente.

### Distribución y áreas cubiertas

| Área | Archivos de pruebas en `src/tests/` |
|---|---|
| Sesión, roles y usuarios | `AuthProvider.spec.js`, `RutaAdmin.spec.js`, `AdminCrearUsuario.spec.js` |
| Contrato HTTP y carga | `ApiConfiguracion.spec.js`, `ContratoDatos.spec.js`, `CargaDatos.spec.js`, `IntegracionVistas.spec.js` |
| Catálogo y productos | `ProductProvider.spec.js`, `productosCrud.spec.js`, `CantidadSelector.spec.js` |
| Carrito | `CartProvider.spec.js`, `carritoSincronizacion.spec.js`, `carritoStockYFusion.spec.js` |
| Compra y estados | `Checkout.spec.js`, `ConfirmarCompraModal.spec.js`, `compraService.spec.js`, `compraServiceEstados.spec.js` |
| Formularios y validaciones | `Validaciones.spec.js`, `FechaNacimiento.spec.js`, `Contacto.spec.js`, `AccesibilidadFormularios.spec.js` |

Las pruebas del frontend usan dobles de API; no sustituyen las pruebas del servidor. El recorrido de cierre con navegador automatizado comprobó además React contra Spring Boot y PostgreSQL reales: registro, persistencia de fecha, compra, rechazo por stock, permisos, cancelación idempotente y cierre. Los datos ficticios se limpiaron conservando los registros previos.

### Cobertura

```powershell
npm run test:coverage
```

| Medida | Resultado del 01/12/2026 |
|---|---|
| Instrucciones | 66,76% (870/1303) |
| Ramas | 56,57% (628/1110) |
| Funciones | 65,31% (258/395) |
| Líneas | 67,07% (813/1212) |

El alcance es `src/**/*.{js,jsx}`, excluyendo `src/tests/**`. Incluye páginas y componentes visuales sin prueba directa; no representa cobertura total ni únicamente la de los módulos probados.

El reporte HTML se genera en `coverage/index.html`. La carpeta `coverage/` es generada y no se versiona.

---

## Requisitos

- Git y npm.
- **Node.js 22.12 o posterior dentro de la rama 22, 24.x o 26 o posterior**, compatible con los requisitos declarados de Vite 8 y Vitest 5.
- Para la aplicación integrada: backend ejecutándose con Java 17 o compatible y PostgreSQL configurado.

```powershell
node -v
npm -v
git --version
```

## Instalación y ejecución

### 1. Clonar el frontend

```powershell
git clone --branch main https://github.com/AcxelGonzalez/Rectabagsweb-React.git
cd Rectabagsweb-React
npm ci
```

`npm ci` instala las versiones del lockfile para mantener entornos consistentes.

### 2. Preparar el backend en otra carpeta

```powershell
git clone --branch main https://github.com/fabcornejom/rectabags_backend.git
cd rectabags_backend
Copy-Item config/application-local.properties.example config/application-local.properties
```

Siga el [README del backend](https://github.com/fabcornejom/rectabags_backend/blob/main/README.md) para crear la base y configurar usuario, URL de conexión, `DB_PASSWORD` y `JWT_SECRET`. Estas últimas deben definirse en el archivo particular o mediante variables de entorno; no se publican en Git.

Si utiliza una base de una versión anterior, revise las migraciones de ubicación opcional, límites del instructivo y fecha de nacimiento en `sql/migraciones/`. Conserve los datos existentes.

Inicie Spring Boot desde la carpeta del backend:

```powershell
./mvnw.cmd spring-boot:run
```

Swagger: `http://localhost:8080/swagger-ui/index.html`.

### 3. Configurar la URL de API del frontend

En la carpeta del frontend, opcionalmente copie la plantilla:

```powershell
Copy-Item .env.example .env.local
```

```env
VITE_API_URL=http://localhost:8080/api/v1
```

`src/services/api.js` utiliza esa URL, o el valor anterior por defecto. Incluya `/api/v1`. Reinicie Vite tras modificarla; en producción la URL queda incorporada al build y cambiarla requiere recompilar.

Los archivos particulares `.env` y `.env.*` están ignorados, excepto `.env.example`. Las variables `VITE_*` son visibles en el navegador: no coloque contraseñas ni claves JWT en ellas.

### 4. Ejecutar React

```powershell
npm run dev -- --port 5173 --strictPort
```

Abra `http://localhost:5173` y mantenga el backend encendido. Detenga los servidores con `Ctrl+C`.

### CORS

El backend permite por defecto `http://localhost:5173` y `http://localhost:4173`. Para otros orígenes, configure `CORS_ALLOWED_ORIGINS` en el backend y reinícielo.

La lista sustituye los valores predeterminados. Use orígenes exactos con protocolo y puerto, sin rutas ni barra final; `localhost` y `127.0.0.1` son distintos. No use `*`. `--strictPort` evita que Vite cambie silenciosamente a un puerto no autorizado.

---

## Comandos disponibles

Ejecutar desde la carpeta del frontend:

| Comando | Función |
|---|---|
| `npm ci` | Instalar dependencias desde el lockfile. |
| `npm run dev` | Iniciar el servidor de desarrollo. |
| `npm run lint` | Revisar JavaScript y JSX con ESLint. |
| `npm test` | Ejecutar una vez la suite de Vitest. |
| `npm run test:watch` | Repetir pruebas al detectar cambios; salir con `Ctrl+C`. |
| `npm run test:coverage` | Ejecutar pruebas y generar cobertura V8. |
| `npm run build` | Compilar en `dist/`. |
| `npm run preview` | Servir localmente el build para comprobarlo. |

Vista previa en el origen permitido:

```powershell
npm run build
npm run preview -- --port 4173 --strictPort
```

Abra `http://localhost:4173`. La vista previa requiere el backend y no constituye un despliegue público.

### Validación antes de integrar cambios

```powershell
npm run lint
npm run test:coverage
npm run build
```

La cobertura ya ejecuta las pruebas. Para una revisión rápida sin medir cobertura, use `npm test`.

### Archivos generados y configuración particular

No se versionan:

```text
node_modules/
dist/
coverage/
.vitest/
.env
.env.*             # Excepto .env.example
```

Tampoco se deben publicar configuraciones particulares del backend, credenciales de entorno ni informes privados de auditoría.

### Flujo de Git

Cada integrante desarrolla en su rama con commits descriptivos. Antes de integrar, revise los cambios, ejecute las comprobaciones correspondientes y publique mediante Pull Request hacia la rama acordada con el equipo.

```powershell
git status
git diff
git add README.md
git commit -m "docs: actualizar la documentacion del proyecto"
git push origin NOMBRE_DE_TU_RAMA
```

El ejemplo prepara únicamente el README; seleccione expresamente los archivos que correspondan a cada avance. `main` contiene la versión integrada y las ramas compartidas son `Desarrollo` en React y `desarrollo` en backend.

---

## Buenas prácticas aplicadas

- Componentes reutilizables, hooks personalizados, Context y formularios controlados.
- Separación de vistas, servicios HTTP y utilidades.
- Validaciones de interfaz complementadas por validaciones del servidor.
- Autenticación JWT y autorización por rol en Spring Security.
- Persistencia de negocio y transacciones en el backend.
- Manejo de errores de conexión, permisos y reglas de negocio.
- Precios históricos en boletas y reglas explícitas de stock y estados.
- Estilos responsive, mejoras puntuales de accesibilidad y formato monetario compartido.
- ESLint, pruebas automatizadas, mocks, spies y cobertura.
- Commits descriptivos e integración mediante Pull Requests.

## Alcance y limitaciones actuales

- No hay pasarela de pago ni emisión tributaria electrónica ante el SII.
- No se implementan recuperación/confirmación por correo ni envío real del contacto.
- No se calcula automáticamente el despacho ni se ofrece cobertura nacional completa de comunas en los selectores.
- No hay publicación de reseñas; las opiniones actuales son de presentación.
- El Blog se conserva como listado; sus dos páginas de detalle quedan fuera del alcance acordado.
- No se ha implementado un despliegue público HTTPS.
- Las pruebas integradas del backend usan la base configurada para desarrollo; algunas esperan que no existan boletas abiertas ajenas. Su aislamiento en otra base continúa aplazado.
- El build mantiene un aviso por el tamaño del bundle JavaScript, aproximadamente 552,46 kB sin comprimir en la verificación de cierre.
- No se han acreditado rendimiento, disponibilidad ni compatibilidad completa entre navegadores.
- El JWT se guarda en LocalStorage; no se presenta este almacenamiento como inmune a XSS ni como una certificación de seguridad de producción.

Estas limitaciones no se presentan como funcionalidades terminadas. Cualquier ampliación debe acordarse con el equipo y el alcance académico.

---

## Documentación de la evaluación

| Documento | Archivo |
|---|---|
| Manual de usuario | [Manual_Usuario_Rectabags.docx](docs/Manual_Usuario_Rectabags.docx) |
| Especificación de requisitos | [Documento_ERS_RECTABAGS.docx](docs/Documento_ERS_RECTABAGS.docx) |
| Cobertura de pruebas | [Documento_Cobertura_Testing_RectaBags.docx](docs/Documento_Cobertura_Testing_RectaBags.docx) |
| APIs e integración | [Documentacion_APIs_Integracion_Rectabags.docx](docs/Documentacion_APIs_Integracion_Rectabags.docx) |
| Planilla de APIs | [Documentacion_APIs_Rectabags.xlsx](docs/Documentacion_APIs_Rectabags.xlsx) |
| Planilla de requerimientos | [Planilla_Requerimientos_RECTABAGS.xlsx](docs/Planilla_Requerimientos_RECTABAGS.xlsx) |
| Verificación integrada | [Verificacion_Final_20261201.txt](docs/Verificacion_Final_20261201.txt) |
| Evidencias del cierre | [Capturas del 01/12/2026](docs/evidencias/cierre_20261201) |

Las evidencias anteriores conservan sus fechas. El informe de verificación registra el estado al ejecutar las pruebas, cuando la promoción a `main` todavía estaba pendiente; posteriormente se completó mediante los PR indicados al inicio de este README.

Los paquetes de entrega se generaron desde los commits `7a9ac94` del backend y `e1c4bd1` del frontend en `main`, con comprobación de integridad y equivalencia con los paquetes probados. Esta actualización del README es posterior a esos paquetes y no implica que dichos ZIP ya la contengan.

## Estado actual y pendientes académicos

| Área | Estado |
|---|---|
| Tienda, catálogo, ofertas y detalle | Integrados con la API. |
| Registro, sesión JWT y perfil | Integrados, con fecha de nacimiento opcional persistida. |
| Carrito y checkout | Implementados para cliente e invitado. |
| Boletas, stock, estados y cierre | Implementados en el backend y conectados a React. |
| Productos, categorías y usuarios | Mantenedores disponibles para ADMIN. |
| VENDEDOR | Acceso de consulta restringido. |
| Reportes | Integrados; impresión mediante el navegador. |
| Pruebas frontend | 266 aprobadas en 21 archivos el 01/12/2026. |
| Pruebas backend | 132 aprobadas el 01/12/2026. |
| Lint y build | Correctos en la verificación de cierre, con el aviso de tamaño señalado. |
| Integración en `main` | Completada en ambos repositorios. |
| Validación formal de la ERS | Pendiente de completar con aprobación real. |
| Alcance acordado | Blog actual, Vitest y región/comuna/dirección opcionales en registro, obligatorias al comprar. |
| Presentación individual | Preparación y demostración académica pendientes. |

El 1/12/2026 se definió conservar el Blog actual y Vitest. Región, comuna y dirección son opcionales en el registro y obligatorias al comprar. Estos tres puntos dejan de figurar como consultas pendientes dentro de la planificación del proyecto. La decisión no acredita aprobación docente ni validación formal de la ERS. Consulte el [registro del alcance acordado](docs/Alcance_Acordado_20261201.md).

---

## Integrantes

- Marco Carrasco Zabalaga.
- Acxel González Osorio.
- Fabián Cornejo Morales.

**Asignatura:** DSY1104 - Desarrollo Fullstack II.

**Docente:** Freddy Campos Orellana.

**Etapa:** cierre técnico de la Evaluación Parcial N.º 3 y EFT, con la validación formal de la ERS y la preparación de la demostración pendientes.

## Repositorios

- [Frontend React — main](https://github.com/AcxelGonzalez/Rectabagsweb-React/tree/main).
- [Backend Spring Boot — main](https://github.com/fabcornejom/rectabags_backend/tree/main).

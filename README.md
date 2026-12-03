# SuperMercado Plus - API REST (Back-end)

Proyecto final de Programación 4. API desarrollada con **Node.js, Express y MySQL** para conectarse al front-end SuperMercado Plus. Incluye autenticación con JWT, contraseñas con bcryptjs y peticiones verificables en Postman.

## Requisitos

- Node.js 20.6 o superior (recomendado Node 22 o 24).
- MySQL funcionando en el computador.
- npm (incluido con Node.js).

## Instalación desde cero

1. Abre la carpeta `SuperMercado-API-FINAL` en Visual Studio Code.
2. En MySQL, ejecuta el contenido de `database.sql` para crear la base `tienda` y las tablas `productos` y `usuarios`.
3. En la terminal de esta carpeta, ejecuta `npm install`.
4. **Crea un archivo `.env`** usando `.env.example` como guía. Escribe tu contraseña real de MySQL en `DB_PASSWORD` y una clave privada larga en `JWT_SECRET`. No modifiques el `.env` de tu proyecto local si ya funciona.
5. Inicia la API con `npm start` o `node --env-file=.env server.js`.
6. Comprueba `http://localhost:3000/productos`: inicialmente puede devolver `[]` si la tabla está vacía.

### Variables de entorno

| Variable | Uso |
| --- | --- |
| `DB_HOST` | Servidor MySQL (usualmente `localhost`) |
| `DB_USER` | Usuario MySQL (usualmente `root`) |
| `DB_PASSWORD` | Contraseña local MySQL |
| `DB_NAME` | Nombre de base de datos (`tienda`) |
| `JWT_SECRET` | Clave privada para firmar y verificar los JWT |
| `PORT` | Puerto del servidor (por defecto `3000`) |

El archivo `.env.example` contiene **solo ejemplos**, no secretos reales. `.env` y `node_modules` están ignorados en `.gitignore`.

## Estructura

```text
SuperMercado-API-FINAL/
  middlewares/
    verificarToken.js
  routes/
    auth.js
    productos.js
  validaciones/
    productos.js
  .env.example
  .gitignore
  database.sql
  db.js
  server.js
  package.json
  package-lock.json
  README.md
  SuperMercado_Plus_Postman_FINAL_CORREGIDO.json
```

## Endpoints

| Método | Ruta | Uso | Permisos |
| --- | --- | --- | --- |
| POST | `/auth/registro` | Crear usuario con rol `usuario` | Público |
| POST | `/auth/login` | Recibir JWT | Público |
| GET | `/productos` | Listar todos | Público |
| GET | `/productos/:id` | Consultar por ID | Público |
| POST | `/productos` | Crear producto | JWT |
| PUT | `/productos/:id` | Reemplazar nombre, precio y stock | JWT |
| PATCH | `/productos/:id` | Actualizar solo campos enviados | JWT |
| DELETE | `/productos/:id` | Eliminar producto | JWT de administrador |

Un producto contiene `id`, `nombre`, `precio` y `stock`. El ID se asigna en MySQL. En operaciones de escritura, envía JSON con `Content-Type: application/json` y `Authorization: Bearer <token>`.

### Ejemplo de producto

```json
{
  "nombre": "Arroz 1 kg",
  "precio": 6500,
  "stock": 30
}
```

### Ejemplo de validación

Si se envía nombre vacío, precio negativo y stock negativo, se devuelve `400` con mensajes por campo:

```json
{
  "errores": {
    "nombre": "El nombre es obligatorio.",
    "precio": "El precio debe ser mayor o igual a cero.",
    "stock": "El stock debe ser un entero mayor o igual a cero."
  }
}
```

**Códigos HTTP:** `200` correcto; `201` creado; `204` eliminado; `400` datos inválidos; `401` sin token o token inválido; `403` usuario sin permiso; `404` producto/ruta inexistente; `409` correo duplicado; `500` error del servidor.

## Roles y seguridad

El registro público **siempre crea cuentas con rol `usuario`**. No se permite elegir `admin` en el formulario de registro. Las contraseñas se almacenan como hashes bcrypt, no en texto plano.

Para asignar manualmente el rol de administrador a una cuenta propia ya registrada (solo el responsable de la base de datos):

```sql
UPDATE tienda.usuarios
SET rol = 'admin'
WHERE email = 'correo-de-tu-admin@ejemplo.com';
```

Luego el administrador debe **cerrar sesión y volver a ingresar** para obtener un JWT con ese rol. El rol se incluye en el token firmado durante el inicio de sesión; el middleware verifica la firma y el rol. Esta versión académica no implementa un panel de gestión de permisos.

## Postman

Importa `SuperMercado_Plus_Postman_FINAL_CORREGIDO.json` en Postman. Contiene 12 peticiones para probar autenticación, CRUD, validaciones, 401 y 403.

Las variables de colección son:

- `token`: pega temporalmente el JWT obtenido por el login de una cuenta administradora.
- `tokenUsuario`: pega temporalmente el JWT de una cuenta normal.
- `productoId`: escribe el ID de un producto de prueba que exista en tu MySQL.

Estas variables se entregan **vacías** en la colección exportada. Evita guardar contraseñas o JWT reales en GitHub. Ejecuta el inicio de sesión para conseguir nuevos tokens cuando caduquen (aproximadamente 1 hora).

## Relación con el front-end

El front-end está en **otro repositorio** llamado, por ejemplo, `SuperMercado-Plus-Frontend`. Abre su `index.html` con Live Server. Sus archivos JS usan `fetch()` para comunicarse con `http://localhost:3000`. Los productos viven en MySQL; el navegador solo conserva el JWT en `localStorage`.

Las pantallas antiguas de ventas/facturación/reportes no se incluyen porque este proyecto final está enfocado en la integración API + MySQL.

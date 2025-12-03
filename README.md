# SIOH Backend

Backend API REST para el Sistema Inteligente de Optimización de Horarios (SIOH).

## Requisitos

- Node.js 18+

## Instalación

```bash
cd sioh-backend
npm install
```

## Configuración inicial

```bash
# Inicializar base de datos (crea las tablas)
npm run init-db

# Poblar base de datos con datos del frontend
npm run seed
```

## Ejecución

```bash
# Desarrollo (con hot-reload)
npm run dev

# Producción
npm start
```

El servidor corre en `http://localhost:3000`

## Endpoints

### Auth
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/me` - Obtener usuario actual

### Carreras
- `GET /api/carreras` - Listar carreras
- `GET /api/carreras/:id/semestres` - Semestres disponibles

### Materias
- `GET /api/materias?carrera=&turno=&semestres=` - Listar materias filtradas
- `GET /api/materias/:id/grupos` - Grupos de una materia

### Horarios
- `GET /api/horarios/datos` - Datos completos de horarios
- `GET /api/horarios/usuario/:id` - Horarios guardados
- `POST /api/horarios` - Guardar horario
- `DELETE /api/horarios/:id` - Eliminar horario

## Pruebas

```bash
npm test
```

## Tecnologías

- Express.js
- SQLite (better-sqlite3)
- JWT para autenticación
- bcryptjs para hash de passwords
- Jest para pruebas

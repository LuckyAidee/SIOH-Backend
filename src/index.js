const express = require('express');
const cors = require('cors');
const { initDb } = require('./database/connection');

const authRoutes = require('./routes/auth');
const usuariosRoutes = require('./routes/usuarios');
const carrerasRoutes = require('./routes/carreras');
const materiasRoutes = require('./routes/materias');
const gruposRoutes = require('./routes/grupos');
const horariosRoutes = require('./routes/horarios');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/carreras', carrerasRoutes);
app.use('/api/materias', materiasRoutes);
app.use('/api/grupos', gruposRoutes);
app.use('/api/horarios', horariosRoutes);

// Ruta de health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'SIOH Backend funcionando' });
});

// Manejo de errores
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Error interno del servidor' });
});

// Iniciar servidor
const startServer = async () => {
  await initDb();
  app.listen(PORT, () => {
    console.log(`🚀 SIOH Backend corriendo en http://localhost:${PORT}`);
  });
};

startServer();

module.exports = app;

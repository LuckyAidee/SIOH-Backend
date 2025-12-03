const express = require('express');
const { queryOne, run } = require('../database/connection');

const router = express.Router();

// GET /api/usuarios/:id - Obtener usuario por ID
router.get('/:id', (req, res) => {
  try {
    const user = queryOne(
      'SELECT id, email, nombre, carrera_id as carrera, created_at FROM usuarios WHERE id = ?',
      [req.params.id]
    );

    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener usuario' });
  }
});

// PUT /api/usuarios/:id - Actualizar usuario
router.put('/:id', (req, res) => {
  try {
    const { nombre, carrera } = req.body;
    
    run('UPDATE usuarios SET nombre = ?, carrera_id = ? WHERE id = ?', [nombre, carrera, req.params.id]);

    res.json({ message: 'Usuario actualizado' });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al actualizar usuario' });
  }
});

// GET /api/usuarios/:id/configuracion - Obtener configuración del usuario
router.get('/:id/configuracion', (req, res) => {
  try {
    const config = queryOne('SELECT * FROM configuraciones WHERE usuario_id = ?', [req.params.id]);

    if (!config) {
      return res.json({ configuracion: null });
    }

    res.json({
      configuracion: {
        turno: config.turno,
        tipoEstudiante: config.tipo_estudiante,
        semestres: JSON.parse(config.semestres_json || '[]'),
        permitirAmbosTurnos: config.permite_ambos_turnos === 1
      }
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener configuración' });
  }
});

// PUT /api/usuarios/:id/configuracion - Guardar configuración
router.put('/:id/configuracion', (req, res) => {
  try {
    const { turno, tipoEstudiante, semestres, permitirAmbosTurnos } = req.body;
    
    // Verificar si existe
    const existing = queryOne('SELECT id FROM configuraciones WHERE usuario_id = ?', [req.params.id]);
    
    if (existing) {
      run(
        'UPDATE configuraciones SET turno = ?, tipo_estudiante = ?, semestres_json = ?, permite_ambos_turnos = ? WHERE usuario_id = ?',
        [turno, tipoEstudiante, JSON.stringify(semestres), permitirAmbosTurnos ? 1 : 0, req.params.id]
      );
    } else {
      run(
        'INSERT INTO configuraciones (usuario_id, turno, tipo_estudiante, semestres_json, permite_ambos_turnos) VALUES (?, ?, ?, ?, ?)',
        [req.params.id, turno, tipoEstudiante, JSON.stringify(semestres), permitirAmbosTurnos ? 1 : 0]
      );
    }

    res.json({ message: 'Configuración guardada' });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al guardar configuración' });
  }
});

module.exports = router;

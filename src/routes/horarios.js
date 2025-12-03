const express = require('express');
const { queryAll, queryOne, run } = require('../database/connection');

const router = express.Router();

// GET /api/horarios/usuario/:usuarioId - Obtener horarios guardados de un usuario
router.get('/usuario/:usuarioId', (req, res) => {
  try {
    const horarios = queryAll(
      'SELECT * FROM horarios_guardados WHERE usuario_id = ? ORDER BY created_at DESC',
      [req.params.usuarioId]
    );

    // Parsear JSON de grupos
    const horariosParseados = horarios.map(h => ({
      id: h.id,
      nombre: h.nombre,
      grupos: JSON.parse(h.grupos_json || '[]'),
      puntuacion: h.puntuacion,
      horasMuertas: h.horas_muertas,
      createdAt: h.created_at
    }));

    res.json({ horarios: horariosParseados });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener horarios' });
  }
});

// POST /api/horarios - Guardar un horario
router.post('/', (req, res) => {
  try {
    const { usuarioId, nombre, grupos, puntuacion, horasMuertas } = req.body;

    if (!usuarioId || !nombre || !grupos) {
      return res.status(400).json({ error: 'Campos requeridos: usuarioId, nombre, grupos' });
    }

    const result = run(
      'INSERT INTO horarios_guardados (usuario_id, nombre, grupos_json, puntuacion, horas_muertas) VALUES (?, ?, ?, ?, ?)',
      [usuarioId, nombre, JSON.stringify(grupos), puntuacion || 0, horasMuertas || 0]
    );

    res.status(201).json({ 
      message: 'Horario guardado',
      id: result.lastInsertRowid
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al guardar horario' });
  }
});

// PUT /api/horarios/:id - Actualizar nombre de horario
router.put('/:id', (req, res) => {
  try {
    const { nombre } = req.body;

    run('UPDATE horarios_guardados SET nombre = ? WHERE id = ?', [nombre, req.params.id]);

    res.json({ message: 'Horario actualizado' });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al actualizar horario' });
  }
});

// DELETE /api/horarios/:id - Eliminar horario
router.delete('/:id', (req, res) => {
  try {
    const existing = queryOne('SELECT id FROM horarios_guardados WHERE id = ?', [req.params.id]);
    
    if (!existing) {
      return res.status(404).json({ error: 'Horario no encontrado' });
    }

    run('DELETE FROM horarios_guardados WHERE id = ?', [req.params.id]);

    res.json({ message: 'Horario eliminado' });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al eliminar horario' });
  }
});

// GET /api/horarios/datos - Obtener todos los datos de horarios (materias, grupos, sesiones)
router.get('/datos', (req, res) => {
  try {
    const { carrera, turno, semestres } = req.query;

    let materiasQuery = 'SELECT * FROM materias WHERE 1=1';
    const params = [];

    if (carrera) {
      materiasQuery += ' AND carrera_id = ?';
      params.push(carrera);
    }
    if (turno) {
      materiasQuery += ' AND turno = ?';
      params.push(turno);
    }
    if (semestres) {
      const semList = semestres.split(',').map(Number);
      materiasQuery += ` AND semestre IN (${semList.map(() => '?').join(',')})`;
      params.push(...semList);
    }

    const materias = queryAll(materiasQuery, params);
    const materiaIds = materias.map(m => m.id);

    if (materiaIds.length === 0) {
      return res.json({ materias: [], grupos: [], sesiones: [] });
    }

    const grupos = queryAll(
      `SELECT * FROM grupos WHERE materia_id IN (${materiaIds.map(() => '?').join(',')})`,
      materiaIds
    );
    const grupoIds = grupos.map(g => g.id);

    let sesiones = [];
    if (grupoIds.length > 0) {
      sesiones = queryAll(
        `SELECT * FROM sesiones WHERE grupo_id IN (${grupoIds.map(() => '?').join(',')})`,
        grupoIds
      );
    }

    res.json({ materias, grupos, sesiones });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener datos de horarios' });
  }
});

module.exports = router;

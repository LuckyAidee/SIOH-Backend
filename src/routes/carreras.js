const express = require('express');
const { queryAll, queryOne } = require('../database/connection');

const router = express.Router();

// GET /api/carreras - Obtener todas las carreras
router.get('/', (req, res) => {
  try {
    const carreras = queryAll('SELECT * FROM carreras');
    res.json({ carreras });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener carreras' });
  }
});

// GET /api/carreras/:id - Obtener carrera por ID
router.get('/:id', (req, res) => {
  try {
    const carrera = queryOne('SELECT * FROM carreras WHERE id = ?', [req.params.id]);
    
    if (!carrera) {
      return res.status(404).json({ error: 'Carrera no encontrada' });
    }

    res.json({ carrera });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener carrera' });
  }
});

// GET /api/carreras/:id/semestres - Obtener semestres disponibles para una carrera
router.get('/:id/semestres', (req, res) => {
  try {
    const { turno } = req.query;
    
    let query = 'SELECT DISTINCT semestre FROM materias WHERE carrera_id = ?';
    const params = [req.params.id];

    if (turno) {
      query += ' AND turno = ?';
      params.push(turno);
    }

    query += ' ORDER BY semestre';

    const rows = queryAll(query, params);
    const semestres = rows.map(r => r.semestre);

    res.json({ semestres });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener semestres' });
  }
});

module.exports = router;

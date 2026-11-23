const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

router.get('/cursos', (req, res) => {
    try {
        const cursos = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'cursos.json'), 'utf8'));
        res.json(cursos);
    } catch (err) {
        console.error('Error leyendo cursos:', err);
        res.status(500).json({ error: 'No se pudieron cargar los cursos' });
    }
});

router.get('/docentes', (req, res) => {
    try {
        const docentes = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'docentes.json'), 'utf8'));
        res.json(docentes);
    } catch (err) {
        console.error('Error leyendo docentes:', err);
        res.status(500).json({ error: 'No se pudieron cargar los docentes' });
    }
});

module.exports = router;
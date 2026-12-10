const express = require('express');
const router = express.Router();
const cursosM = require('../models/cursosM');
const fs = require('fs');
const path = require('path');

router.get('/cursos', async (req, res) => {
    try {
        const cursos = await cursosM.listar();
        return res.json(cursos);
    } catch (err) {
        console.error('Could not read courses:', err);
        res.status(500).json({ error: 'Could not load the courses' });
    }
});

router.get('/docentes', (req, res) => {
    try {
        const docentes = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'docentes.json'), 'utf8'));
        res.json(docentes);
    } catch (err) {
        console.error('Could not read instructors:', err);
        res.status(500).json({ error: 'Could not load the instructors' });
    }
});

module.exports = router;
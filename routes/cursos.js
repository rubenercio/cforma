const express = require('express');
const router = express.Router();
const fs = require('fs');
router.get('/', (req, res) => {
    const cursos = fs.readFile(JSON.parse());
    res.render('cursos', { usuario: req.session.usuario || null, cursos });
});

module.exports = router;
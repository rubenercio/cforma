const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

router.get('/', (req, res) => {
    const docentes = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'data', 'docentes.json'), 'utf8'));
    res.render('docentes', { usuario: req.session.usuario || null, docentes });
});

module.exports = router;
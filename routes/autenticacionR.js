const express = require('express');
const router = express.Router();
const autenticacionC = require('../controllers/autenticacionC')

router.get('/registro', autenticacionC.mostrarRegistro);

router.post('/registro', autenticacionC.procesarRegistro);

router.get('/login', (req, res) => {
    res.render('login', { usuario: req.session.usuario || null });
});

module.exports = router;
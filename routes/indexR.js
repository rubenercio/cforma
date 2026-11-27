const express = require('express');
const router = express.Router();
const usuariosC = require('../controllers/usuariosC');

router.get('/', (req, res) => {
    res.render('inicio', { usuario: req.session.usuario || null });
});

router.get('/registro', usuariosC.mostrarRegistro);

router.post('/registro', usuariosC.procesarRegistro);

router.get('/login', usuariosC.mostrarIniciarSesion);

router.post('/login', usuariosC.iniciarSesion);

router.post('/logout', usuariosC.cerrarSesion);

module.exports = router;
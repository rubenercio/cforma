const express = require('express');
const router = express.Router();
const autenticacionC = require('../controllers/autenticacionC')
const { requiereAdmin } = require('../middlewares/autenticacion');

router.get('/registro', autenticacionC.mostrarRegistro);

router.post('/registro', autenticacionC.procesarRegistro);

router.get('/login', autenticacionC.mostrarIniciarSesion);

router.post('/login', autenticacionC.iniciarSesion);

router.post('/logout', autenticacionC.cerrarSesion);



module.exports = router;
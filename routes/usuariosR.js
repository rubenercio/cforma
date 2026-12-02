const express = require('express');
const router = express.Router();
const { validarIdRuta } = require('../middlewares/validaciones');
const usuariosC = require('../controllers/usuariosC')
const { requiereAdmin } = require('../middlewares/autenticacion');

router.param('id', validarIdRuta);

router.post('/eliminar/:id', requiereAdmin, usuariosC.eliminarUsuario);
router.post('/reactivar/:id', requiereAdmin, usuariosC.reactivarUsusario);

module.exports = router;
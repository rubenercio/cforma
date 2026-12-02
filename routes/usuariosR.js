const express = require('express');
const router = express.Router();
const { validarIdRuta, reglasUsuarioEditar } = require('../middlewares/validaciones');
const usuariosC = require('../controllers/usuariosC')
const { requiereAdmin } = require('../middlewares/autenticacion');

router.param('id', validarIdRuta);

router.post('/eliminar/:id', requiereAdmin, usuariosC.eliminarUsuario);
router.post('/reactivar/:id', requiereAdmin, usuariosC.reactivarUsusario);
router.get('/editar/:id', requiereAdmin, usuariosC.mostrarEditarUsuario);
router.post('/editar/:id', requiereAdmin, reglasUsuarioEditar, usuariosC.editarUsuario);
module.exports = router;
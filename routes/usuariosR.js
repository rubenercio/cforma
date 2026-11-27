const express = require('express');
const router = express.Router();
const usuariosC = require('../controllers/usuariosC')
const { requiereAdmin } = require('../middlewares/autenticacion');

router.post('/eliminar/:id', requiereAdmin, usuariosC.eliminarUsuario);
router.post('/reactivar/:id', requiereAdmin, usuariosC.reactivarUsusario);

module.exports = router;
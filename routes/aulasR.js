const express = require('express');
const router = express.Router();
const aulasC = require('../controllers/aulasC')
const { requiereAdmin } = require('../middlewares/autenticacion');
const { reglasAula, validarIdRuta } = require('../middlewares/validaciones');

router.param('id', validarIdRuta);

router.get('/', aulasC.listarAulas);
router.get('/nuevo', requiereAdmin, aulasC.mostrarNuevaAula);
router.post('/nuevo', requiereAdmin, reglasAula, aulasC.nuevaAula);
router.get('/editar/:id', requiereAdmin, aulasC.mostrarEditarAula);
router.post('/editar/:id', requiereAdmin, reglasAula, aulasC.editarAula);
router.post('/eliminar/:id', requiereAdmin, aulasC.eliminarAula);
router.post('/reactivar/:id', requiereAdmin, aulasC.reactivarAula);

module.exports = router;
const express = require('express');
const router = express.Router();
const docentesC = require('../controllers/docentesC');
const { requiereAdmin } = require('../middlewares/autenticacion');
const { reglasDocente, validarIdRuta } = require('../middlewares/validaciones'); 
const subirImagen = require('../middlewares/subirImagen');

router.param('id', validarIdRuta);

router.get('/', docentesC.listarDocentes);
router.get('/nuevo', requiereAdmin, docentesC.mostrarNuevoDocente);
router.post('/nuevo', requiereAdmin, subirImagen('foto'), reglasDocente, docentesC.nuevoDocente);
router.get('/editar/:id', requiereAdmin, docentesC.mostrarEditarDocente);
router.post('/editar/:id', requiereAdmin, subirImagen('foto'), reglasDocente, docentesC.editarDocente);
router.post('/eliminar/:id', requiereAdmin, docentesC.eliminarDocente);
router.post('/reactivar/:id', requiereAdmin, docentesC.reactivarDocente);

module.exports = router;
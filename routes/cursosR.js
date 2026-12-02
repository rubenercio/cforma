const express = require('express');
const router = express.Router();
const cursosC = require('../controllers/cursosC');
const { requiereAdmin } = require('../middlewares/autenticacion');
const { reglasCurso, validarIdRuta } = require('../middlewares/validaciones'); 
const subirImagen = require('../middlewares/subirImagen');

router.param('id', validarIdRuta);

router.get('/', cursosC.listarCursos);
router.get('/nuevo', requiereAdmin, cursosC.mostrarAltaCurso);
router.post('/nuevo', requiereAdmin, subirImagen('imagen'), reglasCurso, cursosC.nuevoCurso);
router.get('/editar/:id', requiereAdmin, cursosC.mostrarEditarCurso);
router.post('/editar/:id', requiereAdmin, subirImagen('imagen'), reglasCurso, cursosC.editarCurso);
router.post('/eliminar/:id', requiereAdmin, cursosC.eliminarCurso);
router.post('/reactivar/:id', requiereAdmin, reglasCurso, cursosC.reactivarCurso);

module.exports = router;
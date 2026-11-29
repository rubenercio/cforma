const express = require('express');
const router = express.Router();
const cursosC = require('../controllers/cursosC');
const { requiereAdmin } = require('../middlewares/autenticacion');
const { reglasCurso } = require('../middlewares/validaciones'); 
const multer = require('multer');

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'public/imagenes'),
    filename: (req, file, cb) => cb(null, file.originalname)
});
const upload = multer({ storage });

router.get('/', cursosC.listarCursos);
router.get('/nuevo', requiereAdmin, cursosC.mostrarAltaCurso);
router.post('/nuevo', requiereAdmin, upload.single('imagen'), reglasCurso, cursosC.nuevoCurso);
router.get('/editar/:id', requiereAdmin, cursosC.mostrarEditarCurso);
router.post('/editar/:id', requiereAdmin, upload.single('imagen'), reglasCurso, cursosC.editarCurso);
router.post('/eliminar/:id', requiereAdmin, cursosC.eliminarCurso);
router.post('/reactivar/:id', requiereAdmin, cursosC.reactivarCurso);

module.exports = router;
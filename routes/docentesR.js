const express = require('express');
const router = express.Router();
const docentesC = require('../controllers/docentesC');
const { requiereAdmin } = require('../middlewares/autenticacion');
const { reglasDocente } = require('../middlewares/validaciones'); 
const multer = require('multer');

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'public/imagenes'),
    filename: (req, file, cb) => cb(null, file.originalname)
});
const upload = multer({ storage });

router.get('/', docentesC.listarDocentes);
router.get('/nuevo', requiereAdmin, docentesC.mostrarNuevoDocente);
router.post('/nuevo', requiereAdmin, upload.single('foto'), reglasDocente, docentesC.nuevoDocente);
router.get('/editar/:id', requiereAdmin, docentesC.mostrarEditarDocente);
router.post('/editar/:id', requiereAdmin, upload.single('foto'), reglasDocente, docentesC.editarDocente);
router.post('/eliminar/:id', requiereAdmin, docentesC.eliminarDocente);
router.post('/reactivar/:id', requiereAdmin, docentesC.reactivarDocente);

module.exports = router;
const express = require('express');
const router = express.Router();
const docentesC = require('../controllers/docentesC');
const { requiereAdmin } = require('../middlewares/autenticacion');

router.get('/', docentesC.listarDocentes);
router.post('/eliminar/:id', requiereAdmin, docentesC.eliminarDocente);
router.post('/reactivar/:id', requiereAdmin, docentesC.reactivarDocente);

module.exports = router;
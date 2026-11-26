const express = require('express');
const router = express.Router();
const aulasC = require('../controllers/aulasC')
const { requiereAdmin } = require('../middlewares/autenticacion');

router.get('/', aulasC.listarAulas);
router.post('/eliminar/:id', requiereAdmin, aulasC.eliminarAula);

module.exports = router;
const express = require('express');
const router = express.Router();
const aulasC = require('../controllers/aulasC')
const { requiereAdmin } = require('../middlewares/autenticacion');

router.get('/', aulasC.listarAulas);
router.post('/eliminar/:id', requiereAdmin, aulasC.eliminarAula);
router.post('/reactivar/:id', requiereAdmin, aulasC.reactivarAula);

module.exports = router;
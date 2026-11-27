const express = require('express');
const router = express.Router();
const cursosC = require('../controllers/cursosC');
const { requiereAdmin } = require('../middlewares/autenticacion');

router.get('/', cursosC.listarCursos);
router.post('/eliminar/:id', requiereAdmin, cursosC.eliminarCurso);
router.post('/reactivar/:id', requiereAdmin, cursosC.reactivarCurso);

module.exports = router;
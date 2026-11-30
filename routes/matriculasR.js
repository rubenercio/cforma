const express = require('express');
const router = express.Router();
const matriculasC = require('../controllers/matriculasC');

router.get('/', matriculasC.cargarMatriculas);
router.post('/nueva/:id', matriculasC.nuevaMatricula);
router.post('/eliminar/:id', matriculasC.eliminarMatricula);
router.post('/reactivar/:id', matriculasC.reactivarMatricula);

module.exports = router;
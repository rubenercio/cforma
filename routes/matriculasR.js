const express = require('express');
const router = express.Router();
const matriculasC = require('../controllers/matriculasC');
const { requiereAlumno } = require('../middlewares/autenticacion');

router.get('/', matriculasC.cargarMatriculas);
router.post('/nueva/:id', requiereAlumno, matriculasC.nuevaMatricula);
router.post('/eliminar/:id', matriculasC.eliminarMatricula);
router.post('/reactivar/:id', requiereAlumno, matriculasC.reactivarMatricula);

module.exports = router;
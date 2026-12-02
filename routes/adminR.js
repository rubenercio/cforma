const express = require('express');
const router = express.Router();
const adminC = require('../controllers/adminC');
const matriculasC = require('../controllers/matriculasC');
const { validarIdRuta } = require('../middlewares/validaciones');

router.param('id', validarIdRuta);

router.get('/', adminC.mostrarPanel);
router.get('/estadisticas', adminC.mostrarEstadisticas);
router.post('/matriculas/eliminar/:id', matriculasC.eliminarMatriculaAdmin);

module.exports = router;
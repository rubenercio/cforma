const express = require('express');
const router = express.Router();
const adminC = require('../controllers/adminC');

router.get('/', adminC.mostrarPanel);
router.get('/estadisticas', adminC.mostrarEstadisticas);

module.exports = router;
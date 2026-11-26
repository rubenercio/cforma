const express = require('express');
const router = express.Router();
const cursosC = require('../controllers/cursosC');

router.get('/', cursosC.listarCursos);

module.exports = router;
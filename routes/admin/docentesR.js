const express = require('express');
const router = express.Router();
const docentesC = require('../../controllers/docentesC');

router.get('/', docentesC.listarDocentes);

module.exports = router;
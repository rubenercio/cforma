const express = require('express');
const router = express.Router();
const aulasC = require('../../controllers/aulasC')

router.get('/', aulasC.listarAulas);

module.exports = router;
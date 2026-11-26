const express = require('express');
const router = express.Router();
const adminC = require('../controllers/adminC');

router.get('/', adminC.mostrarPanel);

module.exports = router;
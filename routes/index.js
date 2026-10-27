const express = require('express');
const router = express.Router();
const pool = require('../config/db')

router.get('/', (req, res) => {
    res.render('inicio', { usuario: req.session.usuario || null });
});

module.exports = router;
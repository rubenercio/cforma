const express = require('express');
const router = express.Router();

router.get('/registro', (req, res) => {
    res.render('registro', { usuario: req.session.usuario || null });
});

router.post('/registro', (req, res) => {
    res.redirect('/autenticacion/login');
});

router.get('/login', (req, res) => {
    res.render('login', { usuario: req.session.usuario || null });
});

module.exports = router;
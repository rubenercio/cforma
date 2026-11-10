const express = require('express');
const router = express.Router();

router.get('/registro', (req, res) => {
    res.render('registro', { usuario: req.session.usuario || null });
});

router.post('/registro', (req, res) => {
    const { nombre, apellidos, email, password, repass } = req.body;

    req.session.usuario = { nombre, email };
    res.redirect('/');
});

router.get('/login', (req, res) => {
    res.render('login', { usuario: req.session.usuario || null });
});

module.exports = router;
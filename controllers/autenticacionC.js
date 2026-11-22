const bcrypt = require('bcrypt');
const usuarioM = require('../models/usuarioM');

const autenticacionC = {
    mostrarRegistro(req, res) {
        res.render('registro', { usuario: req.session.usuario || null, error: null });
    },

    async procesarRegistro(req, res) {
        const { nombre, email, password, repass } = req.body;


        try {
            const passwordHash = await bcrypt.hash(password, 10);

            const idUsuario = await usuarioM.crear({
                nombre,
                email,
                passwordHash
            });

            req.session.usuario = { id: idUsuario, nombre, email, rol: 'alumno' };
            res.redirect('/');

        } catch (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.render('registro', { usuario: null, error: 'Ese correo ya está registrado' });
            }
            console.error(err);
            res.status(500).render('registro', { usuario: null, error: 'Error interno al registrar' });
        }
    }
};

module.exports = autenticacionC;
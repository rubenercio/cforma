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
    },

    async iniciarSesion(req, res) {
        const { email, password } = req.body;

        try {
            const usuario = await usuarioM.buscarPorCorreo(email);
            if (!usuario) {
                return res.render('login', { error: 'Usuario inexistente' });
            }

            if (password !== usuario.password) {
                return res.render('login', { error: 'Contraseña incorrecta' });
            }

            req.session.usuario = { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol };
            res.redirect('/');
        } catch (err) {
            console.error(err);
            res.status(500).render('login', { usuario: null, error: 'Error interno al iniciar sesión' });
        }
    },

    mostrarIniciarSesion(req, res) {
        res.render('login', { usuario: req.session.usuario || null, error: null });
    },

    async cerrarSesion(req, res) {
        req.session.destroy((err) => {
            if (err) {
                console.error('Error al cerrar sesión:', err);
                return res.redirect('/');
            }
            res.clearCookie('connect.sid');
            res.redirect('/');
        });
    }
};

module.exports = autenticacionC;
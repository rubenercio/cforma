const bcrypt = require('bcrypt');
const usuariosM = require('../models/usuariosM');

const usuariosC = {
    mostrarRegistro(req, res) {
        res.render('registro', { usuario: req.session.usuario || null, error: null });
    },

    async procesarRegistro(req, res) {
        const { nombre, email, password, repass } = req.body;


        try {
            const passwordHash = await bcrypt.hash(password, 10);

            const idUsuario = await usuariosM.crear({
                nombre,
                email,
                passwordHash
            });

            req.session.usuario = { id: idUsuario, nombre, email, rol: 'alumno' };
            res.redirect('/');

        } catch (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).render('registro', { usuario: null, error: 'Ese correo ya está registrado' });
            }
            console.error(err);
            return res.status(500).render('registro', { usuario: null, error: 'Error interno al registrar' });
        }
    },

    async iniciarSesion(req, res) {
        const { email, password } = req.body;

        try {
            const usuario = await usuariosM.buscarPorCorreo(email);
            if (!usuario || await !bcrypt.compare(password, usuario.password)) {
                return res.render('login', { error: 'Credenciales incorrectas' });
            }

            if (!usuario.activo) {
                usuario.activo = true;
            }

            req.session.usuario = { id: usuario.id_usuario, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol };
            console.log(req.session.usuario);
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
    },

    async eliminarUsuario(req, res) {
        try {
            const { id } = req.params;
            await usuariosM.eliminar(id);
            return res.json({ ok: true, mensaje: 'Usuario dado de baja correctamente' });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ ok: false, error: 'Error al dar de baja' });
        }
    },

    async reactivarUsusario(req, res) {
        try {
            const { id } = req.params;
            await usuariosM.reactivar(id);
            return res.json({ ok: true, mensaje: 'Usuario dado de alta correctamente' });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ ok: false, error: 'Error al reactivar' });
        }
    }
};

module.exports = usuariosC;
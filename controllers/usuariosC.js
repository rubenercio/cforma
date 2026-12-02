const bcrypt = require('bcrypt');
const usuariosM = require('../models/usuariosM');
const { validationResult } = require('express-validator');

const usuariosC = {
    mostrarRegistro(req, res) {
        res.render('registro', { usuario: req.session.usuario || null, error: null });
    },

    async procesarRegistro(req, res) {
        const { nombre, email, password } = req.body;

        try {
            const resultado = validationResult(req);
            if (!resultado.isEmpty()) {
                const errores = resultado.array().map(err => err.msg);
                return res.status(400).render('registro', {
                    usuario: req.session.usuario, datos: { nombre, email }, errores
                });
            }
            const passwordHash = await bcrypt.hash(password, 10);

            const id = await usuariosM.crear({
                nombre,
                email,
                passwordHash
            });

            req.session.usuario = { id, nombre, email, rol: 'alumno' };
            res.redirect('/');

        } catch (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).render('registro', { usuario: null, errores: [ 'Ese correo ya está registrado' ] });
            }
            console.error('Error de usuarios:', err.code);
            return res.status(500).render('registro', { usuario: null, errores: [ 'Error interno al registrar' ] });
        }
    },

    async iniciarSesion(req, res) {
        const resultado = validationResult(req);
        if (!resultado.isEmpty()) {
            return res.status(400).render('login', {
                usuario: req.session.usuario || null,
                error: resultado.array({ onlyFirstError: true }).map(({ msg }) => msg).join(' ')
            });
        }

        const { email, password } = req.body;

        try {
            const usuario = await usuariosM.buscarPorCorreo(email);
            if (!usuario || !usuario.activo || !(await bcrypt.compare(password, usuario.password))) {
                return res.render('login', { error: 'Credenciales incorrectas' });
            }

            req.session.usuario = {
                id: usuario.id_usuario, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol
            };
            res.redirect('/');
        } catch (err) {
            console.error('Error de usuarios:', err.code);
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
            const filas = await usuariosM.eliminar(id);
            if (filas !== 1) {
                return res.status(409).json({ ok: false, error: 'El registro no existe o no se puede dar de baja en su estado actual.' });
            }
            return res.json({ ok: true, mensaje: 'Usuario dado de baja correctamente' });
        } catch (err) {
            console.error('Error de usuarios:', err.code);
            return res.status(500).json({ ok: false, error: 'Error al dar de baja' });
        }
    },

    async reactivarUsusario(req, res) {
        try {
            const { id } = req.params;
            const filas = await usuariosM.reactivar(id);
            if (filas !== 1) {
                return res.status(409).json({ ok: false, error: 'El registro no existe o no se puede reactivar en su estado actual.' });
            }
            return res.json({ ok: true, mensaje: 'Usuario dado de alta correctamente' });
        } catch (err) {
            console.error('Error de usuarios:', err.code);
            return res.status(500).json({ ok: false, error: 'Error al reactivar' });
        }
    }
};

module.exports = usuariosC;
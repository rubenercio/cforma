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
                return res.status(409).render('registro', { usuario: null, errores: [ 'This email is already registered' ] });
            }
            console.error('User error:', err.code);
            return res.status(500).render('registro', { usuario: null, errores: [ 'An internal error occurred during registration' ] });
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
                return res.render('login', { error: 'Invalid credentials' });
            }

            req.session.usuario = {
                id: usuario.id_usuario, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol
            };
            res.redirect('/');
        } catch (err) {
            console.error('User error:', err.code);
            res.status(500).render('login', { usuario: null, error: 'An internal error occurred during login' });
        }
    },

    mostrarIniciarSesion(req, res) {
        res.render('login', { usuario: req.session.usuario || null, error: null });
    },

    async cerrarSesion(req, res) {
        req.session.destroy((err) => {
            if (err) {
                console.error('Could not log out:', err);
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
                return res.status(409).json({ ok: false, error: 'The record does not exist or cannot be deactivated in its current state.' });
            }
            return res.json({ ok: true, mensaje: 'User deactivated' });
        } catch (err) {
            console.error('User error:', err.code);
            return res.status(500).json({ ok: false, error: 'Could not deactivate the record' });
        }
    },

    async reactivarUsusario(req, res) {
        try {
            const { id } = req.params;
            const filas = await usuariosM.reactivar(id);
            if (filas !== 1) {
                return res.status(409).json({ ok: false, error: 'The record does not exist or cannot be reactivated in its current state.' });
            }
            return res.json({ ok: true, mensaje: 'User reactivated' });
        } catch (err) {
            console.error('User error:', err.code);
            return res.status(500).json({ ok: false, error: 'Could not reactivate the record' });
        }
    },

    async mostrarEditarUsuario(req, res, next) {
        try {
            const id = req.params.id;
            const datos = await usuariosM.buscarPorId(id);
            if (!datos) {
                return next(Object.assign(new Error('The user does not exist.'), { status: 404 }));
            }
            return res.render('formulario', {
                usuario: req.session.usuario, titulo: 'Edit User', entidad: 'usuarios',
                modo: 'editar', id, datos, errores: []
            });
        } catch (error) {
            return next(error);
        }
    },

    async editarUsuario(req, res, next) {
        const id = req.params.id;
        const { nombre, email, rol, activo, password } = req.body;
        const datos = { nombre, email, rol, activo };
        const mostrarErrores = (status, errores) => res.status(status).render('formulario', {
            usuario: req.session.usuario, titulo: 'Edit User', entidad: 'usuarios',
            modo: 'editar', id, datos, errores
        });

        try {
            const resultado = validationResult(req);
            if (!resultado.isEmpty()) {
                return mostrarErrores(400, resultado.array().map(error => error.msg));
            }

            const hash = password ? await bcrypt.hash(password, 10) : null;
            if ((await usuariosM.editar({ ...datos, id, password: hash })) === 0) {
                return mostrarErrores(404, ['The user does not exist.']);
            }
            return res.redirect('/admin?tab=usuarios');
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                return mostrarErrores(409, ['This email is already registered.']);
            }
            return next(error);
        }
    },
};

module.exports = usuariosC;

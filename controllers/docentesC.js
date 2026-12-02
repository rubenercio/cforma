const docentesM = require('../models/docentesM');
const { validationResult } = require('express-validator');

async function mostrarErrorFormulario(req, res, next, modo, status, errores) {
    try {
        const id = modo === 'editar' ? req.params.id : null;
        const datos = { ...req.body };
        return res.status(status).render('formulario', {
            usuario: req.session.usuario, titulo: modo === 'editar' ? 'Editar Docente' : 'Nuevo Docente',
            entidad: 'docentes', modo, id, datos, errores
        });
    } catch (error) {
        return next(error);
    }
}

const docentesC = {
    async mostrarNuevoDocente(req, res, next) {
        try {
            return res.render('formulario', { usuario: req.session.usuario, titulo: 'Nuevo Docente', entidad: 'docentes',
                 modo: 'crear', id: null, datos: {}, errores: {} });
        } catch (err) {
            next(err);
        }
    },

    async nuevoDocente(req, res, next) {
        try {
            if (req.errorImagen) {
                const { status, mensaje } = req.errorImagen;
                return mostrarErrorFormulario(req, res, next, 'crear', status, [mensaje]);
            }

            const resultado = validationResult(req);
            if (!resultado.isEmpty()) {
                const errores = resultado.array().map(error => error.msg);
                return mostrarErrorFormulario(req, res, next, 'crear', 400, errores);
            }

            const datos = { ...req.body };
            datos.foto = req.file ? `imagenes/${req.file.filename}` : null;
            await docentesM.nuevo(datos);
            return res.redirect('/admin?tab=docentes');
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                return mostrarErrorFormulario(req, res, next, 'crear', 409, ['El correo ya está asignado a otro docente.']);
            }
            console.error('Error al guardar docentes:', error.code);
            return mostrarErrorFormulario(req, res, next, 'crear', 500, ['No se pudieron guardar los cambios. Inténtalo de nuevo.']);
        }
    },

    async mostrarEditarDocente(req, res, next) {
        try {
            const datos = await docentesM.buscar(req.params.id);
            return res.render('formulario', {
                usuario: req.session.usuario, titulo: 'Editar Docente', entidad: 'docentes',
                modo: 'editar', id: req.params.id, datos, errores: {}
            });
        } catch (err) {
            next(err);
        }
    },

    async editarDocente(req, res, next) {
        try {
            if (req.errorImagen) {
                const { status, mensaje } = req.errorImagen;
                return mostrarErrorFormulario(req, res, next, 'editar', status, [mensaje]);
            }

            const resultado = validationResult(req);
            if (!resultado.isEmpty()) {
                const errores = resultado.array().map(error => error.msg);
                return mostrarErrorFormulario(req, res, next, 'editar', 400, errores);
            }

            const datos = { ...req.body, id_docente: req.params.id };
            datos.foto = req.file ? `imagenes/${req.file.filename}` : null;
            if ((await docentesM.editar(datos)) === 0) {
                throw Object.assign(new Error('El docente no existe.'), { status: 404 });
            }
            return res.redirect('/admin?tab=docentes');
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                return mostrarErrorFormulario(req, res, next, 'editar', 409, ['El correo ya está asignado a otro docente.']);
            }
            if (error.status === 404) {
                return mostrarErrorFormulario(req, res, next, 'editar', 404, [error.message]);
            }
            console.error('Error al guardar docentes:', error.code);
            return mostrarErrorFormulario(req, res, next, 'editar', 500, ['No se pudieron guardar los cambios. Inténtalo de nuevo.']);
        }
    },

    async listarDocentes(req, res) {
        try {
            const docentes = await docentesM.listar();
            return res.render('docentes', { usuario: req.session.usuario || null, docentes });

        } catch (err) {
            res.status(500).render('error', { titulo: '500 - Error del servidor', status: 500, 
                mensaje: 'No se pudieron cargar los docentes', usuario: req.session.usuario || null });
        }
    },

    async eliminarDocente(req, res) {
        try {
            const { id }= req.params;
            const filas = await docentesM.eliminar(id);
            if (filas !== 1) {
                return res.status(409).json({ ok: false, error: 'El registro no existe o no se puede dar de baja en su estado actual.' });
            }
            return res.json({ ok: true, mensaje: 'Docente dado de baja correctamente' });
        } catch (err) {
            console.error(err);
            if (err.code == 'CURSOS_ASIGNADOS') {
                return res.status(409).json({ ok: false, error: err.message })
            }
            return res.status(500).json({ ok: false, error: 'Error al dar de baja' });
        }
    },

    async reactivarDocente(req, res) {
        try {
            const filas = await docentesM.reactivar(req.params.id);
            if (filas !== 1) {
                return res.status(409).json({ ok: false, error: 'El registro no existe o no se puede reactivar en su estado actual.' });
            }
            return res.json({ ok: true, mensaje: 'Docente dado de alta correctamente' });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ ok: false, error: 'Error al reactivar' });
        }
    }
}

module.exports = docentesC;
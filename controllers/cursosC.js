const cursosM = require('../models/cursosM');
const docentesM = require('../models/docentesM');
const aulasM = require('../models/aulasM');
const matriculasM = require('../models/matriculasM');
const { validationResult } = require('express-validator');

async function mostrarErrorFormulario(req, res, next, modo, status, errores) {
    try {
        const id = modo === 'editar' ? req.params.id : null;
        const datos = { ...req.body };
        const [docentes, aulas] = await Promise.all([
            docentesM.listar(), aulasM.listar()
        ]);
        return res.status(status).render('formulario', {
            usuario: req.session.usuario, titulo: modo === 'editar' ? 'Editar Curso' : 'Nuevo Curso',
            entidad: 'cursos', modo, id, datos, errores, docentes, aulas
        });
    } catch (error) {
        return next(error);
    }
}

const cursosC = {
    async mostrarAltaCurso(req, res, next) {
        try {
            const docentes = await docentesM.listar();
            const aulas = await aulasM.listar();            
            return res.render('formulario', { 
                usuario: req.session.usuario || null, titulo: 'Nuevo Curso', entidad: 'cursos', modo: 'crear', id: {},
                datos: {}, docentes, aulas, errores: {} });
        } catch (err) {
            return next(err);
        }
    },
    async nuevoCurso(req, res, next) {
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
            datos.imagen = req.file ? `imagenes/${req.file.filename}` : null;
            await cursosM.nuevo(datos);
            return res.redirect('/admin?tab=cursos');
        } catch (error) {
            console.error('Error al guardar cursos:', error.code);
            return mostrarErrorFormulario(req, res, next, 'crear', 500, ['No se pudieron guardar los cambios. Inténtalo de nuevo.']);
        }
    },

    async listarCursos(req, res) {
        try {
            const lista = await matriculasM.listarPorUsuario(req.session.usuario.id);
            const matriculados = lista.filter(m => m.estado === 'activa').map(m => m.id_curso);
            console.log(matriculados);
            const cursos = await cursosM.listar();
            return res.render('cursos', { usuario: req.session.usuario || null, cursos, matriculados });
        } catch (err) {
            console.log(err);
            return res.status(500).render('cursos', { usuario: req.session.usuario || null, cursos: {},
                error: 'No se pudieron cargar los cursos'});
        }
    },

    async mostrarEditarCurso(req, res, next) {
        try {
            const docentes = await docentesM.listar();
            const aulas = await aulasM.listar();
            const datos = await cursosM.buscar(req.params.id);
            return res.render('formulario', {
                usuario: req.session.usuario || null, titulo: 'Editar Curso', entidad: 'cursos', modo: 'editar', id: datos.id_curso,
                datos, docentes, aulas, errores: {}
            });
        } catch (err) {
            return next(err);
        }
    },
    async editarCurso(req, res, next) {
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

            const datos = { ...req.body, id: req.params.id };
            datos.imagen = req.file ? `imagenes/${req.file.filename}` : null;
            await cursosM.editar(datos);
            return res.redirect('/admin?tab=cursos');
        } catch (error) {
            if (['PLAZAS_INSUFICIENTES', 'CURSO_CON_MATRICULAS'].includes(error.code) || error.status === 404) {
                return mostrarErrorFormulario(req, res, next, 'editar', error.status || 409, [error.message]);
            }
            console.error('Error al guardar cursos:', error.code);
            return mostrarErrorFormulario(req, res, next, 'editar', 500, ['No se pudieron guardar los cambios. Inténtalo de nuevo.']);
        }
    },

    async eliminarCurso(req, res) {
        try {
            const { id } = req.params;
            const filas = await cursosM.eliminar(id);
            if (filas !== 1) {
                return res.status(409).json({ ok: false, error: 'El registro no existe o no se puede dar de baja en su estado actual.' });
            }
            return res.json({ ok: true });
        } catch (err) {
            if (err.code === 'CURSO_CON_MATRICULAS') {
                return res.status(409).json({ ok: false, error: err.message });
            }
            return res.status(500).json({ ok: false, error: 'Error al dar de baja' });
        }
    },

    async reactivarCurso(req, res) {
        try {
            const filas = await cursosM.reactivar(req.params.id);
            if (filas !== 1) {
                return res.status(409).json({ ok: false, error: 'El registro no existe o no se puede reactivar en su estado actual.' });
            }
            return res.json({ ok: true, mensaje: 'Curso dado de alta correctamente' });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ ok: false, error: 'Error al reactivar' });
        }
    }
}

module.exports = cursosC;
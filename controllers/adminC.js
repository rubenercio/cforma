const docentesM = require('../models/docentesM');
const aulasM = require('../models/aulasM');
const cursosM = require('../models/cursosM');
const usuariosM = require('../models/usuariosM');
const matriculasM = require('../models/matriculasM');

const estadisticasM = require('../models/estadisticasM');

const adminC = {
    async mostrarPanel(req, res) {
        const cursos = await cursosM.listarTodos();
        const docentes = await docentesM.listarTodos();
        const aulas = await aulasM.listarTodas();
        const usuarios = await usuariosM.listar();
        const matriculas = await matriculasM.listar();

        res.render('admin', { usuario: req.session.usuario || null, cursos, docentes, aulas, usuarios, matriculas, tabActiva: req.query.tab || 'cursos' });
    },

    async mostrarEstadisticas(req, res) {
        const totales = await estadisticasM.contarRegistros();
        res.render('estadisticas', { usuario: req.session.usuario, totales });
    }
}

module.exports = adminC;
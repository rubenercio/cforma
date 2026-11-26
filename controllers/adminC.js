const docentesM = require('../models/docentesM');
const aulasM = require('../models/aulasM');
const cursosM = require('../models/cursosM');
const usuariosM = require('../models/usuariosM');

const adminC = {
    async mostrarPanel(req, res) {
        const cursos = await cursosM.listar();
        const docentes = await docentesM.listar();
        const aulas = await aulasM.listar();
        const usuarios = await usuariosM.listar();

        res.render('admin', { usuario: req.session.usuario || null, cursos, docentes, aulas, usuarios, tabActiva: req.query.tab || 'cursos' });
    }
}

module.exports = adminC;
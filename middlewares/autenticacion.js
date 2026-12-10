const responderAccesoDenegado = (req, res, status, mensaje) => {
    res.vary('Accept');

    if (req.accepts(['html', 'json']) === 'json') {
        return res.status(status).json({ ok: false, error: mensaje });
    }

    if (status === 401) {
        return res.redirect('/login');
    }

    return res.status(status).render('error', {
        titulo: '403 - Access denied',
        status,
        mensaje,
        usuario: req.session.usuario
    });
};

const requiereSesion = (req, res, next) => {
    if (!req.session.usuario) {
        return responderAccesoDenegado(req, res, 401, 'Please log in.');
    }
    return next();
};

const requiereRol = (rol, mensaje) => (req, res, next) => requiereSesion(req, res, () => {
    if (req.session.usuario.rol !== rol) {
        return responderAccesoDenegado(req, res, 403, mensaje);
    }
    return next();
});

const requiereAdmin = requiereRol('admin', 'Administrator permissions are required to access this feature.');
const requiereAlumno = requiereRol('alumno', 'Only students can access this feature.');

module.exports = { requiereSesion, requiereAdmin, requiereAlumno };

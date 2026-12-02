const responderAccesoDenegado = (req, res, status, mensaje) => {
    res.vary('Accept');

    if (req.accepts(['html', 'json']) === 'json') {
        return res.status(status).json({ ok: false, error: mensaje });
    }

    if (status === 401) {
        return res.redirect('/login');
    }

    return res.status(status).render('error', {
        titulo: '403 - Acceso denegado',
        status,
        mensaje,
        usuario: req.session.usuario
    });
};

const requiereSesion = (req, res, next) => {
    if (!req.session.usuario) {
        return responderAccesoDenegado(req, res, 401, 'Debes iniciar sesión.');
    }
    return next();
};

const requiereRol = (rol, mensaje) => (req, res, next) => requiereSesion(req, res, () => {
    if (req.session.usuario.rol !== rol) {
        return responderAccesoDenegado(req, res, 403, mensaje);
    }
    return next();
});

const requiereAdmin = requiereRol('admin', 'No tienes permisos de administrador para acceder a esta función.');
const requiereAlumno = requiereRol('alumno', 'Debes ser alumno para acceder a esta función.');

module.exports = { requiereSesion, requiereAdmin, requiereAlumno };

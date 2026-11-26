const requiereSesion = (req, res, next) => {
    if (!req.session.usuario) {
        return res.redirect('/autenticacion/login');
    }
    next();
};

const requiereAdmin = (req, res, next) => {
    if (!req.session.usuario) {
        return res.redirect('/autenticacion/login');
    }
    if (req.session.usuario.rol != 'admin') {
        return res.status(403).render('error', { titulo: '403 - Acceso denegado', status: 403,
            mensaje: 'No tienes permisos de administrador para acceder a esta función.', usuario: req.session.usuario
         });
    }
    next();
};

module.exports = { requiereSesion, requiereAdmin }; 
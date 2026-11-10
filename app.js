const express = require('express');
const app = express();
const path = require('path');
const fs = require('fs');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const session = require('express-session');

const PORT = 3000;

/*
const pool = require('./config/db');

pool.getConnection()
    .then(() => console.log('Conectado a la BD ✔'))
    .catch(err => {
        console.error('Error al conectar a la BD ✘', err);
        process.exit(1);
    }); */

app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(session({
    secret: 'centroformacion',
    resave: false,
    saveUninitialized: false
}));

/* ======================
     STATIC FILES
   ====================== */
app.use(express.static(path.join(__dirname, 'public')));

/* ======================
     VIEW ENGINE
   ====================== */
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

/* ======================
     ROUTES
   ====================== */
const indexRoutes = require('./routes/');
const cursosRoutes = require('./routes/cursos');
const aulasRoutes = require('./routes/admin/aulas');
const docentesRoutes = require('./routes/admin/docentes');
const authRoutes = require('./routes/autenticacion');
const apiRoutes = require('./routes/api');
app.use('/', indexRoutes);
app.use('/cursos', cursosRoutes);
app.use('/aulas', aulasRoutes);
app.use('/docentes', docentesRoutes);
app.use('/autenticacion', authRoutes);

app.use('/api', apiRoutes);

app.listen(PORT, () => {
    console.log(`Web del Centro en ejecución en http://localhost:${PORT}`);
});
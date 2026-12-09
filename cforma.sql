CREATE DATABASE IF NOT EXISTS cforma
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE cforma;

CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario       INT UNSIGNED NOT NULL AUTO_INCREMENT,
    nombre           VARCHAR(100) NOT NULL,
    email            VARCHAR(150) NOT NULL,
    password         VARCHAR(255) NOT NULL,
    rol              ENUM('alumno', 'admin') NOT NULL DEFAULT 'alumno',
    fecha_registro   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    activo           BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT pk_usuarios PRIMARY KEY (id_usuario),
    CONSTRAINT uq_usuarios_email UNIQUE (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS docentes (
    id_docente       INT UNSIGNED NOT NULL AUTO_INCREMENT,
    nombre           VARCHAR(100) NOT NULL,
    email            VARCHAR(150) NOT NULL,
    especialidad     VARCHAR(100) NOT NULL,
    telefono         VARCHAR(20) NULL,
    foto             VARCHAR(255) NULL,
    activo           BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT pk_docentes PRIMARY KEY (id_docente),
    CONSTRAINT uq_docentes_email UNIQUE (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS aulas (
    id_aula          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    nombre           VARCHAR(50) NOT NULL,
    edificio         VARCHAR(50) NOT NULL,
    planta           VARCHAR(20) NULL,
    capacidad        INT UNSIGNED NOT NULL,
    equipamiento     TEXT NULL,
    estado           ENUM('activa', 'inactiva') NOT NULL DEFAULT 'activa',
    CONSTRAINT pk_aulas PRIMARY KEY (id_aula),
    CONSTRAINT chk_aulas_capacidad CHECK (capacidad > 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cursos (
    id_curso         INT UNSIGNED NOT NULL AUTO_INCREMENT,
    id_docente       INT UNSIGNED NOT NULL,
    id_aula          INT UNSIGNED NOT NULL,
    nombre           VARCHAR(100) NOT NULL,
    descripcion      TEXT NULL,
    fecha_inicio     DATE NOT NULL,
    fecha_fin        DATE NOT NULL,
    horario          VARCHAR(100) NULL,
    plazas           INT UNSIGNED NOT NULL,
    imagen           VARCHAR(255) NULL,
    estado           ENUM('activo', 'inactivo') NOT NULL DEFAULT 'activo',
    CONSTRAINT pk_cursos PRIMARY KEY (id_curso),
    CONSTRAINT fk_cursos_docentes FOREIGN KEY (id_docente)
        REFERENCES docentes (id_docente)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_cursos_aulas FOREIGN KEY (id_aula)
        REFERENCES aulas (id_aula)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_cursos_fechas CHECK (fecha_fin >= fecha_inicio),
    CONSTRAINT chk_cursos_plazas CHECK (plazas > 0),
    INDEX idx_cursos_docente (id_docente),
    INDEX idx_cursos_aula (id_aula)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS matriculas (
    id_matricula     INT UNSIGNED NOT NULL AUTO_INCREMENT,
    id_usuario       INT UNSIGNED NOT NULL,
    id_curso         INT UNSIGNED NOT NULL,
    fecha_matricula  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estado           ENUM('activa', 'cancelada') NOT NULL DEFAULT 'activa',
    CONSTRAINT pk_matriculas PRIMARY KEY (id_matricula),
    CONSTRAINT uq_matriculas_usuario_curso UNIQUE (id_usuario, id_curso),
    CONSTRAINT fk_matriculas_usuarios FOREIGN KEY (id_usuario)
        REFERENCES usuarios (id_usuario)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_matriculas_cursos FOREIGN KEY (id_curso)
        REFERENCES cursos (id_curso)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    INDEX idx_matriculas_curso (id_curso)
) ENGINE=InnoDB;

SET NAMES utf8mb4;
START TRANSACTION;

INSERT INTO usuarios (id_usuario, nombre, email, password, rol, fecha_registro, activo) VALUES
(1, 'Laura Méndez', 'laura.mendez@cforma.test', '$2b$10$U9CH/AbkH/pLjpxuJ6.VgOQZVQgrTgc92lggYkbChPw8pSHWfFQuO', 'admin', '2026-11-01 10:00:00', 1),
(2, 'Carlos Ortega', 'carlos.ortega@cforma.test', '$2b$10$yMBNsvtPmVge0oipuYNM/Obqu6Xbly4R9xUJkprzO13g78cZGuoVW', 'admin', '2026-11-01 10:00:00', 1),
(101, 'Daniel Ruiz', 'daniel.ruiz@cforma.test', '$2b$10$1om/FvRIqm6iV1T.7AGgieGza7AVGyVH/7BscVNhqZC6V2M2dNje6', 'alumno', '2026-11-02 10:00:00', 1),
(102, 'Lucía Torres', 'lucia.torres@cforma.test', '$2b$10$NEhIdmGh7OuVtlHzcwj3ge7OJwb13oOMsas7VqSjlSSNEzTs7ppPO', 'alumno', '2026-11-02 10:00:00', 1),
(103, 'Sergio Martín', 'sergio.martin@cforma.test', '$2b$10$wvWHvxIwR3rJvc4MSRCdwuVWXD82FEpgL39Y5exIWHwTjkIt8lCzm', 'alumno', '2026-11-02 10:00:00', 1),
(104, 'Nuria Morales', 'nuria.morales@cforma.test', '$2b$10$l8BBGw8vJGaBXfDCbABUj.5E66pjoPQloxrMIxfDQoMDUTvs1kjfq', 'alumno', '2026-11-02 10:00:00', 1),
(105, 'Hugo Romero', 'hugo.romero@cforma.test', '$2b$10$hSsjG5loWWWlhhyNuid4M.H9HcimPpMWMGWQh22yQrKAKvNFKB/FW', 'alumno', '2026-11-02 10:00:00', 1),
(106, 'Marta Castro', 'marta.castro@cforma.test', '$2b$10$wt.R8dZ2gK9KzmXC/eoAyu7REmAwmfKoe4gYG8pymudJem1KuSoS.', 'alumno', '2026-11-02 10:00:00', 1),
(107, 'Sara Jiménez', 'sara.jimenez@cforma.test', '$2b$10$HgSECoFyGs1XtTMEaov4d.ZiCjzT0IXJiaoykLQ.zjANFYHCs7WFC', 'alumno', '2026-11-02 10:00:00', 1),
(108, 'Álvaro Díaz', 'alvaro.diaz@cforma.test', '$2b$10$RcVc6CQ0OLQu9pZyWJwP8.5X4/5/AQZ1eF9lC5ggVaA2y3jb0Cgfe', 'alumno', '2026-11-02 10:00:00', 1),
(109, 'Claudia López', 'claudia.lopez@cforma.test', '$2b$10$niWOE8uVkPOCZRPMnhTrIuEm.sfX3/s6YL6t3/YSrdztJSa8iqd/6', 'alumno', '2026-11-02 10:00:00', 1),
(110, 'David Molina', 'david.molina@cforma.test', '$2b$10$MlpWN8r5kQIf0GGA2fZMs.18lgXYLdcBhzemsojPbXUSQIT/8Q7be', 'alumno', '2026-11-02 10:00:00', 1),
(111, 'Elena Navarro', 'elena.navarro@cforma.test', '$2b$10$XIi4uI.Pr2ddepo6JmJ1oeR/5VWn/rFvvJu5VIdA8DDTLrOBad6zG', 'alumno', '2026-11-02 10:00:00', 1),
(112, 'Pablo Prieto', 'pablo.prieto@cforma.test', '$2b$10$Z/NPZVVEfAmnobct5dxzR.SLMqBbjyveXNyyikFNbn1ePuWDIJ/cW', 'alumno', '2026-11-02 10:00:00', 1);

INSERT INTO docentes (id_docente, nombre, email, especialidad, telefono, foto, activo) VALUES
(1, 'Miguel García', 'miguel.garcia@cforma.test', 'Desarrollo web', '600 001 101', 'img/docentes/docente01.png', 1),
(2, 'Ana López', 'ana.lopez@cforma.test', 'Bases de datos', '600 002 102', 'img/docentes/docente02.png', 1),
(3, 'Javier Ramos', 'javier.ramos@cforma.test', 'Ciberseguridad', '600 003 103', 'img/docentes/docente03.png', 1),
(4, 'Elena Salas', 'elena.salas@cforma.test', 'Análisis de datos', '600 004 104', 'img/docentes/docente04.png', 1),
(5, 'Carmen Soto', 'carmen.soto@cforma.test', 'Inteligencia artificial', '600 005 105', 'img/docentes/docente05.png', 1),
(6, 'David Martín', 'david.martin@cforma.test', 'Marketing digital', '600 006 106', 'img/docentes/docente06.png', 1),
(7, 'Beatriz Vega', 'beatriz.vega@cforma.test', 'Diseño gráfico', '600 007 107', 'img/docentes/docente07.png', 1),
(8, 'Luis Moreno', 'luis.moreno@cforma.test', 'Ofimática', '600 008 108', 'img/docentes/docente08.png', 1),
(9, 'Marta Ibáñez', 'marta.ibanez@cforma.test', 'Programación Python', '600 009 109', 'img/docentes/docente09.png', 1),
(10, 'Andrés Pérez', 'andres.perez@cforma.test', 'Sistemas informáticos', '600 010 110', 'img/docentes/docente10.png', 1),
(11, 'Natalia Cruz', 'natalia.cruz@cforma.test', 'Gestión de proyectos', '600 011 111', 'img/docentes/docente11.png', 1),
(12, 'Óscar Gil', 'oscar.gil@cforma.test', 'Accesibilidad web', '600 012 112', 'img/docentes/docente12.png', 1);

INSERT INTO aulas (id_aula, nombre, edificio, planta, capacidad, equipamiento, estado) VALUES
(1, 'Aula 101', 'Edificio A', '1', 30, 'Proyector, pizarra, wifi', 'activa'),
(2, 'Aula TIC 201', 'Edificio A', '2', 24, '24 ordenadores, proyector, wifi', 'activa'),
(3, 'Sala de seminarios', 'Edificio B', '0', 18, 'Pantalla, videoconferencia', 'activa'),
(4, 'Taller 1', 'Edificio B', '1', 20, 'Equipamiento de taller, mesas de trabajo', 'activa'),
(5, 'Aula colaborativa', 'Edificio C', '1', 28, 'Mesas móviles, panel digital', 'activa'),
(6, 'Salón de actos', 'Edificio C', '0', 80, 'Proyección, sonido, micrófonos', 'activa'),
(7, 'Aula 302', 'Edificio A', '3', 25, 'Proyector, wifi', 'activa'),
(8, 'Laboratorio 2', 'Edificio B', '2', 16, 'Puestos de prácticas, material de laboratorio', 'inactiva');

INSERT INTO cursos (id_curso, id_docente, id_aula, nombre, descripcion, fecha_inicio, fecha_fin, horario, plazas, imagen, estado) VALUES
(1, 1, 2, 'Desarrollo web con JavaScript', 'HTML, CSS, JavaScript y aplicaciones web interactivas.', '2027-01-11', '2027-03-12', 'Lunes y miércoles 17:00-19:00', 20, 'img/cursos/curso01.png', 'activo'),
(2, 2, 1, 'Bases de datos relacionales', 'Modelado relacional, SQL y MariaDB.', '2027-01-18', '2027-03-19', 'Martes y jueves 17:00-19:00', 22, 'img/cursos/curso02.png', 'activo'),
(3, 3, 3, 'Fundamentos de ciberseguridad', 'Amenazas comunes, controles y seguridad web.', '2027-02-01', '2027-04-16', 'Viernes 16:00-19:00', 15, 'img/cursos/curso03.png', 'activo'),
(4, 4, 5, 'Análisis de datos', 'Preparación, análisis y visualización de datos.', '2027-02-08', '2027-04-30', 'Lunes y miércoles 18:00-20:00', 24, 'img/cursos/curso04.png', 'activo'),
(5, 5, 6, 'Introducción a la inteligencia artificial', 'Conceptos, herramientas y casos de uso responsables.', '2027-03-01', '2027-05-07', 'Martes 16:00-19:00', 40, 'img/cursos/curso05.png', 'activo'),
(6, 6, 7, 'Marketing digital', 'Estrategia de contenidos y medición de campañas.', '2027-03-08', '2027-05-21', 'Jueves 17:00-19:00', 20, 'img/cursos/curso06.png', 'activo'),
(7, 7, 4, 'Diseño gráfico digital', 'Principios visuales y herramientas de diseño.', '2027-04-05', '2027-06-04', 'Miércoles 16:00-19:00', 18, 'img/cursos/curso07.png', 'activo'),
(8, 8, 1, 'Herramientas de ofimática', 'Documentos, hojas de cálculo y presentaciones.', '2027-01-25', '2027-03-26', 'Viernes 16:00-18:00', 25, 'img/cursos/curso08.png', 'inactivo');

INSERT INTO matriculas (id_matricula, id_usuario, id_curso, fecha_matricula, estado) VALUES
(1, 101, 1, '2026-11-05 10:00:00', 'activa'),
(2, 102, 1, '2026-11-05 10:15:00', 'activa'),
(3, 103, 1, '2026-11-06 09:00:00', 'cancelada'),
(4, 104, 1, '2026-11-06 09:30:00', 'activa'),
(5, 101, 2, '2026-11-07 11:00:00', 'activa'),
(6, 105, 2, '2026-11-07 12:00:00', 'activa'),
(7, 106, 2, '2026-11-08 08:30:00', 'cancelada'),
(8, 102, 3, '2026-11-08 11:30:00', 'activa'),
(9, 107, 3, '2026-11-08 12:00:00', 'activa'),
(10, 108, 3, '2026-11-09 14:00:00', 'activa'),
(11, 103, 4, '2026-11-09 15:00:00', 'activa'),
(12, 109, 4, '2026-11-10 10:00:00', 'activa'),
(13, 110, 4, '2026-11-10 10:10:00', 'cancelada'),
(14, 104, 5, '2026-11-11 09:00:00', 'activa'),
(15, 111, 5, '2026-11-11 09:20:00', 'activa'),
(16, 112, 5, '2026-11-11 09:40:00', 'activa'),
(17, 105, 6, '2026-11-12 10:00:00', 'activa'),
(18, 106, 6, '2026-11-12 10:15:00', 'activa'),
(19, 107, 7, '2026-11-13 11:00:00', 'activa'),
(20, 108, 7, '2026-11-13 12:00:00', 'cancelada');

COMMIT;

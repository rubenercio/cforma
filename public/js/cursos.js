const listaCursos = document.getElementById('listaCursos');
const buscador = document.getElementById('buscador');
const filtroEstado = document.getElementById('filtroEstado');
const btnOrdenar = document.getElementById('btnOrdenar');
const mensajeCarga = document.getElementById('mensajeCarga');
const mensajeError = document.getElementById('mensajeError');
const mensajeVacio = document.getElementById('mensajeVacio');

let cursos = [];
let ordenAsc = true;
let modalBootstrap = null;

document.addEventListener('DOMContentLoaded', init);

async function init() {
    modalBootstrap = new bootstrap.Modal(document.getElementById('modalCurso'));
    try {
        const resp = await fetch('/api/cursos');
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const datos = await resp.json();

        cursos = datos.map(c => ({ ...c, ocupacion: 0 }));

        mensajeCarga.classList.add('d-none');
        aplicarFiltros();
    } catch (err) {
        console.error('Error cargando cursos:', err);
        mensajeCarga.classList.add('d-none');
        mensajeError.textContent = 'No se pudieron cargar los cursos. Inténtalo más tarde.';
        mensajeError.classList.remove('d-none');
    }
}

function render(lista) {
    listaCursos.innerHTML = '';

    if (lista.length === 0) {
        mensajeVacio.classList.remove('d-none');
        return;
    }
    mensajeVacio.classList.add('d-none');

    const fragment = document.createDocumentFragment();
    lista.forEach(curso => fragment.appendChild(crearCard(curso)));
    listaCursos.appendChild(fragment);
}

function crearCard(curso) {
    const col = document.createElement('div');
    col.className = 'col';

    const card = document.createElement('div');
    card.className = 'card h-100 shadow-sm';

    const img = document.createElement('img');
    img.src = curso.imagen;
    img.alt = `Imagen de ${curso.nombre}`;
    img.className = 'card-img-top';
    img.style.height = '180px';
    img.style.objectFit = 'cover';
    img.addEventListener('error', () => { img.src = '/img/noImage.jpg'; });

    // Cuerpo
    const body = document.createElement('div');
    body.className = 'card-body d-flex flex-column';

    const titulo = document.createElement('h5');
    titulo.className = 'card-title';
    titulo.textContent = curso.nombre;

    const docente = document.createElement('p');
    docente.className = 'card-text text-muted mb-1';
    docente.innerHTML = '<i class="bi bi-person-fill"></i> ';
    docente.appendChild(document.createTextNode(curso.docente));

    const fechas = document.createElement('p');
    fechas.className = 'card-text text-muted mb-2';
    fechas.innerHTML = '<i class="bi bi-calendar-event"></i> ';
    fechas.appendChild(document.createTextNode(`${curso.inicio} — ${curso.fin}`));

    const plazas = document.createElement('p');
    plazas.className = 'card-text mb-3';
    plazas.textContent = `Plazas: ${curso.plazas}`;

    const activo = document.createElement('span');
    activo.className = curso.estado ? 'mb-2 align-self-start badge bg-success' : 'mb-2 align-self-start badge bg-secondary';
    activo.textContent = curso.estado ? 'Activo' : 'Inactivo';

    const acciones = document.createElement('div');
    acciones.className = 'mt-auto d-flex justify-content-center align-items-center gap-4';

    const btnVer = document.createElement('button');
    btnVer.type = 'button';
    btnVer.className = 'btn btn-sm btn-info';
    btnVer.innerHTML = '<i class="bi bi-info-circle"></i> Ver más';
    btnVer.addEventListener('click', () => abrirModal(curso));

    const btnInscribir = document.createElement('button');
    btnInscribir.type = 'button';
    btnInscribir.className = 'btn btn-sm btn-warning';
    btnInscribir.textContent = 'Inscribirme';
    actualizarBotonInscripcion(btnInscribir, curso);

    btnInscribir.addEventListener('click', () => {
        if (curso.ocupacion >= curso.plazas) return;
        curso.ocupacion++;
        plazas.textContent = `Plazas: ${curso.ocupacion}/${curso.plazas}`;
        actualizarBotonInscripcion(btnInscribir, curso);
    });

    acciones.append(btnVer, btnInscribir);
    body.append(titulo, docente, fechas, plazas, activo, acciones);
    card.append(img, body);
    col.appendChild(card);
    return col;
}

function actualizarBotonInscripcion(btn, curso) {
    const lleno = curso.ocupacion >= curso.plazas;
    btn.disabled = lleno;
    btn.textContent = lleno ? 'Sin plazas' : 'Inscribirme';
}

function abrirModal(curso) {
    document.getElementById('modalTitulo').textContent = curso.nombre;

    const cuerpo = document.getElementById('modalCuerpo');
    cuerpo.innerHTML = '';

    const desc = document.createElement('p');
    desc.textContent = curso.descripcion;
    cuerpo.appendChild(desc);

    const ul = document.createElement('ul');
    ul.className = 'list-group list-group-flush';

    const campos = [
        ['Identificador', curso.id],
        ['Docente responsable', curso.docente],
        ['Aula asignada', curso.aula],
        ['Fecha de inicio', curso.inicio],
        ['Fecha de finalización', curso.fin],
        ['Horario', curso.horario],
        ['Plazas máximas', `${curso.ocupacion}/${curso.plazas}`],
        ['Estado', curso.estado ? 'Activo' : 'Inactivo']
    ];

    campos.forEach(([etiqueta, valor]) => {
        const li = document.createElement('li');
        li.className = 'list-group-item';
        const strong = document.createElement('strong');
        strong.textContent = `${etiqueta}: `;
        li.appendChild(strong);
        li.appendChild(document.createTextNode(String(valor)));
        ul.appendChild(li);
    });

    cuerpo.appendChild(ul);
    modalBootstrap.show();
}

function aplicarFiltros() {
    const texto = buscador.value.toLowerCase().trim(); // si el texto es '' devolvera true
    const estado = filtroEstado.value;

    let filtrados = cursos.filter(c => {
        const coincideTexto =
            c.nombre.toLowerCase().includes(texto) ||
            c.docente.toLowerCase().includes(texto);  // cambiar A Regex

        const coincideEstado =
            estado === 'todos' ||
            (estado === 'activos' && c.estado) ||
            (estado === 'inactivos' && !c.estado);

        return coincideTexto && coincideEstado;
    });

    // Orden por fecha de inicio
    filtrados.sort((a, b) => {
        const fa = new Date(a.inicio).getTime();
        const fb = new Date(b.inicio).getTime();
        return ordenAsc ? fa - fb : fb - fa;
    });

    render(filtrados);
}

buscador.addEventListener('input', aplicarFiltros);
filtroEstado.addEventListener('change', aplicarFiltros);

btnOrdenar.addEventListener('click', () => {
    ordenAsc = !ordenAsc;
    btnOrdenar.innerHTML = ordenAsc
        ? '<i class="bi bi-sort-down"></i> Ordenar por fecha (asc)'
        : '<i class="bi bi-sort-up"></i> Ordenar por fecha (desc)';
    aplicarFiltros();
});
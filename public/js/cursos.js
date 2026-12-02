document.querySelectorAll('[data-confirmar-matricula]').forEach(formulario => {
    formulario.addEventListener('submit', event => {
        if (!confirm(`¿Matricularte en ${formulario.dataset.confirmarMatricula}?`)) {
            event.preventDefault();
        }
    });
});

const listaCursos = document.getElementById('listaCursos');
const buscador = document.getElementById('buscador');
const btnOrdenar = document.getElementById('btnOrdenar');
const mensajeVacio = document.getElementById('mensajeVacio');

document.querySelectorAll('.ocupacion-curso').forEach(barra => {
    const porcentaje = barra.getAttribute('aria-valuenow');
    barra.style.setProperty('--ocupacion', porcentaje + '%');
});

let ordenAsc = true;
let modalBootstrap = null;

document.addEventListener('DOMContentLoaded', () => {
    modalBootstrap = new bootstrap.Modal(document.getElementById('modalCurso'));

    listaCursos.addEventListener('click', (e) => {
        const btnVer = e.target.closest('.btn-ver-mas');
        if (btnVer) {
            const curso = JSON.parse(btnVer.dataset.curso);
            abrirModal(curso);
            document.getElementById('modalCurso').addEventListener('hidden.bs.modal', () => btnVer.focus(), { once: true });
            return;
        }
    });
});

function abrirModal(curso) {
    document.getElementById('modalTitulo').textContent = curso.nombre;

    const cuerpo = document.getElementById('modalCuerpo');
    cuerpo.innerHTML = '';

    const desc = document.createElement('p');
    desc.textContent = curso.descripcion || 'Sin descripción disponible.';
    cuerpo.appendChild(desc);

    const ul = document.createElement('ul');
    ul.className = 'list-group list-group-flush';

    const esActivo = curso.estado === 1 || curso.estado === true || curso.estado === 'activo';
    const campos = [
        ['Docente responsable', curso.docente || 'Sin asignar'],
        ['Aula asignada', curso.aula || 'Por determinar'],
        ['Fecha de inicio', new Date(curso.fecha_inicio).toLocaleDateString('es-ES')],
        ['Fecha de finalización', new Date(curso.fecha_fin).toLocaleDateString('es-ES')],
        ['Horario', curso.horario || 'No especificado'],
        ['Ocupación', `${curso.ocupadas}/${curso.plazas}`],
        ['Estado', esActivo ? 'Activo' : 'Inactivo']
    ];

    campos.forEach(([etiqueta, valor]) => {
        const li = document.createElement('li');
        li.className = 'list-group-item';
        const strong = document.createElement('strong');
        strong.textContent = `${etiqueta}: `;
        li.append(strong, document.createTextNode(String(valor)));
        ul.appendChild(li);
    });

    cuerpo.appendChild(ul);
    modalBootstrap.show();
}

function aplicarFiltros() {
    const texto = buscador.value.toLowerCase().trim();
    const tarjetas = Array.from(listaCursos.querySelectorAll('.item-curso'));

    let visibles = 0;

    tarjetas.forEach(col => {
        const coincideTexto = col.dataset.nombre.startsWith(texto) || col.dataset.docente.startsWith(texto);

        const mostrar = coincideTexto;
        col.classList.toggle('d-none', !mostrar);
        if (mostrar) visibles++;
    });

    tarjetas.sort((a, b) => {
        const fa = Number(a.dataset.fecha);
        const fb = Number(b.dataset.fecha);
        return ordenAsc ? fa - fb : fb - fa;
    });

    tarjetas.forEach(col => listaCursos.appendChild(col));
    mensajeVacio.classList.toggle('d-none', visibles > 0);
}

buscador.addEventListener('input', aplicarFiltros);

btnOrdenar.addEventListener('click', () => {
    ordenAsc = !ordenAsc;
    btnOrdenar.innerHTML = ordenAsc
        ? '<i class="bi bi-sort-down"></i> Ordenar por fecha (asc)'
        : '<i class="bi bi-sort-up"></i> Ordenar por fecha (desc)';
    aplicarFiltros();
});
document.querySelectorAll('[data-confirmar-matricula]').forEach(formulario => {
    formulario.addEventListener('submit', event => {
        if (!confirm(`Enroll in ${formulario.dataset.confirmarMatricula}?`)) {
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
    desc.textContent = curso.descripcion || 'No description available.';
    cuerpo.appendChild(desc);

    const ul = document.createElement('ul');
    ul.className = 'list-group list-group-flush';

    const campos = [
        ['Instructor', curso.docente || 'Unassigned'],
        ['Classroom', curso.aula || 'To be determined'],
        ['Start date', new Date(curso.fecha_inicio).toLocaleDateString('en-GB')],
        ['End date', new Date(curso.fecha_fin).toLocaleDateString('en-GB')],
        ['Schedule', curso.horario || 'Unspecified'],
        ['Seats filled', `${curso.ocupadas}/${curso.plazas}`]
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
        ? '<i class="bi bi-sort-down"></i> Sort by start date (oldest first)'
        : '<i class="bi bi-sort-up"></i> Sort by start date (newest first)';
    aplicarFiltros();
});

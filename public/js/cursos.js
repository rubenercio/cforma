const listaCursos = document.getElementById('listaCursos');
const buscador = document.getElementById('buscador');
const filtroEstado = document.getElementById('filtroEstado');
const btnOrdenar = document.getElementById('btnOrdenar');
const mensajeVacio = document.getElementById('mensajeVacio');

let ordenAsc = true;
let modalBootstrap = null;

document.addEventListener('DOMContentLoaded', () => {
    modalBootstrap = new bootstrap.Modal(document.getElementById('modalCurso'));

    listaCursos.addEventListener('click', (e) => {
        const btnVer = e.target.closest('.btn-ver-mas');
        if (btnVer) {
            const curso = JSON.parse(btnVer.dataset.curso);
            const col = btnVer.closest('.item-curso');
            const ocupacion = Number(col.querySelector('.btn-inscribir').dataset.ocupacion);
            abrirModal(curso, ocupacion);
            return;
        }

        const btnInscribir = e.target.closest('.btn-inscribir');
        if (btnInscribir) {
            const plazas = Number(btnInscribir.dataset.plazas);
            let ocupacion = Number(btnInscribir.dataset.ocupacion);
            if (ocupacion >= plazas) return;

            ocupacion++;
            btnInscribir.dataset.ocupacion = ocupacion;

            const col = btnInscribir.closest('.item-curso');
            col.querySelector('.texto-plazas').textContent = `Plazas: ${ocupacion}/${plazas}`;

            if (ocupacion >= plazas) {
                btnInscribir.disabled = true;
                btnInscribir.textContent = 'Sin plazas';
            }
        }
    });
});

function abrirModal(curso, ocupacion) {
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
        ['Identificador', curso.id_curso],
        ['Docente responsable', curso.docente || 'Sin asignar'],
        ['Aula asignada', curso.aula || 'Por determinar'],
        ['Fecha de inicio', new Date(curso.fecha_inicio).toLocaleDateString('es-ES')],
        ['Fecha de finalización', new Date(curso.fecha_fin).toLocaleDateString('es-ES')],
        ['Horario', curso.horario || 'No especificado'],
        ['Plazas máximas', `${ocupacion}/${curso.plazas}`],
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
    const estado = filtroEstado.value;
    const tarjetas = Array.from(listaCursos.querySelectorAll('.item-curso'));

    let visibles = 0;

    tarjetas.forEach(col => {
        const coincideTexto =
            col.dataset.nombre.includes(texto) ||
            col.dataset.docente.includes(texto);

        const coincideEstado =
            estado === 'todos' || col.dataset.estado === estado;

        const mostrar = coincideTexto && coincideEstado;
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
filtroEstado.addEventListener('change', aplicarFiltros);

btnOrdenar.addEventListener('click', () => {
    ordenAsc = !ordenAsc;
    btnOrdenar.innerHTML = ordenAsc
        ? '<i class="bi bi-sort-down"></i> Ordenar por fecha (asc)'
        : '<i class="bi bi-sort-up"></i> Ordenar por fecha (desc)';
    aplicarFiltros();
});
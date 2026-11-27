document.addEventListener('click', async (e) => {
    const btn = e.target.closest('.btn-estado');
    if (!btn) return;

    const esBaja = btn.dataset.accion === 'baja';
    const textoConfirm = esBaja
        ? '¿Seguro que deseas dar de baja este registro?'
        : '¿Seguro que deseas reactivar este registro?';

    if (!confirm(textoConfirm)) return;
    btn.disabled = true;

    try {
        const resp = await fetch(btn.dataset.url, { method: 'POST' });
        const datos = await resp.json();
        if (!resp.ok || !datos.ok) throw new Error(datos.error || 'Error en el servidor');

        const fila = btn.closest('tr');
        const badge = fila.querySelector('.badge-estado');

        if (esBaja) {
            badge.classList.replace('bg-success', 'bg-secondary');
            badge.textContent = 'Inactivo';
            
            btn.classList.replace('btn-outline-danger', 'btn-outline-success');
            btn.textContent = 'Reactivar';
            btn.title = 'Reactivar';
            btn.dataset.accion = 'reactivar';
            btn.dataset.url = btn.dataset.url.replace('/eliminar/', '/reactivar/');
        } else {
            badge.classList.replace('bg-secondary', 'bg-success');
            badge.textContent = 'Activo';
            
            btn.classList.replace('btn-outline-success', 'btn-outline-danger');
            btn.textContent = 'Dar de baja';
            btn.title = 'Dar de baja';
            btn.dataset.accion = 'baja';
            btn.dataset.url = btn.dataset.url.replace('/reactivar/', '/eliminar/');
        }
    } catch (err) {
        console.error(err);
        alert(err.message);
    } finally {
        btn.disabled = false;
    }
});

const modalAdmin = document.getElementById('modalAdmin');
const formAdmin = document.getElementById('formAdmin');
const tituloModal = document.getElementById('modalAdminTitulo');
const cuerpoModal = document.getElementById('modalAdminCuerpo');

const pkPorEntidad = {
    cursos: 'id_curso',
    docentes: 'id_docente',
    aulas: 'id_aula',
    usuarios: 'id_usuario'
};

modalAdmin.addEventListener('show.bs.modal', (e) => {
    const btn = e.relatedTarget;
    const modo = btn.dataset.modo;       
    const entidad = btn.dataset.entidad;

    const tpl = document.getElementById(`tpl-${entidad}`);
    cuerpoModal.innerHTML = '';
    cuerpoModal.appendChild(tpl.content.cloneNode(true));

    if (modo === 'crear') {
        tituloModal.textContent = `Nuevo registro (${entidad})`;
        formAdmin.action = `/${entidad}/nuevo`;
        return;
    }

    const registro = JSON.parse(btn.dataset.registro);
    const id = registro[pkPorEntidad[entidad]];

    tituloModal.textContent = `Editar registro (${entidad})`;
    formAdmin.action = `/${entidad}/editar/${id}`;

    Object.entries(registro).forEach(([clave, valor]) => {
        const campo = formAdmin.querySelector(`[name="${clave}"]`);
        if (!campo) return;

        if (campo.type === 'checkbox') {
            campo.checked = Boolean(Number(valor));
        } else {
            campo.value = valor ?? '';
        }
    });

    if (entidad === 'usuarios') {
        const inputPass = formAdmin.querySelector('[name="password"]');
        if (inputPass) {
            inputPass.required = false;
            formAdmin.querySelector('.texto-pass-editar')?.classList.remove('d-none');
        }
    }
});
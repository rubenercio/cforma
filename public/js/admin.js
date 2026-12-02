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
        const resp = await fetch(btn.dataset.url, {
            method: 'POST',
            headers: { Accept: 'application/json' }
        });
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
            btn.dataset.urlEliminar = btn.dataset.url;
            btn.dataset.url = btn.dataset.urlReactivar;
        } else {
            badge.classList.replace('bg-secondary', 'bg-success');
            badge.textContent = 'Activo';
            
            btn.classList.replace('btn-outline-success', 'btn-outline-danger');
            btn.textContent = 'Dar de baja';
            btn.title = 'Dar de baja';
            btn.dataset.accion = 'baja';
            btn.dataset.urlReactivar = btn.dataset.url;
            btn.dataset.url = btn.dataset.urlEliminar;
        }
    } catch (err) {
        console.error(err);
        alert(err.message);
    } finally {
        btn.disabled = false;
    }
});
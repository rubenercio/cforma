document.addEventListener('click', async (e) => {
    const btn = e.target.closest('.btn-estado');
    if (!btn) return;

    const esBaja = btn.dataset.accion === 'baja';
    const esMatricula = Boolean(btn.closest('#tabla-matriculas'));
    const textoConfirm = esBaja
        ? (esMatricula ? 'Cancel this enrollment?' : 'Deactivate this record?')
        : (esMatricula ? 'Reactivate this enrollment?' : 'Reactivate this record?');

    if (!confirm(textoConfirm)) return;
    btn.disabled = true;

    try {
        const resp = await fetch(btn.dataset.url, {
            method: 'POST',
            headers: { Accept: 'application/json' }
        });
        const datos = await resp.json();
        if (!resp.ok || !datos.ok) throw new Error(datos.error || 'Server error');

        const fila = btn.closest('tr');
        const badge = fila.querySelector('.badge-estado');

        if (esBaja) {
            badge.classList.replace('bg-success', 'bg-secondary');
            badge.textContent = esMatricula ? 'Canceled' : 'Inactive';
            
            btn.classList.replace('btn-outline-danger', 'btn-outline-success');
            btn.textContent = 'Reactivate';
            btn.title = 'Reactivate';
            btn.dataset.accion = 'reactivar';
            btn.dataset.urlEliminar = btn.dataset.url;
            btn.dataset.url = btn.dataset.urlReactivar;
        } else {
            badge.classList.replace('bg-secondary', 'bg-success');
            badge.textContent = 'Active';
            
            btn.classList.replace('btn-outline-success', 'btn-outline-danger');
            btn.textContent = esMatricula ? 'Cancel enrollment' : 'Deactivate';
            btn.title = btn.textContent;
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

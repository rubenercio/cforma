document.querySelectorAll('[data-tema]').forEach(btn => {
    btn.addEventListener('click', () => {
        document.documentElement.setAttribute('data-bs-theme', btn.dataset.tema);
        localStorage.setItem('tema', btn.dataset.tema);
    });
});

document.querySelectorAll('[data-fuente]').forEach(btn => {
    btn.addEventListener('click', () => {
        document.documentElement.style.fontSize = btn.dataset.fuente + 'px';
        localStorage.setItem('fuente', btn.dataset.fuente);
    });
});

const toggleContraste = document.getElementById('toggleContraste');
toggleContraste.addEventListener('change', () => {
    document.body.classList.toggle('alto-contraste', toggleContraste.checked);
    localStorage.setItem('contraste', toggleContraste.checked);
});

document.addEventListener('DOMContentLoaded', () => {
    const tema = localStorage.getItem('tema');
    if (tema) document.documentElement.setAttribute('data-bs-theme', tema);

    const fuente = localStorage.getItem('fuente');
    if (fuente) document.documentElement.style.fontSize = fuente + 'px';

    if (localStorage.getItem('contraste') === 'true') {
        document.body.classList.add('alto-contraste');
        toggleContraste.checked = true;
    }
});
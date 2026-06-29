
const form = document.querySelector('.form');
const list = document.querySelector('.list');

form.addEventListener('submit', function(event) {
    event.preventDefault();

    const input = form.querySelector('input[name="task"]');
    const timeInput = form.querySelector('input[name="time"]');

    const texto = input.value.trim();
    const hora = timeInput.value || "99:99";

    if (!texto) return;

    const li = document.createElement('li');
    li.classList.add('task-item');

    li.innerHTML = `
        <input type="checkbox" class="check">
        <span class="task-time">${hora !== "99:99" ? hora : ""}</span>
        <span class="task-text">${texto}</span>
        <button class="delete-btn">✖</button>
    `;

    const checkbox = li.querySelector('.check');
    const deleteBtn = li.querySelector('.delete-btn');

    // marcar concluído
    checkbox.addEventListener('change', function() {
        li.classList.toggle('done', this.checked);
        salvarTarefas();
    });

    // excluir tarefa
    deleteBtn.addEventListener('click', function() {
        li.remove();
        salvarTarefas();
    });

    inserirOrdenado(li, hora);

    input.value = '';
    timeInput.value = '';

    salvarTarefas();
});


// SALVAR
function salvarTarefas() {
    const tarefas = [];

    document.querySelectorAll('.task-item').forEach(li => {
        const texto = li.querySelector('.task-text').textContent;
        const hora = li.querySelector('.task-time').textContent || "99:99";
        const concluida = li.classList.contains('done');

        tarefas.push({ texto, hora, concluida });
    });

    localStorage.setItem('tarefas', JSON.stringify(tarefas));
}


// CARREGAR
function carregarTarefas() {
    const tarefas = JSON.parse(localStorage.getItem('tarefas')) || [];

    tarefas.forEach(tarefa => {
        const li = document.createElement('li');
        li.classList.add('task-item');

        li.innerHTML = `
            <input type="checkbox" class="check" ${tarefa.concluida ? 'checked' : ''}>
            <span class="task-time">${tarefa.hora !== "99:99" ? tarefa.hora : ""}</span>
            <span class="task-text">${tarefa.texto}</span>
            <button class="delete-btn">✖</button>
        `;

        if (tarefa.concluida) {
            li.classList.add('done');
        }

        const checkbox = li.querySelector('.check');
        const deleteBtn = li.querySelector('.delete-btn');

        // ✔ marcar concluído
        checkbox.addEventListener('change', function() {
            li.classList.toggle('done', this.checked);
            salvarTarefas();
        });

        // excluir
        deleteBtn.addEventListener('click', function() {
            li.remove();
            salvarTarefas();
        });

        inserirOrdenado(li, tarefa.hora);
    });
}

carregarTarefas();


// SERVICE WORKER
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js')
        .then(() => console.log('Service Worker registrado'));
}


// ORDENAÇÃO
function inserirOrdenado(novoLi, novaHora) {
    const itens = document.querySelectorAll('.task-item');

    let inserido = false;

    itens.forEach(item => {
        const horaExistente = item.querySelector('.task-time').textContent || "99:99";

        if (!inserido && novaHora < horaExistente) {
            item.before(novoLi);
            inserido = true;
        }
    });

    if (!inserido) {
        list.appendChild(novoLi);
    }
}
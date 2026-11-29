// Вся логика "вручную" на чистом JS
const input = document.getElementById('task-input');
const button = document.getElementById('add-btn');
const list = document.getElementById('task-list');

button.addEventListener('click', () => {
    const text = input.value;
    if (text.trim() === '') return;

    // 1. Создаем новый элемент
    const li = document.createElement('li');
    li.textContent = text;

    // 2. Добавляем кнопку удаления (еще больше ручного DOM)
    const delBtn = document.createElement('button');
    delBtn.textContent = ' ❌';
    delBtn.style.marginLeft = '10px';
    delBtn.onclick = () => list.removeChild(li); // ручное удаление

    li.appendChild(delBtn);
    list.appendChild(li);

    input.value = ''; // очистка
});
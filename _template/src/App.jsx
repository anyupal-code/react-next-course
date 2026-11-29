// Корневой компонент урока. Замените содержимое на код из TASKS.md
function App() {
    return (
        <main className="app">
            <h1>Урок {{NUMBER}}. {{TITLE}}</h1>
            <p>Начните с теории в README.md, затем выполните задание из TASKS.md.</p>
        </main>
    );
}

export default App;

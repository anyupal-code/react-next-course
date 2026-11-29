import UserCard from './components/UserCard.jsx';

// Корневой компонент: описывает, как выглядит вся страница
function App() {
    const users = [
        { id: 1, name: 'Иван', age: 25, city: 'Москва' },
        { id: 2, name: 'Мария', age: 30, city: 'Санкт-Петербург' },
    ];

    return (
        <main className="app">
            <h1>Наши пользователи</h1>

            <div className="cards">
                {/* Один компонент — один блок интерфейса. Данные передаём через props */}
                <UserCard name={users[0].name} age={users[0].age} city={users[0].city} />
                <UserCard name={users[1].name} age={users[1].age} city={users[1].city} />
            </div>
        </main>
    );
}

export default App;

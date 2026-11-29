// Компонент карточки пользователя.
// props — это объект со всеми данными, которые передали при использовании: <UserCard name="Иван" ... />
function UserCard(props) {
    return (
        <article className="card">
            <h2>{props.name}</h2>
            <p>
                <strong>Возраст:</strong> {props.age}
            </p>
            <p>
                <strong>Город:</strong> {props.city}
            </p>
        </article>
    );
}

// Экспортируем компонент, чтобы его можно было импортировать в других файлах
export default UserCard;

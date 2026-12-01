const FILTERS = [
    { value: 'all', label: 'Все' },
    { value: 'active', label: 'Активные' },
    { value: 'done', label: 'Выполненные' },
];

function FilterBar({ filter, onChange }) {
    return (
        <div className="filters">
            {FILTERS.map((item) => (
                <button
                    key={item.value}
                    type="button"
                    className={item.value === filter ? 'filter active' : 'filter'}
                    onClick={() => onChange(item.value)}
                >
                    {item.label}
                </button>
            ))}
        </div>
    );
}

export default FilterBar;

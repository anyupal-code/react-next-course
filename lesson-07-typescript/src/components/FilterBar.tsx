import type { Filter } from '../types';

// Тип элемента массива описан явно: value — только допустимые фильтры
interface FilterOption {
    value: Filter;
    label: string;
}

const FILTERS: FilterOption[] = [
    { value: 'all', label: 'Все' },
    { value: 'active', label: 'Активные' },
    { value: 'done', label: 'Выполненные' },
];

interface FilterBarProps {
    filter: Filter;
    onChange: (filter: Filter) => void;
}

function FilterBar({ filter, onChange }: FilterBarProps) {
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

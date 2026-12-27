export default function SearchBar({ value, onChange }) {
  return (
    <label className="search-field">
      <span className="sr-only">Search tasks</span>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 4.5 4.5" />
      </svg>
      <input
        type="search"
        placeholder="Search your tasks"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value && (
        <button className="clear-search" type="button" aria-label="Clear search" onClick={() => onChange("")}>
          ×
        </button>
      )}
    </label>
  );
}
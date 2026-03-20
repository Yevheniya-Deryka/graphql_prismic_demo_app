const SORT_OPTIONS = [
  { value: 'date_ASC', label: 'Date (earliest first)' },
  { value: 'date_DESC', label: 'Date (latest first)' },
  { value: 'title_ASC', label: 'Title (A-Z)' },
  { value: 'title_DESC', label: 'Title (Z-A)' },
] as const

type FilterBarProps = {
  search: string
  onSearchChange: (value: string) => void
  onSearch: () => void
  upcomingOnly: boolean
  onUpcomingOnlyChange: (value: boolean) => void
  sortBy: string
  onSortChange: (value: string) => void
}

const FilterBar = ({
  search,
  onSearchChange,
  onSearch,
  upcomingOnly,
  onUpcomingOnlyChange,
  sortBy,
  onSortChange,
}: FilterBarProps) => {
  return (
    <div className="flex flex-col gap-4 rounded-lg border bg-gray-50 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="search"
          placeholder="Search events…"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && onSearch()}
          className="rounded border px-3 py-2 text-sm"
        />
        <button
          type="button"
          onClick={onSearch}
          className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Search
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={upcomingOnly}
            onChange={(e) => onUpcomingOnlyChange(e.target.checked)}
            className="rounded"
          />
          <span className="text-sm">Upcoming only</span>
        </label>

        <div className="flex items-center gap-2">
          <label htmlFor="sort" className="text-sm text-gray-600">
            Sort:
          </label>
          <select
            id="sort"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="rounded border px-3 py-2 text-sm"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}

export default FilterBar

import React from 'react';

export function FilterBar({
  categories,
  selectedCategory,
  onSelectCategory,
  sortBy,
  onSortChange,
  totalResults,
}) {
  return (
    <div className="filter-bar">
      <div className="category-pills" role="tablist" aria-label="Product categories">
        {categories.map((cat) => (
          <button
            key={cat.name}
            type="button"
            role="tab"
            aria-selected={selectedCategory === cat.name}
            className={`pill ${selectedCategory === cat.name ? 'active' : ''}`}
            onClick={() => onSelectCategory(cat.name)}
          >
            <span>{cat.name}</span>
            <span className="pill-count">{cat.count}</span>
          </button>
        ))}
      </div>

      <div className="sort-controls">
        <span className="results-label">{totalResults} items</span>
        <select
          className="sort-select"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          aria-label="Sort products"
        >
          <option value="featured">Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>
    </div>
  );
}

import React from 'react';

export default function Filters({ filters, onChange }){
  const update = (key, value) => onChange && onChange({ ...filters, [key]: value });

  return (
    <div className="mb-4 grid grid-cols-1 md:grid-cols-4 gap-3">
      <select className="border rounded px-2 py-2" value={filters.fuel || ''} onChange={e => update('fuel', e.target.value)}>
        <option value="">All fuel types</option>
        <option value="electric">Electric</option>
        <option value="hybrid">Hybrid</option>
        <option value="diesel">Diesel</option>
        <option value="gasoline">Gasoline</option>
      </select>
      <input type="number" className="border rounded px-2 py-2" placeholder="Min price" value={filters.minPrice || ''} onChange={e => update('minPrice', e.target.value)} />
      <input type="number" className="border rounded px-2 py-2" placeholder="Max price" value={filters.maxPrice || ''} onChange={e => update('maxPrice', e.target.value)} />
      <select className="border rounded px-2 py-2" value={filters.transmission || ''} onChange={e => update('transmission', e.target.value)}>
        <option value="">Any transmission</option>
        <option value="manual">Manual</option>
        <option value="automatic">Automatic</option>
      </select>
    </div>
  )
}

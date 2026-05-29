import React from 'react';

export default function SearchBar({ value, onChange, placeholder = 'Search cars...' }){
  return (
    <div className="mb-4">
      <input
        value={value}
        onChange={e => onChange && onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full border rounded px-3 py-2"
      />
    </div>
  )
}

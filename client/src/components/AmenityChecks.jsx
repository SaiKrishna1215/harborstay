import { AMENITIES } from '../api';

export default function AmenityChecks({ value, onChange, legend = 'Amenities' }) {
  function toggle(item) {
    if (value.includes(item)) onChange(value.filter((entry) => entry !== item));
    else onChange([...value, item]);
  }

  return (
    <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
      <legend style={{ fontWeight: 700, marginBottom: '0.5rem' }}>{legend}</legend>
      <div className="checks">
        {AMENITIES.map((item) => (
          <label key={item}>
            <input
              type="checkbox"
              checked={value.includes(item)}
              onChange={() => toggle(item)}
            />
            {item}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

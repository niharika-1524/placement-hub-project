import { useState } from 'react';

// One reusable form for applications, interviews and preparation tasks.
export default function RecordForm({ fields, initial, onSubmit, onCancel }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(
      fields.map((f) => [f.name, initial?.[f.name] ?? (f.options ? f.options[0] : '')])
    )
  );
  const [errors, setErrors] = useState({});

  const change = (name, value) => setValues((prev) => ({ ...prev, [name]: value }));

  const submit = (event) => {
    event.preventDefault();
    const found = {};
    fields.forEach((f) => {
      if (f.required && !String(values[f.name]).trim()) found[f.name] = `${f.label} is required.`;
    });
    setErrors(found);
    if (Object.keys(found).length === 0) onSubmit({ ...initial, ...values });
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      {fields.map((f) => {
        const props = {
          id: f.name,
          value: values[f.name],
          onChange: (e) => change(f.name, e.target.value),
          'aria-invalid': Boolean(errors[f.name]),
        };
        return (
          <div key={f.name} className={`field ${f.full ? 'field-full' : ''}`}>
            <label htmlFor={f.name}>{f.label}{f.required && ' *'}</label>
            {f.options ? (
              <select {...props}>
                {f.options.map((o) => <option key={o}>{o}</option>)}
              </select>
            ) : f.type === 'textarea' ? (
              <textarea rows={3} {...props} />
            ) : (
              <input type={f.type || 'text'} {...props} />
            )}
            {errors[f.name] && <small className="error">{errors[f.name]}</small>}
          </div>
        );
      })}
      <div className="form-actions field-full">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn">Save</button>
      </div>
    </form>
  );
}
import { useState } from 'react';
import { GraduationCap } from 'lucide-react';
import '../styles/Auth.css';

const rules = {
  name: (v) => (v.trim().length < 2 ? 'Enter your name.' : ''),
  email: (v) => (/^\S+@\S+\.\S+$/.test(v.trim()) ? '' : 'Enter a valid email.'),
  password: (v) => (v.length < 6 ? 'Use at least 6 characters.' : ''),
};

const labels = { name: 'Full name', email: 'Email', password: 'Password' };

export default function AuthForm({ title, fields, submitLabel, onSubmit, children }) {
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  const submit = (event) => {
    event.preventDefault();
    const found = {};
    fields.forEach((f) => {
      const problem = rules[f](values[f]);
      if (problem) found[f] = problem;
    });
    setErrors(found);
    setFormError(Object.keys(found).length ? '' : onSubmit(values));
  };

  return (
    <main className="auth">
      <div className="auth-card">
        <div className="auth-logo"><GraduationCap size={26} /></div>
        <h1>{title}</h1>
        <p className="muted small">Demo sign-in for a portfolio project. It is not secure, so do not use a real password.</p>

        <form onSubmit={submit} noValidate>
          {fields.map((f) => (
            <div key={f} className="field">
              <label htmlFor={f}>{labels[f]}</label>
              <input id={f} type={f === 'name' ? 'text' : f} value={values[f]}
                onChange={(e) => setValues({ ...values, [f]: e.target.value })} />
              {errors[f] && <small className="error">{errors[f]}</small>}
            </div>
          ))}
          {formError && <p className="error" role="alert">{formError}</p>}
          <button type="submit" className="btn">{submitLabel}</button>
        </form>

        {children}
      </div>
    </main>
  );
}
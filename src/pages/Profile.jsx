import { useState } from 'react';
import { LogOut, Upload, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';
import { applyTheme, readJSON, writeJSON } from '../utils/storage.js';
import '../styles/Profile.css';

const fields = [
  ['name', 'Full name'],
  ['phone', 'Phone'],
  ['college', 'College'],
  ['degree', 'Degree'],
  ['branch', 'Branch'],
  ['gradYear', 'Graduation year'],
  ['cgpa', 'CGPA'],
];

export default function Profile() {
  const { user, logout } = useAuth();
  const { profile, updateProfile } = useData();
  const [form, setForm] = useState(profile);
  const [skill, setSkill] = useState('');
  const [message, setMessage] = useState('');
  const [fileError, setFileError] = useState('');
  const [theme, setTheme] = useState(() => readJSON('placementHub:theme', 'light'));

  const save = (event) => {
    event.preventDefault();
    if (!form.name.trim()) return setMessage('Name is required.');
    if (form.cgpa && !(Number(form.cgpa) >= 0 && Number(form.cgpa) <= 10)) {
      return setMessage('CGPA must be a number from 0 to 10.');
    }
    const changes = Object.fromEntries(fields.map(([key]) => [key, form[key].trim()]));
    updateProfile(changes);
    return setMessage('Profile saved.');
  };

  const addSkill = (event) => {
    event.preventDefault();
    const value = skill.trim();
    const exists = profile.skills.some((s) => s.toLowerCase() === value.toLowerCase());
    if (value && !exists) updateProfile({ skills: [...profile.skills, value] });
    setSkill('');
  };

  const chooseResume = (event) => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    if (!/\.(pdf|docx?)$/i.test(file.name)) return setFileError('Choose a PDF or Word file.');
    if (file.size > 2 * 1024 * 1024) return setFileError('The file must be under 2 MB.');
    setFileError('');
    updateProfile({ resume: { name: file.name, size: Math.ceil(file.size / 1024) } });
  };

  const changeTheme = (value) => {
    setTheme(value);
    writeJSON('placementHub:theme', value);
    applyTheme(value);
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Profile and settings</h1>
        <button className="btn btn-secondary" onClick={logout}><LogOut size={18} />Log out</button>
      </div>

      <form className="panel form" onSubmit={save} noValidate>
        <h3 className="field-full">Student details and education</h3>
        {fields.map(([key, label]) => (
          <div key={key} className="field">
            <label htmlFor={key}>{label}</label>
            <input id={key} value={form[key]}
              onChange={(e) => { setForm({ ...form, [key]: e.target.value }); setMessage(''); }} />
          </div>
        ))}
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" value={user.email} disabled />
        </div>
        <div className="form-actions field-full">
          <span role="status" className="muted">{message}</span>
          <button type="submit" className="btn">Save profile</button>
        </div>
      </form>

      <section className="panel">
        <h3>Skills</h3>
        <ul className="chips">
          {profile.skills.map((s) => (
            <li key={s}>
              {s}
              <button onClick={() => updateProfile({ skills: profile.skills.filter((x) => x !== s) })}
                aria-label={`Remove ${s}`}><X size={14} /></button>
            </li>
          ))}
        </ul>
        {profile.skills.length === 0 && <p className="muted">No skills added yet.</p>}
        <form className="toolbar" onSubmit={addSkill}>
          <input value={skill} onChange={(e) => setSkill(e.target.value)} placeholder="For example, React" aria-label="New skill" />
          <button type="submit" className="btn">Add skill</button>
        </form>
      </section>

      <section className="panel">
        <h3>Resume</h3>
        <p className="muted">
          {profile.resume ? `${profile.resume.name} (${profile.resume.size} KB)` : 'No resume selected.'}
        </p>
        <p className="muted small">Demo only: the file name is saved, the file itself is not uploaded.</p>
        <div className="toolbar">
          <label className="btn file-btn">
            <Upload size={18} />Choose file
            <input type="file" accept=".pdf,.doc,.docx" onChange={chooseResume} />
          </label>
          {profile.resume && (
            <button className="btn btn-secondary" onClick={() => updateProfile({ resume: null })}>Remove</button>
          )}
        </div>
        {fileError && <p className="error">{fileError}</p>}
      </section>

      <section className="panel">
        <h3>Theme</h3>
        <select aria-label="Theme" value={theme} onChange={(e) => changeTheme(e.target.value)}>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </section>
    </div>
  );
}
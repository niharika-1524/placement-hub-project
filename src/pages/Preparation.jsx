import { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import Modal from '../components/Modal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import RecordForm from '../components/RecordForm.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import { useData } from '../context/DataContext.jsx';
import { formatDate, percent, today } from '../utils/format.js';
import '../styles/Preparation.css';

const SUBJECTS = ['DSA', 'Aptitude', 'Core CS', 'JavaScript', 'React', 'Projects', 'Communication'];

const fields = [
  { name: 'title', label: 'Task', required: true, full: true },
  { name: 'subject', label: 'Subject', options: SUBJECTS },
  { name: 'deadline', label: 'Deadline', type: 'date', required: true },
];

export default function Preparation() {
  const { tasks, saveItem, removeItem } = useData();
  const [subject, setSubject] = useState('All');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const done = tasks.filter((t) => t.completed).length;
  const rows = tasks
    .filter((t) => subject === 'All' || t.subject === subject)
    .sort((a, b) => Number(a.completed) - Number(b.completed) || a.deadline.localeCompare(b.deadline));
  const deadlines = tasks
    .filter((t) => !t.completed && t.deadline >= today())
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 4);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Preparation</h1>
        <button className="btn" onClick={() => setEditing({})}><Plus size={18} />Add task</button>
      </div>

      <div className="prep-grid">
        <section className="panel">
          <h3>Subject progress</h3>
          <ProgressBar label="Overall" value={percent(done, tasks.length)} />
          {SUBJECTS.map((s) => {
            const list = tasks.filter((t) => t.subject === s);
            return <ProgressBar key={s} label={s} value={percent(list.filter((t) => t.completed).length, list.length)} />;
          })}
        </section>

        <section className="panel">
          <h3>Upcoming deadlines</h3>
          {deadlines.length === 0 && <p className="muted">No upcoming deadlines.</p>}
          <ul className="stack-list">
            {deadlines.map((t) => (
              <li key={t.id}>
                <strong>{t.title}</strong>
                <span className="muted">{t.subject}, due {formatDate(t.deadline)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="panel">
        <div className="card-top">
          <h3>Tasks</h3>
          <select aria-label="Filter by subject" value={subject} onChange={(e) => setSubject(e.target.value)}>
            {['All', ...SUBJECTS].map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        {rows.length === 0 && <p className="muted">No tasks here yet.</p>}
        <ul className="task-list">
          {rows.map((t) => (
            <li key={t.id} className={t.completed ? 'task-done' : ''}>
              <label>
                <input type="checkbox" checked={t.completed}
                  onChange={() => saveItem('tasks', { ...t, completed: !t.completed })} />
                <span>
                  <strong>{t.title}</strong>
                  <small className={!t.completed && t.deadline < today() ? 'error' : 'muted'}>
                    {t.subject}, due {formatDate(t.deadline)}
                    {!t.completed && t.deadline < today() && ' (overdue)'}
                  </small>
                </span>
              </label>
              <div className="row-actions">
                <button className="icon-btn" onClick={() => setEditing(t)} aria-label={`Edit ${t.title}`}><Pencil size={16} /></button>
                <button className="icon-btn" onClick={() => setDeleting(t)} aria-label={`Delete ${t.title}`}><Trash2 size={16} /></button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {editing && (
        <Modal title={editing.id ? 'Edit task' : 'Add task'} onClose={() => setEditing(null)}>
          <RecordForm fields={fields} initial={editing} onCancel={() => setEditing(null)}
            onSubmit={(item) => {
              saveItem('tasks', { ...item, completed: item.completed ?? false });
              setEditing(null);
            }} />
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog message={`Delete the task "${deleting.title}"?`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => { removeItem('tasks', deleting.id); setDeleting(null); }} />
      )}
    </div>
  );
}
import { useState } from 'react';
import { Plus, Pencil, Trash2, Clock } from 'lucide-react';
import Modal from '../components/Modal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import RecordForm from '../components/RecordForm.jsx';
import { useData } from '../context/DataContext.jsx';
import { formatDate, formatTime, slug } from '../utils/format.js';

const STATUSES = ['Scheduled', 'Completed', 'Cancelled'];

const fields = [
  { name: 'company', label: 'Company', required: true },
  { name: 'role', label: 'Job role' },
  { name: 'date', label: 'Date', type: 'date', required: true },
  { name: 'time', label: 'Time', type: 'time', required: true },
  { name: 'round', label: 'Round', options: ['Aptitude', 'Technical', 'Managerial', 'HR'] },
  { name: 'type', label: 'Type', options: ['Online', 'In person', 'Phone'] },
  { name: 'status', label: 'Status', options: STATUSES },
  { name: 'notes', label: 'Preparation notes', type: 'textarea', full: true },
  { name: 'feedback', label: 'Feedback', type: 'textarea', full: true },
];

export default function Interviews() {
  const { interviews, saveItem, removeItem } = useData();
  const [filter, setFilter] = useState('All');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const rows = interviews
    .filter((i) => filter === 'All' || i.status === filter)
    .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));

  return (
    <div className="page">
      <div className="page-header">
        <h1>Interviews</h1>
        <button className="btn" onClick={() => setEditing({})}><Plus size={18} />Schedule interview</button>
      </div>

      <div className="toolbar">
        <select aria-label="Filter by status" value={filter} onChange={(e) => setFilter(e.target.value)}>
          {['All', ...STATUSES].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {rows.length === 0 && <p className="panel muted">No interviews to show.</p>}

      <div className="card-grid">
        {rows.map((i) => (
          <article key={i.id} className="panel">
            <div className="card-top">
              <div>
                <h3>{i.company}</h3>
                <p className="muted">{i.role || 'Role not set'}</p>
              </div>
              <span className={`badge badge-${slug(i.status)}`}>{i.status}</span>
            </div>
            <p>{i.round} round, {i.type}</p>
            <p className="accent"><Clock size={14} />{formatDate(i.date)}, {formatTime(i.time)}</p>
            {i.notes && <p className="note"><strong>Notes:</strong> {i.notes}</p>}
            {i.feedback && <p className="note"><strong>Feedback:</strong> {i.feedback}</p>}
            <div className="row-actions card-footer">
              <button className="icon-btn" onClick={() => setEditing(i)} aria-label={`Edit ${i.company}`}><Pencil size={16} /></button>
              <button className="icon-btn" onClick={() => setDeleting(i)} aria-label={`Delete ${i.company}`}><Trash2 size={16} /></button>
            </div>
          </article>
        ))}
      </div>

      {editing && (
        <Modal title={editing.id ? 'Edit interview' : 'Schedule interview'} onClose={() => setEditing(null)}>
          <RecordForm fields={fields} initial={editing} onCancel={() => setEditing(null)}
            onSubmit={(item) => { saveItem('interviews', item); setEditing(null); }} />
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog message={`Delete the interview with ${deleting.company}?`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => { removeItem('interviews', deleting.id); setDeleting(null); }} />
      )}
    </div>
  );
}
import { useState } from 'react';
import { Plus, Eye, Pencil, Trash2 } from 'lucide-react';
import Modal from '../components/Modal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import RecordForm from '../components/RecordForm.jsx';
import { useData } from '../context/DataContext.jsx';
import { formatDate, slug } from '../utils/format.js';

const STATUSES = ['Applied', 'Online Assessment', 'Interview', 'Selected', 'Rejected'];

const fields = [
  { name: 'company', label: 'Company name', required: true },
  { name: 'role', label: 'Job role', required: true },
  { name: 'location', label: 'Location', required: true },
  { name: 'salary', label: 'Salary / package' },
  { name: 'date', label: 'Application date', type: 'date', required: true },
  { name: 'status', label: 'Status', options: STATUSES },
  { name: 'description', label: 'Job description', type: 'textarea', full: true },
];

const sorters = {
  'Newest first': (a, b) => b.date.localeCompare(a.date),
  'Oldest first': (a, b) => a.date.localeCompare(b.date),
  'Company A-Z': (a, b) => a.company.localeCompare(b.company),
};

export default function Applications() {
  const { applications, saveItem, removeItem } = useData();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [sort, setSort] = useState('Newest first');
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const query = search.trim().toLowerCase();
  const rows = applications
    .filter((a) => status === 'All' || a.status === status)
    .filter((a) => `${a.company} ${a.role} ${a.location}`.toLowerCase().includes(query))
    .sort(sorters[sort]);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Applications</h1>
        <button className="btn" onClick={() => setEditing({})}><Plus size={18} />Add application</button>
      </div>

      <div className="toolbar">
        <input type="search" placeholder="Search company, role or location" aria-label="Search"
          value={search} onChange={(e) => setSearch(e.target.value)} />
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
          {['All', ...STATUSES].map((s) => <option key={s}>{s}</option>)}
        </select>
        <select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)}>
          {Object.keys(sorters).map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <section className="panel">
        {rows.length === 0 ? (
          <p className="muted">
            {applications.length ? 'No applications match these filters.' : 'No applications yet. Add your first one.'}
          </p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Company</th><th>Role</th><th>Location</th><th>Date</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a.id}>
                    <td><strong>{a.company}</strong></td>
                    <td>{a.role}</td>
                    <td>{a.location}</td>
                    <td>{formatDate(a.date)}</td>
                    <td><span className={`badge badge-${slug(a.status)}`}>{a.status}</span></td>
                    <td>
                      <div className="row-actions">
                        <button className="icon-btn" onClick={() => setViewing(a)} aria-label={`View ${a.company}`}><Eye size={16} /></button>
                        <button className="icon-btn" onClick={() => setEditing(a)} aria-label={`Edit ${a.company}`}><Pencil size={16} /></button>
                        <button className="icon-btn" onClick={() => setDeleting(a)} aria-label={`Delete ${a.company}`}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editing && (
        <Modal title={editing.id ? 'Edit application' : 'Add application'} onClose={() => setEditing(null)}>
          <RecordForm fields={fields} initial={editing} onCancel={() => setEditing(null)}
            onSubmit={(item) => { saveItem('applications', item); setEditing(null); }} />
        </Modal>
      )}

      {viewing && (
        <Modal title={viewing.company} onClose={() => setViewing(null)}>
          <dl className="details">
            {fields.slice(1).map((f) => (
              <div key={f.name}>
                <dt>{f.label}</dt>
                <dd>{f.type === 'date' ? formatDate(viewing[f.name]) : viewing[f.name] || '-'}</dd>
              </div>
            ))}
          </dl>
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog message={`Delete the application for ${deleting.company}?`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => { removeItem('applications', deleting.id); setDeleting(null); }} />
      )}
    </div>
  );
}
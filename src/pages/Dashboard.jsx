import { Link, useOutletContext } from 'react-router-dom';
import { Briefcase, CalendarDays, CircleCheck, CircleX, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import StatCard from '../components/StatCard.jsx';
import { useData } from '../context/DataContext.jsx';
import {
  formatDate, formatTime, percent, slug, toDateString, upcomingInterviews,
} from '../utils/format.js';
import '../styles/Dashboard.css';

export default function Dashboard() {
  const { search } = useOutletContext();
  const { applications, interviews, tasks, profile } = useData();
  const count = (status) => applications.filter((a) => a.status === status).length;
  const upcoming = upcomingInterviews(interviews).slice(0, 3);
  const done = tasks.filter((t) => t.completed).length;

  const query = search.trim().toLowerCase();
  const rows = applications
    .filter((a) => `${a.company} ${a.role}`.toLowerCase().includes(query))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  // Last six months, ending with the current one.
  const chartData = [5, 4, 3, 2, 1, 0].map((back) => {
    const now = new Date();
    const month = new Date(now.getFullYear(), now.getMonth() - back, 1);
    const key = toDateString(month).slice(0, 7);
    return {
      month: month.toLocaleString('en-IN', { month: 'short' }),
      applications: applications.filter((a) => a.date.startsWith(key)).length,
    };
  });

  return (
    <div className="page">
      <section>
        <h1>Welcome back, {profile.name}</h1>
        <p className="muted">
          Here is your placement progress. Preparation is {percent(done, tasks.length)}% complete.
        </p>
      </section>

      <section className="dashboard-stats">
        <StatCard title="Total Applications" value={applications.length} icon={Briefcase} tone="purple" />
        <StatCard title="Interviews" value={interviews.length} icon={CalendarDays} tone="blue" />
        <StatCard title="Offers" value={count('Selected')} icon={CircleCheck} tone="green" />
        <StatCard title="Rejections" value={count('Rejected')} icon={CircleX} tone="red" />
      </section>

      <div className="dashboard-grid">
        <section className="panel">
          <h3>Applications per month</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
              <Tooltip cursor={{ fill: 'var(--bg)' }} />
              <Bar dataKey="applications" fill="#7357e8" radius={[6, 6, 0, 0]} maxBarSize={44} />
            </BarChart>
          </ResponsiveContainer>
        </section>

        <section className="panel">
          <h3>Upcoming interviews</h3>
          {upcoming.length === 0 && (
            <p className="muted">Nothing scheduled. <Link className="link" to="/interviews">Add one</Link></p>
          )}
          <ul className="stack-list">
            {upcoming.map((item) => (
              <li key={item.id}>
                <strong>{item.company}</strong>
                <span className="muted">{item.round} round</span>
                <small className="accent">
                  <Clock size={14} />
                  {formatDate(item.date)}, {formatTime(item.time)}
                </small>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="panel">
        <h3>Recent applications</h3>
        {rows.length === 0 ? (
          <p className="muted">
            {query ? 'No applications match your search.' : 'No applications yet.'}{' '}
            <Link className="link" to="/applications">Manage applications</Link>
          </p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Company</th><th>Role</th><th>Date</th><th>Status</th></tr>
              </thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a.id}>
                    <td><strong>{a.company}</strong></td>
                    <td>{a.role}</td>
                    <td>{formatDate(a.date)}</td>
                    <td><span className={`badge badge-${slug(a.status)}`}>{a.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
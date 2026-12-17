import { memo } from 'react';
import '../styles/StatCard.css';

function StatCard({ title, value, icon: Icon, tone }) {
  return (
    <article className="stat-card">
      <div>
        <p className="stat-title">{title}</p>
        <h2 className="stat-value">{value}</h2>
      </div>
      <div className={`stat-icon stat-${tone}`}>
        <Icon size={22} />
      </div>
    </article>
  );
}

export default memo(StatCard);
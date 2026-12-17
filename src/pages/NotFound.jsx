import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="loading">
      <h1>Page not found</h1>
      <Link className="link" to="/">Go to the dashboard</Link>
    </div>
  );
}
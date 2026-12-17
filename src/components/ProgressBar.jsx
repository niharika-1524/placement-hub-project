export default function ProgressBar({ label, value }) {
  return (
    <div className="progress">
      <div className="progress-label">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <progress max="100" value={value} aria-label={label} />
    </div>
  );
}
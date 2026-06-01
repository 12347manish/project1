export default function Alert({ type = 'success', message, onClose }) {
  if (!message) return null;
  return (
    <div className={`alert alert-${type}`} role="alert">
      {message}
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          style={{ float: 'right', background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}
        >
          x
        </button>
      )}
    </div>
  );
}

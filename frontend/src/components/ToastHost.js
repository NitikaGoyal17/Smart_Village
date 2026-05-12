export default function ToastHost({ toast }) {
  if (!toast.message) return null;

  return (
    <div className={`toast-fixed ${toast.type === 'error' ? 'err' : ''}`}>
      {toast.message}
    </div>
  );
}

export interface DialogContent {
  title: string;
  text: string;
  confirm: string;
  onConfirm(): void;
}

export function Dialog({ title, text, confirm, onConfirm, onClose }: DialogContent & { onClose(): void }) {
  return (
    <div className="overlay centered-box dialog">
      <div className="box" role="alertdialog" aria-modal="true" aria-label={title}>
        <h3>{title}</h3>
        <p>{text}</p>
        <div className="actions">
          <button onClick={onClose}>Cancel</button>
          <button
            className="primary"
            autoFocus
            onClick={() => {
              onClose();
              onConfirm();
            }}
          >
            {confirm}
          </button>
        </div>
      </div>
    </div>
  );
}

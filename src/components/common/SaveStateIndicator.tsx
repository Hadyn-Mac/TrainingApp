export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

const labels: Record<SaveState, string> = {
  idle: '',
  saving: 'Saving…',
  saved: 'Saved',
  error: 'Not saved',
};

export default function SaveStateIndicator({ state = 'idle' }: { state?: SaveState }) {
  if (state === 'idle') return null;

  return (
    <span className={`save-state save-state-${state}`} role="status">
      {state === 'saved' && <span aria-hidden="true">✓ </span>}
      {labels[state]}
    </span>
  );
}

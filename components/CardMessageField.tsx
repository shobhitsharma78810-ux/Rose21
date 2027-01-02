'use client';

export const CARD_MESSAGE_MAX = 300;

export default function CardMessageField({
  id, value, onChange, error,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
}) {
  return (
    <div className="card-message-box">
      <label htmlFor={id}>What do you want written on this card? *</label>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, CARD_MESSAGE_MAX))}
        rows={3}
        required
        aria-required="true"
        aria-invalid={!!error}
        placeholder="e.g. Happy Birthday! You make every day bloom. — With love"
      />
      <div className="card-message-meta">
        <span>We will handwrite it exactly like this.</span>
        <span>{value.length}/{CARD_MESSAGE_MAX}</span>
      </div>
      {error && <p className="card-error" role="alert">{error}</p>}
      <div className="letter-preview" aria-label="Handwritten card preview">
        <span className="letter-seal" aria-hidden="true">🌹</span>
        <p className="letter-brand">ROSE21</p>
        <p className={`letter-text ${value.trim() ? '' : 'letter-placeholder'}`}>
          {value.trim() ? value : 'Your handwritten message will appear here…'}
        </p>
        <p className="letter-sign">— with love, ROSE21</p>
      </div>
    </div>
  );
}

export function LetterPreview({ text }: { text: string }) {
  return (
    <div className="letter-preview letter-preview-small" aria-label="Handwritten card preview">
      <span className="letter-seal" aria-hidden="true">🌹</span>
      <p className="letter-brand">ROSE21</p>
      <p className="letter-text">{text}</p>
      <p className="letter-sign">— with love, ROSE21</p>
    </div>
  );
}

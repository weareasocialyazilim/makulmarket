export function Stepper({ label, value, onChange }: { label: string; value: string; onChange: (delta: 1 | -1) => void }) {
  return (
    <span className="step">
      <button type="button" onClick={() => onChange(-1)} aria-label={`${label} azalt`}>−</button>
      <span>{value}</span>
      <button type="button" onClick={() => onChange(1)} aria-label={`${label} artır`}>+</button>
    </span>
  );
}

'use client';

export default function Error({ reset }: { reset: () => void }) {
  return (
    <div className="w page">
      <h1>Bir şeyler ters gitti</h1>
      <p className="sub">Sepetin bu cihazda duruyor. Sayfayı yeniden deneyebilirsin.</p>
      <div className="row acts"><button type="button" className="b" onClick={reset}>Yeniden dene</button></div>
    </div>
  );
}

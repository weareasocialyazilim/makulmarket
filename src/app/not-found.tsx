import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="w page">
      <h1>Bu sayfa yok</h1>
      <p className="sub">Bağlantı eski olabilir. Ana sayfadan devam edebilirsin.</p>
      <div className="row acts"><Link className="b" href="/">Ana sayfaya dön</Link></div>
    </div>
  );
}

import Link from 'next/link';
import { AskForm } from './AskForm';
import { Crate } from './Crate';

export function HomeView() {
  return (
    <>
      <div className="hero">
        <div className="w">
          <h1>Bu hafta ne yiyelim?</h1>
          <AskForm />
        </div>
      </div>
      <div className="w page">
        <div className="doors">
          <Link className="door" href="/yemek">
            <Crate kind="eggplant" />
            <span className="tag">Yemek söyle</span>
            <p>Yemeğini söyle; malzemeleri, kişi başı maliyeti ve kaloriyi gör.</p>
          </Link>
          <Link className="door" href="/plan">
            <Crate kind="mixed" />
            <span className="tag">Haftalık plan</span>
            <p>Yedi günü planla, sepeti bütçene sığdır.</p>
          </Link>
          <Link className="door" href="/alisveris">
            <Crate kind="lemon" />
            <span className="tag">Normal alışveriş</span>
            <p>Ürünleri tek tek ara ve sepete ekle.</p>
          </Link>
        </div>
        <p className="sub lead">
          Üçü de aynı sepeti doldurur. Sonunda her marketin toplamını teslimat ücreti, minimum sepeti ve eksik ürünleriyle
          birlikte görürsün.
        </p>
      </div>
    </>
  );
}

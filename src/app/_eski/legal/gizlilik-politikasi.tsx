export default function GizlilikPolitikasi() {
  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Gizlilik Politikası</h1>
      <p className="mb-3">
        Makul Market olarak gizliliğinize önem veriyoruz. Topladığımız veriler:
      </p>
      <ul className="list-disc pl-5 mb-3">
        <li>Sadece teknik hata analizi için IP adresi</li>
        <li>Konum bazlı fiyat gösterimi için konum verisi (kullanıcı onaylı)</li>
        <li>Hiçbir veri üçüncü şahıslarla paylaşılmaz</li>
      </ul>

      <h2 className="text-xl font-semibold mt-6 mb-2">Çerez Politikası</h2>
      <p>
        Sadece oturum yönetimi için gerekli çerezler kullanılır. 
        Reklam veya izleme çerezi bulunmamaktadır.
      </p>

      <p className="mt-6 text-sm text-gray-500">
        Son Güncelleme: 25 Şubat 2026
      </p>
    </div>
  );
}
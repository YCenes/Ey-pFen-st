# Repository Guidelines

## Çalışmaya Başlamadan Önce

Her göreve başlamadan önce `notes.md` dosyasını oku. Backend veya `/ogretmen` paneliyle ilgili her görevde ayrıca `notesogretmen.md` dosyasını oku ve oradaki kesinleşmiş gereksinimleri temel al. Öneri ve varsayımları kesinleşmiş karar gibi uygulama. Kullanıcı özellikle istemedikçe bu iki not dosyasını değiştirme. Ana sayfayla ilgili kararlarda `notes.md`, panel ve backend ile ilgili kararlarda `notesogretmen.md` esas alınır.

## Proje Kapsamı

Bu proje, Eyüp Yasin Bol'un 5-8. sınıf öğrencilerine verdiği online ve yüz yüze fen bilgisi özel derslerini tanıtan herkese açık tek sayfalık ana sayfa ile yalnızca öğretmenin kullanacağı `/ogretmen` panelinden oluşur. Ön yüzde React ve TypeScript, backend'de .NET 10, veritabanında PostgreSQL kullanılacaktır; sistemin parçaları Docker ile birlikte çalışacaktır. Ana sayfada öğretmen paneline bağlantı veya buton bulunmaz. Panelin işlevleri ve kapsamı `notesogretmen.md` dosyasında tanımlıdır.

## Tasarım Kuralları

- Tasarımın merkezinde öğretmenin kişiliği, portresi ve ders yaklaşımı bulunur.
- Velide güven ve rahatlık; öğrencide merak ve yakınlık oluşturulmalıdır.
- İlk ekranda öğretmenin kim olduğu, 5-8. sınıflara ders verdiği, online/yüz yüze seçenekleri ve iletişim yolu anlaşılmalıdır.
- Kırık beyaz zemin, sıcak sarı vurgu ve siyaha yakın metin kullanılır. Sarı geniş metin alanlarında değil, önemli vurgularda ve eylem düğmelerinde kullanılmalıdır.
- Site tamamen responsive ve mobil öncelikli olmalı; metinler ve düğmeler dokunarak rahat kullanılmalıdır.
- Öğretmen paneli sade, kolay öğrenilen ve kullanıcı dostu olmalıdır. Öğretmen hem bilgisayardan hem telefondan rahatça test ve cevap girebilmelidir. Panelde yumuşak renkler kullanılmalı; kesin renk tonları uydurulmamalıdır.

## İçerik ve İletişim

Ana sayfada ücretsiz seviye tespit dersi, değerlendirme ve yönlendirme süreci; 60 dakikalık dersler; öğrenci seviyesine göre planlama; aylık rapor, konu bazlı doğru-yanlış analizi ve gelişim grafiği anlatılmalıdır. İletişim bölümünde WhatsApp çağrısı ve sağ altta sabit WhatsApp simgesi bulunmalı; iletişim formu kullanılmamalıdır. Gerçek numara tanımlanana kadar yer tutucu gösterilmelidir. Kesinleşmemiş biyografi, yüz yüze ders bölgesi, renk tonları ve tipografi hakkında varsayım yapılmamalıdır.

## Mimari ve Kod Kalitesi

- Tüm sistemi açık sorumluluklara sahip, bakımı ve geliştirilmesi kolay modüllerle kur. İş kurallarını arayüz, HTTP ve veritabanı ayrıntılarından ayır; gereksiz soyutlama ve kullanılmayan altyapı ekleme.
- .NET backend'de katmanlı mimari uygula: API katmanı HTTP istekleri, kimlik doğrulama ve yanıt sözleşmeleriyle; uygulama katmanı kullanım senaryoları ve iş akışlarıyla; domain katmanı temel modeller ve iş kurallarıyla; altyapı katmanı PostgreSQL, kalıcılık ve dış servislerle ilgilensin. Bağımlılıklar iç katmanlara doğru yönelsin; domain, API'ye veya altyapıya bağımlı olmasın.
- Controller veya endpoint içinde veritabanı sorguları ve iş kuralları biriktirme. Veri erişimini altyapıda, doğrulama ve yetkilendirmeyi uygun sınırda tut. API modellerini kalıcılık modelleriyle doğrudan eşitleme; dışarıya yalnızca gerekli alanları sun.
- Ön yüzde sayfa, tekrar kullanılabilir bileşen, veri erişimi ve durum yönetimi sorumluluklarını ayır. Backend kurallarını istemci tarafında tekrar tanımlayıp farklılaşmasına izin verme; istemci doğrulamasını kullanım kolaylığı, sunucu doğrulamasını veri bütünlüğü ve güvenlik için uygula.
- Anlaşılır adlandırma, küçük ve odaklı birimler, açık hata yönetimi, yapılandırılmış günlükleme ve veritabanı şema değişiklikleri için sürümlü migration kullan. Öğrenci verilerini ve gizli bilgileri günlüklere yazma.
- Özellikle cevap anahtarı değişince yeniden hesaplama, tekrar test atama, arşivleme ve aylık rapor tarih kuralları gibi kritik iş akışlarını anlamlı testlerle doğrula. Katman sınırlarını ve veri bütünlüğünü koru.

## Geliştirme ve Doğrulama

Ön yüz bağımlılıklarını `npm ci` ile kur; geliştirme için `npm run dev`, TypeScript denetimi ve üretim derlemesi için `npm run build` kullan. Mevcut `docker build -t eyupfenist .` komutu statik ana sayfa imajını oluşturur; backend ve PostgreSQL eklendiğinde tüm sistemi Docker ile birlikte çalıştıran yapılandırma hazırlanmalıdır. Kodda bileşenleri küçük tut, masaüstü ve mobil görünümü kontrol et ve hassas bilgileri repoya koyma. WhatsApp numarası Vite derlemesine ortam değişkeni olarak verilir; istemci kodunda herkese açık olacağını unutma. `/ogretmen` sayfaları ve ilgili API uçları sunucuda kimlik doğrulamasıyla korunmalıdır; panel bağlantısının ana sayfada bulunmaması tek başına güvenlik sağlamaz.

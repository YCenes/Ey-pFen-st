# Repository Guidelines

## Çalışmaya Başlamadan Önce

Her göreve başlamadan önce `notes.md` dosyasını oku. Kesinleşmiş ürün, içerik ve tasarım kararlarını temel al; henüz kesinleşmemiş maddeleri izinsiz karar gibi uygulama. Kullanıcı özellikle istemedikçe `notes.md` dosyasını değiştirme.

## Proje Kapsamı

Bu proje, Eyüp Yasin Bol'un 5-8. sınıf öğrencilerine verdiği online ve yüz yüze fen bilgisi özel derslerini tanıtan, herkese açık tek sayfalık bir ana sayfadır. İlk aşamada React ve TypeScript kullanılacak; .NET 10 backend ve PostgreSQL sonraki aşamalarda ele alınacaktır. Gelecekteki `/ogretmen` panelinin yalnızca yüksek seviyeli faydalarından bahsedilmeli, panel geliştirilmemelidir.

## Tasarım Kuralları

- Tasarımın merkezinde öğretmenin kişiliği, portresi ve ders yaklaşımı bulunur.
- Velide güven ve rahatlık; öğrencide merak ve yakınlık oluşturulmalıdır.
- İlk ekranda öğretmenin kim olduğu, 5-8. sınıflara ders verdiği, online/yüz yüze seçenekleri ve iletişim yolu anlaşılmalıdır.
- Kırık beyaz zemin, sıcak sarı vurgu ve siyaha yakın metin kullanılır. Sarı geniş metin alanlarında değil, önemli vurgularda ve eylem düğmelerinde kullanılmalıdır.
- Site tamamen responsive ve mobil öncelikli olmalı; metinler ve düğmeler dokunarak rahat kullanılmalıdır.

## İçerik ve İletişim

Ana sayfada ücretsiz seviye tespit dersi, değerlendirme ve yönlendirme süreci; 60 dakikalık dersler; öğrenci seviyesine göre planlama; aylık rapor, konu bazlı doğru-yanlış analizi ve gelişim grafiği anlatılmalıdır. İletişim bölümünde WhatsApp çağrısı ve sağ altta sabit WhatsApp simgesi bulunmalı; iletişim formu kullanılmamalıdır. Gerçek numara tanımlanana kadar yer tutucu gösterilmelidir. Kesinleşmemiş biyografi, yüz yüze ders bölgesi, renk tonları ve tipografi hakkında varsayım yapılmamalıdır.

## Geliştirme ve Doğrulama

Bağımlılıkları `npm ci` ile kur; geliştirme için `npm run dev`, TypeScript denetimi ve üretim derlemesi için `npm run build` kullan. Docker imajı `docker build -t eyupfenist .` komutuyla hazırlanır ve yalnızca statik ana sayfayı sunar. Kodda bileşenleri küçük tut, mobil görünümü kontrol et ve hassas bilgileri repoya koyma. WhatsApp numarası Vite derlemesine ortam değişkeni olarak verilir; istemci kodunda herkese açık olacağını unutma.

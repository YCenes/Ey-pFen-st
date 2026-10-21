# Ürün Kapsamı ve İlk Aşama Kararları

## Proje Özeti

Bu proje, ortaokul öğrencilerine fen bilgisi özel dersi veren Eyüp Yasin Bol'u tanıtan, herkese açık tek sayfalık bir ana sayfa olacaktır. İlk aşamada yalnızca tanıtım, ders işleyişi ve iletişim deneyimi hazırlanacaktır.

## Öğretmen Bilgileri

- Ad: Eyüp Yasin Bol
- Eğitim: İstanbul Üniversitesi - Cerrahpaşa, Fen Bilgisi Öğretmenliği 3. sınıf öğrencisi
- Hedef sınıflar: 5, 6, 7 ve 8. sınıflar
- 8. sınıf öğrencileri için LGS'ye yönelik çalışma yapılacak
- Ders türü: Online ve yüz yüze
- Ders süresi: Ders başına 60 dakika
- Haftalık ders sayısı: Öğrencinin seviyesine ve veli/öğrenci ihtiyacına göre belirlenecek
- Öğretmenin fotoğrafları kullanılacak
- Logo: Şimdilik yok

## Ana Sayfa İçeriği

Sayfa sıcak, ferah, kişisel ve özenli bir görünüme sahip olacak. Tasarımın merkezinde öğretmenin kişiliği ve ders yaklaşımı bulunacak. Velide güven ve rahatlık, öğrencide ise merak ve yakınlık oluşturulması önceliklendirilecek. Ana zemin kırık beyaz, vurgu rengi sıcak sarı, metin rengi ise siyaha yakın olacak. Sarı; geniş metin alanlarında değil, önemli vurgularda ve eylem düğmelerinde kullanılacak. Metin ve düğmelerde yeterli renk kontrastı korunacak.

Önerilen içerik bölümleri:

1. Öğretmenin portresini güçlü biçimde öne çıkaran giriş bölümü
2. Eyüp Yasin Bol hakkında kısa tanıtım
3. 5-8. sınıflara yönelik ders desteği
4. Online ve yüz yüze ders seçenekleri
5. İlk görüşmede ücretsiz seviye tespit dersi, değerlendirme ve yönlendirme süreci
6. Derslerin öğrencinin seviyesine göre planlanması
7. Aylık gelişim raporu, konu bazlı doğru-yanlış analizi ve gelişim grafiği
8. WhatsApp butonu ve sağ altta sabit WhatsApp simgesi

Giriş bölümünde portreye eşlik eden kısa ve anlaşılır bir başlık, destekleyici açıklama ve belirgin bir iletişim çağrısı bulunacak. Ziyaretçi ilk ekranda öğretmenin kim olduğunu, 5-8. sınıflara ders verdiğini, online ve yüz yüze seçeneklerini ve nasıl iletişime geçeceğini anlayabilmeli.

Site tamamen responsive olacak ve mobil kullanım öncelikli düşünülerek tasarlanacak. Küçük ekranlarda metinler rahat okunmalı, düğmeler parmakla kolay kullanılmalı, WhatsApp iletişimi hızlıca erişilebilir olmalı ve görseller sayfa performansını gereksiz yere düşürmemeli.

Gelecekteki `/ogretmen` panelinden, teknik ayrıntıya girmeden öğrencilerin gelişiminin takip edilip velilere düzenli raporlandığı şeklinde bahsedilecek.

## İletişim

- WhatsApp butonu bulunacak.
- Sağ alt köşede sabit bir WhatsApp simgesi bulunacak.
- WhatsApp numarası ilk aşamada yer tutucu olacaktır.
- İletişim formu kullanılmayacak.

## Sık Sorulan Sorular

Ana sayfada şu altı soru, bu sırayla yer alacak:

1. İlk görüşme ve seviye tespit dersi ücretsiz mi?
2. 8. sınıf öğrencileri için LGS'ye yönelik çalışma yapılıyor mu?
3. Ödevlendirme ve konu tekrarı yapılıyor mu?
4. Derslerde hangi kaynaklar kullanılıyor?
5. Çocuğumun gelişimini nasıl takip edebilirim?
6. Ders ücreti ve uygun saatler hakkında nasıl bilgi alabilirim?

Ücretsiz olan ilk görüşme; seviye değerlendirmesi ve yönlendirme içindir, düzenli özel dersle karıştırılmamalıdır. Kaynak markaları, ücret ve müsait saatler henüz kesinleşmemiştir; bunlar için somut bilgi uydurulmayacak. Gelişim raporları planlanan özellik olarak anlatılacak.

## Teknik Yön

- Ön yüz: React ve TypeScript
- Gelecek backend: .NET 10
- Gelecek veritabanı: PostgreSQL
- İlk ana sayfa mümkün olduğunca bağımsız ve sade tutulacak; öğrenci/test/rapor yönetimi sonraki `/ogretmen` aşamasında ele alınacak.
- Gelecekteki veri modelinde öğrenci, test, soru, konu, cevap anahtarı, sonuç ve rapor kavramlarının ayrı tasarlanması planlanmaktadır; bu henüz uygulama kararı değildir.

## Henüz Kesinleşmeyenler

- WhatsApp yer tutucu numarasının gerçek numarayla ne zaman değiştirileceği
- Yüz yüze derslerin verileceği bölge
- Öğretmenin nihai biyografi metni
- Fotoğrafların seçimi ve sayfadaki kullanım biçimi
- Renklerin kesin HEX tonları ve tipografi

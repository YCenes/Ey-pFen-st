# Eyüpfenist

Eyüp Yasin Bol'un herkese açık fen bilimleri özel ders ana sayfası ve yalnızca öğretmene açık öğrenci takip paneli.

## Mimari

- `src/`: React ve TypeScript ön yüzü. `/` ana sayfa, `/ogretmen` giriş ve panel.
- `backend/EyupFenist.Domain`: temel veri modelleri.
- `backend/EyupFenist.Application`: kullanım senaryoları, doğrulama ve rapor hesapları.
- `backend/EyupFenist.Infrastructure`: EF Core, PostgreSQL ve migration dosyaları.
- `backend/EyupFenist.Api`: kimlik doğrulamalı API ve PDF rapor üretimi.
- `compose.yaml`: web, API ve PostgreSQL'i birlikte çalıştırır.

## Docker ile çalıştırma

1. `.env.example` dosyasını `.env` olarak kopyalayın. `POSTGRES_PASSWORD`, `TEACHER_USERNAME` ve en az 12 karakterlik `TEACHER_PASSWORD` değerlerini belirleyin. Gerçek değerleri repoya eklemeyin.
2. `docker compose up --build -d` çalıştırın.
3. Ana sayfayı `http://localhost:10000/`, öğretmen girişini doğrudan `http://localhost:10000/ogretmen` adresinde açın. Ana sayfada panele bağlantı bulunmaz.

İlk çalıştırmada veritabanı migration'ları uygulanır ve tek öğretmen hesabı oluşturulur. Hesap oluşturulduktan sonra ortam değişkenindeki kullanıcı adı veya şifreyi değiştirmek kayıtlı hesabı değiştirmez. Panelde şifre sıfırlama akışı yoktur. PostgreSQL verisi ve oturum anahtarları Docker hacimlerinde saklanır. Yayına almadan önce HTTPS ve yedekleme düzeni kurulmalı, HTTPS kullanılırken `TEACHER_SECURE_COOKIES=true` yapılmalıdır. PDF üretiminde kullanılan QuestPDF Community lisansına uygunluk da doğrulanmalıdır.

`VITE_WHATSAPP_NUMBER` isteğe bağlıdır. Türkiye ülke koduyla `905XXXXXXXXX` biçiminde verilir ve derlenen istemci kodunda herkese açık olur. Numara tanımlanmazsa ana sayfada yer tutucu görünür.

## Yerel geliştirme

Ön yüz için Node.js 20+ ve .NET 10 SDK gerekir. API PostgreSQL bağlantısı ister. Docker Compose ile veritabanını çalıştırabilir veya yerel bir PostgreSQL bağlantısı sağlayabilirsiniz. Geliştirme sırasında API `http://localhost:5080` adresinde açılmalıdır; Vite `/api` çağrılarını bu adrese yönlendirir.

```powershell
npm ci
npm run dev
```

API için `ConnectionStrings__Postgres`, ilk kurulum için `Teacher__Username` ve `Teacher__Password` ortam değişkenlerini ayarlayın, ardından:

```powershell
dotnet run --project backend/EyupFenist.Api --urls http://localhost:5080
```

Doğrulama:

```powershell
npm run build
dotnet build backend/EyupFenist.slnx
dotnet test backend/EyupFenist.slnx
```

Veritabanı şeması değiştiğinde migration ekleyin:

```powershell
dotnet ef migrations add AciklayiciAd --project backend/EyupFenist.Infrastructure --startup-project backend/EyupFenist.Api --output-dir Migrations
```

## İşleyiş

Öğretmen 5-8. sınıflar için ünite ve konuları tanımlar. Testte yalnızca soru numarası, konu ve A-D cevap anahtarı tutulur. Test fiziksel olarak öğrenciye verilir; fotoğraf WhatsApp'ta kalır. Öğretmen cevapları girince sistem doğru, yanlış, boş ve konu bazlı gelişimi hesaplar. Aynı test birden çok öğrenciye veya tekrar atanabilir.

Aylık rapor, testin İstanbul saatine göre atanma ayına göre hazırlanır. Henüz cevaplanmamış test “bekliyor” görünür; cevaplar sonra girildiğinde atandığı ayın raporu güncellenir. Öğretmen değerlendirme ve hedef metinlerini düzenler; PDF güncel verilerden üretilir ve üzerinde rapor tarihi yer alır.

Ürün kararları için `notes.md` ve `notesogretmen.md` dosyalarına bakın.

## Statik ana sayfa imajı

Kök `Dockerfile` ile `docker build -t eyupfenist .` komutu ön yüz imajını tek başına üretir. Öğretmen panelinin API ve veritabanıyla çalışması için `docker compose` gerekir.

## Render'da ücretsiz yayınlama

Depodaki `render.yaml`, ana sayfayı ve öğretmen panelini tek Docker web servisi olarak yayınlar. Servis ücretsiz Render web planında çalışır; boşta 15 dakika kaldığında uykuya geçer ve sonraki istekte yaklaşık bir dakika içinde açılır.

Öğrenci verileri için Render'ın ücretsiz PostgreSQL'ini kullanmayın: bu veritabanı 30 gün sonra sona erer. Kalıcı ücretsiz başlangıç için Neon'da ücretsiz bir PostgreSQL projesi oluşturun, bağlantı adresini Npgsql biçimine çevirip Render Blueprint kurulumunda `ConnectionStrings__Postgres` alanına girin. Örnek biçim:

```text
Host=HOST;Port=5432;Database=DATABASE;Username=USER;Password=PASSWORD;SSL Mode=Require;Trust Server Certificate=true
```

1. Depoyu GitHub'a gönderin ve Render hesabında **New > Blueprint** ile depoyu bağlayın.
2. Render `render.yaml` dosyasındaki web servisini algılayıp `ConnectionStrings__Postgres`, `Teacher__Username` ve `Teacher__Password` değerlerini sorar. Neon bağlantısını ve panel için kullanıcı adı ile en az 12 karakterlik güçlü bir şifre girin.
3. Deploy tamamlanınca ana sayfayı servis adresinde, öğretmen panelini aynı adresin `/ogretmen` yolunda açın. İlk açılışta migration'lar çalışır ve öğretmen hesabı oluşturulur.
4. Gerçek WhatsApp numarası kullanılacaksa Render servisinin Environment ayarına `VITE_WHATSAPP_NUMBER` ekleyip deploy'u yeniden başlatın. Numara Vite derlemesine dahil edilir ve herkese açık olur.

Neon ücretsiz planı kullanım kotası ve depolama sınırları içerir; kota dolarsa veritabanı erişimi geçici olarak durabilir. Render ücretsiz servisi yeniden başlatabilir ve yerel dosya sistemi kalıcı değildir; bu nedenle oturumlar yeniden giriş isteyebilir. Öğrenci verilerini düzenli dışa aktarın. [Render ücretsiz plan sınırları](https://render.com/docs/free) · [Neon planları](https://neon.com/docs/introduction/plans)

# Eyüp Yasin Bol | Fen Bilgisi Özel Ders

5-8. sınıflara yönelik fen bilgisi özel derslerini tanıtan tek sayfalık React/TypeScript ana sayfa.

## Yerel geliştirme

Node.js 20 veya üzeri gerekir.

```bash
npm install
npm run dev
```

`npm run build` TypeScript denetimini yapar ve üretim dosyalarını `dist/` klasörüne çıkarır. `npm run preview` derlenen sayfayı yerel olarak açar.

## Docker ile çalıştırma

```bash
docker build -t eyupfenist .
docker run --rm -p 10000:10000 eyupfenist
```

Sayfa `http://localhost:10000` adresinde, sağlık kontrolü `http://localhost:10000/healthz` adresindedir. İmaj React uygulamasını derler ve Nginx ile sunar. Konteyner, `PORT` ortam değişkenini kullanır; varsayılan değer `10000`'dir.

## Render'da yayınlama

1. Depoyu GitHub'a gönderin ve Render'da **New > Web Service** seçerek depoyu bağlayın.
2. **Language** olarak **Docker** seçin. Kök dizindeki `Dockerfile` kullanılır; ayrıca build/start komutu girilmez.
3. **Environment** bölümünde `VITE_WHATSAPP_NUMBER` değerini Türkiye ülke koduyla, boşluksuz ve yalnızca rakam olarak tanımlayın (biçim: `905XXXXXXXXX`). Bu değer herkese açık istemci koduna gömülür; gizli bilgi koymayın.
4. İsterseniz **Health Check Path** alanına `/healthz` yazın. Ortam değişkeni değiştiğinde **Save, rebuild, and deploy** seçin; Vite değeri derleme sırasında okur.

Bu imaj yalnızca ilk aşamadaki tanıtım sayfasını yayınlar. Planlanan .NET 10 API ve PostgreSQL henüz bu Docker kurulumunun parçası değildir.

## Yayına hazırlık

- Öğretmenin gerçek fotoğrafını `public/eyup-yasin-bol.jpg` yoluna ekleyin. Dosya yoksa sayfada temsili çizim ve açıklama görünür.
- `.env.example` dosyasını temel alarak `.env.local` oluşturun ve gerçek numarayı `VITE_WHATSAPP_NUMBER` değişkenine `90` ülke koduyla, yalnızca rakam olarak yazın. Numara tanımlanana kadar WhatsApp bağlantısı açılmaz.
- İletişim bölümündeki düğme ve sağ alttaki sabit WhatsApp simgesi aynı numaraya yönlendirir. Numara henüz tanımlı değilse bağlantı açılmaz ve ziyaretçiye açıklama gösterilir.
- Aylık gelişim raporu görseli temsili bir ön gösterimdir. Öğrenci yönetimi, gerçek analiz ve rapor üretimi bu aşamada bulunmaz.

Ürün ve tasarım kararları için `notes.md` dosyasına bakın.

# Öğretmen Paneli: Ürün Gereksinimleri

Bu belge `/ogretmen` paneli ve backend için görüşmede kesinleşen ürün gereksinimlerini ve ayrıca belirtilen uygulama önerilerini toplar. Genel siteye ilişkin kararlar için `notes.md` geçerlidir. Bu aşamada uygulama kodu yazılmayacaktır.

## Kesinleşen Gereksinimler

- Panel yalnızca öğretmen tarafından kullanılacak; kullanıcı adı ve şifreyle giriş yapılacak. Başkaları panele erişemeyecek.
- Panelde tek öğretmen hesabı olacak. Panel içinde şifre değiştirme/sıfırlama ekranı, e-posta ile sıfırlama veya unutulan şifre akışı olmayacak. Şifre unutulması için bu aşamada bir plan yapılmayacak.
- Herkese açık ana sayfada panele yönlendiren bir buton olmayacak.
- Öğretmen 5, 6, 7 ve 8. sınıflar için ünite ve konuları sıfırdan girebilecek; adlarını sonradan değiştirebilecek ve sıralayabilecek.
- Testlerde kullanılmış bir ünite veya konu silinmek istendiğinde geçmiş sonuçları korumak için arşivlenecek.
- Öğretmen bir test oluştururken soru sayısını (örneğin 5 soruluk test), her sorunun ilişkili olduğu üniteyi/konuyu ve doğru şıkkı tanımlayabilecek. Aynı testte farklı ünite, konu ve sınıf seviyelerinden sorular bulunabilecek.
- Her soru A, B, C veya D şıkkıyla cevaplanacak. Öğrenci soruyu boş bırakabilecek.
- Yanlış cevap doğru sayısından puan düşürmeyecek.
- Gerçek sorular öğrenciye fiziksel olarak verilecek. Panelde soruların metni ve görseli gerekmiyor; cevap anahtarı ve konu eşlemesi tutulacak.
- Öğrenci çözdüğü testin fotoğrafını öğretmene WhatsApp üzerinden gönderecek; fotoğraf panelde saklanmayacak. Öğretmen öğrencinin işaretlediği cevapları panele kendisi girecek.
- Öğretmen öğrenci ekleyip arşivleyebilecek; ayrıca istediğinde öğrenciyi ve geçmiş sonuçlarını kalıcı olarak silebilecek. Öğrencilere test atayabilecek. Aynı test birden fazla öğrenciye ve aynı öğrenciye tekrar verilebilecek.
- Öğrenci detayında doğru/yanlış sonuçları, konu bazında durum ve zaman içindeki ilerleme grafiklerle görülebilecek.
- Öğrenci kaydında ad ve sınıf bilgisi yeterli olacak; veli iletişim bilgisi tutulması istenmiyor.
- Öğrenci bir üst sınıfa geçtiğinde eski sonuçlar önceki sınıf başlığı altında gösterilecek.
- Cevap anahtarı sonradan değiştirilirse, önceden girilmiş öğrenci sonuçları yeniden hesaplanacak.
- Öğretmen öğrencinin girilmiş cevaplarını sonradan düzeltebilecek. Arşivlenmiş öğrenci geri alınabilecek.
- Aylık veli raporu, gerekli verileri açıklayıcı bir anlatımla sunan özenli bir PDF olarak dışa aktarılabilecek. Öğretmenin yazacağı değerlendirme ve hedef alanları olacak; rapor daha sonra düzenlenebilecek.
- Rapor; ay içindeki testleri, toplam doğru/yanlış/boş sayılarını, konu bazlı durumu ve gelişim grafiğini içerecek. Sistem bu sayıları açıklayan kısa, veriye dayalı metinleri otomatik yazacak; konu bazlı çalışma önerisi uydurmayacak. Öğretmenin değerlendirme ve hedef metinleri ayrı olacak.
- Aylık rapor testin öğrenciye **atanma tarihine** göre hazırlanacak. Atanma ve çözülme tarihleri ayrı tutulacak; çözülme tarihi öğretmen cevapları girdiğinde sistem tarafından o gün olarak kaydedilecek. Sonucu henüz girilmemiş test atandığı ayın raporunda “bekliyor” görünür. Sonuç başka bir ayda girilse de atandığı ayın kayıtlı raporu tamamlanmış sonuçla güncellenir. Kayıtlı rapordaki sayılar cevap anahtarı değişince otomatik güncellenecek. İndirilmiş PDF'lerde rapor tarihi bulunacak; eski PDF'ler kendiliğinden değişmeyecek.
- Öğrencinin sınıfı öğretmen tarafından elle yükseltilebilecek. Önceki sonuçlar ilgili eski sınıf başlığı altında korunacak.
- Panel ağırlıklı olarak bilgisayarda, sıkça da telefonda kullanılacak. Her iki ekranda da cevap girişi rahat olmalı. Arayüz sade, kolay öğrenilen ve kullanıcı dostu olacak; renkler yumuşak ve sıcak kullanılacak. Kesin renk tonları belirlenmedi.
- Ön yüz React ve TypeScript, backend .NET 10, veritabanı PostgreSQL olacak. Tüm parçalar Docker ile birlikte ayağa kaldırılacak.

## Ekranlar ve İşleyiş Önerisi

1. Öğretmen sınıf → ünite → konu yapısını yönetir.
2. Test şablonu oluşturur: ad, numaralı sorular, her sorunun sınıf seviyesi, ünitesi, konusu ve doğru şıkkı.
3. Testi bir veya birkaç öğrenciye atar. Aynı öğrenciye farklı tarihlerde yeniden atayabilir. Her atama, test şablonundan ayrı bir kayıt olur.
4. Fiziksel testi çözen öğrenci fotoğrafı WhatsApp üzerinden yollar; öğretmen öğrenci cevaplarını atama kaydına girer. Fotoğraf panele yüklenmez.
5. Sistem toplam doğru/yanlış/boş ve konu bazında sayıları hesaplar. Öğrenci detayında test başarı yüzdesini zaman sırasıyla; yanında konu bazında doğru/yanlış/boş sayılarını gösterir. Eski sonuçlar önceki sınıf başlığında kalır; ayrıca eğitim öğretim yılı etiketi gerekmez.
6. Öğretmen seçtiği ayın atamalarına dayanan veli raporunu hazırlar; sistem sayıları açıklayan kısa metinleri yazar, öğretmen değerlendirme ve hedeflerini ekler. Rapor tarihini taşıyan PDF dışa aktarılır. Kayıtlı rapor sonradan düzenlenebilir. İndirilen PDF, indirildiği andaki raporu yansıtır.

Test şablonu, öğrenciye atama ve cevapları ayrı tutmak aynı testi tekrar kullanmayı ve birden çok öğrenciye vermeyi kolaylaştırır. Cevap anahtarı değiştiğinde eski sonuçlar ve kayıtlı rapor sayıları yeniden hesaplanacaktır.

## Teknik ve Güvenlik Önerileri

- Ana sayfada bağlantı olmaması paneli korumaz; `/ogretmen` sayfaları **ve tüm ilgili API uçları** sunucuda oturum doğrulamasıyla korunmalı.
- Şifre kodda veya veritabanında açık metin tutulmamalı; güvenli parola özeti kullanılmalı. Giriş denemeleri sınırlandırılmalı ve oturum güvenli çerezle yönetilmeli.
- Öğrenci bilgileri ve sonuçlar herkese açık API'den erişilememeli. Gerekli kişisel bilgilerle sınırlı kalınmalı; yedekleme ve silme davranışı belirlenmeli.
- Tek öğretmen hesabı kurulum sırasında oluşturulmalı; kullanıcı adı ve şifre repoya yazılmamalı. Şifre unutma akışı ürün kapsamına eklenmemeli.
- React uygulaması, .NET API ve PostgreSQL birlikte çalışacak şekilde Docker Compose yapılandırması önerilir. Veritabanı kalıcı hacimde tutulmalı. Yedekleme yöntemi ve yayın ortamı uygulama yayına alınmadan önce işletim kararı olarak belirlenmeli.

## Uygulama Ayrıntıları İçin Önerilen Varsayımlar

- İptal edilen soru, cevap değişiklik geçmişi ve otomatik çalışma önerileri ilk sürümde yer almasın; gerekirse sonra eklenebilir.
- Cevaplar ve öğretmenin rapor metinleri saklansın; hesaplanan sayılar güncel cevap anahtarından üretilsin. PDF dosyaları ayrıca saklanmak yerine her indirmede güncel rapordan oluşturulsun.
- Aynı isimli öğrenciler sistem içinde ayrı kimliklerle tutulsun. Sınıf değişikliği geçmiş testlerin sınıf bilgisini değiştirmesin.
- Ünite veya konu adı değiştiğinde geçmiş sonuçların bağlantısı kopmasın; güncel adın eski raporlarda da gösterilmesi önerilir.
- Kalıcı öğrenci silme işlemi ilgili sonuç ve kayıtlı raporları da kapsasın; yanlışlıkla yapılmaması için açık bir onay adımı olsun. Yedeklerdeki silinmiş kayıtların ömrü, yedekleme düzeni belirlenirken ayrıca tanımlanmalı.
- Az sayıda soru çözülmüş konuya ilişkin grafiklerde soru sayısı açık gösterilsin; sistem az veriden kesin başarı veya başarısızlık yargısı üretmesin.

## Kabul Ölçütleri

- Giriş yapmamış ziyaretçi `/ogretmen` verilerine ve ilgili API uçlarına erişemez; ana sayfada panel bağlantısı görünmez.
- Aynı test farklı öğrencilere ve aynı öğrenciye tekrar atanabilir; her atamanın cevapları ve sonucu ayrıdır.
- Cevap anahtarı veya öğrenci cevabı değişince öğrenci grafikleri ve kayıtlı aylık raporun sayıları güncellenir.
- Sonucu girilmemiş test atandığı ayın raporunda “bekliyor” görünür; sonucu girilince aynı ayın raporu güncellenir.
- Rapor öğretmenin değerlendirme ve hedefleriyle birlikte tarihli PDF olarak indirilebilir; masaüstü ve telefonda temel akışlar kullanılabilir.

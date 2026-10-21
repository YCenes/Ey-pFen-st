import { useState, type ReactNode } from 'react'
import portraitPlaceholder from './assets/portrait-placeholder.svg'

const configuredNumber = import.meta.env.VITE_WHATSAPP_NUMBER?.trim() ?? ''
const whatsappReady = /^90\d{10}$/.test(configuredNumber)
const whatsappPlaceholder = '905XXXXXXXXX'

function Icon({ name, size = 20 }: { name: 'arrow' | 'whatsapp' | 'spark' | 'check' | 'menu' | 'close' | 'chart' | 'clock' | 'location' | 'book' | 'chevron'; size?: number }) {
  const paths: Record<typeof name, ReactNode> = {
    arrow: <><path d="M4 12h15"/><path d="m13 5 7 7-7 7"/></>,
    whatsapp: <><path d="M20.2 3.8A10 10 0 0 0 3.6 15.3L2 22l6.8-1.7A10 10 0 1 0 20.2 3.8Z"/><path d="M8.2 8.1c.2-.5.4-.5.8-.5h.7c.2 0 .5.1.6.4l1 2.3c.1.3.1.5-.1.7l-.7.9c.7 1.4 1.8 2.5 3.2 3.2l.9-.7c.2-.2.4-.2.7-.1l2.3 1c.3.1.4.4.4.6v.7c0 .4 0 .6-.5.8-.6.3-1.4.5-2.4.2-3.2-.9-6.3-4-7.2-7.2-.3-1-.1-1.8.3-2.3Z"/></>,
    spark: <><path d="m12 2 1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9L12 2Z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/></>,
    check: <path d="m4 12 5 5L20 6"/>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16"/></>,
    close: <><path d="M5 5l14 14M19 5 5 19"/></>,
    chart: <><path d="M4 20V4M4 20h16M7 16l4-5 3 2 5-7"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    location: <><path d="M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    book: <><path d="M12 6c-2.5-2-5.5-2.5-9-2v15c3.5-.5 6.5 0 9 2 2.5-2 5.5-2.5 9-2V4c-3.5-.5-6.5 0-9 2Z"/><path d="M12 6v15"/></>,
    chevron: <path d="m6 9 6 6 6-6"/>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function whatsappUrl() {
  if (!whatsappReady) return null
  return `https://wa.me/${configuredNumber}`
}

function WhatsAppLink({ children, className = '', wrapperClassName = '', ariaLabel }: { children: ReactNode; className?: string; wrapperClassName?: string; ariaLabel?: string }) {
  const [notice, setNotice] = useState(false)
  const url = whatsappUrl()
  return <span className={`whatsapp-control ${wrapperClassName}`}>
    {url ? <a href={url} target="_blank" rel="noopener noreferrer" className={className} aria-label={ariaLabel}>{children}</a> : <button type="button" className={className} aria-label={ariaLabel} onClick={() => setNotice(true)}>{children}</button>}
    {notice && <span className="contact-notice" role="status">WhatsApp numarası yakında eklenecek.</span>}
  </span>
}

const steps = [
  { number: '01', icon: 'spark' as const, title: 'Önce tanışalım', text: 'Ücretsiz ilk görüşmede öğrencinin seviyesini birlikte değerlendirir, ihtiyaçlarını ve hedeflerini konuşuruz.' },
  { number: '02', icon: 'book' as const, title: 'Yol haritasını çizelim', text: 'Dersleri öğrencinin güçlü ve gelişime açık yönlerine göre planlarız. Haftalık ders sayısını birlikte belirleriz.' },
  { number: '03', icon: 'chart' as const, title: 'Gelişimi görünür kılalım', text: 'Konu bazlı sonuçları takip eder, aylık özet ve gelişim grafiğiyle ilerlemeyi velilerle paylaşırız.' },
]

const grades = [
  { number: 5, phrase: 'Merak ederek keşfet' },
  { number: 6, phrase: 'Temeli güçlendir' },
  { number: 7, phrase: 'Bağlantıları kur' },
  { number: 8, phrase: 'Öğrendiklerini pekiştir' },
]

const faqs = [
  { question: 'İlk görüşme ve seviye tespit dersi ücretsiz mi?', answer: 'Evet. İlk görüşmede öğrencinin seviyesini değerlendirip derslerin nasıl ilerleyeceğini konuşuyoruz. Bu değerlendirme ve yönlendirme ücretsizdir; düzenli özel derslerden ayrıdır.' },
  { question: "8. sınıf öğrencileri için LGS'ye yönelik çalışma yapılıyor mu?", answer: 'Evet. 8. sınıf derslerinde LGS kapsamındaki konuları ve soru çözümünü öğrencinin eksiklerine göre planlıyorum.' },
  { question: 'Ödevlendirme ve konu tekrarı yapılıyor mu?', answer: 'Evet. İhtiyaç duyulan konular için kısa tekrar ve pekiştirme çalışmaları planlıyorum. Sonraki derslerde zorlanılan soruları birlikte ele alıyoruz.' },
  { question: 'Derslerde hangi kaynaklar kullanılıyor?', answer: "Derslerde güncel MEB öğretim programına uygun kaynaklardan ve MEB'in yayımladığı örnek sorulardan yararlanıyorum. Okul sınavları ile 8. sınıfta LGS'ye yönelik soru çalışmalarını öğrencinin seviyesine ve ihtiyaçlarına göre seçiyorum." },
  { question: 'Çocuğumun gelişimini nasıl takip edebilirim?', answer: 'Konu bazlı doğru-yanlış sonuçları ve gelişim grafiğiyle aylık özetler sunmayı planlıyorum. Böylece ilerlemeyi ve desteğe ihtiyaç duyulan konuları birlikte görebileceğiz.' },
  { question: 'Ders ücreti ve uygun saatler hakkında nasıl bilgi alabilirim?', answer: 'Ders ücreti ve uygun saatler için WhatsApp üzerinden bana yazabilirsiniz. Öğrencinin ihtiyacını ve ders biçimini konuştuktan sonra net bilgi paylaşırım.' },
]

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [portraitFailed, setPortraitFailed] = useState(false)

  return <>
    <a className="skip-link" href="#icerik">İçeriğe geç</a>
    <header className="site-header">
      <div className="container header-inner">
        <a className="brand" href="#ust" aria-label="Eyüp Yasin Bol ana sayfa"><span className="brand-symbol">e<span>.</span></span><span className="brand-text">eyüp yasin bol<small>FEN BİLGİSİ ÖZEL DERS</small></span></a>
        <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Ana menü">
          <a href="#hakkimda" onClick={() => setMenuOpen(false)}>Hakkımda</a>
          <a href="#dersler" onClick={() => setMenuOpen(false)}>Dersler</a>
          <a href="#surec" onClick={() => setMenuOpen(false)}>Ders işleyişi</a>
          <a href="#iletisim" onClick={() => setMenuOpen(false)}>İletişim</a>
        </nav>
        <a className="header-cta" href="#iletisim">Birlikte başlayalım <Icon name="arrow" size={16}/></a>
        <button className="menu-toggle" type="button" aria-label={menuOpen ? 'Menüyü kapat' : 'Menüyü aç'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><Icon name={menuOpen ? 'close' : 'menu'} size={25}/></button>
      </div>
    </header>

    <main id="icerik">
      <section className="hero" id="ust">
        <div className="container hero-grid">
          <div className="hero-content">
            <div className="eyebrow"><span className="eyebrow-dot"/>FEN BİLİMLERİ ÖZEL DERS</div>
            <h1>Fen, merakla <span className="highlight">başlar.</span></h1>
            <p className="hero-service">5–8. sınıflara <strong>online ve yüz yüze</strong> fen bilimleri özel dersi.</p>
            <p className="hero-lead">Merhaba, ben <strong>Eyüp Yasin Bol.</strong> Fen bilgisini ezberden çıkarıp anlaşılır, keyifli ve öğrencinin kendi hızında ilerleyen bir yolculuğa dönüştürüyorum.</p>
            <div className="hero-actions"><a className="button button-primary" href="#iletisim">Ücretsiz tanışma görüşmesi <Icon name="arrow"/></a><a className="text-link" href="#surec">Nasıl ilerliyoruz? <Icon name="arrow" size={17}/></a></div>
            <div className="hero-facts"><span><Icon name="check" size={16}/> 60 dakikalık dersler</span><span><Icon name="check" size={16}/> Ücretsiz ilk değerlendirme</span></div>
          </div>
          <div className="hero-visual">
            <div className="portrait-frame"><div className="portrait-image-wrap">{!portraitFailed ? <img className="portrait-image" src="/eyup-yasin-bol.jpg" onError={() => setPortraitFailed(true)} alt="Eyüp Yasin Bol öğretmen portresi"/> : <img className="portrait-image" src={portraitPlaceholder} alt="Öğretmen fotoğrafı eklenene kadar kullanılan temsili çizim"/>}</div><div className="portrait-note">{portraitFailed && <span>Temsili görsel · Fotoğraf eklenecek</span>}</div></div>
            <div className="hero-sticker"><Icon name="spark" size={19}/><span>Birlikte keşfedelim!</span></div>
            <div className="hero-identity"><span className="identity-line"/><div><strong>Eyüp Yasin Bol</strong><span>Fen Bilgisi Öğretmenliği öğrencisi</span></div></div>
            <span className="visual-orbit orbit-one"/><span className="visual-orbit orbit-two"/>
          </div>
        </div>
        <div className="hero-bottom container"><span>MERAK ET · SOR · KEŞFET</span><span className="scroll-hint">Aşağı kaydır <Icon name="chevron" size={16}/></span></div>
      </section>

      <section className="intro section" id="hakkimda"><div className="container intro-grid"><div className="section-label"><span className="label-line"/> TANIŞALIM</div><div><h2>Her öğrenci, kendi <em>ışığında</em> öğrenir.</h2><p>İstanbul Üniversitesi - Cerrahpaşa'da Fen Bilgisi Öğretmenliği 3. sınıf öğrencisiyim. Derslerimde önce öğrenciyi ve öğrenme biçimini tanımaya, sonra fenin günlük hayatla kurduğu bağı birlikte keşfetmeye önem veriyorum.</p><p>Amacım yalnızca soruları çözmek değil; öğrencinin nedenini merak ederek, anlayarak ve kendine güvenerek ilerlemesine eşlik etmek.</p><a className="inline-link" href="#iletisim">Tanışmak için yazın <Icon name="arrow" size={18}/></a></div></div></section>

      <section className="classes section" id="dersler"><div className="container"><div className="section-heading"><div><div className="section-label"><span className="label-line"/> DERSLER</div><h2>Fen, her sınıfta<br/><em>yeni bir keşif.</em></h2></div><p>5. sınıftan 8. sınıfa kadar, öğrencinin bulunduğu yerden başlayan bir çalışma düzeni.</p></div><div className="grade-grid">{grades.map((grade) => <div className="grade-card" key={grade.number}><span className="grade-index">0{grade.number - 4} / ORTAOKUL</span><strong>{grade.number}<small>. sınıf</small></strong><div className="grade-bottom"><span>{grade.phrase}</span><Icon name="arrow" size={21}/></div></div>)}</div><div className="class-notes"><span><Icon name="clock" size={20}/> Her ders 60 dakika</span><span><Icon name="location" size={20}/> Online veya yüz yüze</span><span><Icon name="spark" size={20}/> Kişiye uygun ders planı</span></div></div></section>

      <section className="process section" id="surec"><div className="container"><div className="process-head"><div className="section-label"><span className="label-line"/> NASIL İLERLİYORUZ?</div><h2>İlk sorudan <em>sonraki adıma.</em></h2><p>Her şey öğrenciyi anlamakla başlar. Süreci birlikte planlar, gelişimi adım adım takip ederiz.</p></div><div className="steps">{steps.map((step) => <article className="step" key={step.number}><div className="step-top"><span>{step.number}</span><span className="step-icon"><Icon name={step.icon} size={25}/></span></div><h3>{step.title}</h3><p>{step.text}</p></article>)}</div><div className="free-note"><span className="free-note-icon"><Icon name="spark" size={22}/></span><span><strong>İlk değerlendirme ücretsiz.</strong> Tanışır, seviyeyi değerlendirir ve nasıl ilerleyebileceğimizi konuşuruz.</span></div></div></section>

      <section className="progress section"><div className="container progress-grid"><div className="progress-copy"><div className="section-label"><span className="label-line"/> GELİŞİMİ BİRLİKTE GÖRELİM</div><h2>İlerleme sadece hissedilmez, <em>görülür.</em></h2><p>Hangi konular başlangıçta zor geliyordu? Neler değişti? Aylık gelişim raporları, konu bazlı doğru-yanlış analizi ve gelişim grafikleriyle öğrencinin yolculuğunu velilerle paylaşmayı hedefliyoruz.</p><div className="progress-points"><span><Icon name="check" size={17}/> Konu bazlı analiz</span><span><Icon name="check" size={17}/> Aylık gelişim özeti</span><span><Icon name="check" size={17}/> Anlaşılır ilerleme grafiği</span></div></div><div className="report-card" aria-label="Örnek gelişim raporu görünümü"><div className="report-top"><div><span className="report-kicker">ÖRNEK GÖRÜNÜM</span><strong>Gelişim yolculuğu</strong></div><span className="report-dots"><i/><i/><i/></span></div><div className="report-chart"><div className="chart-grid"><span>100</span><span>75</span><span>50</span><span>25</span></div><svg viewBox="0 0 420 180" preserveAspectRatio="none" role="img" aria-label="Temsili artan başarı grafiği"><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#ecc653" stopOpacity=".38"/><stop offset="1" stopColor="#ecc653" stopOpacity="0"/></linearGradient></defs><path d="M10 145 C70 135 95 150 145 104 S235 110 280 68 S360 76 410 24 L410 180 L10 180Z" fill="url(#chartFill)"/><path d="M10 145 C70 135 95 150 145 104 S235 110 280 68 S360 76 410 24" fill="none" stroke="#d6a82f" strokeWidth="4" strokeLinecap="round"/><circle cx="410" cy="24" r="7" fill="#1d2422" stroke="#f1cc58" strokeWidth="4"/></svg></div><div className="chart-months"><span>Başlangıç</span><span>1. ay</span><span>2. ay</span><span>3. ay</span></div><div className="report-divider"/><div className="report-row"><span><span className="report-dot"/> Konu bazlı takip</span><span>Adım adım</span></div><div className="report-row"><span><span className="report-dot dark"/> Veliye anlaşılır özet</span><span>Her ay</span></div><p className="report-disclaimer">Bu görsel, planlanan raporlama deneyimini temsili olarak gösterir.</p></div></div></section>

      <section className="faq section"><div className="container faq-grid"><div><div className="section-label"><span className="label-line"/> MERAK EDİLENLER</div><h2>Aklınızdaki <em>sorular.</em></h2><p>Başlamadan önce en çok merak edilen birkaç konu.</p></div><div className="faq-list">{faqs.map((faq) => <details key={faq.question}><summary>{faq.question}<span><Icon name="chevron" size={19}/></span></summary><p>{faq.answer}</p></details>)}</div></div></section>

      <section className="contact section" id="iletisim"><div className="container contact-grid"><div className="contact-intro"><div className="section-label light"><span className="label-line"/> İLETİŞİM</div><h2>Fen yolculuğuna<br/><em>birlikte başlayalım.</em></h2><p>Öğrencinizin ihtiyacını ve hedeflerini konuşalım. İlk değerlendirme görüşmesi ücretsiz.</p><WhatsAppLink className="button button-primary contact-whatsapp"><Icon name="whatsapp" size={20}/> WhatsApp'tan yazın <Icon name="arrow" size={18}/></WhatsAppLink>{!whatsappReady && <small>WhatsApp numarası eklendiğinde bağlantı aktif olacaktır. Yer tutucu: {whatsappPlaceholder}</small>}</div></div></section>
    </main>
    <footer className="footer"><div className="container footer-inner"><a className="brand footer-brand" href="#ust"><span className="brand-symbol">e<span>.</span></span><span className="brand-text">eyüp yasin bol<small>FEN BİLGİSİ ÖZEL DERS</small></span></a><p>Merakla öğren, güvenle ilerle.</p><a href="#ust">Başa dön ↑</a></div></footer>
    <WhatsAppLink className="floating-whatsapp" wrapperClassName="floating-whatsapp-control" ariaLabel="WhatsApp ile iletişime geç"><Icon name="whatsapp" size={29}/></WhatsAppLink>
  </>
}

export default App

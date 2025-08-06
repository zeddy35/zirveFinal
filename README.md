# 🎯 Zirve: YKS Rehberi ve AI Asistanı

**Zirve**, YKS (Yükseköğretim Kurumları Sınavı) sürecindeki öğrencilere özel olarak tasarlanmış, kişiselleştirilmiş bir rehber ve AI asistanıdır.  
Öğrencilerin ders çalışma rutinlerini takip etmelerini, sınav performanslarını analiz etmelerini ve akademik hedeflerine ulaşmalarını destekler.

---

## 🚀 Kullanılan Teknolojiler

| Teknoloji | Açıklama |
|----------|----------|
| **Node.js** | Uygulamanın sunucu tarafı JavaScript çalışma ortamı |
| **Express.js** | Web sunucusu ve route yönetimi |
| **EJS** | Dinamik HTML sayfa render'ı |
| **SQLite3** | Hafif, sunucusuz veritabanı |
| **Google Generative AI (Gemini)** | Yapay zeka tabanlı soru üretimi & rehberlik |
| **bcrypt** | Güvenli kullanıcı şifreleme |
| **express-session** | Oturum yönetimi |
| **Tailwind CSS** | Modern ve hızlı arayüz geliştirme |
| **Marked.js** | Markdown formatındaki yanıtları HTML’e dönüştürme |
| **animate.css & Font Awesome** | Animasyonlar ve ikon desteği |

---

## 📁 Proje Yapısı

zirve/
├── config/ # Veritabanı ayarları
├── middleware/ # checkAuth gibi özel middleware'ler
├── public/ # Statik dosyalar (CSS, JS, img)
├── routes/ # Sayfa ve API rotaları
│ ├── main.js
│ ├── auth.js
│ └── chatbot.js
├── views/ # EJS şablon dosyaları
│ ├── partials/ # Ortak bileşenler (örneğin sidebar.ejs)
│ └── *.ejs
├── .env # API anahtarı ve gizli değişkenler
├── app.js # Ana uygulama dosyası
├── package.json # Bağımlılıklar ve script'ler
└── db/zirve.db # SQLite veritabanı dosyası

yaml
Kopyala
Düzenle

---

## ⚙️ Kurulum ve Çalıştırma

Projenin kendi bilgisayarında çalışması için şu adımları izle:

1. **Bağımlılıkları Yükle**
   ```bash
   npm install
.env Dosyasını Oluştur
Proje dizinine .env adında bir dosya ekle ve içine şunları yaz:

env
Kopyala
Düzenle
GEMINI_API_KEY="BURAYA_API_ANAHTARINIZI_YAZIN"
SESSION_SECRET="herhangi-bir-gizli-anahtar"
Uygulamayı Başlat

bash
Kopyala
Düzenle
node app.js
Tarayıcıda Aç


Kopyala
Düzenle
http://localhost:3000
📊 Özellikler
📅 Kişiselleştirilmiş sınav takvimi

🧠 Gemini AI ile konuya özel soru üretimi

📈 Sınav analizi ve puan değerlendirmesi

🗃️ Ders & not arşivi

🔐 Kullanıcı girişi, kayıt ve oturum yönetimi

💬 ExaminAI chatbotumuz ile rehberlik & soru yanıtlama

🤝 Katkı Yapmak İster misin?
Her türlü katkıya açığız!
Pull request gönderebilir, issue açabilir ya da fikir paylaşabilirsin.

Made with ❤️ for students preparing for YKS
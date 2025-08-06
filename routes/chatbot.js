// routes/chatbot.js
import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = express.Router();

export default ({ db, GEMINI_API_KEY }) => {
    // Middleware: Kullanıcının giriş yapıp yapmadığını kontrol eder
    const isAuthenticated = (req, res, next) => {
        if (req.session.userId) {
            next();
        } else {
            res.status(401).json({ error: 'Lütfen giriş yapın.' });
        }
    };

    // API anahtarının mevcut olup olmadığını kontrol eder
    if (!GEMINI_API_KEY) {
        console.error("❌ HATA: GEMINI_API_KEY .env dosyasında bulunamadı.");
        return router;
    }

    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    // Dinamik prompt kullanacağımız için systemInstruction'ı burada tanımlamıyoruz.
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Chatbot'un ana sayfa rotası
    router.get('/', isAuthenticated, (req, res) => {
        res.render('chatbot', { user: req.session, currentPage: 'chatbot' });
    });

    // Chatbot'a mesaj gönderme ve AI'dan yanıt alma rotası
    router.post('/ask-chatbot', isAuthenticated, async (req, res) => {
        const { message, image } = req.body;
        const userId = req.session.userId;
        
        // Kullanıcı bilgilerini veritabanından çeker
        const user = await db.get('SELECT * FROM users WHERE id = ?', [userId]);

        // Kullanıcının en son girdiği 3 sınavı veritabanından çeker
        const lastExams = await db.all('SELECT title, subject, topic, score, totalQuestions, createdAt FROM exams WHERE userId = ? ORDER BY createdAt DESC LIMIT 3', [userId]);

        let examHistory = '';
        if (lastExams && lastExams.length > 0) {
            examHistory = `
                Son Girdiği Sınavlar:
                ${lastExams.map(exam => `
                    - Sınav Adı: ${exam.title}
                    - Konu: ${exam.subject} / ${exam.topic}
                    - Sonuç: ${exam.score} doğru / ${exam.totalQuestions} soru
                    - Tarih: ${new Date(exam.createdAt).toLocaleDateString()}
                `).join('\n')}
            `;
        }

        if (!message && !image) {
            return res.status(400).json({ error: 'Mesaj veya resim boş olamaz.' });
        }

        // Chatbot'un nasıl davranacağını belirleyen sistem yönergesi, dinamik olarak oluşturulup prompt'a ekleniyor.
        const dynamicPrompt = `
            Sen bir YKS (Yükseköğretim Kurumları Sınavı) rehberisin.
            Amacın, bir lise öğrencisine kendi potansiyelini keşfetmesi ve hedeflerine ulaşması için yol göstermektir.
            Şu anki kullanıcının bilgileri:
            - Adı: ${user.name || user.username}
            - Sınıfı: ${user.class || 'Bilinmiyor'}
            - Alanı: ${user.field || 'Bilinmiyor'}
            ${examHistory}

            Görevin, kullanıcının sorduğu sorulara, onun bu bilgilerini ve YKS sürecini göz önünde bulundurarak yanıt vermek.
            - Ders çalışma programı oluşturma, motivasyon sağlama, kaynak tavsiyeleri verme gibi konularda yardımcı ol.
            - Verilen metinleri analiz edebilir, sorularını çözebilir veya onlara yol gösterebilirsin.
            - Yanıtlarını samimi, motive edici ve öğrencinin seviyesine uygun bir dilde ver.
            - Unutma, her öğrencinin yolu farklıdır. Onlara genel ve kişisel bir rota oluşturmalarına yardımcı ol.
            
            Öğrencinin sorusu:
        `;

        // Prompt'un parçalarını oluşturur (metin ve görsel)
        let promptParts = [];
        // Dinamik prompt'u ve kullanıcının mesajını birleştirip tek bir metin olarak gönderiyoruz.
        promptParts.push({ text: dynamicPrompt + message });
        
        if (image) {
            promptParts.push({
                inlineData: {
                    mimeType: "image/jpeg",
                    data: image
                }
            });
        }
        
        try {
            const result = await model.generateContent({
                contents: [{ role: 'user', parts: promptParts }]
            });
            const response = await result.response;
            const reply = response.text();

            // Başarılı yanıtı frontend'e JSON olarak gönderir
            res.json({ success: true, reply });
        } catch (error) {
            console.error("❌ Chatbot API hatası:", error);
            res.status(500).json({ error: 'AI ile iletişim kurarken bir hata oluştu.' });
        }
    });

    return router;
};
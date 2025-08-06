// routes/quiz.js
import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { marked } from 'marked';

function extractOptionsFromText(questionText) {
    const optionPattern = /([A-E])\)\s*(.+?)(?=(?:\n[A-E]\)|$))/gs;
    const options = {};
    let match;
    while ((match = optionPattern.exec(questionText)) !== null) {
        options[match[1]] = match[2].trim();
    }
    return Object.keys(options).length >= 2 ? options : null;
}

const router = express.Router();

export default ({ db, GEMINI_API_KEY }) => {
    const isAuthenticated = (req, res, next) => {
        if (req.session.userId) {
            next();
        } else {
            res.redirect('/login?error=Lütfen giriş yapın.');
        }
    };

    if (!GEMINI_API_KEY) {
        console.error("❌ HATA: GEMINI_API_KEY .env dosyasında bulunamadı.");
        router.use((req, res) => {
            res.status(500).json({ success: false, error: "API anahtarı eksik." });
        });
        return router;
    }

    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    router.get('/', isAuthenticated, (req, res) => {
        res.render('quiz_form', { user: req.session, currentPage: 'quiz' });
    });
    
    router.post('/generate', isAuthenticated, async (req, res) => {
        const { examType, subject, topic, numQuestions } = req.body;
        const prompt = `
            Sınav Türü: ${examType}
            Konu: ${subject}
            Alt Konu: ${topic || 'Genel konular'}
            Soru Sayısı: ${numQuestions || 3}

            Bu bilgiler ışığında, aşağıdaki JSON formatında çoktan seçmeli sorular oluştur:
            {
                "questions": [
                    {
                        "question": "Soru metni burada.",
                        "options": {
                            "A": "Seçenek A",
                            "B": "Seçenek B",
                            "C": "Seçenek C",
                            "D": "Seçenek D"
                        },
                        "correctAnswer": "A"
                    }
                ]
            }
            Soru metni ve seçenekler için HTML etiketleri kullanma. Yanıtı sadece bu JSON formatında döndür.
        `;
        
        try {
            const result = await model.generateContent(prompt);
            const response = await result.response;
            let text = response.text();
            
            text = text.replace(/```json|```/g, '').trim();

            let parsedData;
            try {
                parsedData = JSON.parse(text);
            } catch (jsonError) {
                console.error("❌ JSON parse hatası:", jsonError);
                console.error("Gelen metin:", text);
                return res.status(500).json({ success: false, error: 'API yanıtı geçerli bir JSON değil.' });
            }

            let quizData;
            if (Array.isArray(parsedData)) {
                quizData = { questions: parsedData };
            } else if (parsedData && parsedData.questions) {
                quizData = parsedData;
            } else {
                console.error('❌ Gelen JSON formatı beklenmiyor:', parsedData);
                return res.status(500).json({ success: false, error: 'API yanıt formatı geçersiz.' });
            }

            quizData.questions.forEach(q => {
                if (q.correct) {
                    q.correctAnswer = q.correct;
                    delete q.correct;
                }
            });

            req.session.quizData = quizData.questions;
            req.session.quizDetails = { examType, subject, topic, numQuestions: quizData.questions.length };
            
            res.status(200).json({ success: true, redirectUrl: '/quiz/start?index=0' });
        } catch (error) {
            console.error("❌ Gemini API'den soru oluşturma hatası:", error);
            res.status(500).json({ success: false, error: `Soru oluşturulurken bir hata oluştu: ${error.message}` });
        }
    });

    router.get('/start', isAuthenticated, (req, res) => {
        const quizQuestions = req.session.quizData;
        quizQuestions.forEach(q => {
            // Eğer options eksikse ya da sadece harf içeriyorsa:
            const optionKeys = q.options ? Object.keys(q.options) : [];
            const allKeysAreLetters = optionKeys.every(k => q.options[k] === k);
            
            if (!q.options || optionKeys.length === 0 || allKeysAreLetters) {
                const extracted = extractOptionsFromText(q.question);
                if (extracted) {
                    q.options = extracted;
                }
            }
        });


        const quizDetails = req.session.quizDetails;
        const { index, answers } = req.query;
        
        if (!quizQuestions || quizQuestions.length === 0) {
            return res.redirect('/quiz');
        }

        let parsedAnswers = {};
        if (answers) {
            try {
                parsedAnswers = JSON.parse(Buffer.from(answers, 'base64').toString('utf-8'));
            } catch (e) {
                console.error("❌ Base64/JSON parse hatası:", e);
            }
        }
        
        const questionIndex = parseInt(index) || 0;

        res.render('quiz', {
            user: req.session,
            quizQuestions,
            quizDetails,
            index: questionIndex,
            answers: parsedAnswers,
            readonlyMode: false,
            convertMarkdown: (text) => marked(text)
        });
    });

    router.post('/submit', isAuthenticated, async (req, res) => {
        const timeSpent = Math.floor((Date.now() - req.session.quizStartTime) / 1000);
        
        const { answers } = req.body;
        const userId = req.session.userId;
        const quizQuestions = req.session.quizData;

        if (!quizQuestions || !answers) {
            delete req.session.quizData;
            delete req.session.quizDetails;
            delete req.session.quizResults;
            return res.status(400).json({ error: 'Sınav verisi bulunamadı.' });
        }

        let score = 0;
        const totalQuestions = quizQuestions.length;
        const resultDetails = [];

        quizQuestions.forEach((question, index) => {
            const userAnswer = answers[index];
            const isCorrect = userAnswer === question.correctAnswer;
            if (isCorrect) {
                score++;
            }
            
            resultDetails.push({
                question: question.question,
                selectedKey: userAnswer || null,
                selectedText: userAnswer ? question.options[userAnswer] : null,
                correctKey: question.correctAnswer,
                correctText: question.options[question.correctAnswer],
                isCorrect: isCorrect,
                options: Object.entries(question.options)
            });
        });

        const quizDetails = req.session.quizDetails || { examType: 'Bilinmiyor', subject: 'Bilinmiyor', topic: 'Bilinmiyor' };

        try {
            await db.run(
                `INSERT INTO exams (userId, title, subject, topic, examType, questions, score, totalQuestions) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    userId,
                    `Sınav - ${quizDetails.subject} (${quizDetails.topic})`,
                    quizDetails.subject,
                    quizDetails.topic,
                    quizDetails.examType,
                    JSON.stringify(quizQuestions),
                    score,
                    totalQuestions
                ]
            );

            req.session.quizResults = {
                score,
                totalQuestions,
                resultData: resultDetails,
                quizDetails,
                timeSpent
            };

            delete req.session.quizData;
            delete req.session.quizDetails;
            
            res.status(200).json({ success: true, score, totalQuestions });
        } catch (error) {
            console.error('❌ Sınav sonucunu kaydetme hatası:', error);
            res.status(500).json({ error: 'Sınav sonucunu kaydederken bir hata oluştu.' });
        }
    });

    router.get('/result', isAuthenticated, (req, res) => {
        const quizResults = req.session.quizResults;

        if (!quizResults) {
            return res.redirect('/quiz'); 
        }
        
        res.render('result', {
            user: req.session,
            currentPage: 'quiz',
            totalCorrect: quizResults.score,
            totalQuestions: quizResults.totalQuestions,
            resultData: quizResults.resultData,
            quizDetails: quizResults.quizDetails,
            timeSpent: quizResults.timeSpent || 0 // Pass timeSpent with fallback
        });
    });

    router.get('/review/:index', isAuthenticated, (req, res) => {
        const quizResults = req.session.quizResults;
        const index = parseInt(req.params.index);

        if (!quizResults || isNaN(index) || index < 0 || index >= quizResults.totalQuestions) {
            return res.redirect('/quiz'); 
        }

        const question = quizResults.resultData[index];
        const quizDetails = quizResults.quizDetails || { subject: 'Genel', topic: 'İnceleme' };

        res.render('review', {
            user: req.session,
            currentPage: 'quiz',
            question,
            index,
            totalQuestions: quizResults.totalQuestions,
            quizDetails,
            convertMarkdown: (text) => marked(text)
        });
    });

    return router;
};
// routes/main.js
import express from 'express';
import checkAuth from '../middleware/checkAuth.js';

const router = express.Router();

export default ({ db }) => {
    
    // Uygulamanın herkese açık ana sayfası (zirve.com gibi)
    router.get('/', async (req, res) => {
        // Kullanıcı oturum açmışsa, doğrudan kendi anasayfasına yönlendir.
        if (req.session.userId) {
            return res.redirect('/homescreen');
        }
        // Oturum açmamışsa, herkese açık olan anasayfa (landing page) gösterilir.
        res.render('home');
    });

    // Kullanıcıya özel anasayfa (giriş yaptıktan sonra)
    router.get('/homescreen', checkAuth, async (req, res) => {
        const user = await db.get('SELECT * FROM users WHERE id = ?', [req.session.userId]);
        
        // YKS Sayacı
        const yksDate = new Date('2026-06-14T00:00:00'); // YKS 2026 tarihi
        const now = new Date();
        const difference = yksDate.getTime() - now.getTime();
        
        const remainingDays = Math.floor(difference / (1000 * 60 * 60 * 24));
        const remainingHours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const remainingMinutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const remainingSeconds = Math.floor((difference % (1000 * 60)) / 1000);

        // Streak Sayacı
        const today = new Date().toISOString().split('T')[0];
        const lastStreakDate = user.lastStreak;
        let streakClaimedToday = false;

        if (lastStreakDate === today) {
            streakClaimedToday = true;
        }

        res.render('homescreen', { 
            user, 
            username: req.session.username, 
            page_name: 'homescreen',
            remainingDays, 
            remainingHours, 
            remainingMinutes, 
            remainingSeconds,
            streak: user.streak,
            streakClaimedToday
        });
    });

    router.post('/api/update-streak', checkAuth, async (req, res) => {
        const userId = req.session.userId;
        const user = await db.get('SELECT * FROM users WHERE id = ?', [userId]);
        const today = new Date().toISOString().split('T')[0];

        if (user.lastStreak === today) {
            return res.status(400).json({ error: "Streak zaten bugün güncellendi." });
        }

        const lastStreakDate = new Date(user.lastStreak);
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        const newStreak = (lastStreakDate.toISOString().split('T')[0] === yesterday.toISOString().split('T')[0])
            ? user.streak + 1
            : 1;

        await db.run('UPDATE users SET streak = ?, lastStreak = ? WHERE id = ?', [newStreak, today, userId]);
        res.status(200).json({ message: "Streak başarıyla güncellendi.", streak: newStreak });
    });
    
    // Diğer sayfaların rotaları
    router.get('/notes', checkAuth, async (req, res) => {
        const user = await db.get('SELECT * FROM users WHERE id = ?', [req.session.userId]);
        const notes = await db.all('SELECT * FROM notes WHERE userId = ? ORDER BY createdAt DESC', [req.session.userId]);
        res.render('notes', { user, notes, username: req.session.username, page_name: 'notes' });
    });

    router.get('/notes/new', checkAuth, async (req, res) => {
        const user = await db.get('SELECT * FROM users WHERE id = ?', [req.session.userId]);
        res.render('notes_editor', { user, note: null, username: req.session.username, page_name: 'notes' });
    });
    
    router.get('/notes/edit/:id', checkAuth, async (req, res) => {
        const user = await db.get('SELECT * FROM users WHERE id = ?', [req.session.userId]);
        const note = await db.get('SELECT * FROM notes WHERE id = ? AND userId = ?', [req.params.id, req.session.userId]);
        if (!note) {
            return res.redirect('/notes');
        }
        res.render('notes_editor', { user, note, username: req.session.username, page_name: 'notes' });
    });
    
    router.get('/past-exams', checkAuth, async (req, res) => {
    const user = await db.get('SELECT * FROM users WHERE id = ?', [req.session.userId]);
    const userId = req.session.userId;
    
    // Kullanıcının tüm sınavlarını veritabanından çek.
    const exams = await db.all('SELECT * FROM exams WHERE userId = ? ORDER BY createdAt DESC', [userId]);

    // İstatistikleri hesapla.
    const stats = {
        totalExams: exams.length,
        totalQuestions: exams.reduce((sum, exam) => sum + exam.totalQuestions, 0),
        averageScore: exams.length > 0
            ? exams.reduce((sum, exam) => sum + (exam.score / exam.totalQuestions) * 100, 0) / exams.length
            : 0,
        lastExamDate: exams.length > 0 ? exams[0].takenAt : null
    };

    // Pagination (sayfalama) ayarlarını yap.
    const page = parseInt(req.query.page) || 1;
    const limit = 10; // Sayfa başına 10 sınav göster.
    const totalExamsCount = exams.length;
    const totalPages = Math.ceil(totalExamsCount / limit);
    const offset = (page - 1) * limit;
    
    const paginatedExams = exams.slice(offset, offset + limit);

    const pagination = {
        currentPage: page,
        totalPages: totalPages
    };

    res.render('past_exams', { 
        user,
        username: req.session.username,
        page_name: 'past_exams',
        exams: paginatedExams,
        stats,
        pagination
    });
});
    
    router.get('/profile', checkAuth, async (req, res) => {
        const user = await db.get('SELECT * FROM users WHERE id = ?', [req.session.userId]);
        res.render('profile', { user, username: req.session.username, page_name: 'profile' });
    });
    
    router.get('/dashboard', checkAuth, async (req, res) => {
        const user = await db.get('SELECT * FROM users WHERE id = ?', [req.session.userId]);
        res.render('dashboard', { user, username: req.session.username, page_name: 'dashboard' });
    });

    return router;
};
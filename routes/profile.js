// routes/profile.js
import express from 'express';

const router = express.Router();

export default ({ db }) => {
    const isAuthenticated = (req, res, next) => {
        if (req.session.userId) {
            next();
        } else {
            res.redirect('/login?error=Lütfen giriş yapın.');
        }
    };

    router.get('/profile', isAuthenticated, async (req, res) => {
        const userId = req.session.userId;
        try {
            const user = await db.get('SELECT * FROM users WHERE id = ?', [userId]);
            const quizHistory = await db.all('SELECT * FROM quizzes WHERE userId = ? ORDER BY createdAt DESC', [userId]);
            res.render('profile', { user: req.session, currentPage: 'profile', profileUser: user, quizHistory });
        } catch (error) {
            console.error('Profil yükleme hatası:', error);
            res.render('profile', { user: req.session, currentPage: 'profile', profileUser: {}, quizHistory: [] });
        }
    });

    return router;
};
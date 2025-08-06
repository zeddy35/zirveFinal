// routes/auth.js
import express from 'express';
import bcrypt from 'bcryptjs';

const router = express.Router();

export default ({ db }) => {
    router.get('/login', (req, res) => {
        const error = req.query.error;
        const success = req.query.success;
        res.render('login', { error, success });
    });

    router.post('/login', async (req, res) => {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.redirect('/login?error=Email ve şifre zorunludur.');
        }

        try {
            const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
            if (!user) {
                return res.redirect('/login?error=Email veya şifre hatalı.');
            }

            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.redirect('/login?error=Email veya şifre hatalı.');
            }

            req.session.userId = user.id;
            req.session.username = user.username;
            res.redirect('/homescreen');
        } catch (error) {
            console.error('Login hatası:', error);
            res.redirect('/login?error=Bir hata oluştu, lütfen tekrar deneyin.');
        }
    });

    router.get('/register', (req, res) => {
        const error = req.query.error;
        res.render('register', { error });
    });

    router.post('/register', async (req, res) => {
        const { username, name, class: userClass, field, email, password, phone } = req.body;
        if (!username || !name || !userClass || !email || !password) {
            return res.redirect('/register?error=Tüm zorunlu alanlar doldurulmalıdır.');
        }

        try {
            const hashedPassword = await bcrypt.hash(password, 10);
            await db.run(
                'INSERT INTO users (username, name, class, field, email, password, phone) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [username, name, userClass, field || null, email, hashedPassword, phone || null]
            );
            res.redirect('/login?success=Kayıt başarılı, giriş yapabilirsiniz.');
        } catch (error) {
            console.error('Kayıt hatası:', error);
            if (error.message.includes('UNIQUE constraint failed')) {
                return res.redirect('/register?error=Bu email adresi zaten kullanılıyor.');
            }
            res.redirect('/register?error=Bir hata oluştu, lütfen tekrar deneyin.');
        }
    });

    router.post('/logout', (req, res) => {
        req.session.destroy(err => {
            if (err) {
                console.error('Oturum sonlandırma hatası:', err);
                return res.status(500).send('Oturum sonlandırma hatası.');
            }
            res.redirect('/login');
        });
    });

    return router;
};
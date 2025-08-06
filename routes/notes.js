// routes/notes.js
import express from 'express';
import checkAuth from '../middleware/checkAuth.js';

const router = express.Router();

export default ({ db }) => {

    // Yeni not oluşturma
    router.post('/', checkAuth, async (req, res) => {
        const { title, content } = req.body;
        if (!title || !content) {
            return res.status(400).json({ error: 'Başlık ve içerik boş olamaz.' });
        }
        try {
            const result = await db.run(
                'INSERT INTO notes (userId, title, content) VALUES (?, ?, ?)',
                [req.session.userId, title, content]
            );
            res.status(201).json({ id: result.lastID, message: 'Not başarıyla eklendi.' });
        } catch (error) {
            console.error('Not ekleme hatası:', error);
            res.status(500).json({ error: 'Bir hata oluştu, lütfen tekrar deneyin.' });
        }
    });

    // Not güncelleme
    router.put('/:id', checkAuth, async (req, res) => {
        const { id } = req.params;
        const { title, content } = req.body;
        if (!title || !content) {
            return res.status(400).json({ error: 'Başlık ve içerik boş olamaz.' });
        }
        try {
            await db.run(
                'UPDATE notes SET title = ?, content = ? WHERE id = ? AND userId = ?',
                [title, content, id, req.session.userId]
            );
            res.status(200).json({ message: 'Not başarıyla güncellendi.' });
        } catch (error) {
            console.error('Not güncelleme hatası:', error);
            res.status(500).json({ error: 'Bir hata oluştu, lütfen tekrar deneyin.' });
        }
    });

    // Not silme
    router.delete('/:id', checkAuth, async (req, res) => {
        const { id } = req.params;
        try {
            await db.run('DELETE FROM notes WHERE id = ? AND userId = ?', [id, req.session.userId]);
            res.status(200).json({ message: 'Not başarıyla silindi.' });
        } catch (error) {
            console.error('Not silme hatası:', error);
            res.status(500).json({ error: 'Bir hata oluştu, lütfen tekrar deneyin.' });
        }
    });

    return router;
};
// routes/upload.js
import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

const publicDir = path.join(__dirname, '../public');
const uploadDir = path.join(publicDir, 'uploads');

// Eğer uploads klasörü yoksa oluştur
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer yapılandırması
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir); // Yüklenecek dosyaların klasörü
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const fileExtension = path.extname(file.originalname);
        cb(null, file.fieldname + '-' + uniqueSuffix + fileExtension);
    }
});

const upload = multer({ storage: storage });

// Dosya yükleme rotası
router.post('/', upload.single('upload'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: { message: 'Dosya yüklenmedi.' } });
    }

    // CKEditor'a döndürülecek yanıt formatı
    const fileUrl = `/uploads/${req.file.filename}`;
    res.status(200).json({
        uploaded: true,
        url: fileUrl
    });
});

export default router;
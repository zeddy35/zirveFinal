// app.js
import express from 'express';
import session from 'express-session';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import initializeDatabase from './config/database.js';

import authRoutes from './routes/auth.js';
import mainRoutes from './routes/main.js';
import quizRoutes from './routes/quiz.js';
import profileRoutes from './routes/profile.js';
import notesRoutes from './routes/notes.js'; // Yeni: Notlar rotalarını içeri aktarıyoruz
import uploadRoutes from './routes/upload.js';
import chatbotRoutes from './routes/chatbot.js'; // <-- Bu satırı ekle

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session({
  secret: process.env.SESSION_SECRET || 'gizli_anahtar',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false } 
}));

const db = await initializeDatabase();

app.use('/', mainRoutes({ db }));
app.use('/', authRoutes({ db }));
app.use('/quiz', quizRoutes({ db, GEMINI_API_KEY: process.env.GEMINI_API_KEY }));
app.use('/', profileRoutes({ db }));
app.use('/api/notes', notesRoutes({ db })); // Yeni: API rotalarını kullanıyoruz
app.use('/api/upload', uploadRoutes); // Yeni: Dosya yükleme rotasını kullanıyoruz
app.use('/chatbot', chatbotRoutes({ db, GEMINI_API_KEY: process.env.GEMINI_API_KEY })); // <-- Bu satırı ekle

app.listen(PORT, () => {
  console.log(`Sunucu http://localhost:${PORT} adresinde çalışıyor...`);
});
// models/index.js
import Note from './note';
import sequelize from '../config/database';
import User from './user';

// İlişkileri burada da kurabilirsiniz (veya ilgili model dosyalarında)
// User.hasMany(Note, { foreignKey: 'userId', as: 'notes' });
// Note.belongsTo(User, { foreignKey: 'userId', as: 'user' });

const db = {};
db.sequelize = sequelize;
db.Sequelize = sequelize; // Sequelize sınıfını da dışa aktar

db.User = User;
db.Note = Note;

module.exports = db;
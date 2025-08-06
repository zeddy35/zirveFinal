// models/note.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/database';
import User from './user';

const Note = sequelize.define('Note', {
    id: {
        type: DataTypes.UUID, // Not ID'leri için UUID kullanmak iyi bir pratik olabilir
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    userId: { // Kullanıcıya özel notlar için userId
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: User, // 'User' modeline referans
            key: 'id', // User modelindeki primary key
        },
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: '',
    },
}, {
    tableName: 'notes', // Tablo adı
    timestamps: true, // createdAt ve updatedAt otomatik eklenecek
});

// İlişkileri tanımla
User.hasMany(Note, { foreignKey: 'userId', as: 'notes' });
Note.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = Note;
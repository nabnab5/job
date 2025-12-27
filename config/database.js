const mysql = require('mysql2');

const db = mysql.createConnection({
    host: process.env.DATABASE_HOST || process.env.DB_HOST || 'localhost',
    user: process.env.DATABASE_USER || process.env.DB_USER || 'root',
    password: process.env.DATABASE_PASSWORD || process.env.DB_PASSWORD || '',
    database: process.env.DATABASE || process.env.DB_NAME || 'jobpredict',
    charset: 'utf8mb4',
    authPlugin: 'mysql_native_password' // For compatibility with MySQL 8.0
});

// Handle connection errors and reconnection
db.connect((err) => {
    if (err) {
        console.error('Error connecting to database:', err);
        // Retry connection after 5 seconds
        setTimeout(() => {
            console.log('Retrying database connection...');
            db.connect();
        }, 5000);
    } else {
        console.log('Connected to the database');
    }
});

// Handle disconnection
db.on('error', (err) => {
    console.error('Database error:', err);
    if (err.code === 'PROTOCOL_CONNECTION_LOST' || err.code === 'ECONNRESET') {
        console.log('Reconnecting to database...');
        db.connect();
    } else if (!err.fatal) {
        // Non-fatal errors, continue
        return;
    } else {
        throw err;
    }
});

module.exports = db;


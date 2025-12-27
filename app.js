const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');
dotenv.config();

const app = express();
const db = require('./config/database');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

const publicDirectory = path.join(__dirname, 'public');
app.use(express.static(publicDirectory));

app.use(express.urlencoded({ extended: false }));
app.use(express.json()); 
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


app.use(cookieParser());


// Define routes
app.use('/', require('./routes/pages'));
app.use('/auth', require('./routes/auth'));

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
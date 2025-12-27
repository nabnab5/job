// middleware/isLoggedIn.js
const jwt = require('jsonwebtoken');

exports.isLoggedIn = (req, res, next) => {
    if (!req.cookies.jwt) {
        return res.redirect('/login');
    }

    try {
        const decoded = jwt.verify(req.cookies.jwt, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return res.redirect('/login');
    }
};

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('../config/database');



exports.login = async (req, res) => {
    try {

    const { email, password } = req.body;

    // Check if email and password are provided
    db.query('SELECT * FROM user WHERE email = ?', [email], async (err, results) => {
        if (err) {
            console.log(err);
            return res.render('login', { 
                message: '❌ Something went wrong',
                type: 'error', 
                old: { email }
             });
        }
        if (!results || results.length === 0) {
            return res.render('login', {
                message: '❌ Email not found',
                type: 'error',
                old: { email: email}
            });
        }
        const user = results[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.render('login', {
                message: '❌ Password is incorrect',
                type: 'error',
                old: { email }
            });
        }
        // If login is successful, create a JWT token and send it as a cookie
        try {
            const jwtSecret = process.env.JWT_SECRET || 'your-secret-key-change-this';
            const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '7d';
            const token = jwt.sign({ id: user.id }, jwtSecret, {
                expiresIn: jwtExpiresIn
            });

            const cookieExpires = (process.env.JWT_COOKIE_EXPIRES || 7) * 24 * 60 * 60 * 1000;
            res.cookie('jwt', token, {
                httpOnly: true,
                maxAge: cookieExpires
            });
        } catch (tokenError) {
            console.error('JWT error:', tokenError);
            return res.render('login', {
                message: '❌ Authentication error',
                type: 'error',
                old: { email }
            });
        }

        if (user.role === 'candidat') {
                return res.redirect('/candidat/profile'); // candidate page
            } else if (user.role === 'employeur') {
                return res.redirect('/profile/employeur'); // recruiter page
            } else if (user.role === 'admin') {
                return res.redirect('/profile/admin'); // admin page
            } else {
                return res.redirect('/login'); // fallback
            }  
          });

       } catch (error) {
        console.log(error);
        res.render('login', {
            message: '❌ Something went wrong',
            type: 'error',
            old: { email }
        });
    }
};

exports.register = async (req, res) => {
    console.log('BODY:', req.body);
    console.log('FILES:', req.files);

    const { firstname, lastname, email, password, passwordConfirm, phone, role, company_name, company_type } = req.body;
    const files = req.files;

    db.query('SELECT email FROM user WHERE email = ?', [email], async (err, results) => {
        if (err) {
            console.error('Database error:', err);
            return res.render('register', { 
                message: '❌ Database error occurred. Please try again.',
                type: 'error',
                old: { firstname, lastname, email, phone, role, company_name, company_type }
            });
        }

        // Email already exists
        if (results && results.length > 0) {
            return res.render('register', { 
                message: '❌ That email is already registered',
                type: 'error',
                old: { firstname, lastname, email, phone, role, company_name, company_type }
            });
        }

        // Password mismatch
        if (password !== passwordConfirm) {
            return res.render('register', { 
                message: '❌ Passwords do not match',
                type: 'error',
                old: { firstname, lastname, email, phone, role, company_name, company_type }
            });
        }

        // Photo required for all
        if (!files['photo'] || files['photo'].length === 0) {
            return res.render('register', {
                message: '❌ Please upload your photo', 
                type: 'error',
                old: { firstname, lastname, email, phone, role, company_name, company_type }
            });
        }

        // CV required only for candidates
        if (role === 'candidat' && (!files['cv'] || files['cv'].length === 0)) {
            return res.render('register', { 
                message: '❌ Please upload your CV',
                type: 'error',
                old: { firstname, lastname, email, phone, role, company_name, company_type }
            });
        }

        // Company info required only for employers
        if (role === 'employeur' && (!company_name || !company_type)) {
            return res.render('register', { 
                message: '❌ Please fill in your company information',
                type: 'error',
                old: { firstname, lastname, email, phone, role, company_name, company_type }
            });
        }

        // Hash password
        let hashedPassword = await bcrypt.hash(password, 8);
        console.log(hashedPassword);

        // Insert into DB
        db.query('INSERT INTO user SET ?', { 
            email, 
            password: hashedPassword,
            role
        }, (err, results) => {
            if (err) {
                console.log(err);
                return res.render('register', { 
                    message: '❌ Something went wrong', 
                    type: 'error',
                    old: { firstname, lastname, email, phone, role, company_name, company_type }
                });
            } 
            const userId = results.insertId;

            if (role === 'candidat') {
                db.query('INSERT INTO candidats SET ?', {
                    user_id: userId,
                    firstname,
                    lastname,
                    email,
                    phone,
                    photo: files['photo'][0].filename,
                    cv: files['cv'][0].filename
                });
            }
            if (role === 'employeur') {
                db.query('INSERT INTO employeurs SET ?', {
                    user_id: userId,
                    firstname,
                    lastname,
                    email,
                    phone,
                    photo: files['photo'][0].filename,
                    company_name,
                    company_type
                });
            }
            return res.redirect('/login?Success=registered');
        }); 
    });
};

exports.candidat = (req, res) => {
    db.query(
        'SELECT firstname, lastname, email, phone, photo, cv FROM user WHERE id = ?',
        [req.user.id],
        (err, results) => {
            if (err || results.length === 0) return res.redirect('/login');
            res.render('/candidat/profile', { user: results[0] });
        }
    );
};

exports.employeur = (req, res) => {
    db.query(
        'SELECT firstname, lastname, email, phone, photo, company_name, company_type FROM user WHERE id = ?',
        [req.user.id],
        (err, results) => {
            if (err || results.length === 0) return res.redirect('/login');
            res.render('profile-employeur', { user: results[0] });
        }
    );
};


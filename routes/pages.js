const express= require('express');
const router = express.Router();
const authController = require('../controllers/auth');
const authMiddleware = require('../middleware/isLoggedIn');
const profileController = require('../controllers/profileController');
const candidatController = require('../controllers/candidatController');
const upload = require('../middleware/upload');


router.get('/', (req, res) => {
    res.render('home');
});

router.get('/login', (req, res) => {
    const type = req.query.success ? 'success' : null;
    const message = req.query.success ? '✅ Registered successfully' : null;
    res.render('login', { message, type, old: {} });
});

router.get('/register', (req, res) => {
    res.render('register', { message: null,
        type: null, old: {}
    });
});

router.get(
  '/candidat/profile',authMiddleware.isLoggedIn,profileController.candidat, (req, res) => {
    const error = req.query.error;
    const updated = req.query.updated;
    let message = '';
    let type = '';

    if (error == '2') {
      message ='❌ Email already in use ';
      type = 'error';
    } else if (updated == '1') {
      message = '✅ Profile updated successfully';
      type = 'success';
    }
    
    res.render('candidat/profile', { message, type });
  }
);

router.get(
  '/profile/employeur',
  authMiddleware.isLoggedIn,
  profileController.employeur
);

router.get(
  '/profile/admin',
  authMiddleware.isLoggedIn,
  profileController.admin
);

router.post('/login',authController.login);

router.post(
  '/candidat/profile/update',
  authMiddleware.isLoggedIn,
  upload.fields([
    { name: 'photo', maxCount: 1 },
    { name: 'cv', maxCount: 1 }
  ]),
  profileController.updateCandidat
);

// Candidate routes
router.get('/candidat/dashboard', authMiddleware.isLoggedIn, candidatController.getDashboard);
router.get('/candidat/offres', authMiddleware.isLoggedIn, candidatController.getOffres);
router.get('/candidat/offres/:id', authMiddleware.isLoggedIn, candidatController.getOffreDetails);
router.post('/candidat/apply', authMiddleware.isLoggedIn, candidatController.applyForJob);
router.get('/candidat/candidatures', authMiddleware.isLoggedIn, candidatController.getCandidatures);
router.get('/candidat/cv', authMiddleware.isLoggedIn, (req, res) => {
    const db = require('../config/database');
    db.query(
        'SELECT * FROM candidats WHERE user_id = ?',
        [req.user.id],
        (err, results) => {
            if (err || results.length === 0) {
                return res.redirect('/candidat/profile');
            }
            const message = req.query.success ? '✅ CV mis à jour avec succès' : null;
            const error = req.query.error === '1' ? '❌ Veuillez sélectionner un fichier CV' : 
                         req.query.error === '2' ? '❌ Erreur lors de la mise à jour' : null;
            res.render('candidat/cv', {
                user: req.user,
                candidat: results[0],
                message: message,
                error: error
            });
        }
    );
});

// Logout route
router.get('/logout', (req, res) => {
    res.clearCookie('jwt');
    res.redirect('/login');
});
router.post(
    '/candidat/cv/update',
    authMiddleware.isLoggedIn,
    upload.fields([{ name: 'cv', maxCount: 1 }]),
    candidatController.updateCV
);

module.exports = router;
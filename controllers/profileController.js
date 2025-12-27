const db = require('../config/database');

/**
 * CANDIDATE PROFILE
 */
// exports.candidat = (req, res) => {
//     db.query(
//         'SELECT c.*, c.firstname, c.lastname, c.email, c.phone, c.photo, c.cv FROM candidats c JOIN user u ON c.user_id = u.id WHERE u.id = ? AND u.role = "candidat"',
//         [req.user.id],
//         (err, results) => {
//             if (err) {
//                 console.log(err);
//                 return res.redirect('/login');
//             }

//             if (results.length === 0) {
//                 return res.redirect('/login');
//             }

//             const user = results[0];


//             const isComplete =
//         user.firstname &&
//         user.lastname &&
//         user.phone &&
//         user.photo &&
//         user.cv &&
//         user.adresse;

//             res.render('candidat/profile', {
//                 user: results[0],
//                 isComplete
//             });
//         }
//     );
// };


exports.candidat = (req, res) => {
    db.query(
        'SELECT * FROM candidats WHERE user_id = ?', // no static column names!
        [req.user.id],
        (err, results) => {
            if (err || results.length === 0) {
                return res.redirect('/login');
            }
            const user = results[0];

            // For robust parsing: handle null for json columns
            if (user.skills && typeof user.skills === 'string') {
                try { user.skills = JSON.parse(user.skills); } catch { user.skills = []; }
            }
            if (user.languages && typeof user.languages === 'string') {
                try { user.languages = JSON.parse(user.languages); } catch { user.languages = []; }
            }
            if (user.education && typeof user.education === 'string') {
                try { user.education = JSON.parse(user.education); } catch { user.education = []; }
            }
            if (user.experience && typeof user.experience === 'string') {
                try { user.experience = JSON.parse(user.experience); } catch { user.experience = []; }
            }

            // Compute profile completion as percent
            // [add/remove fields as needed: these are samples]
            const requiredFields = [
                user.firstname, user.lastname, user.email, user.phone, user.photo, user.cv,
                user.adresse, user.poste
            ];
            const filled = requiredFields.filter(Boolean).length;
            let percent = Math.floor((filled / requiredFields.length) * 100);

            // Optional: require at least one skill, one education, one experience for full completion
            if ((user.skills?.length || 0) > 0) percent += 5;
            if ((user.education?.length || 0) > 0) percent += 5;
            if ((user.experience?.length || 0) > 0) percent += 5;
            percent = Math.min(percent, 100);

            res.render('candidat/profile', {
                user,
                profilePercent: percent,
                isComplete: percent === 100
            });
        }
    );
};

/**
 * EMPLOYER PROFILE
 */
exports.employeur = (req, res) => {
    db.query(
        'SELECT e.*, e.firstname, e.lastname, e.email, e.phone, e.photo FROM employeurs e JOIN user u ON e.user_id = u.id WHERE u.id = ? AND u.role = "employeur"',
        [req.user.id],
        (err, results) => {
            if (err) {
                console.log(err);
                return res.redirect('/login');
            }

            if (results.length === 0) {
                return res.redirect('/login');
            }

            res.render('profile-employeur', {
                user: results[0]
            });
        }
    );
};

exports.admin = (req, res) => {
    db.query(
        'SELECT a.* FROM user a WHERE id = ? AND role = "admin"',
        [req.user.id],
        (err, results) => {
            if (err) {
                console.log(err);
                return res.redirect('/login');
            }

            if (results.length === 0) {
                return res.redirect('/login');
            }

            res.render('profile-admin', {
                user: results[0]
            });
        }
    );
};

exports.updateCandidat = (req, res) => {
  const { firstname, lastname,email, phone, adresse, poste } = req.body;
  const files = req.files;

  let updates = {
    firstname,
    lastname,
    email,
    phone,
    adresse,
    poste
  };

  if (files?.photo) {
    updates.photo = files.photo[0].filename;
  }

  if (files?.cv) {
    updates.cv = files.cv[0].filename;
  }
   db.query('SELECT email FROM user WHERE email = ?', [email], async (err, results) => {
        if (err) {
            console.log(err);
        }

        // Email already exists
        if (results.length > 0) {
            return res.redirect('/candidat/profile?error=2');
        }
  db.query(
    'UPDATE candidats SET ? WHERE user_id = ?',
    [updates, req.user.id],
    (err) => {
      if (err) {
        console.log(err);
        return res.redirect('/candidat/profile?error=1');
      }

  db.query(
    'UPDATE user SET email = ? WHERE id = ?',
    [email, req.user.id],    
    (err2) => {
      if (err2) {
        console.log(err2);
        return res.redirect('/candidat/profile?error=1');
      }

      res.redirect('/candidat/profile?updated=1');
    }
);
    }
  );
  });
};


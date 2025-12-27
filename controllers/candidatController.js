const db = require('../config/database');

/**
 * Get all job offers (published)
 */
exports.getOffres = (req, res) => {
    const { search, type, location } = req.query;
    
    let query = `
        SELECT j.*, e.company_name, e.photo as company_logo, u.email as employer_email
        FROM jobs j
        JOIN employeurs e ON j.employeur_id = e.id
        JOIN user u ON e.user_id = u.id
        WHERE j.status = 'published'
    `;
    
    const params = [];
    
    if (search) {
        query += ` AND (j.title LIKE ? OR j.description LIKE ?)`;
        const searchTerm = `%${search}%`;
        params.push(searchTerm, searchTerm);
    }
    
    if (type) {
        query += ` AND j.type = ?`;
        params.push(type);
    }
    
    if (location) {
        query += ` AND j.location LIKE ?`;
        params.push(`%${location}%`);
    }
    
    query += ` ORDER BY j.created_at DESC`;
    
    db.query(query, params, (err, results) => {
        if (err) {
            console.error('Error fetching offers:', err);
            return res.render('candidat/offres', {
                user: req.user,
                offers: [],
                message: 'Erreur lors du chargement des offres',
                type: 'error'
            });
        }
        
        // Check which jobs the candidate has already applied to
        if (results.length > 0 && req.user) {
            const jobIds = results.map(job => job.id);
            db.query(
                `SELECT job_id FROM applications WHERE candidat_id IN (SELECT id FROM candidats WHERE user_id = ?) AND job_id IN (?)`,
                [req.user.id, jobIds],
                (err2, applications) => {
                    if (!err2) {
                        const appliedJobIds = new Set(applications.map(app => app.job_id));
                        results.forEach(job => {
                            job.hasApplied = appliedJobIds.has(job.id);
                        });
                    }
            // Get candidate info
            db.query('SELECT * FROM candidats WHERE user_id = ?', [req.user.id], (err3, candidatResults) => {
                res.render('candidat/offres', {
                    user: req.user,
                    candidat: candidatResults.length > 0 ? candidatResults[0] : null,
                    offers: results,
                    message: null,
                    type: null
                });
            });
                }
            );
        } else {
            // Get candidate info first
            db.query('SELECT * FROM candidats WHERE user_id = ?', [req.user.id], (err3, candidatResults) => {
                res.render('candidat/offres', {
                    user: req.user,
                    candidat: candidatResults.length > 0 ? candidatResults[0] : null,
                    offers: results || [],
                    message: null,
                    type: null
                });
            });
        }
    });
};

/**
 * Get single job offer details
 */
exports.getOffreDetails = (req, res) => {
    const { id } = req.params;
    
    const query = `
        SELECT j.*, e.company_name, e.company_type, e.photo as company_logo, 
               e.company_description, u.email as employer_email
        FROM jobs j
        JOIN employeurs e ON j.employeur_id = e.id
        JOIN user u ON e.user_id = u.id
        WHERE j.id = ? AND j.status = 'published'
    `;
    
    db.query(query, [id], (err, results) => {
        if (err || results.length === 0) {
            return res.redirect('/candidat/offres');
        }
        
        const job = results[0];
        
        // Get candidate info
        db.query('SELECT * FROM candidats WHERE user_id = ?', [req.user.id], (err3, candidatResults) => {
            // Check if candidate has already applied
            db.query(
                `SELECT id FROM applications WHERE candidat_id IN (SELECT id FROM candidats WHERE user_id = ?) AND job_id = ?`,
                [req.user.id, id],
                (err2, applications) => {
                    job.hasApplied = applications.length > 0;
                    res.render('candidat/offre-details', {
                        user: req.user,
                        candidat: candidatResults.length > 0 ? candidatResults[0] : null,
                        job: job
                    });
                }
            );
        });
    });
};

/**
 * Apply for a job
 */
exports.applyForJob = (req, res) => {
    const { job_id, cover_letter } = req.body;
    
    // Get candidate ID
    db.query('SELECT id FROM candidats WHERE user_id = ?', [req.user.id], (err, candidates) => {
        if (err || candidates.length === 0) {
            return res.json({ success: false, message: 'Profil candidat non trouvé' });
        }
        
        const candidatId = candidates[0].id;
        
        // Check if already applied
        db.query(
            'SELECT id FROM applications WHERE candidat_id = ? AND job_id = ?',
            [candidatId, job_id],
            (err2, existing) => {
                if (err2) {
                    return res.json({ success: false, message: 'Erreur lors de la vérification' });
                }
                
                if (existing.length > 0) {
                    return res.json({ success: false, message: 'Vous avez déjà postulé à cette offre' });
                }
                
                // Create application
                db.query(
                    'INSERT INTO applications (candidat_id, job_id, cover_letter, status) VALUES (?, ?, ?, ?)',
                    [candidatId, job_id, cover_letter || null, 'pending'],
                    (err3, result) => {
                        if (err3) {
                            console.error('Error creating application:', err3);
                            return res.json({ success: false, message: 'Erreur lors de la candidature' });
                        }
                        
                        res.json({ success: true, message: 'Candidature envoyée avec succès!' });
                    }
                );
            }
        );
    });
};

/**
 * Get candidate's applications
 */
exports.getCandidatures = (req, res) => {
    const query = `
        SELECT a.*, j.title, j.location, j.type, j.status as job_status,
               e.company_name, e.photo as company_logo
        FROM applications a
        JOIN jobs j ON a.job_id = j.id
        JOIN employeurs e ON j.employeur_id = e.id
        WHERE a.candidat_id IN (SELECT id FROM candidats WHERE user_id = ?)
        ORDER BY a.applied_at DESC
    `;
    
    db.query(query, [req.user.id], (err, results) => {
        if (err) {
            console.error('Error fetching applications:', err);
            return res.render('candidat/candidatures', {
                user: req.user,
                applications: [],
                message: 'Erreur lors du chargement des candidatures',
                type: 'error'
            });
        }
        
        // Get candidate info
        db.query('SELECT * FROM candidats WHERE user_id = ?', [req.user.id], (err2, candidatResults) => {
            res.render('candidat/candidatures', {
                user: req.user,
                candidat: candidatResults.length > 0 ? candidatResults[0] : null,
                applications: results || [],
                message: null,
                type: null
            });
        });
    });
};

/**
 * Get candidate dashboard data
 */
exports.getDashboard = (req, res) => {
    const db = require('../config/database');
    // Get candidate profile
    db.query(
        'SELECT * FROM candidats WHERE user_id = ?',
        [req.user.id],
        (err, candidates) => {
            if (err || candidates.length === 0) {
                return res.redirect('/candidat/profile');
            }
            
            const candidatId = candidates[0].id;
            
            // Get statistics
            const stats = {};
            
            // Total applications
            db.query(
                'SELECT COUNT(*) as total FROM applications WHERE candidat_id = ?',
                [candidatId],
                (err2, results) => {
                    stats.totalApplications = results[0].total;
                    
                    // Pending applications
                    db.query(
                        'SELECT COUNT(*) as total FROM applications WHERE candidat_id = ? AND status = ?',
                        [candidatId, 'pending'],
                        (err3, results2) => {
                            stats.pendingApplications = results2[0].total;
                            
                            // Accepted applications
                            db.query(
                                'SELECT COUNT(*) as total FROM applications WHERE candidat_id = ? AND status = ?',
                                [candidatId, 'accepted'],
                                (err4, results3) => {
                                    stats.acceptedApplications = results3[0].total;
                                    
                                    // Recent applications
                                    db.query(
                                        `SELECT a.*, j.title, j.location, e.company_name
                                         FROM applications a
                                         JOIN jobs j ON a.job_id = j.id
                                         JOIN employeurs e ON j.employeur_id = e.id
                                         WHERE a.candidat_id = ?
                                         ORDER BY a.applied_at DESC
                                         LIMIT 5`,
                                        [candidatId],
                                        (err5, recentApplications) => {
                                            res.render('candidat/dashboard', {
                                                user: req.user,
                                                candidat: candidates[0],
                                                stats: stats,
                                                recentApplications: recentApplications || []
                                            });
                                        }
                                    );
                                }
                            );
                        }
                    );
                }
            );
        }
    );
};

/**
 * Update CV
 */
exports.updateCV = (req, res) => {
    const db = require('../config/database');
    const files = req.files;
    
    if (!files || !files['cv'] || files['cv'].length === 0) {
        return res.redirect('/candidat/cv?error=1');
    }
    
    const cvFilename = files['cv'][0].filename;
    
    db.query(
        'UPDATE candidats SET cv = ? WHERE user_id = ?',
        [cvFilename, req.user.id],
        (err) => {
            if (err) {
                console.error('Error updating CV:', err);
                return res.redirect('/candidat/cv?error=2');
            }
            
            res.redirect('/candidat/cv?success=1');
        }
    );
};


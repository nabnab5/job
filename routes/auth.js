const express= require('express');
const authController = require('../controllers/auth');
const upload = require('../middleware/upload');
const router = express.Router();


router.post('/register',
    upload.fields([
    { name: 'photo', maxCount: 1 },
    { name: 'cv', maxCount: 1 }
  ]),
   authController.register
);


module.exports = router;
const express = require('express');
const router = express.Router();
const syncController = require('../controllers/syncController');
const jwtAuth = require('../middlewares/jwtAuth');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Apply JWT Auth middleware to all sync routes
router.use(jwtAuth);

router.post('/', syncController.syncData);
router.post('/upload', upload.single('file'), syncController.uploadFile);

module.exports = router;

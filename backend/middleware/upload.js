const multer = require('multer');
const path = require('path');
const fs = require('fs');

/**
 * Ensure upload directory exists
 */
const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

/**
 * Multer disk storage configuration
 * Stores files as: {userId}-{timestamp}.pdf
 */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const userId = req.user.userId;
    const timestamp = Date.now();
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${userId}-${timestamp}${ext}`);
  }
});

/**
 * File filter - accept PDF only
 * @param {Object} req - Express request
 * @param {Object} file - File object
 * @param {Function} cb - Callback
 */
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['application/pdf'];
  const allowedExts = ['.pdf'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedTypes.includes(file.mimetype) && allowedExts.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed'), false);
  }
};

/**
 * Multer upload middleware
 * Max file size: 15MB
 */
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 15 * 1024 * 1024 // 15MB
  }
});

module.exports = upload;

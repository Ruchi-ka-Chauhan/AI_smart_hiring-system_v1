
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { randomUUID } = require("crypto");

// Upload destination
const uploadDir = path.join(__dirname, "..", "uploads");

// Create uploads folder automatically if it doesn't exist
fs.mkdirSync(uploadDir, { recursive: true });

// Configure file storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();

        // Generate a unique filename
        cb(null, `${randomUUID()}${extension}`);
    }
});

// Allow PDF files only
const fileFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (file.mimetype !== "application/pdf" || extension !== ".pdf") {
        return cb(new Error("Only PDF files are allowed"));
    }

    cb(null, true);
};

// Configure Multer
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,

    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1,
        fields: 1,
        parts: 2
    }
});

module.exports = upload;
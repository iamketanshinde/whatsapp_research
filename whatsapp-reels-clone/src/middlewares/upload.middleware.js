
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const reelDirectory = path.join(
  process.cwd(),
  "uploads",
  "reels"
);

if (!fs.existsSync(reelDirectory)) {
  fs.mkdirSync(reelDirectory, {
    recursive: true
  });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, reelDirectory);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    cb(
      null,
      "reel-" +
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      extension
    );
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "video/mp4",
    "video/webm",
    "video/quicktime"
  ];

  if (allowedTypes.includes(file.mimetype)) {
    return cb(null, true);
  }

  cb(new Error("Only MP4, WEBM and MOV videos are allowed."));
};

const uploadReel = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024
  }
}).single("video");

module.exports = {
  uploadReel
};

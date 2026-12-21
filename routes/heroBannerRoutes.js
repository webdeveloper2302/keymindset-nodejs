
const express = require("express");
const router = express.Router();
const path = require("path");
const fs = require("fs");
const multer = require("multer");

const authMiddleware = require("../middleware/authMiddleware");

const {
  saveHeroBanner,
  getHeroBanner,
  getPublicHeroBanner
} = require("../controllers/heroBannerController");

const uploadPath = path.join(
  __dirname,
  "../uploads/website/hero"
);

if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadPath);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      path.extname(file.originalname).toLowerCase();

    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only JPG, PNG and WEBP images are allowed"));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

// Authenticated practitioner routes
router.get("/hero-banner", authMiddleware, getHeroBanner);

// First save = INSERT, next save = UPDATE
router.post(
  "/hero-banner",
  authMiddleware,
  upload.single("background_image"),
  saveHeroBanner
);

// Explicit update endpoint; also upserts if no record exists
router.put(
  "/hero-banner",
  authMiddleware,
  upload.single("background_image"),
  saveHeroBanner
);

// // Public website endpoint
// router.get(
//   "/public/:practitioner_id/hero-banner",
//   getPublicHeroBanner
// );

router.get(
  "/public/:practitioner_url/hero-banner",
  getPublicHeroBanner
);


module.exports = router;

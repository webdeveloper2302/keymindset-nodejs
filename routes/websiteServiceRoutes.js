const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const {
    saveServiceSection
} = require("../controllers/websiteServiceController");

router.post(
    "/service-section",
    authMiddleware,
    saveServiceSection
);

module.exports = router;
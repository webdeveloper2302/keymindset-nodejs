const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const {
    saveServiceSection,getPublicServiceSection
} = require("../controllers/websiteServiceController");

router.post(
    "/service-section",
    authMiddleware,
    saveServiceSection
);
router.get(
    "/public/:practitioner_url/service-section",
    getPublicServiceSection
);

module.exports = router;
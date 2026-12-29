const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/websiteSectionUpload");

const {
    saveWebsiteSection,
    getWebsiteSections,
    getWebsiteSection,
    deleteWebsiteSection,
    updateSectionOrder,
    getPublicWebsiteSections
} = require("../controllers/websiteSectionController");

// Add / Update section
router.post(
    "/sections",
    authMiddleware,
    upload.fields([
        { name: "background_image", maxCount: 1 },
        { name: "section_image", maxCount: 1 },
        { name: "gallery_images", maxCount: 20 },
        { name: "footer_logo", maxCount: 1 }
    ]),
    saveWebsiteSection
);

// Get all sections for logged-in practitioner
router.get(
    "/sections",
    authMiddleware,
    getWebsiteSections
);

// Get one section by key
router.get(
    "/sections/:section_key",
    authMiddleware,
    getWebsiteSection
);

// Delete one section
router.delete(
    "/sections/:section_key",
    authMiddleware,
    deleteWebsiteSection
);

// Update drag-and-drop order
router.put(
    "/sections/reorder",
    authMiddleware,
    updateSectionOrder
);

// Public website API
router.get(
    "/public/:practitioner_url/sections",
    getPublicWebsiteSections
);

module.exports = router;
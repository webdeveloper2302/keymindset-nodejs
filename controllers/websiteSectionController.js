const mongoose = require("mongoose");

const WebsiteSection = require("../models/WebsiteSection");
const UserDetails = require("../models/UserDetails");
const Service = require("../models/Service");

const allowedSections = [
    "hero_banner",
    "services",
    "gallery",
    "review_list",
    "about",
    "content",
    "quote",
    "keywords",
    "credentials",
    "reviews",
    "rating_summary",
    "banner",
    "footer",
    "page_header",
    "contact_form",
    "location_hours"
];

// Helper: Parse settings
const parseSettings = (settings) => {

    if (!settings) return {};

    if (typeof settings === "string") {
        return JSON.parse(settings);
    }

    return settings;
};

// Helper: Convert string to boolean
const parseBoolean = (value, defaultValue = true) => {

    if (value === undefined || value === null || value === "") {
        return defaultValue;
    }

    return String(value).toLowerCase() === "true";
};


// ======================================
// 1. ADD / UPDATE WEBSITE SECTION
// ======================================

exports.saveWebsiteSection = async (req, res) => {

    try {

        const practitioner_id = req.user.id;

      let {
    page,
    section_type,
    section_key,
    section_name,
    layout = "l1",
    sort_order = 0,
    is_visible = true,
    settings
} = req.body;

       const allowedPages = [
    "home",
    "services",
    "about",
    "contact",
    "reviews"
];

if (!allowedPages.includes(page)) {
    return res.status(400).json({
        success: false,
        message: "Invalid page name"
    });
}
if (!section_key) {
    return res.status(400).json({
        success: false,
        message: "Section key is required"
    });
}
        if (!allowedSections.includes(section_type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid section type"
            });
        }

        // Parse settings JSON
        try {
            settings = parseSettings(settings);
        } catch (error) {
            return res.status(400).json({
                success: false,
                message: "Invalid settings JSON"
            });
        }

        if (
            !settings ||
            typeof settings !== "object" ||
            Array.isArray(settings)
        ) {
            return res.status(400).json({
                success: false,
                message: "Settings must be a valid object"
            });
        }

        // Validate selected service IDs
        if (section_type === "services") {

            const serviceIds = settings.service_ids || [];

            if (!Array.isArray(serviceIds)) {
                return res.status(400).json({
                    success: false,
                    message: "service_ids must be an array"
                });
            }

            if (
                serviceIds.some(
                    id => !mongoose.Types.ObjectId.isValid(id)
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid service ID"
                });
            }

            if (serviceIds.length > 0) {

                const validServices = await Service.find({
                    _id: { $in: serviceIds },
                    practitioner_id
                }).select("_id");

                if (validServices.length !== serviceIds.length) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid services selected"
                    });
                }
            }
        }

        // Save uploaded image paths in settings
        const basePath = "/uploads/website/sections/";

        if (req.files) {

            if (req.files.background_image?.[0]) {
                settings.background_image =
                    basePath + req.files.background_image[0].filename;
            }

            if (req.files.section_image?.[0]) {
                settings.section_image =
                    basePath + req.files.section_image[0].filename;
            }

            if (req.files.gallery_images?.length) {
                settings.gallery_images =
                    req.files.gallery_images.map(file =>
                        basePath + file.filename
                    );
            }
            if (req.files?.footer_logo?.[0]) {
            settings.footer_logo =
            basePath + req.files.footer_logo[0].filename;
            }
        }

        const section = await WebsiteSection.findOneAndUpdate(

            {
                practitioner_id,
                page,
                section_type
            },

            {
                $set: {
                    section_name,
                    layout,
                    sort_order: Number(sort_order) || 0,
                    is_visible: parseBoolean(is_visible),
                    settings
                },

                $setOnInsert: {
                    practitioner_id,
                    page,
                    section_type,
                     section_key
                }
            },

            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );


        // Convert section into plain object
const sectionData = section.toObject();

// Get selected service IDs
if (section_type === "services") {

    const serviceIds = section.settings.service_ids || [];

    // Fetch complete service details
    const services = await Service.find({
        _id: { $in: serviceIds },
        practitioner_id
    }).lean();

    // Maintain selected service order
    const serviceMap = new Map(
        services.map(service => [
            service._id.toString(),
            service
        ])
    );

    sectionData.settings.services = serviceIds
        .map(id => serviceMap.get(id.toString()))
        .filter(Boolean);
}
        return res.status(200).json({
            success: true,
            message: "Website section saved successfully",
            data: sectionData
        });

    } catch (error) {

        console.error("Save Website Section Error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong",
            error: error.message
        });
    }
};


// ======================================
// 2. GET ALL SECTIONS - ADMIN
// ======================================
exports.getWebsiteSections = async (req, res) => {
    try {
        const practitioner_id = req.user.id;
        const page = req.query.page || "home";

        const allowedPages = ["home", "services", "reviews", "about", "contact"];

        if (!allowedPages.includes(page)) {
            return res.status(400).json({
                success: false,
                message: "Invalid page"
            });
        }

        // Get selected page sections, excluding common footer
        const pageSections = await WebsiteSection.find({
            practitioner_id,
            page,
            section_type: { $ne: "footer" }
        }).sort({
            sort_order: 1,
            createdAt: 1
        });

        // Get common footer saved under home page
        const footer = await WebsiteSection.findOne({
            practitioner_id,
            page: "home",
            section_type: "footer",
            section_key: "footer"
        });

        // Combine page sections and footer
        const sections = [...pageSections];

        if (footer) {
            sections.push(footer);
        }

        return res.status(200).json({
            success: true,
            message: "Website sections fetched successfully",
            page,
            data: sections
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Something went wrong",
            error: error.message
        });
    }
};
// ======================================
// 3. GET SINGLE SECTION - ADMIN
// ======================================

exports.getWebsiteSection = async (req, res) => {

    try {

        const practitioner_id = req.user.id;
        const { section_type } = req.params;

        const section = await WebsiteSection.findOne({
            practitioner_id,
            page,
            section_type
        });

        if (!section) {
            return res.status(404).json({
                success: false,
                message: "Section not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Section fetched successfully",
            data: section
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: "Something went wrong",
            error: error.message
        });
    }
};


// ======================================
// 4. DELETE SECTION
// ======================================

exports.deleteWebsiteSection = async (req, res) => {

    try {

        const practitioner_id = req.user.id;
        const { section_type } = req.params;

        const section = await WebsiteSection.findOneAndDelete({
            practitioner_id,
            page,
            section_type
        });

        if (!section) {
            return res.status(404).json({
                success: false,
                message: "Section not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Section deleted successfully"
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: "Something went wrong",
            error: error.message
        });
    }
};


// ======================================
// 5. UPDATE SECTION ORDER
// ======================================
exports.updateSectionOrder = async (req, res) => {
    try {
        const practitioner_id = req.user.id;
        const { sections } = req.body;

        if (!Array.isArray(sections) || sections.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Sections array is required"
            });
        }

        for (const item of sections) {
            if (
                !item.section_key ||
                item.sort_order === undefined ||
                item.sort_order === null ||
                !Number.isInteger(Number(item.sort_order)) ||
                Number(item.sort_order) < 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid section order data",
                    invalid_item: item
                });
            }
        }

        const operations = sections.map(item => ({
            updateOne: {
                filter: {
                    practitioner_id,
                    page,
                    section_key: item.section_key
                },
                update: {
                    $set: {
                        sort_order: Number(item.sort_order)
                    }
                }
            }
        }));

        const result = await WebsiteSection.bulkWrite(operations);

        return res.status(200).json({
            success: true,
            message: "Section order updated successfully",
            modified_count: result.modifiedCount
        });

    } catch (error) {
        console.error("Update Section Order Error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong",
            error: error.message
        });
    }
};


// ======================================
// 6. PUBLIC API - GET ALL HOME SECTIONS
// ======================================

exports.getPublicWebsiteSections = async (req, res) => {
    try {
        const { practitioner_url } = req.params;
        const page = req.query.page || "home";

        const allowedPages = [
            "home", "services", "reviews", "about", "contact"
        ];

        if (!allowedPages.includes(page)) {
            return res.status(400).json({
                success: false,
                message: "Invalid page"
            });
        }

        // Find practitioner
        const userDetails = await UserDetails.findOne({
            url: practitioner_url.trim().toLowerCase()
        });

        if (!userDetails) {
            return res.status(404).json({
                success: false,
                message: "Practitioner not found"
            });
        }

        const practitioner_id = userDetails.user_id;

        // 1. Fetch requested page sections (exclude footer)
        const pageSections = await WebsiteSection.find({
            practitioner_id,
            page,
            section_type: { $ne: "footer" },
            is_visible: true,
            status: "active"
        }).sort({
            sort_order: 1,
            createdAt: 1
        }).lean();

        // 2. Fetch common footer from home page
        const footer = await WebsiteSection.findOne({
            practitioner_id,
            page: "home",
            section_type: "footer",
            is_visible: true,
            status: "active"
        }).lean();

        // 3. Fetch selected service details
        for (const section of pageSections) {

            if (section.section_type === "services") {

                const serviceIds =
                    section.settings?.service_ids || [];

                section.settings.services = await Service.find({
                    _id: { $in: serviceIds },
                    practitioner_id,
                    public_on_website: true,
                    status: "active"
                }).lean();
            }
        }

        // 4. Add common footer at the end
        const sections = [...pageSections];

        if (footer) {
            sections.push(footer);
        }

        return res.status(200).json({
            success: true,
            message: "Public website sections fetched successfully",
            data: {
                practitioner_id,
                page,
                sections
            }
        });

    } catch (error) {

        console.error("Public Website Sections Error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong",
            error: error.message
        });
    }
};

const mongoose = require("mongoose");

const websiteSectionSchema = new mongoose.Schema({

    practitioner_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    page: {
        type: String,
        required: true,
        default: "home"
    },
    section_key: {
    type: String,
    required: true
    },
    section_type: {
        type: String,
        required: true,
        enum: [
            "hero_banner",
            "review_list",
            "page_header",
            "services",
            "gallery",
            "about",
            "content",
            "quote",
            "keywords",
            "credentials",
            "reviews",
            "rating_summary",
            "banner",
            "footer",
            "contact_form",
            "location_hours"
        ]
    },

    section_name: {
        type: String,
        default: null
    },

    layout: {
        type: String,
        default: "l1"
    },

    sort_order: {
        type: Number,
        default: 0
    },

    is_visible: {
        type: Boolean,
        default: true
    },

    settings: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },

    status: {
        type: String,
        enum: ["active", "inactive"],
        default: "active"
    }

}, {
    timestamps: true
});

websiteSectionSchema.index(
    {
        practitioner_id: 1,
        page: 1,
        section_key: 1
    },
    { unique: true }
);

module.exports = mongoose.model(
    "WebsiteSection",
    websiteSectionSchema
);
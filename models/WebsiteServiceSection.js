const mongoose = require("mongoose");

const websiteServiceSectionSchema = new mongoose.Schema({
    practitioner_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    page: {
        type: String,
        default: "services",
        enum: ["services"]
    },

       // Section layout
    layout: {
        type: String,
        default: "l1",
        required: true
    },

    // Show / hide Book Now button
    show_button: {
        type: Boolean,
        default: true
    },

    section_title: {
        type: String,
        default: "Services"
    },

    section_description: {
        type: String,
        default: "Browse the range of healing sessions available to book online."
    },

    service_ids: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service"
    }],

    background_color: {
        type: String,
        enum: ["white", "light", "dark"],
        default: "light"
    },

    status: {
        type: String,
        enum: ["active", "inactive"],
        default: "active"
    }

}, { timestamps: true });

websiteServiceSectionSchema.index(
    { practitioner_id: 1, page: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    "WebsiteServiceSection",
    websiteServiceSectionSchema
);
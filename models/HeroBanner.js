
const mongoose = require("mongoose");

const heroBannerSchema = new mongoose.Schema(
  {
    practitioner_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Example: home, about, services
    page: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      default: "home"
    },

    layout: {
      type: String,
      enum: ["l1", "l2", "l3", "l4", "l5", "l6" ],
      default: "l1"
    },

    background_color: {
      type: String,
      enum: ["white", "light", "dark"],
      default: "light"
    },

    // Optional background/hero image URL
    background_image: {
      type: String,
      default: null
    },

    headline: {
      type: String,
      trim: true,
      default: "",
      maxlength: 200
    },

    sub_headline: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500
    },

    // CTA button
    cta_enabled: {
      type: Boolean,
      default: true
    },

    button_text: {
      type: String,
      trim: true,
      default: "Learn More",
      maxlength: 60
    },

    button_action: {
      type: String,
      enum: ["none", "service_page", "internal_page", "external_url"],
      default: "service_page"
    },

    button_page: {
      type: String,
      default: null,
      trim: true
    },

    service_page: {
      type: String,
      default: null,
      trim: true
    },

    button_url: {
      type: String,
      default: null,
      trim: true
    },

    button_alignment: {
      type: String,
      enum: ["left", "center", "right"],
      default: "center"
    },

    
    heading_alignment: {
      type: String,
      enum: ["left", "center", "right"],
      default: "center"
    },

       subheading_alignment: {
      type: String,
      enum: ["left", "center", "right"],
      default: "center"
    },



      // Typography - Desktop
    cta_button_spacing : {
      type: String,
      default: null
    },

        // Typography - Desktop
    client_reviews : {
      type: Boolean,
      default: true
    },

    // Typography - Desktop
    desktop_heading_size: {
      type: Number,
      enum: [40, 48, 56],
      default: 48
    },

    desktop_subheading_size: {
      type: Number,
      enum: [20, 24, 28],
      default: 24
    },

    // Typography - Mobile
    mobile_heading_size: {
      type: Number,
      enum: [22, 26, 30],
      default: 26
    },

    mobile_subheading_size: {
      type: Number,
      enum: [14, 16, 18],
      default: 16
    },

    headline_color: {
      type: String,
      default: "#FFFFFF",
      match: /^#[0-9A-Fa-f]{6}$/
    },

    subheadline_color: {
      type: String,
      default: "#FFFFFF",
      match: /^#[0-9A-Fa-f]{6}$/
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active"
    }
  },
  { timestamps: true }
);

// One banner per practitioner per page
heroBannerSchema.index(
  { practitioner_id: 1, page: 1 },
  { unique: true }
);

module.exports = mongoose.model("HeroBanner", heroBannerSchema);

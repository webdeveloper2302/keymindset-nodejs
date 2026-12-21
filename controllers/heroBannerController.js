
const HeroBanner = require("../models/HeroBanner");
const UserDetails = require("../models/UserDetails");

// CREATE OR UPDATE
exports.saveHeroBanner = async (req, res) => {
  try {
    const practitioner_id = req.user.id;

    const {
      page,
      background_color,
      layout,
      client_reviews,
      heading_alignment,
      subheading_alignment,
      service_page,
      headline,
      sub_headline,
      cta_enabled,
      button_text,
      button_action,
      button_page,
      button_url,
      button_alignment,
      desktop_heading_size,
      desktop_subheading_size,
      mobile_heading_size,
      mobile_subheading_size,
      headline_color,
      subheadline_color,
      status
    } = req.body;

   

    if (!page || !String(page).trim()) {
  return res.status(400).json({
    success: false,
    message: "Page is required"
  });
}

const normalizedPage = String(page).trim().toLowerCase();

    // Validate CTA action
    const allowedActions = [
      "none",
      "service",
      "Services",
      "internal_page",
      "external_url",
      "page"
    ];

    if (
      button_action &&
      !allowedActions.includes(button_action)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid button action"
      });
    }

    if (
      button_action === "internal_page" &&
      !button_page
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select a page for the button"
      });
    }

    if (
      button_action === "external_url" &&
      !button_url
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide button URL"
      });
    }

    const updateData = {};

    const fields = {
        
        layout,
         client_reviews,
      heading_alignment,
      subheading_alignment,
      service_page,
      background_color,
      headline,
      sub_headline,
      cta_enabled,
      button_text,
      button_action,
      button_page,
      button_url,
      button_alignment,
      desktop_heading_size,
      desktop_subheading_size,
      mobile_heading_size,
      mobile_subheading_size,
      headline_color,
      subheadline_color,
      status
    };

    // Only update fields actually sent by frontend
    Object.entries(fields).forEach(([key, value]) => {
      if (value !== undefined) {
        updateData[key] = value;
      }
    });

    // Optional image upload
    if (req.file) {
      updateData.background_image =
        `/uploads/website/hero/${req.file.filename}`;
    }

   const banner = await HeroBanner.findOneAndUpdate(
  {
    practitioner_id,
    page: normalizedPage
  },
  {
    $set: updateData,
    $setOnInsert: {
      practitioner_id,
      page: normalizedPage
    }
  },
  {
    new: true,
    upsert: true,
    runValidators: true,
    setDefaultsOnInsert: true
  }
);

    return res.status(200).json({
      success: true,
      message: "Hero banner saved successfully",
      data: banner
    });

  } catch (error) {
    console.error("Save Hero Banner Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong"
    });
  }
};


// GET LOGGED-IN PRACTITIONER BANNER
exports.getHeroBanner = async (req, res) => {
  try {
    const practitioner_id = req.user.id;
    const page = String(req.query.page || "home")
      .trim()
      .toLowerCase();

    const banner = await HeroBanner.findOne({
      practitioner_id,
      page
    });

    return res.status(200).json({
      success: true,
      message: banner
        ? "Hero banner fetched successfully"
        : "Hero banner not found",
      data: banner
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};



// GET PUBLIC HERO BANNER USING PRACTITIONER URL
exports.getPublicHeroBanner = async (req, res) => {
  try {
    const { practitioner_url } = req.params;

    const page = String(req.query.page || "home")
      .trim()
      .toLowerCase();

    if (!practitioner_url) {
      return res.status(400).json({
        success: false,
        message: "Practitioner URL is required"
      });
    }

    // Step 1: Find practitioner from UserDetails
    const userDetails = await UserDetails.findOne({
      url: practitioner_url.toLowerCase().trim()
    });

    if (!userDetails) {
      return res.status(404).json({
        success: false,
        message: "Practitioner profile not found",
        data: null
      });
    }

    // Step 2: Get practitioner ID
    const practitioner_id = userDetails.user_id;

    // Step 3: Find Hero Banner
    const banner = await HeroBanner.findOne({
      practitioner_id,
      page,
      status: "active"
    });

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "Hero banner not found",
        data: null
      });
    }

    return res.status(200).json({
      success: true,
      message: "Hero banner fetched successfully",
      practitioner_id,
      practitioner_url,
      data: banner
    });

  } catch (error) {
    console.error("Public Hero Banner Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// // GET PUBLIC BANNER FOR WEBSITE
// exports.getPublicHeroBanner = async (req, res) => {
//   try {
//     const { practitioner_id } = req.params;
//     const page = String(req.query.page || "home")
//       .trim()
//       .toLowerCase();

//     const banner = await HeroBanner.findOne({
//       practitioner_id,
//       page,
//       status: "active"
//     });

//     return res.status(200).json({
//       success: true,
//       data: banner
//     });

//   } catch (error) {
//     return res.status(500).json({
//       success: false,
//       message: error.message
//     });
//   }
// };

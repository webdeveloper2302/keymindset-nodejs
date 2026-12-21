const WebsiteServiceSection = require("../models/WebsiteServiceSection");
const Service = require("../models/Service");
const UserDetails = require("../models/UserDetails");

exports.saveServiceSection = async (req, res) => {
    try {
        const practitioner_id = req.user.id;
      

        const {
            page,
            section_title,
            section_description,
            service_ids,
             layout,
    show_button,
            background_color
        } = req.body;


         

        // Validate page
        if (page !== "services") {
            return res.status(400).json({
                success: false,
                message: "Page must be services"
            });
        }

        // Validate background color
        if (
            background_color &&
            !["white", "light", "dark"].includes(background_color)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid background color"
            });
        }

        // Convert service_ids into array
        let selectedServiceIds = service_ids || [];

        if (typeof selectedServiceIds === "string") {
            selectedServiceIds = JSON.parse(selectedServiceIds);
        }

        if (!Array.isArray(selectedServiceIds)) {
            return res.status(400).json({
                success: false,
                message: "service_ids must be an array"
            });
        }

        // Check selected services belong to this practitioner
        if (selectedServiceIds.length > 0) {
            const validServices = await Service.find({
                _id: { $in: selectedServiceIds },
                practitioner_id
            }).select("_id");

            if (validServices.length !== selectedServiceIds.length) {
                return res.status(400).json({
                    success: false,
                    message: "One or more selected services are invalid"
                });
            }
        }

        const section = await WebsiteServiceSection.findOneAndUpdate(
            {
                practitioner_id,
                page: "services"
            },
            {
                $set: {
                      layout,
                    show_button,
                    section_title,
                    section_description,
                    service_ids: selectedServiceIds,
                    background_color
                },
                $setOnInsert: {
                    practitioner_id,
                    page: "services"
                }
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        ).populate("service_ids");

        return res.status(200).json({
            success: true,
            message: "Services section saved successfully",
            data: section
        });

    } catch (error) {
        console.error("Save Service Section Error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong",
            error: error.message
        });
    }
};




exports.getPublicServiceSection = async (req, res) => {
    try {
        const { practitioner_url } = req.params;
        const page = req.query.page || "services";

        if (!practitioner_url) {
            return res.status(400).json({
                success: false,
                message: "Practitioner URL is required"
            });
        }

        if (page !== "services") {
            return res.status(400).json({
                success: false,
                message: "Invalid page"
            });
        }

        // Find practitioner using public URL slug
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

        // Get public service section
        const serviceSection = await WebsiteServiceSection.findOne({
            practitioner_id,
            page,
            status: "active"
        }).populate("service_ids");

        if (!serviceSection) {
            return res.status(404).json({
                success: false,
                message: "Service section not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Service section fetched successfully",
            data: serviceSection
        });

    } catch (error) {
        console.error("Public Service Section Error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong",
            error: error.message
        });
    }
};
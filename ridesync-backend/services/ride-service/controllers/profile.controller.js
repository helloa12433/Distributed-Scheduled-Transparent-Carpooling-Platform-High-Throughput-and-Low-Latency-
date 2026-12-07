const profileService = require("../services/profile.service");

async function getProfile(req, res) {
    try {
        const profile = await profileService.getProfile(req.user.id);

        if (!profile) {
            return res.status(404).json({
                message: "Driver profile not found"
            });
        }

        res.status(200).json({ profile });
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch profile"
        });
    }
}

async function saveProfile(req, res) {
    try {
        const { phone, bio } = req.body;

        if (phone && phone.length > 20) {
            return res.status(400).json({
                message: "Phone number is too long"
            });
        }

        const profile = await profileService.createOrUpdateProfile(
            req.user.id,
            phone,
            bio
        );

        res.status(200).json({
            message: "Driver profile saved successfully",
            profile
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to save profile"
        });
    }
}

module.exports = { getProfile, saveProfile };
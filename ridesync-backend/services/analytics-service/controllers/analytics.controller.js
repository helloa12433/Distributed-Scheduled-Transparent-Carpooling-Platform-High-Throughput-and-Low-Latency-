const analyticsService = require("../services/analytics.service");

const getOverview = async (req, res) => {
    try {
        const data = await analyticsService.getOverview();

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch analytics"
        });
    }
};

const getRecentEvents = async (req, res) => {
    try {
        const limit = Math.min(
            Math.max(Number(req.query.limit) || 20, 1),
            100
        );

        const data = await analyticsService.getRecentEvents(limit);

        res.status(200).json({
            success: true,
            count: data.length,
            data
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch recent events"
        });
    }
};

module.exports = {
    getOverview,
    getRecentEvents
};
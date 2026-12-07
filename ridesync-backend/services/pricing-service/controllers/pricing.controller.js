const pricingService = require("../services/pricing.service");

const calculatePricing = (req, res) => {
  try {
    const result = pricingService.calculateFare(req.body);

    res.status(200).json({
      success: true,
      message: "Fare calculated successfully",
      data: result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { calculatePricing };
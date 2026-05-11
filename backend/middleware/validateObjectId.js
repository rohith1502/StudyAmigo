const mongoose = require('mongoose');

/**
 * Middleware to validate MongoDB ObjectId parameters
 * Attaches the parsed ObjectId to req.paramsId for downstream use
 *
 * @param {string} paramName - The parameter name to validate (default: 'id')
 * @returns {Function} Express middleware
 */
const validateObjectId = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];

    if (!id) {
      return res.status(400).json({
        success: false,
        message: `${paramName} parameter is required`
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: `Invalid ${paramName} format`
      });
    }

    // Attach parsed ObjectId for downstream use
    req.paramsId = new mongoose.Types.ObjectId(id);
    next();
  };
};

module.exports = validateObjectId;

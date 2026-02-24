const mongoose = require("mongoose");

const checkOwnership = (Model, ownerField) => {
    return async (req, res, next) => {
        try {
            const { id } = req.params;

            const resourceId = id;

            if (!mongoose.Types.ObjectId.isValid(resourceId)) {
                return res.status(400).json({
                    message: "Invalid Resource ID"
                });
            }

            const resource = await Model.findById(resourceId);

            if (!resource) {
                return res.status(404).json({
                    message: "Resource not found"
                });
            }

            if (req.user.role === "MANAGER") {
                req.resource = resource;
                return next();
            }

            if (!resource[ownerField].equals(req.user._id)) {
                return res.status(403).json({
                    message: "Forbidden - Not owner"
                });
            }

            req.resource = resource; 
            next();

        } catch (err) {
            return res.status(500).json({
                message: "Internal Server Error"
            });
        }
    };
};

module.exports = checkOwnership;
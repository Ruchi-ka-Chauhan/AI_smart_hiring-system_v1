const authorizeRoles = (...allowedRoles) => {  //... is called the rest operator. It collects multiple role arguments into an array
    return (req, res, next) => {
        console.log("User role:", req.user.role);
        console.log("Allowed roles:", allowedRoles);
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: "You are not authorized to access this resource"
            });
        }

        next();
    };
};

module.exports = authorizeRoles;
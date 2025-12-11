import jwt from 'jsonwebtoken';

const userAuth = (req, res, next) => {
    const token = req.headers.token;

    if (!token) {
        return res.status(401).json({ success: false, message: "Token not found" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (!decoded.id) {
            return res.status(401).json({ success: false, message: "Unauthorized Access" });
        }

        req.user = decoded.id;
        next();

    } catch (error) {
        return res.status(401).json({ success: false, message: "Invalid token" });
    }
};

export default userAuth;

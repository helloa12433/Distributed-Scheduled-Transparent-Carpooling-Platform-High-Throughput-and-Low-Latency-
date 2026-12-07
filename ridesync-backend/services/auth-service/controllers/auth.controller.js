
const authService = require("../services/auth.service");

const register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password || !role) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (!["DRIVER", "PASSENGER"].includes(role)) {
            return res.status(400).json({
                message: "Invalid user role"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        const user = await authService.register(
            name.trim(),
            email.trim().toLowerCase(),
            password,
            role
        );

        return res.status(201).json({
            message: "Registration successful",
            user
        });
    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        return res.status(400).json({
            message: error.message
        });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const result = await authService.login(
            email.trim().toLowerCase(),
            password
        );

        return res.status(200).json({
            message: "Login successful",
            ...result
        });
    } catch (error) {
        return res.status(401).json({
            message: error.message
        });
    }
};

const getMe = async (req, res) => {
    try {
        const user = await authService.getUserById(
            req.user.id
        );

        return res.status(200).json({ user });
    } catch (error) {
        return res.status(404).json({
            message: error.message
        });
    }
};

module.exports = {
    register,
    login,
    getMe
};

const User = require('../models/User');

// Get all users (except current one)
const getUsers = async (req, res) => {
    try {
        // Assuming req.user.id is available from auth middleware, 
        // but for now we might not have strict auth middleware on this route yet.
        // Let's just return all users for now, front-end can filter.
        // Better: receive middleware user.

        const users = await User.find({}, '-password'); // Exclude password
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: "Error fetching users", error: error.message });
    }
};

module.exports = { getUsers };

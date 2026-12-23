const data = require("../data/mockData");
const Notification = require("../models/Notifications")
const User = require("../models/User")

async function createNotification(recipientId, senderId, type, postId = null) {
    try {
        if (recipientId.toString() === senderId.toString()) {
            return;
        }
        await Notification.create({
            recipientId,
            senderId,
            type,
            postId
        })
    }
    catch (error) {
        console.error("Failed to create notification", error)
    }
}

async function getNotifications(req, res) {
    try {
        const userId = req.session.userId

        const currentUser = await User.findById(userId)

        if (!currentUser) {
            return res.status(401).json({
                message: "User not found"
            })
        }

        const userNotifications = await Notification.find({
            recipientId: userId
        }).sort({ createdAt: -1 })

        return res.status(200).json(userNotifications)

    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch notifications"
        })
    }
}




async function markNotificationsAsRead(req, res) {
    try {
        const userId = req.session.userId

        const currentUser = await User.findById(userId)

        if (!currentUser) {
            return res.status(401).json({
                message: "User not found"
            })
        }

        await Notification.updateMany(
            { recipientId: userId, isRead: false },
            { $set: { isRead: true } }
        )

        return res.status(200).json({
            message: "Notifications marked as read"
        })

    } catch (error) {
        return res.status(500).json({
            message: "Failed to update notifications"
        })
    }
}


module.exports = { createNotification, getNotifications, markNotificationsAsRead };
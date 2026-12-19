const data = require("../data/mockData");

function createNotification(recipientId, senderId, type, postId = null) {
    if (recipientId === senderId) {
        return;
    }
    const newNotifications = {
        id: Date.now(),
        recipientId: recipientId,
        senderId: senderId,
        type: type,
        postId: postId,
        isRead: false,
        createdAt: new Date()
    }
    data.notifications.unshift(newNotifications)
}


function getNotifications(req, res) {
    const userId = req.session.userId;

    const currentUser = data.users.find(function (item) {
        return item.id === userId;
    });

    if (!currentUser) {
        return res.status(401).json({
            message: "User not found"
        });
    }

    const userNotifications = data.notifications.filter(function (item) {
        return item.recipientId === userId;
    });

    return res.status(200).json(userNotifications);
}




function markNotificationsAsRead(req, res) {
    const userId = req.session.userId;

    const currentUser = data.users.find(function (item) {
        return item.id === userId;
    });

    if (!currentUser) {
        return res.status(401).json({
            message: "User not found"
        });
    }

    data.notifications.forEach(function (item) {
        if (item.recipientId === userId) {
            item.isRead = true;
        }
    });

    return res.status(200).json({
        message: "Notifications marked as read"
    });
}


module.exports = { createNotification ,getNotifications,markNotificationsAsRead};
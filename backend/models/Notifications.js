const mongoose = require("mongoose")

const notificationSchema = new mongoose.Schema({
    recipientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    postId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post",
        default: null
    },
    type: {
        type: String,
        required: true,
        enum: ["like", "repost", "reply", "follow", "ai"]
    },
    isRead: {
        type: Boolean,
        default: false
    }
}, { timestamps: true })
const Notification = mongoose.model("Notification", notificationSchema)
module.exports = Notification
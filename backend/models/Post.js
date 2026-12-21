const mongoose = require("mongoose")

const postSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    text: {
        type: String,
        required: true,
        trim: true,
        maxlength: 280
    },
    views: {
        type: Number,
        default: 0,
        min: 0
    },
    likedBy: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],
    repostedBy: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],
    bookmarks: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],
    parentPostId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post",
        default: null
    },
    repostOf: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post",
        default: null
    },
    hashtags: [String],
    mentions: [String],
}, { timestamps: true })


const Post = mongoose.model("Post", postSchema)

module.exports = Post
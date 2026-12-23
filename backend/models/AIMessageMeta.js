const mongoose = require("mongoose")

const AIMessageMetaSchema = new mongoose.Schema({
    postId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post",
        required: true
    },
    modelUsed: {
        type: String,
        required: true
    },
    tokens: {
        type: Number,
        default: 0,
        min: 0
    },
    latency: {
        type: Number,
        default: 0,
        min: 0
    }
}, { timestamps: true })
const AIMessageMeta = mongoose.model("AIMessageMeta", AIMessageMetaSchema)

module.exports = AIMessageMeta
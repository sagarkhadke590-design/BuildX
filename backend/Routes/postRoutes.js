const express = require("express");
const router = express.Router();
const mongoose = require("mongoose")

const {
    getAllPosts,
    getPostById,
    createPost,
    deletePost,
    toggleLike,
    toggleRepost,
    toggleBookmark,
    createReply,
    incrementViews
} = require("../controller/postController");

router.param("id", function (req, res, next, id) {
    if (!mongoose.isObjectIdOrHexString(id)) {
        return res.status(400).json({
            message: "Invalid post ID"
        })
    }

    next()
})


router.get("/", getAllPosts);
router.get("/feed", getAllPosts)
router.get("/:id", getPostById);
router.post("/", createPost);
router.delete("/:id", deletePost);
router.post("/:id/like", toggleLike);
router.post("/:id/repost", toggleRepost);
router.post("/:id/bookmark", toggleBookmark);
router.post("/:id/replies", createReply);
router.post("/:id/reply", createReply);
router.post("/:id/view", incrementViews);


module.exports = router;
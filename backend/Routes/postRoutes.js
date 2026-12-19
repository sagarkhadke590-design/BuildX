const express = require("express");
const router = express.Router();

const {
    getAllPosts,
    getPostById,
    createPost,
    deletePost,
    toggleLike,
    toggleRepost,
    toggleBookmark,
    createReply
} = require("../controller/postController");

router.get("/", getAllPosts);
router.get("/:id", getPostById);
router.post("/", createPost);
router.delete("/:id", deletePost);
router.post("/:id/like", toggleLike);
router.post("/:id/repost", toggleRepost);
router.post("/:id/bookmark", toggleBookmark);
router.post("/:id/replies", createReply);


module.exports = router;
// const data = require("../data/mockData");
const mongoose = require("mongoose")
const Post = require("../models/Post")
const User = require("../models/User")
const { createNotification } = require("./notificationsController");


//post format krne ke liyee 
function formatPost(post) {
    return {
        id: post.id,
        userId: post.userId?.id || null,
        name: post.userId?.name || "Deleted User",
        username: post.userId?.username || "deleted_user",
        text: post.text,
        views: post.views,
        likes: post.likedBy.length,
        likedBy: post.likedBy,
        reposts: post.repostedBy.length,
        repostedby: post.repostedBy,
        createdAt: post.createdAt,
        replies: []
    }
}
async function getReplies(postId) {
    const replies = await Post.find({
        parentPostId: postId
    })
        .populate("userId", "name username handle")
        .sort({ createdAt: 1 })

    return replies.map(formatPost)
}
async function getAllPosts(req, res) {
    try {
        const tab = req.query.tab

        const filter = {
            parentPostId: null
        }

        if (tab === "following") {
            const currentUser = await User.findById(req.session.userId)

            if (!currentUser) {
                return res.status(401).json({
                    message: "Please login first"
                })
            }

            filter.userId = {
                $in: currentUser.following
            }
        }

        const posts = await Post.find(filter)
            .populate("userId", "name username handle")
            .sort({ createdAt: -1 })
        const formattedPosts = posts.map(formatPost)

        const replies = await Post.find({
            parentPostId: { $in: posts.map(post => post._id) }
        })
            .populate("userId", "name username handle")
            .sort({ createdAt: 1 })

        for (const post of formattedPosts) {
            post.replies = replies
                .filter(function (reply) {
                    return reply.parentPostId.toString() === post.id
                })
                .map(formatPost)
        }



        return res.status(200).json(formattedPosts)
    }
    catch (error) {
        return res.status(500).json({
            message: "Failed to fetch posta"
        })
    }
}


async function getPostById(req, res) {
    try {
        const postID = req.params.id

        const post = await Post.findById(postID).populate("userId", "name username handle")

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }
        else {
            const formattedPost = formatPost(post)

            formattedPost.replies = await getReplies(post.id)

            return res.status(200).json(formattedPost)
        }
    }
    catch (error) {
        return res.status(500).json({
            message: "Failed to fetch post"
        })
    }
}

async function incrementViews(req, res) {
    try {
        const postID = req.params.id

        const post = await Post.findByIdAndUpdate(
            postID,
            { $inc: { views: 1 } },
            { returnDocument: "after" }
        ).populate("userId", "name username handle")

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            })
        }

        const formattedPost = formatPost(post)

        formattedPost.replies = await getReplies(post.id)

        return res.status(200).json(formattedPost)

    } catch (error) {
        return res.status(500).json({
            message: "Failed to update views"
        })
    }
}



async function createPost(req, res) {
    try {
        // to check who made these post 
        const userId = req.session.userId;

        const currentUser = await User.findById(userId)

        if (!currentUser) {
            return res.status(401).json({
                message: "Please login first"
            });
        }

        const username = currentUser.username;



        const text = req.body?.text;
        if (
            typeof text !== "string" ||
            typeof username !== "string" ||
            text.trim().length === 0 ||
            username.trim().length === 0 ||
            text.length > 280
        ) {
            return res.status(400).json({
                message: "Invalid post data"
            });
        }


        const newPost = await Post.create({
            userId: currentUser.id,
            text: text.trim()
        })
        await newPost.populate("userId", "name username handle")

        return res.status(201).json(formatPost(newPost))
    }
    catch {
        return res.status(500).json({
            message: "Failed to update post"
        })
    }
}


async function deletePost(req, res) {
    try {
        const userId = req.session.userId;

        if (!userId) {
            return res.status(401).json({
                message: "Please login first"
            });
        }

        const postId = req.params.id;

        let post = await Post.findById(postId)

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        if (post.userId.toString() !== userId.toString()) {
            return res.status(403).json({
                message: "You cannot delete this post"
            });
        }

        await Post.findByIdAndDelete(postId)

        await User.updateMany(
            {},
            { $pull: { bookmarks: postId } }
        )
        res.status(200).json(post);
    } catch {
        return res.status(500).json({
            message: "Failed to delete post"
        })
    }
}

async function toggleLike(req, res) {
    try {
        const userId = req.session.userId;
        const postId = req.params.id;

        const postLikeByUser = await User.findById(userId)

        const currentpost = await Post.findById(postId)

        if (!postLikeByUser) {
            return res.status(401).json({
                message: "User is missing "
            })
        }
        if (!currentpost) {
            return res.status(404).json({
                message: "Post is missing "
            })
        }
        const isLiked = currentpost.likedBy.some(function (id) {
            return id.toString() === userId.toString()
        })
        let updatedPost;
        if (isLiked) {
            updatedPost = await Post.findByIdAndUpdate(
                postId,
                { $pull: { likedBy: userId } },
                { returnDocument: "after" }
            )
        }
        else {
            updatedPost = await Post.findByIdAndUpdate(
                postId,
                { $addToSet: { likedBy: userId } },
                { returnDocument: "after" }
            )
            await createNotification(
                currentpost.userId.toString(),
                userId,
                "like",
                postId
            )
        };

        return res.status(200).json({
            isLiked: !isLiked,
            likes: updatedPost.likedBy.length
        })
    }

    catch {
        return res.status(500).json({
            message: "Failed to like post"
        })

    }
}


async function toggleRepost(req, res) {
    try {
        const userId = req.session.userId;
        const postId = req.params.id;

        const postRepostByUser = await User.findById(userId)

        const currentpost = await Post.findById(postId)
        if (!postRepostByUser) {
            return res.status(401).json({
                message: "User is missing "
            })
        }
        if (!currentpost) {
            return res.status(404).json({
                message: "Post is missing "
            })
        }
        const isRepost = currentpost.repostedBy.some(function (id) {
            return id.toString() === userId.toString()
        })
        let updatedPost
        if (isRepost) {
            updatedPost = await Post.findByIdAndUpdate(
                postId,
                { $pull: { repostedBy: userId } },
                { returnDocument: "after" }
            )
        }

        else {
            updatedPost = await Post.findByIdAndUpdate(
                postId,
                { $addToSet: { repostedBy: userId } },
                { returnDocument: "after" }
            )
            await createNotification(
                currentpost.userId.toString(),
                userId,
                "repost",
                postId
            )
        }
        return res.status(200).json({
            isRepost: !isRepost,
            reposts: updatedPost.repostedBy.length
        })

    }
    catch {
        return res.status(500).json({
            message: "Failed to repost post"
        })

    }
}


async function toggleBookmark(req, res) {
    try {
        const userId = req.session.userId
        const postId = req.params.id;

        const postBookmarkBy = await User.findById(userId)

        const currentpost = await Post.findById(postId)

        if (!postBookmarkBy) {
            return res.status(401).json({
                message: "User is missing "
            })
        }
        if (!currentpost) {
            return res.status(404).json({
                message: "Post is missing "
            })
        }
        const isbookmarked = postBookmarkBy.bookmarks.some(function (id) {
            return id.toString() === currentpost.id
        })

        if (isbookmarked) {
            await User.findByIdAndUpdate(userId, {
                $pull: { bookmarks: postId }
            })
        }
        else {
            await User.findByIdAndUpdate(userId, {
                $addToSet: { bookmarks: postId }
            })
        }
        return res.status(200).json({
            isbookmarked: !isbookmarked,
        });
    }
    catch {
        return res.status(500).json({
            message: "Failed to bookmark post"
        })

    }
}


async function createReply(req, res) {
    try {
        const userId = req.session.userId
        const postId = req.params.id;
        const replytext = req.body?.replytext

        const postRepliedByUser = await User.findById(userId)

        const currentpost = await Post.findById(postId)
        if (!postRepliedByUser) {
            return res.status(401).json({
                message: "User is missing "
            })
        }
        if (!currentpost) {
            return res.status(404).json({
                message: "Post is missing "
            })
        }
        if (
            typeof replytext !== "string" ||
            replytext.trim().length === 0 ||
            replytext.length > 280) {
            return res.status(400).json({
                message: "Invalid reply text"
            });
        }
        const newReply = await Post.create({
            userId: userId,
            text: replytext.trim(),
            parentPostId: postId
        })

        await newReply.populate("userId", "name username handle")

        await createNotification(
            currentpost.userId.toString(),
            userId,
            "reply",
            postId
        )

        return res.status(201).json(formatPost(newReply))

    } catch {
        return res.status(500).json({
            message: "Failed to create reply"
        })

    }
}

module.exports = {
    formatPost,
    getAllPosts,
    getPostById,
    createPost,
    deletePost,
    toggleLike,
    toggleRepost,
    toggleBookmark,
    createReply,
    incrementViews
}


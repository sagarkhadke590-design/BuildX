const data = require("../data/mockData");
const { createNotification } = require("./notificationsController");

function getAllPosts(req, res) {
    res.json(data.posts);
}


function getPostById(req, res) {
    const postID = Number(req.params.id)

    const post = data.posts.find(function (item) {
        return item.id === postID
    })
    if (!post) {
        return res.status(404).json({
            message: "Post not found"
        });
    }
    else {
        res.json(post)
    }
}

function incrementViews(req, res) {
    const postID = Number(req.params.id)
    const post = data.posts.find(function (item) {
        return item.id === postID
    })
   if (!post) {
        return res.status(404).json({
            message: "Post not found"
        });
   }
   post.views++
   res.status(200).json(post)
}



function createPost(req, res) {

    // to check who made these post 
    const userId = req.session.userId;

    const currentUser = data.users.find(function (item) {
        return item.id === userId;
    });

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


    let newPost = {
        id: Date.now(),
        username: username,
        userId: currentUser.id,
        views: 0,
        text: text.trim(),
        likes: 0,
        likedBy: [],
        reposts: 0,
        replies: [],
        repostedby: [],
        createdAt: new Date()
    }
    data.posts.unshift(newPost);
    res.status(201).json(newPost);
}


function deletePost(req, res) {

    const userId = req.session.userId;

    if (!userId) {
        return res.status(401).json({
            message: "Please login first"
        });
    }

    const postId = Number(req.params.id);

    let post = data.posts.find(function (item) {
        return item.id === postId
    })
    if (!post) {
        return res.status(404).json({
            message: "Post not found"
        });
    }

    if (post.userId !== userId) {
        return res.status(403).json({
            message: "You cannot delete this post"
        });
    }
    data.posts = data.posts.filter(function (item) {
        return item.id !== postId
    })

    data.users.forEach(function (user) {
        user.bookmarks = user.bookmarks.filter(function (id) {
            return id !== postId;
        });
    });
    res.status(200).json(post);
}

function toggleLike(req, res) {
    const userId = req.session.userId;
    const postId = Number(req.params.id);

    const postLikeByUser = data.users.find(function (item) {
        return userId === item.id
    })

    const currentpost = data.posts.find(function (item) {
        return postId === item.id
    })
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
    const isLiked = currentpost.likedBy.includes(userId);

    if (isLiked) {
        currentpost.likedBy = currentpost.likedBy.filter(function (item) {
            return userId !== item;
        })
    }
    else {
        currentpost.likedBy.push(userId)
        const postOwner = data.users.find(function (item) {
            return item.id === currentpost.userId;
        });

        if (postOwner) {
            createNotification(postOwner.id, userId, "like", postId);
        }
    }
    currentpost.likes = currentpost.likedBy.length;
    return res.status(200).json({
        isLiked: !isLiked,
        likes: currentpost.likes
    });

}


function toggleRepost(req, res) {
    const userId = req.session.userId;
    const postId = Number(req.params.id);

    const postRepostByUser = data.users.find(function (item) {
        return userId === item.id
    })

    const currentpost = data.posts.find(function (item) {
        return postId === item.id
    })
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
    const isRepost = currentpost.repostedby.includes(userId);

    if (isRepost) {
        currentpost.repostedby = currentpost.repostedby.filter(function (item) {
            return userId !== item;
        })
    }
    else {
        currentpost.repostedby.push(userId)
        const postOwner = data.users.find(function (item) {
            return item.id === currentpost.userId;
        });

        if (postOwner) {
            createNotification(postOwner.id, userId, "repost", postId);
        }
    }
    currentpost.reposts = currentpost.repostedby.length;
    return res.status(200).json({
        isRepost: !isRepost,
        reposts: currentpost.reposts
    });
}


function toggleBookmark(req, res) {
    const userId = req.session.userId
    const postId = Number(req.params.id);

    const postBookmarkBy = data.users.find(function (item) {
        return userId === item.id
    })

    const currentpost = data.posts.find(function (item) {
        return postId === item.id
    })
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
    const isbookmarked = postBookmarkBy.bookmarks.includes(postId)

    if (isbookmarked) {
        postBookmarkBy.bookmarks = postBookmarkBy.bookmarks.filter(function (item) {
            return postId !== item;
        })
    }
    else {
        postBookmarkBy.bookmarks.push(postId)
    }
    return res.status(200).json({
        isbookmarked: !isbookmarked,
    });
}


function createReply(req, res) {
    const userId = req.session.userId
    const postId = Number(req.params.id);
    const replytext = req.body?.replytext

    const postRepliedByUser = data.users.find(function (item) {
        return userId === item.id
    })

    const currentpost = data.posts.find(function (item) {
        return postId === item.id
    })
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
    const newReply = {
        id: Date.now(),
        userId: userId,
        username: postRepliedByUser.username,
        name: postRepliedByUser.name,
        text: replytext.trim(),
        createdAt: new Date()
    }
    currentpost.replies.push(newReply)
    const postOwner = data.users.find(function (item) {
        return item.id === currentpost.userId;
    });

    if (postOwner) {
        createNotification(postOwner.id, userId, "reply", postId);
    }

    return res.status(201).json(newReply)

}

module.exports = {
    getAllPosts,
    getPostById,
    createPost,
    deletePost,
    toggleLike,
    toggleRepost,
    toggleBookmark,
    createReply,
    incrementViews
};


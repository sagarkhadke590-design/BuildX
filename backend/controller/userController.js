const { users } = require("../data/mockData");
const { createNotification } = require("./notificationsController");

function getAllUsers(req, res) {
    const publicUsers = users.map(function (user) {
        const { passwordHash, bookmarks, ...publicUser } = user;
        return publicUser;
    });

    res.json(publicUsers);
}
function getUserByHandle(req, res) {
    const username = req.params.handle

    const user = users.find(function (item) {
        return item.username === username
    })
    if (!user) {
        return res.status(404).json({
            message: "user not found"
        });
    }
    const { passwordHash, bookmarks,...publicUser } = user;
    res.json(publicUser);
}

function updateOnboarding(req, res) {
    const userId = req.session.userId
    const { name, username, bio } = req.body || {};

    const currentuser = users.find(function (item) {
        return userId === item.id
    })
    if (!currentuser) {
        return res.status(401).json({
            message: "User is missing "
        })
    }

    if ((bio !== undefined && typeof bio !== "string") || typeof username !== "string" ||
        typeof name !== "string" ||
        username.trim().length === 0 ||
        name.trim().length === 0) {
        return res.status(400).json({
            message: "Invalid"
        })
    }
    const userExist = users.find(function (item) {
        return username.trim() === item.username && item.id !== userId;
    })
    if (userExist) {
        return res.status(409).json({
            message: "Username already exists"
        });

    }
    currentuser.name = name.trim();
    currentuser.username = username.trim()
    currentuser.bio = bio;
    const { passwordHash, ...publicUser } = currentuser;
    res.json(publicUser);
}


function updateProfile(req, res) {
    const userId = req.session.userId
    const { name, bio } = req.body || {};

    const currentuser = users.find(function (item) {
        return userId === item.id
    })
    if (!currentuser) {
        return res.status(401).json({
            message: "User is missing "
        })
    }
    if ((bio !== undefined && typeof bio !== "string") ||
        typeof name !== "string" ||
        name.trim().length === 0) {
        return res.status(400).json({
            message: "Invalid"
        })
    }
    if (name !== undefined) {
        currentuser.name = name.trim()
    }
    if (bio !== undefined) {
        currentuser.bio = bio.trim();
    }
    const { passwordHash, ...publicUser } = currentuser;
    return res.status(200).json(publicUser);

}

function toggleFollow(req, res) {
    const currentUserId = req.session.userId
    const targetUserId = Number(req.params.id);

    const currentuser = users.find(function (item) {
        return currentUserId === item.id
    })
    const targetUser = users.find(function (item) {
        return targetUserId === item.id
    })

    if (!currentuser) {
        return res.status(401).json({
            message: "User is missing "
        })
    }
    if (!targetUser) {
        return res.status(404).json({
            message: "User is missing "
        })
    }
    if (currentUserId === targetUserId) {
        return res.status(400).json({
            message: "Can't follow yourself "
        })
    }
    const isFollowing = currentuser.following.includes(targetUserId);

    if (isFollowing) {
        currentuser.following = currentuser.following.filter(function (id) {
            return id !== targetUserId;
        });

        targetUser.followers = targetUser.followers.filter(function (id) {
            return id !== currentUserId;
        });
    } else {
        currentuser.following.push(targetUserId)
        targetUser.followers.push(currentUserId)
        createNotification(targetUserId, currentUserId, "follow");
    }
    return res.status(200).json({
        isFollowing: !isFollowing,
        followersCount: targetUser.followers.length
    });
}

module.exports = { getAllUsers, getUserByHandle, updateOnboarding, updateProfile, toggleFollow }
// const { users } = require("../data/mockData");
const mongoose = require("mongoose")
const User = require("../models/User")
const { createNotification } = require("./notificationsController");

async function getAllUsers(req, res) {
    try {
        const users = await User.find().select("-passwordHash -bookmarks")

        const publicUsers = users.map(function (user) {
            return user.toObject({ virtuals: true })
        })

        return res.status(200).json(publicUsers)

    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch users"
        })
    }
}
async function getUserByHandle(req, res) {
    try {
        const handle = req.params.handle.toLowerCase()

        const user = await User.findOne({ handle })
            .select("-passwordHash -bookmarks")

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            })
        }

        return res.status(200).json(
            user.toObject({ virtuals: true })
        )

    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch profile"
        })
    }
}

async function updateOnboarding(req, res) {
    const userId = req.session.userId
    const { name, username, bio } = req.body || {}

    if (!userId) {
        return res.status(401).json({
            message: "Please log in"
        })
    }

    if (typeof name !== "string" ||
        typeof username !== "string" ||
        name.trim().length === 0 ||
        username.trim().length === 0 ||
        (bio !== undefined && typeof bio !== "string")) {

        return res.status(400).json({
            message: "Invalid details"
        })
    }

    try {
        const currentUser = await User.findById(userId)

        if (!currentUser) {
            return res.status(401).json({
                message: "User not found"
            })
        }

        currentUser.name = name.trim()
        currentUser.handle = username.trim().toLowerCase()
        currentUser.bio = bio?.trim() || ""
        currentUser.onboarded = true

        await currentUser.save()

        const { passwordHash, ...publicUser } =
            currentUser.toObject({
                virtuals: true
            })

        return res.status(200).json(publicUser)

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Handle already exists"
            })
        }

        return res.status(500).json({
            message: "Onboarding failed"
        })
    }
}


async function updateProfile(req, res) {
    const userId = req.session.userId
    const { name, bio } = req.body || {}

    if (!userId) {
        return res.status(401).json({
            message: "Please log in"
        })
    }

    if (typeof name !== "string" ||
        name.trim().length === 0 ||
        (bio !== undefined && typeof bio !== "string")) {

        return res.status(400).json({
            message: "Invalid profile details"
        })
    }

    try {
        const currentUser = await User.findById(userId)

        if (!currentUser) {
            return res.status(401).json({
                message: "User not found"
            })
        }

        currentUser.name = name.trim()

        if (bio !== undefined) {
            currentUser.bio = bio.trim()
        }

        await currentUser.save()

        const { passwordHash, ...publicUser } =
            currentUser.toObject({
                virtuals: true
            })

        return res.status(200).json(publicUser)

    } catch (error) {
        return res.status(500).json({
            message: "Profile update failed"
        })
    }
}

async function toggleFollow(req, res) {
    try {
        const currentUserId = req.session.userId
        const targetUserId = req.params.id;
        if (!currentUserId) {
            return res.status(401).json({
                message: "Please login first"
            })
        }
        if (!mongoose.isObjectIdOrHexString(targetUserId)) {
            return res.status(400).json({
                message: "Invalid user ID"
            })
        }
        const currentuser = await User.findById(currentUserId)
        const targetUser = await User.findById(targetUserId)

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
        // yeah mtlb koi khud ko hi follow na krlee
        if (currentuser.id === targetUser.id) {
            return res.status(400).json({
                message: "Can't follow yourself"
            })
        }
        const isFollowing = currentuser.following.some(function (id) {
            return id.toString() === targetUser.id
        })

        let updatedTargetUser;
        if (isFollowing) {
            await User.findByIdAndUpdate(currentUserId, {
                $pull: { following: targetUserId }
            })

            updatedTargetUser = await User.findByIdAndUpdate(
                targetUserId,
                { $pull: { followers: currentUserId } },
                { returnDocument: "after" }
            )
        } else {
            await User.findByIdAndUpdate(currentUserId, {
                $addToSet: { following: targetUserId }
            })

            updatedTargetUser = await User.findByIdAndUpdate(
                targetUserId,
                { $addToSet: { followers: currentUserId } },
                { returnDocument: "after" }
            )
            await createNotification(targetUserId, currentUserId, "follow")
        }

        return res.status(200).json({
            isFollowing: !isFollowing,
            followersCount: updatedTargetUser.followers.length
        });
    } catch (error) {
        return res.status(500).json({
            message: "Follow operation failed"
        })
    }
}


module.exports = { getAllUsers, getUserByHandle, updateOnboarding, updateProfile, toggleFollow }
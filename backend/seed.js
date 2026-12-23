const mongoose = require("mongoose")
const bcrypt = require("bcryptjs")
const path = require("path")

require("dotenv").config({
    path: path.join(__dirname, ".env")
})

const connectDB = require("./config/db")
const User = require("./models/User")
const Post = require("./models/Post")
const Notification = require("./models/Notifications")

const sampleUsers = [
    {
        name: "Aman Sharma",
        username: "demo_aman",
        handle: "demo_aman",
        bio: "Learning web development at IITG"
    },
    {
        name: "Rahul Verma",
        username: "demo_rahul",
        handle: "demo_rahul",
        bio: "Competitive programming enthusiast"
    }
]
async function seedDatabase() {
    try {
        await connectDB()
        const passwordHash = await bcrypt.hash("BuildX@123", 12)

        for (const user of sampleUsers) {
            const existingUser = await User.findOne({
                $or: [
                    { username: user.username },
                    { handle: user.handle }
                ]
            })

            if (existingUser) {
                continue
            }

            await User.create({
                ...user,
                passwordHash,
                onboarded: true
            })
        }

        console.log("Sample users created")
        const aman = await User.findOne({ username: "demo_aman" })
        const rahul = await User.findOne({ username: "demo_rahul" })

        if (!aman || !rahul) {
            throw new Error("Sample users not found")
        }
        const samplePosts = [
            {
                userId: aman._id,
                text: "Started learning MongoDB today! #Coding #MongoDB"
            },
            {
                userId: rahul._id,
                text: "Another beautiful day at IIT Guwahati #IITG"
            }
        ]
        for (const post of samplePosts) {
            const existingPost = await Post.findOne({
                userId: post.userId,
                text: post.text,
                parentPostId: null
            })

            if (existingPost) {
                continue
            }

            await Post.create(post)
        }

        console.log("Sample posts created")
    } catch (error) {
        console.error("Seeding failed", error)
    } finally {
        await mongoose.disconnect()
    }
}

seedDatabase()

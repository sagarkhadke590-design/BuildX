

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


// these is for sample users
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
    },
    {
        name: "Priya Singh",
        username: "priya_tech",
        handle: "priya_tech",
        bio: "Exploring AI and web development"
    },
    {
        name: "IITG Campus",
        username: "iitg_campus",
        handle: "iitg_campus",
        bio: "Campus stories and student updates"
    },
    {
        name: "Grok",
        username: "grok",
        handle: "grok",
        bio: "AI assistant by xAI"
    },
    {
        name: "Gemini",
        username: "gemini",
        handle: "gemini",
        bio: "AI assistant by Google"
    },
    {
        name: "Groq",
        username: "groq",
        handle: "groq",
        bio: "Fast AI inference platform"
    },
    {
        name: "OpenRouter",
        username: "openrouter",
        handle: "openrouter",
        bio: "Connecting multiple AI models"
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
        const priya = await User.findOne({ username: "priya_tech" })
        const campus = await User.findOne({ username: "iitg_campus" })
        if (!aman || !rahul || !priya || !campus) {
            throw new Error("Sample users not found")
        }
        // these are sample posts
        const samplePosts = [
            {
                userId: aman._id,
                text: "Started learning MongoDB today! #Coding #MongoDB"
            },
            {
                userId: rahul._id,
                text: "Another beautiful day at IIT Guwahati #IITG"
            },
            {
                userId: priya._id,
                text: "Built my first REST API using Express today! #WebDev"
            },
            {
                userId: campus._id,
                text: "Nothing beats an evening walk around campus. #IITG"
            },
            {
                userId: rahul._id,
                text: "Finally solved a dynamic programming problem without hints. #DSA"
            },
            {
                userId: aman._id,
                text: "Understanding async and await was easier than I expected. #JavaScript"
            },
            {
                userId: priya._id,
                text: "Anyone interested in building a hackathon project? #Coding #IITG"
            },
            {
                userId: campus._id,
                text: "What is your favourite spot on campus? #CampusLife"
            },
            {
                userId: rahul._id,
                text: "Thanks @demo_aman for explaining MongoDB references! #MongoDB"
            },
            {
                userId: aman._id,
                text: "Working on a text-based social media application. #BuildX"
            },
            {
                userId: priya._id,
                text: "Reading about how large language models work. #AI"
            },
            {
                userId: campus._id,
                text: "Library, coffee and assignment deadlines. #StudentLife"
            },
            {
                userId: rahul._id,
                text: "Today's target is five graph problems. #DSA #Coding"
            },
            {
                userId: aman._id,
                text: "Git branching saved my project today! #GitHub"
            },
            {
                userId: priya._id,
                text: "CSS Flexbox makes responsive layouts so much easier. #WebDev"
            },
            {
                userId: campus._id,
                text: "Who is joining the weekend badminton match? #IITG #Sports"
            },
            {
                userId: rahul._id,
                text: "Hey @priya_tech, let's participate in the next hackathon!"
            },
            {
                userId: aman._id,
                text: "My first full-stack project is almost ready. #BuildX #JavaScript"
            },
            {
                userId: priya._id,
                text: "Learning about database indexing and query performance. #MongoDB"
            },
            {
                userId: campus._id,
                text: "Good luck to everyone working on Coding Club tasks! #IITG #Coding"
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
        const firstPost = await Post.findOne({
            userId: aman._id,
            text: samplePosts[0].text
        })

        if (firstPost) {
            await Post.findByIdAndUpdate(firstPost._id, {
                $addToSet: {
                    likedBy: { $each: [rahul._id, priya._id] },
                    repostedBy: rahul._id
                },
                $max: { views: 25 }
            })
            const existingReply = await Post.findOne({
                parentPostId: firstPost._id,
                userId: rahul._id,
                text: "Great work Aman! Keep learning."
            })

            if (!existingReply) {
                await Post.create({
                    userId: rahul._id,
                    parentPostId: firstPost._id,
                    text: "Great work Aman! Keep learning."
                })
            }
        }
        await User.findByIdAndUpdate(aman._id, {
            $addToSet: {
                following: { $each: [rahul._id, priya._id] }
            }
        })

        await User.updateMany(
            { _id: { $in: [rahul._id, priya._id] } },
            { $addToSet: { followers: aman._id } }
        )
        console.log("Database seeded successfully")
    } catch (error) {
        console.error("Seeding failed", error)
    } finally {
        await mongoose.disconnect()
    }
}

seedDatabase()
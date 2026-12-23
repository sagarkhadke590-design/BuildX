// const data = require("../data/mockData");
const User = require("../models/User")
const Post = require("../models/Post")
const { formatPost } = require("./postController")
async function search(req, res) {
    try {
        const query = req.query.q;
        if (typeof query !== "string" || query.trim().length === 0) {
            return res.status(400).json({
                message: "Invalid query"
            })
        }
        const searchText = RegExp.escape(query.trim()) // regexp is for spacial charcter 

        const publicUsers = await User.find({
            // $or ilsoye use krte he ki alag alag condtion krr skhe
            $or: [
                { username: { $regex: searchText, $options: "i" } },
                { name: { $regex: searchText, $options: "i" } },
                { handle: { $regex: searchText, $options: "i" } }
            ]
        }).select("-passwordHash -bookmarks")


        const searchedPosts = await Post.find({
            text: { $regex: searchText, $options: "i" },
            parentPostId: null
        })
            .populate("userId", "name username handle")
            .sort({ createdAt: -1 })

        return res.status(200).json({
            users: publicUsers.map(function (user) {
                return user.toObject({ virtuals: true })
            }),
            posts: searchedPosts.map(formatPost)
        });
    } catch (error) {
        return res.status(500).json({
            message: "Search failed"
        })
    }
}


async function getTrends(req, res) {
    try {
        const posts = await Post.find().select("text")
        const hashtagCounts = {};
        posts.forEach(function (item) {
            const hashtags = item.text.match(/#\w+/g) || []; // these is regex regular expression
            hashtags.forEach(function (tag) {                //# se hone chiaye
                const key = tag.toLowerCase();               //\w english letters number underscore
                if (hashtagCounts[key]) {
                    hashtagCounts[key]++;
                } else {
                    hashtagCounts[key] = 1;
                }

            });
        });
        const trends = Object.entries(hashtagCounts);
        trends.sort(function (a, b) {
            return b[1] - a[1];
        });
        return res.status(200).json(trends.slice(0, 5));

    }
    catch (error) {
        return res.status(500).json({
            message: "Failed to fetch trends"
        })
    }
}
module.exports = { search, getTrends };
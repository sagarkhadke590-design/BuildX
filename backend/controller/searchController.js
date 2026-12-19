const data = require("../data/mockData");

function search(req, res) {
    const query = req.query.q;

    if (typeof query !== "string" ||
        query.trim().length === 0) {
        return res.status(400).json({
            message: "invalid query "
        })
    }
    const searchText = query.trim().toLowerCase();

    const searchedUsers = data.users.filter(function (item) {
        return item.username.toLowerCase().includes(searchText) ||
            item.name.toLowerCase().includes(searchText);
    })
    const publicUsers = searchedUsers.map(function (item) {
        const { passwordHash, bookmarks, ...publicUsers } = item
        return publicUsers;
    })


    const searchedPosts = data.posts.filter(function (item) {
        return item.text.toLowerCase().includes(searchText)
    });

    return res.status(200).json({
        users: publicUsers,
        posts: searchedPosts
    });
}

function getTrends(req, res) {
    const hashtagCounts = {};
    data.posts.forEach(function (item) {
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

module.exports = { search, getTrends };
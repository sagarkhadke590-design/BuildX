let users = [{
    id: 1,
    name: "Sagar Khadke",
    username: "sagar_khadke_77",
    bio: "",
    followers: [],
    following: [],
    bookmarks: [],
    createdAt: new Date()
},
{
    id: 2,
    name: "Aman",
    username: "aman",
    bio: "",
    followers: [],
    following: [],
    bookmarks: [],
    createdAt: new Date()
}]
let posts = [{
    id: 1,
    name:"sagar khadke",
    username: "sagar_khadke_77",
    userId: 1,
    views: 0,
    text: "hey hello #buildx #coding",
    likes: 0,
    likedBy: [],
    reposts: 0,
    repostedby: [],
    replies: [],
    createdAt:new Date()
},
{
    id: 2,
    name:"aman",
    username: "aman",
    userId: 2,
    views: 0,
    text: "kalau hello #kalua #coding",
    likes: 0,
    likedBy: [],
    reposts: 0,
    repostedby: [],
    replies: [],
    createdAt:new Date()
}
]


let notifications = [];

module.exports = { users, posts, notifications };
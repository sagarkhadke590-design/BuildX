// some important Global varibles
let currentUsername = "";
const maxCharacters = 280;
let currenPage = "home";
let following = []


// some important id
const postInput = document.getElementById("post-input");
const charCount = document.getElementById("char-count");
const submitPost = document.getElementById("submit-post")
const homeSection = document.getElementById("home-page")

// these for profile button of side bar
const profileSection = document.getElementById("profile-page")
const profileLink = document.getElementById("profile-link")
const backBtn = document.getElementById("back-btn")
const profileFeed = document.getElementById("profile-feed")
const profilePostsTab = document.getElementById("profile-posts-tab")
const profileLikeTab = document.getElementById("profile-likes-tab")
const profileReplyTab = document.getElementById("profile-replies-tab")
// to edit profile
const editProfileBtn = document.getElementById("edit-profile-btn")
const editProfileSection = document.getElementById("edit-profile-section")
const editName = document.getElementById("edit-name")
const editBio = document.getElementById("edit-bio")
const saveProfileBtn = document.getElementById("save-profile-btn")
const cancelBtn = document.getElementById("cancel-profile-btn")
const profileFollowBtn = document.getElementById("profile-follow-btn")

// these for explore section of sidebar
const exploreLink = document.getElementById("explore-link")
const exploreSection = document.getElementById("explore-page")
const exploreSearch = document.getElementById("explore-search")
const searchUsers = document.getElementById("search-users")
const searchPosts = document.getElementById("search-posts")
const trendsList = document.querySelector(".trends-list")
const sidebarSearch = document.getElementById("search-input")
// for notifications
const notificationsLink = document.getElementById("notifications-link");
const notificationsSection = document.getElementById("notifications-page");
const notificationsList = document.getElementById("notifications-list");

// theese is for thread section
// Thread page
const threadSection = document.getElementById("thread-page")
const threadBackBtn = document.getElementById("thread-back-btn")
const threadPost = document.getElementById("thread-post")
const threadReplies = document.getElementById("thread-replies")


exploreLink.addEventListener("click", function () {
    homeSection.hidden = true;
    profileSection.hidden = true;
    notificationsSection.hidden = true;
    exploreSection.hidden = false;
    threadSection.hidden = true;

    currenPage = "explore";
    exploreSearch.focus();
});

sidebarSearch.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        const query = sidebarSearch.value.trim()

        if (!query) {
            return
        }

        exploreLink.click()
        exploreSearch.value = query
        exploreSearch.dispatchEvent(new Event("input"))
        sidebarSearch.value = ""
    }
})


exploreSearch.addEventListener("input", async function () {
    const query = exploreSearch.value.trim().toLowerCase();
    if (query.length === 0) {
        searchUsers.innerHTML = ""
        searchPosts.innerHTML = ""
        return;
    }

    try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
            method: "get"
        })
        const data = await response.json()
        if (query !== exploreSearch.value.trim().toLowerCase()) {
            return;
        }
        if (!response.ok) {
            alert(data.message);
            return;
        }
        else {
            console.log(data.users);
            console.log(data.posts);
            const filteredUsers = data.users
            const filterPosts = data.posts.map(function (item) {
                return {
                    ...item,
                    name: item.name || item.username,
                    createdAt: new Date(item.createdAt),
                    isLiked: item.likedBy.includes(currentUser.id),
                    isReposted: item.repostedby.includes(currentUser.id),
                    isBookmarked: currentUser.bookmarks.includes(item.id)
                }
            })
            searchUsers.innerHTML = ""
            searchPosts.innerHTML = ""

            if (filteredUsers.length === 0 && filterPosts.length === 0) {
                searchUsers.textContent = "No users or posts found.";
                return;
            }

            filterPosts.forEach(function (item) {
                renderPost(item, false, searchPosts)
            })
            filteredUsers.forEach(function (item) {
                const searchuser = document.createElement("div")
                searchuser.className = "search-user"

                const useravatar = document.createElement("div")
                useravatar.className = "avatar"
                useravatar.textContent = (item.name || item.username)[0].toUpperCase()
                const searchUserInfo = document.createElement("div")
                searchUserInfo.className = "search-user-info"
                const searchname = document.createElement("span")
                searchname.className = ("name")
                searchname.textContent = item.name
                const searchusername = document.createElement("span")
                searchusername.className = ("username")
                searchusername.textContent = "@" + item.username
                searchUserInfo.append(searchname, searchusername)
                searchuser.append(useravatar, searchUserInfo)
                searchUsers.append(searchuser)

                searchuser.addEventListener("click", function () {
                    selectedUser = users.find(function (user) {
                        return user.id === item.id
                    }) || item
                    exploreSection.hidden = true
                    profileSection.hidden = false
                    notificationsSection.hidden = true;
                    currenPage = "profile"
                    renderProfile()
                })
            })
        }

    } catch (error) {
        console.log(error);
        alert("Something went wrong");
    }

})


notificationsLink.addEventListener("click", async function () {
    currenPage = "notifications";

    homeSection.hidden = true;
    profileSection.hidden = true;
    exploreSection.hidden = true;
    notificationsSection.hidden = false;
    threadSection.hidden = true;

    await loadUsers()
    await loadNotifications()
});


editProfileBtn.addEventListener("click", function () {
    editProfileSection.hidden = false;
    editName.value = currentUser.name
    editBio.value = currentUser.bio
    editName.focus()
})

cancelBtn.addEventListener("click", function () {
    editProfileSection.hidden = true;
})

saveProfileBtn.addEventListener("click", async function () {
    const newName = editName.value.trim()
    const newBio = editBio.value.trim()
    if (newName.length === 0) {
        return;
    }
    try {
        const response = await fetch("/api/users/profile", {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: newName,
                bio: newBio
            })
        })
        const data = await response.json()
        if (!response.ok) {
            alert(data.message);
            return;
        }
        console.log(data);
        currentUser = data
        selectedUser = currentUser
        const index = users.findIndex(function (user) {
            return user.id === currentUser.id
        })

        if (index !== -1) {
            users[index].name = currentUser.name
            users[index].bio = currentUser.bio
        }
        updateSidebar()
        renderProfile()
        editProfileSection.hidden = true;
    }
    catch (error) {
        console.log(error);
        alert("Something went wrong");
    }

})
let currentUser = {
    id: 1,
    name: "Sagar Khadke",
    username: currentUsername,
    bio: "B.Tech Student at IIT Guwahati",
    joined: "December 2026",
    followers: []
}
let users = []
let selectedUser = currentUser
let notifications = []



function renderNotifications() {
    notificationsList.innerHTML = "";

    if (notifications.length === 0) {
        notificationsList.textContent = "No notifications yet.";
        return;
    }

    notifications.forEach(function (item) {
        const sender = users.find(function (user) {
            return user.id === item.senderId
        })
        if (!sender) {
            return;
        }
        const notification = document.createElement("div");
        notification.className = "notification";

        if (!item.isRead) {
            notification.classList.add("unread")
        }

        const avatar = document.createElement("div");
        avatar.className = "avatar";
        avatar.textContent = sender.username[0].toUpperCase();

        const content = document.createElement("div");
        content.className = "notification-content";

        const username = document.createElement("strong");
        username.textContent = "@" + sender.username;
        const message = document.createElement("span");

        if (item.type === "like") {
            message.textContent = " liked your post"
        }
        else if (item.type === "repost") {
            message.textContent = " reposted your post"
        }
        else if (item.type === "reply") {
            message.textContent = " replied to your post"
        }
        else if (item.type === "follow") {
            message.textContent = " started following you  "
        }


        const time = document.createElement("p");
        time.className = "notification-time";
        time.textContent = new Date(item.createdAt).toLocaleTimeString();

        content.append(username, message, time);
        notification.append(avatar, content);
        notificationsList.append(notification);
    });
}

function renderProfile() {
    const profileName = document.getElementById("profile-name")
    profileName.textContent = selectedUser.name

    const profileUsername = document.getElementById("profile-username")
    profileUsername.textContent = "@" + (selectedUser.handle || selectedUser.username);

    const profileBio = document.getElementById("profile-bio")
    profileBio.textContent = selectedUser.bio

    const profileJoined = document.getElementById("profile-joined")
    const joinedDate = new Date(selectedUser.createdAt)
    profileJoined.textContent = "Joined " + joinedDate.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric"
    })
    const headerName = document.querySelector(".profile-title h2")
    headerName.textContent = selectedUser.name
    const profileAvatar = document.querySelector(".profile-avatar")
    profileAvatar.textContent =(selectedUser.name || selectedUser.username)[0].toUpperCase()
    editProfileBtn.hidden = selectedUser.username !== currentUser.username;
    profileFollowBtn.hidden = selectedUser.username === currentUser.username;

    const followingCount = document.getElementById("following-count")
    followingCount.textContent = selectedUser.following.length

    const followerCount = document.getElementById("followers-count")
    followerCount.textContent = selectedUser.followers.length


    if (following.includes(selectedUser.id)) {
        profileFollowBtn.textContent = "following"
        profileFollowBtn.classList.add("clicked")
        profileFollowBtn.classList.remove("unclicked")
    }
    else {
        profileFollowBtn.textContent = "follow"
        profileFollowBtn.classList.add("unclicked")
        profileFollowBtn.classList.remove("clicked")
    }



    if (profileLikeTab.classList.contains("active")) {
        renderProfileLikes()
    }
    else if (profilePostsTab.classList.contains("active")) {
        renderProfilePosts()
    }
    else {
        renderProfileReplies()
    }
}
profileFollowBtn.addEventListener("click", async function (event) {
    event.stopPropagation()
    const data = await toggleFollow(selectedUser.id);

    if (!data) {
        return
    }
    renderProfile()
})

// profile pe jo user ne jo post post kii unhe dikhane ke liyee...
function renderProfilePosts() {
    const userPosts = posts.filter(function (post) {
        return post.username === selectedUser.username
    })
    const userTotalPosts = document.querySelector(".profile-title span")
    userTotalPosts.textContent = userPosts.length + " posts"

    profileFeed.innerHTML = ""
    userPosts.forEach(function (items) {
        renderPost(items, false, profileFeed)
    })
}

profilePostsTab.addEventListener("click", function () {
    profilePostsTab.classList.add("active")
    profileLikeTab.classList.remove("active")
    profileReplyTab.classList.remove("active")

    renderProfilePosts()
})

// user ne jo post like ki unhe dikhane ke liye
function renderProfileLikes() {
    const likedPost = posts.filter(function (post) {
        return post.isLiked;
    })
    if (likedPost.length > 0) {
        profileFeed.innerHTML = ""
        likedPost.forEach(function (items) {
            renderPost(items, false, profileFeed)
        })
    }
    else {
        profileFeed.textContent = "You haven't liked any Posts yet "
    }
}

profileLikeTab.addEventListener("click", function () {
    profilePostsTab.classList.remove("active")
    profileLikeTab.classList.add("active")
    profileReplyTab.classList.remove("active")
    renderProfileLikes()
})
// user ne jo post replies ki unhe dikhane ke liye
function renderProfileReplies() {
    const repliedPost = posts.filter(function (post) {
        return post.replies.some(function (reply) {
            return reply.username === selectedUser.username;
        });
    })
    if (repliedPost.length > 0) {
        profileFeed.innerHTML = ""
        repliedPost.forEach(function (items) {
            renderPost(items, false, profileFeed)
        })
    }
    else {
        profileFeed.textContent = "You haven't replied any Posts yet "
    }
}

profileReplyTab.addEventListener("click", function () {
    profilePostsTab.classList.remove("active")
    profileLikeTab.classList.remove("active")
    profileReplyTab.classList.add("active")
    renderProfileReplies()
})



// profile page ko open krne ke liye clik function 
profileLink.addEventListener("click", function () {
    selectedUser = currentUser;
    currenPage = "profile"
    homeSection.hidden = true;   // Hide
    profileSection.hidden = false;  // Show
    exploreSection.hidden = true
    notificationsSection.hidden = true;
    threadSection.hidden = true;
    renderProfile()
})

// back btun se vapas jaane ke loye click fuction 
function backtohome() {
    currenPage = "home"
    homeSection.hidden = false;   // for to show homesection 
    profileSection.hidden = true;  //for to hude profile page
    exploreSection.hidden = true
    notificationsSection.hidden = true;
    threadSection.hidden = true
}

backBtn.addEventListener("click", function () {
    backtohome()
})



const forYouTab = document.getElementById("for-you-tab")
const followingTab = document.getElementById("following-tab")


const postBtn = document.querySelector(".post-btn")

postBtn.addEventListener("click", function () {
    postInput.focus();
})


postInput.addEventListener("input", function () {

    const currentLength = postInput.value.length
    charCount.textContent = currentLength + "/" + maxCharacters;

    if (postInput.value.trim().length == 0) {
        submitPost.disabled = true;
    }
    else {
        submitPost.disabled = false;
    }


    if (currentLength == maxCharacters) {
        charCount.style.color = "red";
    }
    else if (currentLength >= 200) {
        charCount.style.color = "orange";
    }
    else {
        charCount.style.color = "grey";
    }
});

// array for saving text 
let posts = [];


// for showing posts of which peole we follow

async function renderFollowingFeed() {
    try {
        const response = await fetch("/api/posts/feed?tab=following")
        const data = await response.json()

        if (!response.ok) {
            alert(data.message)
            return
        }

        const followingPosts = data.map(function (item) {
            return {
                ...item,
                createdAt: new Date(item.createdAt),
                isLiked: item.likedBy.includes(currentUser.id),
                isReposted: item.repostedby.includes(currentUser.id),
                isBookmarked: currentUser.bookmarks.includes(item.id)
            }
        })
        if (!followingTab.classList.contains("active")) {
            return
        }
        if (followingPosts.length > 0) {

            postsContainer.innerHTML = ""
            followingPosts.forEach(function (items) {
                renderPost(items)
            })
        }
        else if (following.length === 0) {
            postsContainer.textContent = "You aren't following anyone yet. "
        }
        else {
            postsContainer.textContent = "No posts from people you follow yet. "
        }
    } catch (error) {
        console.log(error)
        alert("Failed to load following feed")
    }
}


followingTab.addEventListener("click", function () {
    currenPage = "home";
    followingTab.classList.add("active")
    forYouTab.classList.remove("active")
    renderFollowingFeed()
})


// for you tab 
forYouTab.addEventListener("click", async function () {
    currenPage = "home";
    followingTab.classList.remove("active")
    forYouTab.classList.add("active")
    await loadPosts()
    if (!forYouTab.classList.contains("active")) {
        return
    }
    postsContainer.innerHTML = ""
    posts.forEach(function (items) {
        renderPost(items)
    })
})



const postsContainer = document.querySelector(".posts")
// for rendering new post on website
function renderPost(post, isNew, container = postsContainer) {
    const isThread = container === threadPost
    const article = document.createElement("article");
    article.className = "post";
    const avatar = document.createElement("div");
    avatar.className = "avatar";
    if (post.username === currentUser.username) {

        avatar.textContent = currentUser.name[0].toUpperCase();
    }
    else {
        avatar.textContent = post.name[0].toUpperCase()
    }
    const postContent = document.createElement("div")
    postContent.className = "post-content"


    //header
    const postHeader = document.createElement("div")
    postHeader.className = "post-header"
    const authorname = document.createElement("span")
    authorname.className = "name"
    if (post.username === currentUser.username) {

        authorname.textContent = currentUser.name;
    }
    else {
        authorname.textContent = post.name
    }
    const username = document.createElement("span")
    username.className = "username"
    username.textContent = "@" + post.username;
    const postTime = document.createElement("span")
    postTime.className = "post-time"
    postTime.textContent = post.createdAt.toLocaleTimeString();

    authorname.addEventListener("click", function (event) {
        event.stopPropagation()
        selectedUser = users.find(function (item) {
            return item.username === post.username;
        })
        console.log(selectedUser);

        if (selectedUser) {
            currenPage = "profile";
            homeSection.hidden = true;
            profileSection.hidden = false;
            notificationsSection.hidden = true;
            threadSection.hidden = true;
            renderProfile();
        }
    })

    postHeader.append(authorname, username, postTime)

    // for follow and following 
    if (post.username !== currentUsername) {
        const followbtn = document.createElement("button")
        followbtn.className = "follow-btn"
        if (following.includes(post.userId)) {
            followbtn.textContent = "Following"
            followbtn.classList.add("clicked")


        } else {
            followbtn.textContent = "Follow"
            followbtn.classList.add("unclicked")
        }


        postHeader.appendChild(followbtn)

        followbtn.addEventListener("click", async function (event) {
            event.stopPropagation()
            const data = await toggleFollow(post.userId);
            if (!data) {
                return
            }
            if (data.isFollowing) {
                followbtn.textContent = "Following"
                followbtn.classList.add("clicked")
                followbtn.classList.remove("unclicked")
            }
            else {
                followbtn.textContent = "Follow"
                followbtn.classList.remove("clicked")
                followbtn.classList.add("unclicked")
                if (followingTab.classList.contains("active")) {
                    renderFollowingFeed()
                }
            }
        })

    }

    // text
    const postText = document.createElement("p")
    postText.className = "post-text"
    postText.textContent = post.text;
    postText.addEventListener("click", async function (event) {
        event.stopPropagation()

        if (isThread) {
            return;
        }

        const updatedViews = await openThread(post.id)

        if (updatedViews !== undefined) {
            post.views = updatedViews
            viewCount.textContent = post.views
        }
    })

    // post actions
    const postActions = document.createElement("div")
    postActions.className = "post-actions"

    // Reply buttomm
    const Reply = document.createElement("button")
    Reply.className = "reply-btn"
    const replyIcon = document.createElement("i")
    replyIcon.setAttribute("data-lucide", "message-circle")

    const replyCount = document.createElement("span")

    Reply.append(replyIcon, replyCount)
    Reply.setAttribute("aria-label", "Reply")
    replyCount.textContent = post.replies.length

    // reply ko save krne ke liye....(banane ke liye)
    const replyComposer = document.createElement("div")
    replyComposer.className = "reply-composer"

    const replyInput = document.createElement("textarea")
    replyInput.placeholder = "write your reply..."
    replyInput.className = "reply-input"
    replyInput.maxLength = 280;

    const submitReply = document.createElement("button")
    submitReply.className = "submit-btn"
    submitReply.textContent = "Reply"

    submitReply.addEventListener("click", async function () {
        const replyText = replyInput.value.trim()
        if (replyText.length === 0) {
            return;
        }
        try {
            const response = await fetch(`/api/posts/${post.id}/replies`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    replytext: replyText
                })

            })
            const data = await response.json();
            if (!response.ok) {
                alert(data.message);
                return;
            }

            const newReply = {
                ...data,
                createdAt: new Date(data.createdAt)
            }
            post.replies.push(newReply);
            renderReply(newReply, isThread ? threadReplies : repliesContainer)
            replyCount.textContent = post.replies.length
            viewrepliesbtn.hidden = false;
            replyInput.value = ""
            replyComposer.classList.remove("show");
        }

        catch (error) {
            console.log(error);
            alert("Something went wrong");

        }
    })

    replyComposer.addEventListener("click", function (event) {
        event.stopPropagation()
    })


    replyComposer.append(replyInput, submitReply)
    Reply.addEventListener("click", function () {
        replyComposer.classList.toggle("show");
    })



    // reply dikhane ke liye
    const viewrepliesbtn = document.createElement("button")
    viewrepliesbtn.className = "view-replies-btn"
    viewrepliesbtn.textContent = "view replies"
    if (post.replies.length === 0) {
        viewrepliesbtn.hidden = true;
    }


    const repliesContainer = document.createElement("div")
    repliesContainer.className = "replies-container"


    viewrepliesbtn.addEventListener("click", function (event) {
        repliesContainer.classList.toggle("show")
        event.stopPropagation()
        if (repliesContainer.classList.contains("show")) {
            viewrepliesbtn.textContent = "Hide replies";
        } else {
            viewrepliesbtn.textContent = "View replies";
        }
    })

    if (!isThread) {
        post.replies.forEach(function (items) {
            renderReply(items, repliesContainer)
        })
    }

    //repost button 
    const Repost = document.createElement("button")
    Repost.className = "repost-btn"
    const repostIcon = document.createElement("i")
    repostIcon.setAttribute("data-lucide", "repeat-2")

    const repostCount = document.createElement("span")

    Repost.append(repostIcon, repostCount)
    Repost.setAttribute("aria-label", "Repost")
    repostCount.textContent = post.reposts

    if (post.isReposted) {
        Repost.classList.add("reposted");
    }
    else {
        Repost.classList.remove("reposted")
    }

    Repost.addEventListener("click", async function () {
        try {
            const response = await fetch(`/api/posts/${post.id}/repost`, {
                method: "POST"
            })
            const data = await response.json();
            if (!response.ok) {
                alert(data.message);
                return;
            }
            post.isReposted = data.isRepost
            post.reposts = data.reposts
            repostCount.textContent = post.reposts
            if (post.isReposted) {
                Repost.classList.add("reposted");
                // post.reposts++;
            }
            else {
                Repost.classList.remove("reposted")
                // post.reposts--
            }


        }

        catch (error) {
            console.log(error);
            alert("Something went wrong");

        }
    })







    /// like btuon
    const Like = document.createElement("button")
    Like.className = "like-btn"
    const likeIcon = document.createElement("i")
    likeIcon.setAttribute("data-lucide", "heart")

    const likeCount = document.createElement("span")

    Like.append(likeIcon, likeCount)
    Like.setAttribute("aria-label", "Like")

    if (post.isLiked) {
        Like.classList.add("liked");

    }
    else {
        Like.classList.remove("liked");

    }


    Like.addEventListener("click", async function () {

        try {
            const response = await fetch(`/api/posts/${post.id}/like`, {
                method: "POST"
            })
            const data = await response.json();
            if (!response.ok) {
                alert(data.message);
                return;

            }
            post.isLiked = data.isLiked;
            post.likes = data.likes;
            if (post.isLiked) {
                Like.classList.add("liked");
                // post.likes++;
            }
            else {
                Like.classList.remove("liked");
                // post.likes--;
            }
            likeCount.textContent = post.likes;
        }
        catch (error) {
            console.log(error);
            alert("Something went wrong");
        }
    })


    likeCount.textContent = post.likes;
    // VIEW
    const View = document.createElement("span")
    View.className = "view-count"
    const viewIcon = document.createElement("i")
    viewIcon.setAttribute("data-lucide", "chart-no-axes-column")

    const viewCount = document.createElement("span")

    View.append(viewIcon, viewCount)
    View.setAttribute("aria-label", "Views")
    viewCount.textContent = post.views


    //bookmark
    const Bookmark = document.createElement("button")
    Bookmark.className = "bookmark-btn"
    const bookmarkIcon = document.createElement("i")
    bookmarkIcon.setAttribute("data-lucide", "bookmark")

    Bookmark.append(bookmarkIcon)
    Bookmark.setAttribute("aria-label", "Bookmark")

    if (post.isBookmarked) {
        // Bookmark.textContent = "Bookmarked"
        Bookmark.classList.add("bookmarked")
    }
    else {
        Bookmark.classList.remove("bookmarked")
        // Bookmark.textContent = "Bookmark"
    }


    Bookmark.addEventListener("click", async function () {
        try {
            const response = await fetch(`/api/posts/${post.id}/bookmark`, {
                method: "POST"
            })
            const data = await response.json();
            if (!response.ok) {
                alert(data.message);
                return;

            }
            post.isBookmarked = data.isbookmarked
            if (post.isBookmarked) {
                if (!currentUser.bookmarks.includes(post.id)) {
                    currentUser.bookmarks.push(post.id)
                }
            } else {
                currentUser.bookmarks = currentUser.bookmarks.filter(function (id) {
                    return id !== post.id
                })
            }
            if (post.isBookmarked) {
                // Bookmark.textContent = "Bookmarked"
                Bookmark.classList.add("bookmarked")
            }
            else {

                Bookmark.classList.remove("bookmarked")
                // Bookmark.textContent = "Bookmark"
            }
            if (currenPage === "bookmarks") {
                article.remove()
            }
        }
        catch (error) {
            console.log(error);
            alert("Something went wrong");
        }



    })

    postActions.append(Reply, Repost, Like, View, Bookmark)

    postActions.addEventListener("click", function (event) {
        event.stopPropagation();
    })
    // for deleting post 
    if (currentUser.id === post.userId) {
        const DeletPost = document.createElement("button")
        DeletPost.className = "delete-btn"
        const deleteIcon = document.createElement("i")
        deleteIcon.setAttribute("data-lucide", "trash-2")

        DeletPost.append(deleteIcon)
        DeletPost.setAttribute("aria-label", "Delete post")
        postActions.appendChild(DeletPost)

        DeletPost.addEventListener("click", async function () {

            try {
                const response = await fetch(`/api/posts/${post.id}`, {
                    method: "DELETE"
                })
                const data = await response.json();
                if (!response.ok) {
                    alert(data.message);
                    return;

                }
                else {
                    posts = posts.filter(function (item) {
                        return item.id !== post.id;
                    })

                    article.remove();
                    if (isThread) {
                        await refreshHomeFeed()
                    }
                    await loadTrends()
                }
            } catch (error) {
                console.log(error);
                alert("Something went wrong");
            }

        })
    }

    postContent.append(postHeader, postText, postActions, replyComposer)

    if (!isThread) {
        postContent.append(viewrepliesbtn, repliesContainer)
    }
    article.append(avatar, postContent);

    if (isNew) {
        container.prepend(article);
    }
    else {
        container.append(article);
    }
    window.lucide?.createIcons()
}




function renderReply(reply, container) {
    const replydiv = document.createElement("div")
    replydiv.className = "reply"

    const replyAvatar = document.createElement("div")
    replyAvatar.className = "avatar"
    replyAvatar.textContent = reply.name[0].toUpperCase()

    const replyContent = document.createElement("div")
    replyContent.className = "reply-content"

    const replyName = document.createElement("span")
    replyName.className = "name"
    replyName.textContent = reply.name

    const replyText = document.createElement("p")
    replyText.className = "reply-text"
    replyText.textContent = reply.text

    replyContent.append(replyName, replyText)
    replydiv.append(replyAvatar, replyContent)
    container.append(replydiv)
}

// these for tracking back to home page
let homePage = document.getElementById("home-link")
homePage.addEventListener("click", function () {
    backtohome()
    currenPage = "home"
    followingTab.classList.remove("active")
    forYouTab.classList.add("active")
    postsContainer.innerHTML = "";
    posts.forEach(function (items) {
        renderPost(items);
    });
})




let bookmarkLink = document.getElementById("bookmark-link")
let bookmarkedposts = []
bookmarkLink.addEventListener("click", function () {
    backtohome()
    currenPage = "bookmarks"
    bookmarkedposts = posts.filter(function (items) {
        return items.isBookmarked === true;
    })
    postsContainer.innerHTML = "";
    bookmarkedposts.forEach(function (items) {
        renderPost(items);
    });
})


//for reseting the text 
function resetComposer() {
    postInput.value = "";
    charCount.textContent = "0/" + maxCharacters;
    charCount.style.color = "grey";
    submitPost.disabled = true;
}
submitPost.addEventListener("click", async function () {

    const postText = postInput.value.trim();
    try {
        const response = await fetch("/api/posts", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                text: postText
            })
        })
        const data = await response.json();
        if (!response.ok) {
            alert(data.message);
            return;
        }

        console.log(data);
        const newPost = {
            ...data,
            name: currentUser.name,
            createdAt: new Date(data.createdAt),
            isLiked: false,
            isReposted: false,
            isBookmarked: false
        };

        posts.unshift(newPost);
        if (currenPage === "home" && forYouTab.classList.contains("active")) {
            renderPost(newPost, true);
        }
        await loadTrends()
        resetComposer();
    } catch (error) {
        console.log(error);
        alert("Something went wrong");
    }

});

// const newPost = {
//     username: currentUsername,
//     name: currentUser.name,
//     text: postText,
//     likes: 0,
//     reposts: 0,
//     isReposted: false,
//     replies: [],
//     views: 0,
//     isLiked: false,
//     isBookmarked: false,
//     id: crypto.randomUUID(),
//     createdAt: new Date()




// these is for sample ppsts of differnt user
async function toggleFollow(targetUserId) {
    try {
        const response = await fetch(`/api/users/${targetUserId}/follow`, {
            method: "POST",
        })
        const data = await response.json();
        if (!response.ok) {
            alert(data.message)
            return
        }

        if (data.isFollowing) {
            following.unshift(targetUserId)
        }
        else {
            following = following.filter(function (item) {
                return item !== targetUserId
            })
        }
        currentUser.following = following
        const targetUser = users.find(function (user) {
            return user.id === targetUserId;
        });

        if (targetUser) {
            if (data.isFollowing) {
                if (!targetUser.followers.includes(currentUser.id)) {
                    targetUser.followers.push(currentUser.id);
                }
            } else {
                targetUser.followers = targetUser.followers.filter(function (id) {
                    return id !== currentUser.id;
                });
            }
        }

        return data
    }
    catch (error) {
        console.log(error);
        alert("Something went wrong");
    }
}













async function loadUsers() {
    try {
        const response = await fetch("/api/users", {
            method: "GET"
        })
        const data = await response.json();
        if (!response.ok) {
            alert(data.message)
            return
        }
        users = data;
        following = currentUser.following
        console.log(users, following);
    }

    catch (error) {
        console.log(error);
        alert("Something went wrong");
    }
}

async function loadPosts() {
    try {
        const response = await fetch("/api/posts/feed?tab=foryou", {
            method: "GET"
        })
        const data = await response.json();
        if (!response.ok) {
            alert(data.message)
            return
        }
        let backendPosts = data;
        posts = backendPosts.map(function (item) {
            return {
                ...item,
                name: item.name || item.username,
                createdAt: new Date(item.createdAt),
                isLiked: item.likedBy.includes(currentUser.id),
                isReposted: item.repostedby.includes(currentUser.id),
                isBookmarked: currentUser.bookmarks.includes(item.id)
            }
        })

        console.log(posts);


    }
    catch (error) {
        console.log(error);
        alert("Something went wrong");
    }
}

async function loadCurrentUser() {
    try {
        const response = await fetch("/api/auth/me", {
            method: "GET"
        })


        if (response.status === 401) {
            window.location.href = "login.html"
            return
        }
        const data = await response.json();
        if (!response.ok) {
            alert(data.message)
            return
        }
        currentUser = data
        currentUsername = data.username

        if (!data.name) {
            window.location.href = "onboarding.html"
            return
        }
        updateSidebar()


        selectedUser = currentUser
        await loadUsers()
        await loadPosts()
        await loadTrends()
        posts.forEach(function (item) {
            renderPost(item);
        });

        console.log(data);
    }
    catch (error) {
        console.log(error);
        alert("Something went wrong");
    }

}
loadCurrentUser()

const logoutBtn = document.getElementById("logout-btn")
logoutBtn.addEventListener("click", async function () {
    try {
        const response = await fetch("/api/auth/logout", {
            method: "POST"
        })
        const data = await response.json();
        if (response.ok) {
            window.location.href = "login.html"
        }
        else {
            alert(data.message)
            return
        }

    }
    catch (error) {
        console.log(error);
        alert("Something went wrong");
    }

})

function updateSidebar() {

    const sidebarName = document.querySelector(".user-info .name")
    sidebarName.textContent = currentUser.name

    const sidebarUserName = document.querySelector(".user-info .username")
    sidebarUserName.textContent = "@" + currentUser.username

    const sidebarAvatar = document.querySelector(".user-info .avatar")
    sidebarAvatar.textContent = currentUser.name[0].toUpperCase()

    const composerAvatar = document.querySelector(".composer .avatar")
    composerAvatar.textContent = currentUser.name[0].toUpperCase()
}

async function loadTrends() {
    try {
        const response = await fetch("/api/search/trends", {
            method: "GET"
        })
        const data = await response.json()
        if (!response.ok) {
            alert(data.message);
            return;
        }
        console.log(data)
        trendsList.innerHTML = ""
        data.forEach(function (item) {
            const trenditem = document.createElement("div")
            trenditem.className = "trend-items"
            const itemtext = document.createElement("h3")
            itemtext.textContent = item[0]
            const trendcount = document.createElement("span")
            trendcount.className = "trend-count"
            trendcount.textContent = item[1] + " posts"

            trenditem.append(itemtext, trendcount)
            trendsList.append(trenditem)
        })


    } catch (error) {
        console.log(error);
        alert("Something went wrong");
    }

}


async function loadNotifications() {
    try {
        const response = await fetch("/api/notifications", {
            method: "GET"
        })
        const data = await response.json()
        if (!response.ok) {
            alert(data.message);
            return;

        }
        notifications = data
        renderNotifications()
        await markNotificationsAsRead()
    } catch (error) {
        console.log(error);
        alert("Something went wrong");
    }
}
async function markNotificationsAsRead() {
    try {
        const response = await fetch("/api/notifications/read", {
            method: "PUT"
        })
        const data = await response.json()
        if (!response.ok) {
            alert(data.message);
            return;
        }
        notifications.forEach(function (item) {
            item.isRead = true
        })

    } catch (error) {
        console.log(error);
        alert("Something went wrong");
    }
}

async function openThread(postId) {
    try {
        const response = await fetch(`/api/posts/${postId}/view`, {
            method: "POST"
        })
        const data = await response.json()
        if (!response.ok) {
            alert(data.message);
            return;
        }
        const threadData = {
            ...data,
            name: data.name || data.username,
            createdAt: new Date(data.createdAt),
            isLiked: data.likedBy.includes(currentUser.id),
            isReposted: data.repostedby.includes(currentUser.id),
            isBookmarked: currentUser.bookmarks.includes(data.id)
        }
        homeSection.hidden = true;
        profileSection.hidden = true;
        exploreSection.hidden = true;
        notificationsSection.hidden = true;

        threadSection.hidden = false;
        currenPage = "thread";
        threadPost.innerHTML = ""
        threadReplies.innerHTML = ""
        renderPost(threadData, false, threadPost)

        threadData.replies.forEach(function (item) {
            renderReply(item, threadReplies)
        });
        return data.views;
    } catch (error) {
        console.log(error);
        alert("Something went wrong");
    }

}
async function refreshHomeFeed() {
    await loadPosts()
    postsContainer.innerHTML = ""

    posts.forEach(function (item) {
        renderPost(item)
    })

    backtohome()
}

threadBackBtn.addEventListener("click", refreshHomeFeed)
window.lucide?.createIcons()
const mobileLinks = document.querySelectorAll(".mobile-nav a")

mobileLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
        event.preventDefault()

        mobileLinks.forEach(function (item) {
            item.classList.remove("active")
        })

        link.classList.add("active")

        const page = link.getAttribute("href")

        if (page === "#home") {
            homePage.click()
        } else if (page === "#explore") {
            exploreLink.click()
        } else if (page === "#notifications") {
            notificationsLink.click()
        } else if (page === "#profile") {
            profileLink.click()
        }
    })
})
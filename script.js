const username = "sagar";
let likes = 0;
const maxCharacters = 280;
// console.log(username);
// console.log(likes++);
// console.log(maxCharacters);

const postInput = document.getElementById("post-input");
const charCount = document.getElementById("char-count");
const submitPost = document.getElementById("submit-post")
// let currentLength =postInput.value.length
// charCount.textContent=currentLength + "/"+ maxCharacters;
// charCount.textContent = "10/280";
// console.log(postInput);
// console.log(charCount);
// console.log(postInput.value);
// // console.log(char);
postInput.addEventListener("input", function () {
    // console.log(postInput.value.length);
    // console.log(postInput.value);

    const currentLength = postInput.value.length
    // console.log( postInput.value.trim().length);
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
const posts=[];


const postsContainer = document.querySelector(".posts")
// for rendering new post on website
function renderPost(post) {
const article = document.createElement("article");
article.className = "post";
article.textContent=post.text;
postsContainer.prepend(article);
}



//for reseting the text 
function resetComposer(){
    postInput.value="";
    charCount.textContent="0/"+maxCharacters;
    charCount.style.color="grey";
    submitPost.disabled=true;
}
submitPost.addEventListener("click",function(){
const postText=postInput.value.trim();
const newPost = {
    username:username,
    text:postText,
    likes:0,
    reposts:0,
    replies:[],
    views :0,
    isLiked:false ,
    isBookmarked:false ,
    id : crypto.randomUUID(),
    createdAt: new Date()

}
posts.unshift(newPost);
renderPost(newPost);
console.log(posts);
resetComposer();

});


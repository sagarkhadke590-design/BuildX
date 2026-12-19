// for checking

// console.log("Welcome to BuildX Backend");
// console.log(document);


// expres libr import krne ke liye

const express = require("express");
const session = require("express-session");
const crypto = require("crypto");
const path = require("path");
const app = express();
app.use(express.json())

app.use(session({
    secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex"),
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000 // totsl 1 day 
    }
}));


const userRoutes = require("./Routes/userRoutes");
app.use("/api/users", userRoutes);

const postRoutes = require("./Routes/postRoutes");
app.use("/api/posts", postRoutes);

const authRoutes = require("./Routes/authRoutes");
app.use("/api/auth", authRoutes);

const searchRoutes = require("./Routes/searchRoutes");
app.use("/api/search", searchRoutes);

const notificationsRoutes = require("./Routes/notificationsRoutes");
app.use("/api/notifications", notificationsRoutes);

app.use(express.static(path.join(__dirname, "../frontend")));

const PORT = 3000;


app.listen(PORT, function () {
    console.log("Server started on port " + PORT);
});


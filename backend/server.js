// for checking

// console.log("Welcome to BuildX Backend");
// console.log(document);


// expres libr import krne ke liye

const express = require("express");
const session = require("express-session");
const crypto = require("crypto");
const { MongoStore } = require("connect-mongo")
const path = require("path");
require("dotenv").config({
    path: path.join(__dirname, ".env")
})

const connectDB = require("./config/db")
const app = express();
if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1)
}
app.use(express.json())

app.use(session({
    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI
    }),
    secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex"),
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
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

const { getTrends } = require("./controller/searchController")
app.get("/api/trends", getTrends)

const notificationsRoutes = require("./Routes/notificationsRoutes");
app.use("/api/notifications", notificationsRoutes);

app.use(express.static(path.join(__dirname, "../frontend")));

const PORT = process.env.PORT || 3000;


async function startServer() {
    await connectDB()

    app.listen(PORT, function () {
        console.log("Server started on port " + PORT)
    })
}

startServer()


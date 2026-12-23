const bcrypt = require("bcryptjs")
const User = require("../models/User")

// username and password ko validate krne ke lie
function validInput(username, password) {
    return typeof username === "string" && username.trim() !== "" &&
        typeof password === "string" && password.trim() !== ""
}

//yeah for  Removing password hash before sending user information
function publicUser(user) {
    const { passwordHash, ...profile } = user.toObject({
        virtuals: true
    })

    return profile
}

// Signup
async function signup(req, res) {
    const { username, password } = req.body || {}

    if (!validInput(username, password)) {
        return res.status(400).json({
            message: "Username and password are required"
        })
    }

    try {
        const passwordHash = await bcrypt.hash(password, 12)

        await User.create({
            username: username.trim(),
            passwordHash
        })

        return res.status(201).json({
            message: "Signup successful"
        })

    } catch (error) {

        // agar koi signuo krrr raha hee and agar uska username same heee ti yeah condition see same username nhi daal payega 
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Username already exists"
            })
        }

        return res.status(500).json({
            message: "Signup failed"
        })
    }
}

// Login
async function login(req, res) {
    const { username, password } = req.body || {}

    if (!validInput(username, password)) {
        return res.status(400).json({
            message: "Username and password are required"
        })
    }

    try {
        const user = await User.findOne({
            username: username.trim()
        })

        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            return res.status(401).json({
                message: "Invalid username or password"
            })
        }

        const profile = publicUser(user)

        req.session.regenerate(function (err) {
            if (err) {
                return res.status(500).json({
                    message: "Session creation failed"
                })
            }

            req.session.userId = user.id

            return res.status(200).json(profile)
        })

    } catch (error) {
        return res.status(500).json({
            message: "Login failed"
        })
    }
}

// joo current user select kiya hamne usse select krne ke liye
async function getCurrentUser(req, res) {
    const userId = req.session.userId

    if (!userId) {
        return res.status(401).json({
            message: "Please log in"
        })
    }

    try {
        const user = await User.findById(userId)

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            })
        }

        return res.status(200).json(publicUser(user))

    } catch (error) {
        return res.status(500).json({
            message: "Could not load user"
        })
    }
}

// current user ko Logout krne ke liye fucntion 
function logout(req, res) {
    req.session.destroy(function (err) {
        if (err) {
            return res.status(500).json({
                message: "Logout failed"
            })
        }

        res.clearCookie("connect.sid")

        return res.status(200).json({
            message: "Logout successful"
        })
    })
}

module.exports = {
    signup,
    login,
    getCurrentUser,
    logout
}
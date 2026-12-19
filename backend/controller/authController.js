const bcrypt = require("bcryptjs");
const data = require("../data/mockData");

async function signup(req, res) {
    const { username, password } = req.body || {};

    if (typeof username !== "string" ||
        typeof password !== "string"
    ) {
        return res.status(400).json({
            message: "not defined"
        })
    }
    if (username.trim().length === 0 ||
        password.trim().length === 0) {
        return res.status(400).json({
            message: "Username and password are required"
        })
    }

    const userExist = data.users.find(function (item) {
        return username.trim() === item.username;
    })
    if (userExist) {
        return res.status(409).json({
            message: "Username already exists"
        });

    }
    const hashedPassword = await bcrypt.hash(password, 12);


    let newUser = {
        id: Date.now(),
        username: username.trim(),
        passwordHash: hashedPassword,
        name: "",
        bio: "",
        followers: [],
        following: [],
        bookmarks: [],
        createdAt: new Date()
    }
    data.users.push(newUser)
    res.status(201).json({
        message: "success"
    })
}

async function login(req, res) {
    const { username, password } = req.body || {};

    // Remaining logic
    if (typeof username !== "string" ||
        typeof password !== "string"
    ) {
        return res.status(400).json({
            message: "not defined"
        })
    }
    if (username.trim().length === 0 ||
        password.trim().length === 0) {
        return res.status(400).json({
            message: "Username and password are required"
        })
    }
    const loginUser = data.users.find(function (item) {
        return item.username === username.trim();
    })
    if (!loginUser || !loginUser.passwordHash) {
        return res.status(401).json({
            message: "Invalid username or password"
        });
    }
    const isMatch = await bcrypt.compare(
        password,
        loginUser.passwordHash
    );
    if (!isMatch) {

        return res.status(401).json({
            message: " Invalid Username or Password"
        })
    }


    req.session.regenerate(function (err) {
        if (err) {
            return res.status(500).json({
                message: "Session creation failed"
            });
        }

        req.session.userId = loginUser.id;

        const { passwordHash, ...publicUser } = loginUser;

        return res.status(200).json(publicUser);
    });
}




function getCurrentUser(req, res) {
    const userId = req.session.userId

    const currentuser = data.users.find(function (item) {
        return userId === item.id;
    })

    if (!currentuser) {
        return res.status(401).json({
            message: "user missing"
        })
    }
    const { passwordHash, ...publicUser } = currentuser;
    return res.status(200).json(publicUser);

}


function logout(req, res) {
    req.session.destroy(function (err) {
        if (err) {
            return res.status(500).json({
                message: "Logout failed"
            });
        }

        res.clearCookie("connect.sid");

        return res.status(200).json({
            message: "Logout successful"
        });
    });
}


module.exports = { signup, login, getCurrentUser,logout };
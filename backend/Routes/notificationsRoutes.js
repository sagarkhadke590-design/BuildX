const express = require("express");
const router = express.Router();

const {
    getNotifications,
    markNotificationsAsRead
} = require("../controller/notificationsController");

router.get("/", getNotifications);
router.put("/read", markNotificationsAsRead);

module.exports = router;
const express = require("express");
const router = express.Router();

const { getAllUsers ,getUserByHandle ,updateOnboarding,updateProfile,toggleFollow} = require("../controller/userController");

router.get("/", getAllUsers);
router.get("/:handle", getUserByHandle);
router.put("/onboarding", updateOnboarding);
router.put("/profile", updateProfile);
router.post("/:id/follow", toggleFollow);
module.exports = router;
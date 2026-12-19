const express = require("express");
const router = express.Router();

const { search,getTrends } = require("../controller/searchController");

router.get("/trends", getTrends);
router.get("/", search);
module.exports = router;
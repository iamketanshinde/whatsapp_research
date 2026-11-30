
const router = require("express").Router();
const { protect } = require("../../middlewares/auth.middleware");
const userController = require("./user.controller");

router.get("/", protect, userController.getAllUsers);
router.get("/profile", protect, userController.getMyProfile);

module.exports = router;

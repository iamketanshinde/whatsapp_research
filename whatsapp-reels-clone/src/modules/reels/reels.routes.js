
const express = require("express");
const router = express.Router();

const reelsController = require("./reels.controller");
const { uploadReel } = require("../../middlewares/upload.middleware");
const { protect } = require("../../middlewares/auth.middleware");

// Public feed
router.get("/", reelsController.getReels);

// Authenticated routes
router.post(
    "/",
    protect,
    uploadReel,
    reelsController.createReel
);

router.get(
    "/my",
    protect,
    reelsController.getMyReels
);

router.post(
    "/:id/like",
    protect,
    reelsController.likeReel
);

router.delete(
    "/:id",
    protect,
    reelsController.deleteReel
);

module.exports = router;

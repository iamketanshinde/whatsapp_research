
const Reel = require("./models/reel.model");
const fs = require("fs");
const path = require("path");

const getUserId = (req) => {
  return req.user?._id || req.user?.id || req.user?.userId;
};

exports.createReel = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please login first."
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a video."
      });
    }

    const reel = await Reel.create({
      user: userId,
      videoUrl: "/uploads/reels/" + req.file.filename,
      caption: req.body.caption || ""
    });

    const populatedReel = await Reel.findById(reel._id)
      .populate("user", "name username fullname profileImage");

    res.status(201).json({
      success: true,
      message: "Reel published successfully!",
      reel: populatedReel
    });
  } catch (error) {
    next(error);
  }
};

exports.getReels = async (req, res, next) => {
  try {
    const reels = await Reel.find({
      isActive: true
    })
      .populate("user", "name username fullname profileImage")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: reels.length,
      reels
    });
  } catch (error) {
    next(error);
  }
};

exports.getMyReels = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please login first."
      });
    }

    const reels = await Reel.find({
      user: userId,
      isActive: true
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      reels
    });
  } catch (error) {
    next(error);
  }
};

exports.likeReel = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please login first."
      });
    }

    const reel = await Reel.findOne({
      _id: req.params.id,
      isActive: true
    });

    if (!reel) {
      return res.status(404).json({
        success: false,
        message: "Reel not found."
      });
    }

    const alreadyLiked = reel.likes.some(
      id => id.toString() === userId.toString()
    );

    if (alreadyLiked) {
      reel.likes.pull(userId);
    } else {
      reel.likes.addToSet(userId);
    }

    await reel.save();

    res.json({
      success: true,
      liked: !alreadyLiked,
      likes: reel.likes.length
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteReel = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    const reel = await Reel.findOne({
      _id: req.params.id,
      user: userId
    });

    if (!reel) {
      return res.status(404).json({
        success: false,
        message: "Reel not found or unauthorized."
      });
    }

    const filename = path.basename(reel.videoUrl);
    const videoPath = path.join(
      process.cwd(),
      "uploads",
      "reels",
      filename
    );

    if (fs.existsSync(videoPath)) {
      fs.unlinkSync(videoPath);
    }

    await reel.deleteOne();

    res.json({
      success: true,
      message: "Reel deleted successfully."
    });
  } catch (error) {
    next(error);
  }
};

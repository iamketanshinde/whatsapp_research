
const mongoose = require("mongoose");

const reelSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    videoUrl: {
      type: String,
      required: true
    },

    caption: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ""
    },

    likes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }],

    views: {
      type: Number,
      default: 0
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

reelSchema.index({ createdAt: -1 });

module.exports =
  mongoose.models.Reel ||
  mongoose.model("Reel", reelSchema);

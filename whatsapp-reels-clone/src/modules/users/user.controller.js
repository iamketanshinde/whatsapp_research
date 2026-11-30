
const User = require('./user.model');
const Reel = require('../reels/models/reel.model');


exports.getAllUsers = async (req, res, next) => {
  try {
    const search = (req.query.search || '').trim();

    const query = {
      _id: { $ne: req.user.id }
    };

    if (search) {
      const escapedSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        '\\$&'
      );

      query.$or = [
        { name: { $regex: escapedSearch, $options: 'i' } },
        { username: { $regex: escapedSearch, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('name username avatar avatarUrl about isOnline lastSeen')
      .sort({ name: 1, username: 1 })
      .limit(30)
      .lean();

    res.json(users);
  } catch (error) {
    next(error);
  }
};


exports.getMyProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
      .select('-password -passwordHash')
      .lean();

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const myReels = await Reel.find({ creator: req.user.id })
      .sort({ createdAt: -1 });

    res.json({ user, reels: myReels });
  } catch (err) {
    next(err);
  }
};

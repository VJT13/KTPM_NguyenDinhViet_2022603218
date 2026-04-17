const SongRequest = require('../models/SongRequest');

// @desc    Get all song requests
// @route   GET /api/requests
// @access  Private/Admin
const getRequests = async (req, res) => {
    try {
        const requests = await SongRequest.find().populate('userId', 'username email').sort({ createdAt: -1 });
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a song request
// @route   POST /api/requests
// @access  Private
const createRequest = async (req, res) => {
    const { title, artist, youtubeUrl, message } = req.body;

    try {
        const request = await SongRequest.create({
            title,
            artist,
            youtubeUrl,
            message,
            userId: req.user._id,
        });

        res.status(201).json(request);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Update request status
// @route   PUT /api/requests/:id
// @access  Private/Admin
const updateRequestStatus = async (req, res) => {
    const { status } = req.body;

    try {
        const request = await SongRequest.findById(req.params.id);

        if (request) {
            request.status = status;
            const updatedRequest = await request.save();
            res.json(updatedRequest);
        } else {
            res.status(404).json({ message: 'Request not found' });
        }
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = {
    getRequests,
    createRequest,
    updateRequestStatus,
};

const express = require('express');
const router = express.Router();
const { Slider, Gallery, Video, MediaCoverage } = require('../models/CMS');
const { verifyToken } = require('../middleware/auth');
const { cloudinary, uploadSlider, uploadGalleryImg } = require('../middleware/cloudinaryConfig');

// ==========================================
// 1. HOME PAGE SLIDERS
// ==========================================

router.post('/sliders', verifyToken, uploadSlider.single('sliderImage'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: "No image provided" });

        const newSlider = new Slider({
            title: req.body.title,
            subtitle: req.body.subtitle,
            imageUrl: req.file.path,
            publicId: req.file.filename
        });

        await newSlider.save();
        res.status(201).json({ message: "Slider added", slider: newSlider });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/sliders', async (req, res) => {
    try {
        const sliders = await Slider.find().sort({ createdAt: -1 });
        res.status(200).json(sliders);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/sliders/:id', verifyToken, async (req, res) => {
    try {
        const slider = await Slider.findById(req.params.id);
        if (!slider) return res.status(404).json({ message: "Slider not found" });

        await cloudinary.uploader.destroy(slider.publicId);
        await Slider.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Slider deleted" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==========================================
// 2. IMAGE GALLERY (WITH ALBUM)
// ==========================================

router.post('/gallery', verifyToken, uploadGalleryImg.single('galleryImage'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: "No image provided" });

        const newImage = new Gallery({
            imageUrl: req.file.path,
            publicId: req.file.filename,
            album: req.body.album || 'General Campus' // SAVING ALBUM
        });

        await newImage.save();
        res.status(201).json({ message: "Image added", image: { _id: newImage._id, url: newImage.imageUrl, album: newImage.album } });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/gallery/images', async (req, res) => {
    try {
        const images = await Gallery.find().sort({ createdAt: -1 });
        const formattedImages = images.map(img => ({
            _id: img._id,
            url: img.imageUrl,
            publicId: img.publicId,
            album: img.album // RETURNING ALBUM
        }));
        res.status(200).json(formattedImages);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/gallery/recent', async (req, res) => {
    try {
        const images = await Gallery.find().sort({ createdAt: -1 }).limit(6);
        const formattedImages = images.map(img => ({
            _id: img._id,
            url: img.imageUrl,
            album: img.album
        }));
        res.status(200).json(formattedImages);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// CLOUDINARY DELETE LOGIC IS ALREADY HERE
router.delete('/gallery/:id', verifyToken, async (req, res) => {
    try {
        const image = await Gallery.findById(req.params.id);
        if (!image) return res.status(404).json({ message: "Image not found" });

        // Removes from Cloudinary permanently
        await cloudinary.uploader.destroy(image.publicId);
        // Removes from MongoDB
        await Gallery.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Image deleted" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==========================================
// 3. VIDEO GALLERY
// ==========================================

router.post('/gallery/videos', verifyToken, async (req, res) => {
    try {
        const newVideo = new Video({
            title: req.body.title,
            youtubeId: req.body.youtubeId
        });
        await newVideo.save();
        res.status(201).json({ message: "Video added", video: newVideo });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/gallery/videos', async (req, res) => {
    try {
        const videos = await Video.find().sort({ createdAt: -1 });
        res.status(200).json(videos);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/gallery/videos/:id', verifyToken, async (req, res) => {
    try {
        await Video.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Video deleted" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==========================================
// 4. MEDIA COVERAGE
// ==========================================

router.post('/gallery/media-coverages', verifyToken, async (req, res) => {
    try {
        const newMedia = new MediaCoverage({
            title: req.body.title,
            publisher: req.body.publisher,
            date: req.body.date,
            description: req.body.description,
            link: req.body.link
        });
        await newMedia.save();
        res.status(201).json({ message: "Media coverage added", mediaCoverage: newMedia });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/gallery/media-coverages', async (req, res) => {
    try {
        const media = await MediaCoverage.find().sort({ date: -1 });
        res.status(200).json(media);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/gallery/media-coverages/:id', verifyToken, async (req, res) => {
    try {
        await MediaCoverage.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Media coverage deleted" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
const mongoose = require('mongoose');

// Schema for Home Page Slider
const sliderSchema = new mongoose.Schema({
    title: { type: String, default: '' },
    subtitle: { type: String, default: '' },
    imageUrl: { type: String, required: true },
    publicId: { type: String, required: true } 
}, { timestamps: true });

// Schema for Image Gallery
const gallerySchema = new mongoose.Schema({
    imageUrl: { type: String, required: true },
    publicId: { type: String, required: true },
    // ALBUM FIELD ADDED
    album: { type: String, default: 'General Campus' }
}, { timestamps: true });

// Schema for YouTube Videos
const videoSchema = new mongoose.Schema({
    title: { type: String, required: true },
    youtubeId: { type: String, required: true }
}, { timestamps: true });

// Schema for Media / News Coverage
const mediaCoverageSchema = new mongoose.Schema({
    title: { type: String, required: true },
    publisher: { type: String, required: true },
    date: { type: Date, required: true },
    description: { type: String },
    link: { type: String }
}, { timestamps: true });

module.exports = {
    Slider: mongoose.model('Slider', sliderSchema),
    Gallery: mongoose.model('Gallery', gallerySchema),
    Video: mongoose.model('Video', videoSchema),
    MediaCoverage: mongoose.model('MediaCoverage', mediaCoverageSchema)
};
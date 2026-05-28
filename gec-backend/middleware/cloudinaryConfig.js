const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');
require('dotenv').config();

// Initialize Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// 1. Configuration for Profile Photos
const profileStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'gec_sheohar/profiles',
    resource_type: 'image', 
    format: async (req, file) => 'jpg', // Auto convert to jpg
    public_id: (req, file) => 'profile-' + Date.now(),
  }
});

// 2. Dynamic configuration for general documents (PDFs, raw files, mixed)
const documentParams = (folderName) => {
  return {
    cloudinary: cloudinary,
    params: async (req, file) => {
      const ext = file.originalname.split('.').pop().toLowerCase();
      const name = file.originalname.split('.')[0].replace(/[^a-zA-Z0-9]/g, "_");

      if (!['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext)) {
          return {
              folder: folderName,
              resource_type: 'raw', // Critical for PDFs
              public_id: `${name}-${Date.now()}.${ext}`
          };
      }
      return {
        folder: folderName,
        resource_type: 'auto',
        public_id: `${name}-${Date.now()}`
      };
    }
  };
};

// 3. Configurations for CMS (Sliders & Gallery)
const sliderStorage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'gec_sheohar_sliders',
        resource_type: 'image',
        format: async (req, file) => 'jpg',
        public_id: (req, file) => 'slider-' + Date.now(),
    }
});

const galleryStorage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'gec_sheohar_gallery',
        resource_type: 'image',
        format: async (req, file) => 'jpg',
        public_id: (req, file) => 'gallery-' + Date.now(),
    }
});

// --- FILTERS ---
const pdfFilter = (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
        cb(null, true);
    } else {
        cb(new Error('Only PDF files are allowed!'), false);
    }
};

const imageFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Only Image files are allowed!'), false);
    }
};

// --- MULTER INSTANCES ---
const uploadProfile = multer({ storage: profileStorage, fileFilter: imageFilter, limits: { fileSize: 2 * 1024 * 1024 } });
const uploadNotice = multer({ storage: new CloudinaryStorage(documentParams('gec_sheohar/notices')), fileFilter: pdfFilter, limits: { fileSize: 5 * 1024 * 1024 } });
const uploadAssignment = multer({ storage: new CloudinaryStorage(documentParams('gec_sheohar/assignments')) });
const uploadSubmission = multer({ storage: new CloudinaryStorage(documentParams('gec_sheohar/submissions')) });
const uploadMaterials = multer({ storage: new CloudinaryStorage(documentParams('gec_sheohar/materials')) });
const uploadLibrary = multer({ storage: new CloudinaryStorage(documentParams('gec_sheohar/library')) });
const uploadSlider = multer({ storage: sliderStorage, fileFilter: imageFilter });
const uploadGalleryImg = multer({ storage: galleryStorage, fileFilter: imageFilter });

// ACADEMIC CALENDAR UPLOAD INSTANCE
const uploadCalendar = multer({ 
    storage: new CloudinaryStorage(documentParams('gec_sheohar/calendar')), 
    fileFilter: pdfFilter, 
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB Limit
});
// multer instance for syllabus
const uploadSyllabus = multer({ 
    storage: new CloudinaryStorage(documentParams('gec_sheohar/syllabus')), 
    fileFilter: pdfFilter, 
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB Limit
});


module.exports = { 
  cloudinary, 
  uploadProfile, 
  uploadNotice, 
  uploadAssignment, 
  uploadSubmission, 
  uploadMaterials,
  uploadLibrary,
  uploadSlider,       
  uploadGalleryImg,
  uploadCalendar,
  uploadSyllabus
};
import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import cloudinary from '../config/cloudinary.js';

const createStorage = (folder) =>
  new CloudinaryStorage({
    cloudinary,
    params: {
      folder: `stayvynix/${folder}`,
      allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'avif'],
      transformation: [{ quality: 'auto:best' }, { fetch_format: 'auto' }],
    },
  });

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

// Property images uploader (up to 10 images, 10MB each)
export const uploadPropertyImages = multer({
  storage: createStorage('properties'),
  limits: { fileSize: 10 * 1024 * 1024, files: 10 },
  fileFilter,
}).array('images', 10);

// Avatar uploader (single image, 5MB)
export const uploadAvatar = multer({
  storage: createStorage('avatars'),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter,
}).single('avatar');

// Review photos (up to 5, 5MB each)
export const uploadReviewPhotos = multer({
  storage: createStorage('reviews'),
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
  fileFilter,
}).array('photos', 5);

// Circle cover image
export const uploadCircleImage = multer({
  storage: createStorage('circles'),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter,
}).single('coverImage');

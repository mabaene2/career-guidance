const multer = require('multer');
const { Storage } = require('@google-cloud/storage');
const path = require('path');

// Initialize Google Cloud Storage
const storage = new Storage({
  keyFilename: process.env.GOOGLE_CLOUD_KEY_FILE,
  projectId: process.env.GOOGLE_CLOUD_PROJECT_ID
});

const bucket = storage.bucket(process.env.GOOGLE_CLOUD_BUCKET_NAME);

// File filter function
const fileFilter = (req, file, cb) => {
  // Allowed file types
  const allowedTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, PDF, and DOC files are allowed.'), false);
  }
};

// Storage configuration for local development (optional)
const localStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Multer configuration for local storage (fallback)
const localUpload = multer({
  storage: localStorage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: fileFilter
});

// Upload to Google Cloud Storage
const uploadToGCS = async (file) => {
  try {
    const fileName = `uploads/${Date.now()}-${file.originalname}`;
    const fileUpload = bucket.file(fileName);

    const stream = fileUpload.createWriteStream({
      metadata: {
        contentType: file.mimetype,
      },
      resumable: false
    });

    return new Promise((resolve, reject) => {
      stream.on('error', (err) => {
        reject(err);
      });

      stream.on('finish', () => {
        // Make the file publicly accessible
        fileUpload.makePublic().then(() => {
          const publicUrl = `https://storage.googleapis.com/${bucket.name}/${fileName}`;
          resolve(publicUrl);
        }).catch(reject);
      });

      stream.end(file.buffer);
    });
  } catch (error) {
    console.error('Error uploading to GCS:', error);
    throw error;
  }
};

// Middleware for single file upload
const uploadSingle = (fieldName) => {
  return async (req, res, next) => {
    try {
      // Use local upload for development if GCS is not configured
      if (!process.env.GOOGLE_CLOUD_BUCKET_NAME) {
        return localUpload.single(fieldName)(req, res, next);
      }

      // Use memory storage for GCS upload
      const memoryStorage = multer.memoryStorage();
      const upload = multer({
        storage: memoryStorage,
        limits: { fileSize: 5 * 1024 * 1024 },
        fileFilter: fileFilter
      }).single(fieldName);

      upload(req, res, async (err) => {
        if (err) {
          return res.status(400).json({ error: err.message });
        }

        if (req.file) {
          try {
            const publicUrl = await uploadToGCS(req.file);
            req.file.publicUrl = publicUrl;
          } catch (uploadError) {
            console.error('Upload error:', uploadError);
            return res.status(500).json({ error: 'File upload failed' });
          }
        }

        next();
      });
    } catch (error) {
      console.error('Upload middleware error:', error);
      res.status(500).json({ error: 'Upload processing failed' });
    }
  };
};

// Middleware for multiple file upload
const uploadMultiple = (fieldName, maxCount = 5) => {
  return async (req, res, next) => {
    try {
      // Use local upload for development if GCS is not configured
      if (!process.env.GOOGLE_CLOUD_BUCKET_NAME) {
        return localUpload.array(fieldName, maxCount)(req, res, next);
      }

      // Use memory storage for GCS upload
      const memoryStorage = multer.memoryStorage();
      const upload = multer({
        storage: memoryStorage,
        limits: { fileSize: 5 * 1024 * 1024 },
        fileFilter: fileFilter
      }).array(fieldName, maxCount);

      upload(req, res, async (err) => {
        if (err) {
          return res.status(400).json({ error: err.message });
        }

        if (req.files && req.files.length > 0) {
          try {
            const uploadPromises = req.files.map(file => uploadToGCS(file));
            const publicUrls = await Promise.all(uploadPromises);
            req.files = req.files.map((file, index) => ({
              ...file,
              publicUrl: publicUrls[index]
            }));
          } catch (uploadError) {
            console.error('Upload error:', uploadError);
            return res.status(500).json({ error: 'File upload failed' });
          }
        }

        next();
      });
    } catch (error) {
      console.error('Upload middleware error:', error);
      res.status(500).json({ error: 'Upload processing failed' });
    }
  };
};

// Delete file from GCS
const deleteFromGCS = async (fileUrl) => {
  try {
    if (!fileUrl || !fileUrl.includes('storage.googleapis.com')) {
      return; // Not a GCS URL
    }

    const fileName = fileUrl.split('/').slice(-2).join('/');
    const file = bucket.file(fileName);

    await file.delete();
    console.log('File deleted from GCS:', fileName);
  } catch (error) {
    console.error('Error deleting file from GCS:', error);
    // Don't throw error to avoid breaking the flow
  }
};

// Validate file type
const validateFileType = (file, allowedTypes) => {
  return allowedTypes.includes(file.mimetype);
};

// Validate file size
const validateFileSize = (file, maxSize) => {
  return file.size <= maxSize;
};

module.exports = {
  uploadSingle,
  uploadMultiple,
  deleteFromGCS,
  validateFileType,
  validateFileSize
};

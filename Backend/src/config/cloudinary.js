import { v2 as cloudinary } from 'cloudinary';

const configureCloudinary = () => {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, CLOUDINARY_URL } = process.env;

  if (CLOUDINARY_URL) {
    cloudinary.config({ secure: true });
    return true;
  }

  if (CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET && !CLOUDINARY_API_SECRET.includes('<')) {
    cloudinary.config({
      cloud_name: CLOUDINARY_CLOUD_NAME,
      api_key: CLOUDINARY_API_KEY,
      api_secret: CLOUDINARY_API_SECRET,
      secure: true,
    });
    return true;
  }

  return false;
};

export const isCloudinaryConfigured = () => configureCloudinary();

export const uploadToCloudinary = async (filePathOrBuffer, options = {}) => {
  if (!configureCloudinary()) {
    throw new Error('Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env');
  }

  if (Buffer.isBuffer(filePathOrBuffer)) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'education_platform', resource_type: 'auto', ...options },
        (error, result) => {
          if (error) return reject(error);
          resolve(result);
        }
      );
      stream.end(filePathOrBuffer);
    });
  }

  return cloudinary.uploader.upload(filePathOrBuffer, {
    folder: 'education_platform',
    resource_type: 'auto',
    ...options,
  });
};

export default cloudinary;

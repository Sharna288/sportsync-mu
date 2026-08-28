const { v2: cloudinary } = require('cloudinary');
const { mkdir, writeFile } = require('fs/promises');
const path = require('path');
const { randomUUID } = require('crypto');

const isCloudinaryConfigured = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
}

function extensionFor(mimeType = '') {
  const extensions = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/gif': 'gif',
    'image/webp': 'webp'
  };
  return extensions[mimeType] || 'jpg';
}

async function saveLocally(buffer, folder, mimeType) {
  const category = String(folder || 'uploads').split('/').filter(Boolean).pop() || 'uploads';
  const uploadDirectory = path.resolve(__dirname, '..', '..', 'public', 'images', 'uploads', category);
  await mkdir(uploadDirectory, { recursive: true });

  const filename = `${Date.now()}-${randomUUID()}.${extensionFor(mimeType)}`;
  await writeFile(path.join(uploadDirectory, filename), buffer);
  return { url: `/images/uploads/${category}/${filename}`, publicId: `local/${category}/${filename}` };
}

function uploadBuffer(buffer, folder, mimeType) {
  if (!isCloudinaryConfigured) return saveLocally(buffer, folder, mimeType);

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder, resource_type: 'image' }, (error, result) => {
      if (error) return reject(error);
      resolve({ url: result.secure_url, publicId: result.public_id });
    });
    stream.end(buffer);
  });
}

module.exports = { cloudinary, isCloudinaryConfigured, uploadBuffer };

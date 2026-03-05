import { Storage } from '@google-cloud/storage';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function getPublicUrl(bucketName, filename) {
  return `https://storage.googleapis.com/${bucketName}/${filename}`;
}

export const uploadFile = async (req, res, next) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const bucketName = process.env.GCP_BUCKET_NAME;
    if (!bucketName) {
      return res.status(500).json({ success: false, message: 'GCP_BUCKET_NAME not configured' });
    }

    const creds = process.env.GOOGLE_APPLICATION_CREDENTIALS;
    const keyPath = creds
      ? path.isAbsolute(creds)
        ? creds
        : path.resolve(__dirname, '..', creds)
      : path.join(__dirname, '../keys/gcp-key.json');
    const projectId = process.env.GCP_PROJECT_ID || undefined;
    const storage = new Storage({ keyFilename: keyPath, projectId });
    const bucket = storage.bucket(bucketName);
    const ext = path.extname(req.file.originalname) || '';
    const baseName = path.basename(req.file.originalname, ext).replace(/\s+/g, '-').slice(0, 50);
    const filename = `uploads/${Date.now()}-${baseName}${ext}`;

    const file = bucket.file(filename);
    await file.save(req.file.buffer, {
      metadata: { contentType: req.file.mimetype || 'application/octet-stream' },
    });
    // With uniform bucket-level access, don't call makePublic(). For the URL to work,
    // grant the bucket "Public access" in GCP Console: Bucket → Permissions → Add principal
    // "allUsers" with role "Storage Object Viewer".

    const url = getPublicUrl(bucketName, filename);
    res.status(201).json({ success: true, url, filename });
  } catch (err) {
    next(err);
  }
};

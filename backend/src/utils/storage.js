const fs = require('fs');
const path = require('path');

const storageRoot = path.resolve(__dirname, '..', '..', 'storage');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

async function validateS3Credentials() {
  const bucket = process.env.S3_BUCKET || process.env.AWS_S3_BUCKET;
  if (!bucket) return { ok: false, message: 'No S3 bucket configured (AWS_S3_BUCKET or S3_BUCKET).' };

  // Attempt to check access using HeadBucket — this will validate credentials and permissions.
  try {
    const { S3Client, HeadBucketCommand } = require('@aws-sdk/client-s3');
    const region = process.env.AWS_REGION || process.env.S3_REGION || 'us-east-1';
    const client = new S3Client({ region });
    await client.send(new HeadBucketCommand({ Bucket: bucket }));
    return { ok: true };
  } catch (err) {
    // Provide actionable guidance based on error
    let hint = 'Ensure environment variables AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY are set, or the host has an IAM role.';
    if (err.name === 'NotFound' || err.$metadata?.httpStatusCode === 404) {
      hint = `Bucket \"${bucket}\" not found. Confirm the bucket exists and the name is correct.`;
    } else if (err.name === 'Forbidden' || err.$metadata?.httpStatusCode === 403) {
      hint = `Access denied to bucket \"${bucket}\". Ensure IAM policy allows s3:PutObject and s3:GetObject on the bucket.`;
    }
    return { ok: false, message: `S3 validation failed: ${err.message}`, hint };
  }
}

async function savePayslip(buffer, filename) {
  // If S3 configured, upload to S3
  const bucket = process.env.S3_BUCKET || process.env.AWS_S3_BUCKET;
  if (bucket) {
    // validate credentials and access before attempting upload
    const v = await validateS3Credentials();
    if (!v.ok) throw new Error(v.message + (v.hint ? ' ' + v.hint : ''));

    // lazy-load AWS S3 client to avoid requiring it when not used
    const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
    const region = process.env.AWS_REGION || process.env.S3_REGION || 'us-east-1';
    const client = new S3Client({ region });
    const key = `payslips/${Date.now()}-${filename}`.replace(/[^a-zA-Z0-9.\-_/]/g, '_');
    const params = {
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: 'application/octet-stream'
    };
    await client.send(new PutObjectCommand(params));
    // return s3://bucket/key URL format
    return `s3://${bucket}/${key}`;
  }

  const payslipDir = path.join(storageRoot, 'payslips');
  ensureDir(payslipDir);
  const safeName = `${Date.now()}-${filename}`.replace(/[^a-zA-Z0-9.\-_/]/g, '_');
  const full = path.join(payslipDir, safeName);
  await fs.promises.writeFile(full, buffer);
  return full;
}

async function saveFile(buffer, filename, folder = 'files') {
  const bucket = process.env.S3_BUCKET || process.env.AWS_S3_BUCKET;
  if (bucket) {
    const v = await validateS3Credentials();
    if (!v.ok) throw new Error(v.message + (v.hint ? ' ' + v.hint : ''));
    const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
    const region = process.env.AWS_REGION || process.env.S3_REGION || 'us-east-1';
    const client = new S3Client({ region });
    const key = `${folder}/${Date.now()}-${filename}`.replace(/[^a-zA-Z0-9.\-_/]/g, '_');
    const params = { Bucket: bucket, Key: key, Body: buffer, ContentType: 'application/octet-stream' };
    await client.send(new PutObjectCommand(params));
    return `s3://${bucket}/${key}`;
  }

  const dir = path.join(storageRoot, folder);
  ensureDir(dir);
  const safeName = `${Date.now()}-${filename}`.replace(/[^a-zA-Z0-9.\-_/]/g, '_');
  const full = path.join(dir, safeName);
  await fs.promises.writeFile(full, buffer);
  return full;
}

module.exports = { savePayslip, saveFile, validateS3Credentials };

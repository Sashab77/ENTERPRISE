const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');

// GET /payslips/:id/download
router.get('/:id/download', authenticate, requireRole(['Founder','CEO','HR Officer','Branch Manager']), async (req, res) => {
  try {
    const id = req.params.id;
    const [rows] = await pool.query('SELECT * FROM payslips WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ error: 'not found' });
    const p = rows[0];
    if (!p.file_path) return res.status(404).json({ error: 'no file attached' });

    const filePath = p.file_path;
    if (filePath.startsWith('s3://')) {
      // generate presigned URL
      const { S3Client, GetObjectCommand } = require('@aws-sdk/client-s3');
      const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
      // parse s3://bucket/key
      const parts = filePath.replace('s3://', '').split('/');
      const bucket = parts.shift();
      const key = parts.join('/');
      const region = process.env.AWS_REGION || process.env.S3_REGION || 'us-east-1';
      const client = new S3Client({ region });
      const cmd = new GetObjectCommand({ Bucket: bucket, Key: key });
      const url = await getSignedUrl(client, cmd, { expiresIn: 60 * 10 });
      return res.json({ url });
    }

    // local file path: send as attachment
    return res.download(filePath);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

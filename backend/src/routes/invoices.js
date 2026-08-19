const express = require('express');
const router = express.Router();
const pool = require('../db');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { logAudit } = require('../utils/audit');
const storage = require('../utils/storage');

// POST /invoices - upload invoice for an order (file in 'file')
router.post('/', authenticate, requireRole(['Accounts Officer','Chief of Accounts','Founder','CEO']), upload.single('file'), async (req, res) => {
  const { order_id } = req.body;
  if (!order_id) return res.status(400).json({ error: 'order_id required' });
  if (!req.file) return res.status(400).json({ error: 'file required' });
  try {
    const filePath = await storage.saveFile(req.file.buffer, req.file.originalname || 'invoice.pdf', 'invoices');
    const [result] = await pool.query('INSERT INTO invoices (order_id, uploaded_by, file_path) VALUES (?, ?, ?)', [order_id, req.user && req.user.userId || null, filePath]);
    await logAudit({ actorId: req.user && req.user.userId, actorRole: req.user && req.user.role, module: 'invoices', action: 'upload', targetId: order_id, details: { invoiceId: result.insertId, path: filePath }, ip: req.ip });
    const [rows] = await pool.query('SELECT * FROM invoices WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// GET /invoices/:id/download
router.get('/:id/download', authenticate, requireRole(['Founder','CEO','Accounts Officer','Chief of Accounts','Branch Manager']), async (req, res) => {
  try {
    const id = req.params.id;
    const [rows] = await pool.query('SELECT * FROM invoices WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ error: 'not found' });
    const inv = rows[0];
    if (!inv.file_path) return res.status(404).json({ error: 'no file attached' });
    const filePath = inv.file_path;
    if (filePath.startsWith('s3://')) {
      const { S3Client, GetObjectCommand } = require('@aws-sdk/client-s3');
      const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
      const parts = filePath.replace('s3://', '').split('/');
      const bucket = parts.shift();
      const key = parts.join('/');
      const region = process.env.AWS_REGION || process.env.S3_REGION || 'us-east-1';
      const client = new S3Client({ region });
      const cmd = new GetObjectCommand({ Bucket: bucket, Key: key });
      const url = await getSignedUrl(client, cmd, { expiresIn: 60 * 10 });
      return res.json({ url });
    }
    return res.download(filePath);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

module.exports = router;

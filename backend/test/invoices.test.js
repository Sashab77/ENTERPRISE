const express = require('express');
const request = require('supertest');
const sinon = require('sinon');
const chai = require('chai');
const expect = chai.expect;
const proxyquire = require('proxyquire');

describe('invoices routes', () => {
  let fakePool, router;
  beforeEach(() => {
    fakePool = { query: sinon.stub() };
    const fakeAuth = { authenticate: (req, res, next) => { req.user = { userId: 2, role: 'Accounts Officer' }; next(); } };
    const fakeRbac = { requireRole: () => (req, res, next) => next() };
    const fakeStorage = { saveFile: sinon.stub().resolves('s3://bucket/invoices/1.pdf') };
    const fakeAudit = { logAudit: sinon.stub().resolves() };
    router = proxyquire('../src/routes/invoices', { '../db': fakePool, '../middleware/auth': fakeAuth, '../middleware/rbac': fakeRbac, '../utils/storage': fakeStorage, '../utils/audit': fakeAudit });
  });

  it('uploads an invoice', async () => {
    fakePool.query.onCall(0).resolves([{ insertId: 22 }]);
    fakePool.query.onCall(1).resolves([[{ id: 22, file_path: 's3://bucket/invoices/1.pdf' }]]);
    const app = express(); app.use(express.json()); app.use('/', router);
    const res = await request(app).post('/').field('order_id', '10').attach('file', Buffer.from('pdf'), 'inv.pdf');
    expect(res.status).to.equal(201);
    expect(res.body).to.have.property('id', 22);
  });

  it('downloads an invoice (not found path returns error if missing)', async () => {
    fakePool.query.resolves([[{ id: 3, file_path: null }]]);
    const app = express(); app.use('/', router);
    const res = await request(app).get('/3/download');
    expect(res.status).to.equal(404);
  });
});

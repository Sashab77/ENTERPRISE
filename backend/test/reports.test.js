const express = require('express');
const request = require('supertest');
const sinon = require('sinon');
const chai = require('chai');
const expect = chai.expect;
const proxyquire = require('proxyquire');

describe('reports routes', () => {
  let fakePool, router;
  beforeEach(() => {
    fakePool = { query: sinon.stub() };
    const fakeAuth = { authenticate: (req, res, next) => { req.user = { userId: 3, role: 'Branch Manager' }; next(); } };
    const fakeRbac = { requireRole: () => (req, res, next) => next() };
    const fakeAudit = { logAudit: sinon.stub().resolves() };
    router = proxyquire('../src/routes/reports', { '../db': fakePool, '../middleware/auth': fakeAuth, '../middleware/rbac': fakeRbac, '../utils/audit': fakeAudit });
  });

  it('submits daily sales report', async () => {
    fakePool.query.onCall(0).resolves([{ insertId: 31 }]);
    fakePool.query.onCall(1).resolves([[{ id: 31 }]]);
    const app = express(); app.use(express.json()); app.use('/', router);
    const res = await request(app).post('/daily_sales').send({ branch_id: 1, date: '2026-08-01', sales_amount: 1000 });
    expect(res.status).to.equal(201);
    expect(res.body).to.have.property('id', 31);
  });

  it('lists reports', async () => {
    fakePool.query.resolves([[{ id: 1 }]]);
    const app = express(); app.use('/', router);
    const res = await request(app).get('/');
    expect(res.status).to.equal(200);
    expect(res.body).to.be.an('array');
  });
});

const express = require('express');
const request = require('supertest');
const sinon = require('sinon');
const chai = require('chai');
const expect = chai.expect;
const proxyquire = require('proxyquire');

describe('orders routes', () => {
  let fakePool, router;
  beforeEach(() => {
    fakePool = { query: sinon.stub() };
    const fakeAuth = { authenticate: (req, res, next) => { req.user = { userId: 1, role: 'Orders Clerk', employeeId: 1 }; next(); } };
    const fakeRbac = { requireRole: () => (req, res, next) => next() };
    const fakeAudit = { logAudit: sinon.stub().resolves() };
    router = proxyquire('../src/routes/orders', { '../db': fakePool, '../middleware/auth': fakeAuth, '../middleware/rbac': fakeRbac, '../utils/audit': fakeAudit });
  });

  it('creates an order', async () => {
    fakePool.query.onCall(0).resolves([{ insertId: 11 }]);
    fakePool.query.onCall(1).resolves([[{ id: 11, branch_id: 2 }]]);
    const app = express(); app.use(express.json()); app.use('/', router);
    const res = await request(app).post('/').send({ branch_id: 2, amount: 100 });
    expect(res.status).to.equal(201);
    expect(res.body).to.have.property('id', 11);
  });

  it('lists orders', async () => {
    fakePool.query.resolves([[{ id: 1 }]]);
    const app = express(); app.use('/', router);
    const res = await request(app).get('/');
    expect(res.status).to.equal(200);
    expect(res.body).to.be.an('array');
  });

  it('approves an order', async () => {
    fakePool.query.onCall(0).resolves([{ affectedRows: 1 }]);
    fakePool.query.onCall(1).resolves([[{ id: 5, status: 'approved' }]]);
    const app = express(); app.use(express.json()); app.use('/', router);
    const res = await request(app).post('/5/approve').send({});
    expect(res.status).to.equal(200);
    expect(res.body).to.have.property('status');
  });
});

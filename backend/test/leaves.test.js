const express = require('express');
const request = require('supertest');
const sinon = require('sinon');
const chai = require('chai');
const expect = chai.expect;
const proxyquire = require('proxyquire');

describe('leaves routes', () => {
  let fakePool, router;
  beforeEach(() => {
    fakePool = { query: sinon.stub() };
    const fakeAuth = { authenticate: (req, res, next) => { req.user = { userId: 4, role: 'Employee', employeeId: 4 }; next(); } };
    const fakeRbac = { requireRole: () => (req, res, next) => next() };
    const fakeAudit = { logAudit: sinon.stub().resolves() };
    router = proxyquire('../src/routes/leaves', { '../db': fakePool, '../middleware/auth': fakeAuth, '../middleware/rbac': fakeRbac, '../utils/audit': fakeAudit });
  });

  it('applies for leave', async () => {
    fakePool.query.onCall(0).resolves([{ insertId: 41 }]);
    fakePool.query.onCall(1).resolves([[{ id: 41 }]]);
    const app = express(); app.use(express.json()); app.use('/', router);
    const res = await request(app).post('/apply').send({ employee_id: 4, leave_type: 'annual', start_date: '2026-09-01', end_date: '2026-09-05' });
    expect(res.status).to.equal(201);
    expect(res.body).to.have.property('id', 41);
  });

  it('approves a leave', async () => {
    fakePool.query.onCall(0).resolves([{ affectedRows: 1 }]);
    fakePool.query.onCall(1).resolves([[{ id: 50, status: 'approved' }]]);
    const app = express(); app.use(express.json()); app.use('/', router);
    const res = await request(app).post('/50/approve').send({});
    expect(res.status).to.equal(200);
    expect(res.body).to.have.property('status');
  });
});

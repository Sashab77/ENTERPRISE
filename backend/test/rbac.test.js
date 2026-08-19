const chai = require('chai');
const expect = chai.expect;
const sinon = require('sinon');
const proxyquire = require('proxyquire');

describe('RBAC branchAccessForTargetEmployee middleware', () => {
  it('allows Founder without DB checks', async () => {
    const rbac = proxyquire('../src/middleware/rbac', { '../db': {} });
    const req = { user: { role: 'Founder' } };
    const res = {};
    let called = false;
    await new Promise((resolve) => rbac.branchAccessForTargetEmployee()(req, res, () => { called = true; resolve(); }));
    expect(called).to.be.true;
  });

  it('allows Branch Manager when branch matches', async () => {
    // stub pool.query to return target employee branch and manager's branch
    const fakePool = {
      query: sinon.stub()
    };
    // first call: SELECT branch_id FROM employees WHERE id = ? FOR targetEmployee
    fakePool.query.onCall(0).resolves([[{ branch_id: 3 }]]);
    // second call: SELECT branch_id FROM employees WHERE id = ? FOR manager
    fakePool.query.onCall(1).resolves([[{ branch_id: 3 }]]);

    const rbac = proxyquire('../src/middleware/rbac', { '../db': fakePool });
    const req = { user: { role: 'Branch Manager', employeeId: 10 }, params: { id: '20' } };
    const res = { status: () => ({ json: () => {} }) };
    let called = false;
    await new Promise((resolve) => rbac.branchAccessForTargetEmployee()(req, res, () => { called = true; resolve(); }));
    expect(called).to.be.true;
  });

  it('denies Branch Manager when branch mismatches', async () => {
    const fakePool = { query: sinon.stub() };
    fakePool.query.onCall(0).resolves([[{ branch_id: 5 }]]);
    fakePool.query.onCall(1).resolves([[{ branch_id: 3 }]]);
    const rbac = proxyquire('../src/middleware/rbac', { '../db': fakePool });
    const req = { user: { role: 'Branch Manager', employeeId: 10 }, params: { id: '20' } };
    const res = { status: (code) => ({ json: (obj) => { res._code = code; res._body = obj; } }) };
    await rbac.branchAccessForTargetEmployee()(req, res, () => {});
    expect(res._code).to.equal(403);
    expect(res._body).to.have.property('error');
  });
});

const chai = require('chai');
const expect = chai.expect;
const sinon = require('sinon');
const proxyquire = require('proxyquire');

describe('payrollService', () => {
  it('calculatePayroll inserts and returns payroll row', async () => {
    const fakePool = { query: sinon.stub() };
    fakePool.query.onCall(0).resolves([{ insertId: 123 }]);
    fakePool.query.onCall(1).resolves([[{ id: 123, employee_id: 1 }]]);
    const svc = proxyquire('../src/services/payrollService', { '../db': fakePool });
    const r = await svc.calculatePayroll({ employee_id: 1, period_start: '2026-01-01', period_end: '2026-01-31', gross_amount: 1000, deductions: 100 });
    expect(r).to.have.property('id', 123);
  });

  it('runPayroll inserts payroll for employees', async () => {
    const fakePool = { getConnection: sinon.stub() };
    const conn = { beginTransaction: sinon.stub(), query: sinon.stub(), commit: sinon.stub(), rollback: sinon.stub(), release: sinon.stub() };
    fakePool.getConnection.resolves(conn);
    conn.query.onCall(0).resolves([[{ id: 10 }, { id: 11 }]]); // select employees
    conn.query.onCall(1).resolves([{ insertId: 201 }]);
    conn.query.onCall(2).resolves([{ insertId: 202 }]);
    const svc = proxyquire('../src/services/payrollService', { '../db': fakePool });
    const result = await svc.runPayroll({ period_start: '2026-07-01', period_end: '2026-07-31', defaultGross: 500 });
    expect(result.count).to.equal(2);
  });
});

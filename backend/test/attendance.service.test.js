const chai = require('chai');
const expect = chai.expect;
const sinon = require('sinon');
const proxyquire = require('proxyquire');

describe('attendanceService', () => {
  it('checkin inserts or updates and returns row', async () => {
    const fakePool = { query: sinon.stub() };
    fakePool.query.onCall(0).resolves([{ insertId: 50 }]);
    fakePool.query.onCall(1).resolves([[{ id: 50, employee_id: 1 }]]);
    const svc = proxyquire('../src/services/attendanceService', { '../db': fakePool });
    const r = await svc.checkin({ employee_id: 1, work_date: '2026-07-01', check_in: '08:00:00' });
    expect(r).to.have.property('id', 50);
  });

  it('checkout updates and returns row', async () => {
    const fakePool = { query: sinon.stub() };
    fakePool.query.onCall(0).resolves([[{ id: 60 }]]);
    fakePool.query.onCall(1).resolves([{ affectedRows: 1 }]);
    fakePool.query.onCall(2).resolves([[{ id: 60, check_out: '17:00:00' }]]);
    const svc = proxyquire('../src/services/attendanceService', { '../db': fakePool });
    const r = await svc.checkout({ employee_id: 2, work_date: '2026-07-01', check_out: '17:00:00' });
    expect(r).to.have.property('id', 60);
  });
});

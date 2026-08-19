const request = require('supertest');
const expect = require('chai').expect;

describe('Payroll integration (skipped without TEST_DB)', function() {
  let app;
  before(function() {
    if (!process.env.TEST_DB && !process.env.TEST_DATABASE_URL) this.skip();
    app = require('../../backend/src/app');
  });

  it('runs payroll batch and exports CSV', async function() {
    // This requires TEST DB seeded with employees
    const agent = request(app);
    const runRes = await agent.post('/payroll/run').send({ period_start: '2026-07-01', period_end: '2026-07-31', defaultGross: 1000 });
    expect(runRes.status).to.be.oneOf([200,201]);
    expect(runRes.body).to.have.property('count');

    const exportRes = await agent.get('/payroll/export').query({ from: '2026-07-01', to: '2026-07-31' });
    expect(exportRes.status).to.equal(200);
    expect(exportRes.headers['content-type']).to.match(/text\/csv/);
  });
});

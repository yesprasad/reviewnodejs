import request from 'supertest';
import { app } from './app';

describe('review API', () => {
  it('returns health status', async () => expect((await request(app).get('/health')).status).toBe(200));
  it('returns a project summary', async () => {
    const response = await request(app).get('/projects/proj-api/summary');
    expect(response.body.data.averageScore).toBe(83);
  });
  it('maps missing reviews to a 404', async () => expect((await request(app).get('/reviews/nope')).status).toBe(404));
  it('supports paginated reviews with request tracing', async () => {
    const response = await request(app).get('/reviews?page=1&pageSize=1').set('x-request-id', 'test-request');
    expect(response.headers['x-request-id']).toBe('test-request');
    expect(response.body.meta.page.hasNext).toBe(true);
  });
  it('creates a pending review and attributes the actor', async () => {
    const response = await request(app).post('/reviews').set('x-actor', 'reviewer').send({ projectId: 'proj-cli', author: 'jordan', score: 81 });
    expect(response.status).toBe(201);
    expect(response.body.data.status).toBe('pending');
    expect((await request(app).get(`/audit-events?entityId=${response.body.data.id}`)).body.data[0].actor).toBe('reviewer');
  });
});

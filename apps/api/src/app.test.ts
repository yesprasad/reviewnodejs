import request from 'supertest';
import { app } from './app';

describe('review API', () => {
  it('returns health status', async () => expect((await request(app).get('/health')).status).toBe(200));
  it('returns a project summary', async () => {
    const response = await request(app).get('/projects/proj-api/summary');
    expect(response.body.data.averageScore).toBe(83);
  });
  it('maps missing reviews to a 404', async () => expect((await request(app).get('/reviews/nope')).status).toBe(404));
});

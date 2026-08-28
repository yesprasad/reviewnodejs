import { createReview, getReview, listAuditEvents, listProjects, listReviews, normalizePageRequest, summarizeProject } from './index';

describe('review domain', () => {
  it('lists only active projects by default', () => expect(listProjects()).toHaveLength(2));
  it('returns a review summary with status counts', () => {
    expect(summarizeProject('proj-api')).toEqual({ total: 2, averageScore: 83, statuses: { pending: 1, approved: 1, changes_requested: 0 } });
  });
  it('throws a typed error for an unknown review', () => expect(() => getReview('missing')).toThrow('was not found'));
  it('paginates reviews and records creation audit events', () => {
    const review = createReview({ projectId: 'proj-api', author: 'casey', score: 88 }, 'tester');
    expect(listReviews('proj-api', normalizePageRequest(2, 2)).items).toContainEqual(review);
    expect(listAuditEvents(review.id)[0].action).toBe('review.created');
  });
});

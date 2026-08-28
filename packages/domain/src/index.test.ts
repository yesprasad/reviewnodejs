import { getReview, listProjects, summarizeProject } from './index';

describe('review domain', () => {
  it('lists only active projects by default', () => expect(listProjects()).toHaveLength(2));
  it('returns a review summary with status counts', () => {
    expect(summarizeProject('proj-api')).toEqual({ total: 2, averageScore: 83, statuses: { pending: 1, approved: 1, changes_requested: 0 } });
  });
  it('throws a typed error for an unknown review', () => expect(() => getReview('missing')).toThrow('was not found'));
});

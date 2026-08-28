import { DomainError, ReviewStatus } from '@reviewnode/shared';

export interface Project { id: string; name: string; owner: string; active: boolean; }
export interface Review { id: string; projectId: string; author: string; status: ReviewStatus; score: number; }

const projects: Project[] = [
  { id: 'proj-api', name: 'Review API', owner: 'platform-team', active: true },
  { id: 'proj-cli', name: 'Review CLI', owner: 'developer-tools', active: true }
];
const reviews: Review[] = [
  { id: 'rev-100', projectId: 'proj-api', author: 'alex', status: 'approved', score: 92 },
  { id: 'rev-101', projectId: 'proj-api', author: 'sam', status: 'pending', score: 74 }
];

export function listProjects(includeInactive = false): Project[] {
  return includeInactive ? [...projects] : projects.filter((project) => project.active);
}

export function getReview(id: string): Review {
  const review = reviews.find((candidate) => candidate.id === id);
  if (!review) throw new DomainError('REVIEW_NOT_FOUND', `Review ${id} was not found`, 404);
  return review;
}

export function summarizeProject(projectId: string): { total: number; averageScore: number; statuses: Record<ReviewStatus, number> } {
  const projectReviews = reviews.filter((review) => review.projectId === projectId);
  const statuses: Record<ReviewStatus, number> = { pending: 0, approved: 0, changes_requested: 0 };
  projectReviews.forEach((review) => { statuses[review.status] += 1; });
  const averageScore = projectReviews.length === 0 ? 0 : Math.round(projectReviews.reduce((sum, review) => sum + review.score, 0) / projectReviews.length);
  return { total: projectReviews.length, averageScore, statuses };
}

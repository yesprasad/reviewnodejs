import { AuditEvent, DomainError, Page, PageRequest, ReviewStatus } from '@reviewnode/shared';

export interface Project { id: string; name: string; owner: string; active: boolean; }
export interface Review { id: string; projectId: string; author: string; status: ReviewStatus; score: number; }
export interface CreateReviewInput { projectId: string; author: string; score: number; }

const projects: Project[] = [
  { id: 'proj-api', name: 'Review API', owner: 'platform-team', active: true },
  { id: 'proj-cli', name: 'Review CLI', owner: 'developer-tools', active: true }
];
const reviews: Review[] = [
  { id: 'rev-100', projectId: 'proj-api', author: 'alex', status: 'approved', score: 92 },
  { id: 'rev-101', projectId: 'proj-api', author: 'sam', status: 'pending', score: 74 }
];
const auditEvents: AuditEvent[] = [];

function page<T>(items: T[], request: PageRequest): Page<T> {
  const start = (request.page - 1) * request.pageSize;
  return { items: items.slice(start, start + request.pageSize), page: request.page, pageSize: request.pageSize, total: items.length, hasNext: start + request.pageSize < items.length };
}

export function normalizePageRequest(pageNumber = 1, pageSize = 20): PageRequest {
  if (!Number.isInteger(pageNumber) || pageNumber < 1 || !Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) {
    throw new DomainError('INVALID_PAGINATION', 'page must be positive and pageSize must be between 1 and 100');
  }
  return { page: pageNumber, pageSize };
}

export function listProjects(includeInactive = false): Project[] {
  return includeInactive ? [...projects] : projects.filter((project) => project.active);
}

export function getReview(id: string): Review {
  const review = reviews.find((candidate) => candidate.id === id);
  if (!review) throw new DomainError('REVIEW_NOT_FOUND', `Review ${id} was not found`, 404);
  return review;
}

export function listReviews(projectId: string | undefined, request: PageRequest): Page<Review> {
  return page(projectId ? reviews.filter((review) => review.projectId === projectId) : reviews, request);
}

export function createReview(input: CreateReviewInput, actor: string): Review {
  if (!projects.some((project) => project.id === input.projectId)) throw new DomainError('PROJECT_NOT_FOUND', `Project ${input.projectId} was not found`, 404);
  if (!input.author.trim() || input.score < 0 || input.score > 100) throw new DomainError('INVALID_REVIEW', 'author and a score from 0 to 100 are required');
  const review: Review = { id: `rev-${100 + reviews.length}`, projectId: input.projectId, author: input.author.trim(), status: 'pending', score: input.score };
  reviews.push(review);
  auditEvents.push({ id: `audit-${auditEvents.length + 1}`, action: 'review.created', entityId: review.id, actor, occurredAt: new Date().toISOString() });
  return review;
}

export function listAuditEvents(entityId?: string): AuditEvent[] {
  return auditEvents.filter((event) => !entityId || event.entityId === entityId).map((event) => ({ ...event }));
}

export function summarizeProject(projectId: string): { total: number; averageScore: number; statuses: Record<ReviewStatus, number> } {
  const projectReviews = reviews.filter((review) => review.projectId === projectId);
  const statuses: Record<ReviewStatus, number> = { pending: 0, approved: 0, changes_requested: 0 };
  projectReviews.forEach((review) => { statuses[review.status] += 1; });
  const averageScore = projectReviews.length === 0 ? 0 : Math.round(projectReviews.reduce((sum, review) => sum + review.score, 0) / projectReviews.length);
  return { total: projectReviews.length, averageScore, statuses };
}

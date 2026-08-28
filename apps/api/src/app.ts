import express, { NextFunction, Request, Response } from 'express';
import { createReview, getReview, listAuditEvents, listReviews, listProjects, normalizePageRequest, summarizeProject } from '@reviewnode/domain';
import { ApiResponse, DomainError, Page } from '@reviewnode/shared';

export const app = express();
app.use(express.json());
app.use((req, res, next) => {
  const requestId = req.header('x-request-id') ?? `req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  res.setHeader('x-request-id', requestId);
  res.locals.requestId = requestId;
  next();
});
app.get('/health', (_req, res) => res.json({ data: { status: 'ok', service: 'review-api' }, meta: { requestId: res.locals.requestId } }));
app.get('/projects', (req, res: Response<ApiResponse<ReturnType<typeof listProjects>>>) => {
  const includeInactive = req.query.includeInactive === 'true';
  res.json({ data: listProjects(includeInactive) });
});
app.get('/reviews', (req, res: Response<ApiResponse<Page<ReturnType<typeof getReview>>>>) => {
  const page = normalizePageRequest(Number(req.query.page ?? 1), Number(req.query.pageSize ?? 20));
  const result = listReviews(typeof req.query.projectId === 'string' ? req.query.projectId : undefined, page);
  res.json({ data: result, meta: { requestId: res.locals.requestId, page: { page: result.page, pageSize: result.pageSize, total: result.total, hasNext: result.hasNext } } });
});
app.post('/reviews', (req, res: Response<ApiResponse<ReturnType<typeof createReview>>>) => {
  const actor = req.header('x-actor') ?? 'anonymous';
  res.status(201).json({ data: createReview(req.body, actor), meta: { requestId: res.locals.requestId } });
});
app.get('/projects/:projectId/summary', (req, res: Response<ApiResponse<ReturnType<typeof summarizeProject>>>) => {
  res.json({ data: summarizeProject(req.params.projectId) });
});
app.get('/reviews/:id', (req, res: Response<ApiResponse<ReturnType<typeof getReview>>>) => {
  res.json({ data: getReview(req.params.id) });
});
app.get('/audit-events', (req, res: Response) => {
  const entityId = typeof req.query.entityId === 'string' ? req.query.entityId : undefined;
  res.json({ data: listAuditEvents(entityId), meta: { requestId: res.locals.requestId } });
});
app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const requestId = res.locals.requestId;
  if (error instanceof DomainError) return res.status(error.statusCode).json({ error: { code: error.code, message: error.message }, meta: { requestId } });
  return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' }, meta: { requestId } });
});

import express, { NextFunction, Request, Response } from 'express';
import { getReview, listProjects, summarizeProject } from '@reviewnode/domain';
import { ApiResponse, DomainError } from '@reviewnode/shared';

export const app = express();
app.use(express.json());
app.get('/health', (_req, res) => res.json({ data: { status: 'ok', service: 'review-api' } }));
app.get('/projects', (req, res: Response<ApiResponse<ReturnType<typeof listProjects>>>) => {
  const includeInactive = req.query.includeInactive === 'true';
  res.json({ data: listProjects(includeInactive) });
});
app.get('/projects/:projectId/summary', (req, res: Response<ApiResponse<ReturnType<typeof summarizeProject>>>) => {
  res.json({ data: summarizeProject(req.params.projectId) });
});
app.get('/reviews/:id', (req, res: Response<ApiResponse<ReturnType<typeof getReview>>>) => {
  res.json({ data: getReview(req.params.id) });
});
app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof DomainError) return res.status(error.statusCode).json({ error: { code: error.code, message: error.message } });
  return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } });
});

export type ReviewStatus = 'pending' | 'approved' | 'changes_requested';

export interface ApiResponse<T> { data: T; meta?: { requestId: string }; }

export class DomainError extends Error {
  constructor(public readonly code: string, message: string, public readonly statusCode = 400) {
    super(message);
    this.name = 'DomainError';
  }
}

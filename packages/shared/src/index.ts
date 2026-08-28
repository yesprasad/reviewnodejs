export type ReviewStatus = 'pending' | 'approved' | 'changes_requested';
export type SortDirection = 'asc' | 'desc';

export interface PageRequest { page: number; pageSize: number; }
export interface Page<T> { items: T[]; page: number; pageSize: number; total: number; hasNext: boolean; }
export interface RequestContext { requestId: string; actor?: string; }
export interface AuditEvent { id: string; action: string; entityId: string; actor: string; occurredAt: string; }

export interface ApiResponse<T> { data: T; meta?: { requestId: string; page?: Omit<Page<unknown>, 'items'> }; }

export class DomainError extends Error {
  constructor(public readonly code: string, message: string, public readonly statusCode = 400) {
    super(message);
    this.name = 'DomainError';
  }
}

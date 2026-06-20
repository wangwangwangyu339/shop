import { NextRequest, NextResponse } from "next/server";

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: string;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export function ok<T>(data: T): NextResponse<ApiSuccessResponse<T>> {
  return NextResponse.json({ success: true, data });
}

export function okEmpty(): NextResponse<{ success: true }> {
  return NextResponse.json({ success: true });
}

export function err(error: string, status = 400): NextResponse<ApiErrorResponse> {
  return NextResponse.json({ success: false, error }, { status });
}

export function notFound(label: string): NextResponse<ApiErrorResponse> {
  return err(`${label}不存在`, 404);
}

export async function parseBody<T>(req: NextRequest): Promise<T | null> {
  try {
    return await req.json() as T;
  } catch {
    return null;
  }
}

export function parseBodyOrError<T>(
  req: NextRequest
): Promise<{ body: T; error: null } | { body: null; error: NextResponse<ApiErrorResponse> }> {
  return req
    .json()
    .then((body: T) => ({ body, error: null }))
    .catch(() => ({ body: null, error: err("请求体格式错误", 400) }));
}

export async function resolveParams(params: Promise<{ id: string }>): Promise<string> {
  const { id } = await params;
  return id;
}

export function parsePagination(searchParams: URLSearchParams): { page: number; pageSize: number } {
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") || 10)));
  return { page, pageSize };
}

export function paginate<T>(list: T[], page: number, pageSize: number) {
  const total = list.length;
  const start = (page - 1) * pageSize;
  const items = list.slice(start, start + pageSize);
  return { items, total, page, pageSize };
}

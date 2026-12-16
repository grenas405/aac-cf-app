import { err, ok, type Result } from '../shared/result';
import type { ProblemCode } from './http';

export type BodyError = Extract<ProblemCode, 'unsupported_media_type' | 'payload_too_large' | 'bad_json'>;

export const BODY_ERROR_STATUS: Readonly<Record<BodyError, number>> = {
  unsupported_media_type: 415,
  payload_too_large: 413,
  bad_json: 400,
};

/** Read a JSON object body: JSON content type only, size-capped before and after reading. */
export const readJsonObject = async (
  request: Request,
  maxBytes: number,
): Promise<Result<Readonly<Record<string, unknown>>, BodyError>> => {
  const contentType = (request.headers.get('Content-Type') ?? '').toLowerCase();
  if (!contentType.startsWith('application/json')) return err('unsupported_media_type');

  const declared = Number(request.headers.get('Content-Length') ?? '0');
  if (Number.isFinite(declared) && declared > maxBytes) return err('payload_too_large');

  const text = await request.text();
  if (new TextEncoder().encode(text).length > maxBytes) return err('payload_too_large');

  try {
    const data: unknown = JSON.parse(text);
    return typeof data === 'object' && data !== null && !Array.isArray(data)
      ? ok(data as Record<string, unknown>)
      : err('bad_json');
  } catch {
    return err('bad_json');
  }
};

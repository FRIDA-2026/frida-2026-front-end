const NO_CONTENT_STATUS = new Set([204, 205, 304]);

type ApiErrorConstructor = new (args: {
  message: string;
  kind: 'http';
  status?: number;
}) => Error;

export async function parseBody(
  res: Response,
  ErrorClass: ApiErrorConstructor,
): Promise<unknown> {
  if (NO_CONTENT_STATUS.has(res.status)) return null;

  const ct = res.headers.get('content-type') || '';
  const isJson = ct.includes('application/json');

  if (isJson) {
    try {
      return await res.json();
    } catch {
      throw new ErrorClass({
        kind: 'http',
        status: res.status,
        message: `Invalid JSON response (status ${res.status}).`,
      });
    }
  }

  return await res.text().catch(() => '');
}

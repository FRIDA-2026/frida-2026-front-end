import { NextResponse } from 'next/server';
import { ALLOWED, PARSERS } from '@/lib/fileParsers';
import { buildColumns } from '@/lib/columnStats';

function parseUpload(
  id: string,
  file: File,
  ext: string,
): Promise<NextResponse> {
  return file
    .arrayBuffer()
    .then((buffer) => {
      const parser = PARSERS[ext];
      return parser(Buffer.from(buffer)).then(({ headers, rows }) => {
        const columns = buildColumns(headers, rows);
        return NextResponse.json({
          dataset_id: id,
          format: ext,
          total_rows: rows.length,
          total_columns: columns.length,
          columns,
          preview_rows: rows.slice(0, 5),
        });
      });
    })
    .catch((e: unknown) =>
      NextResponse.json(
        { error: e instanceof Error ? e.message : 'Failed to parse file' },
        { status: 400 },
      ),
    );
}

function validateAndParse(
  params: Promise<{ id: string }>,
  formData: Promise<FormData>,
): Promise<NextResponse> {
  return params.then(({ id }) =>
    formData.then((fd) => {
      const file = fd.get('file') as File | null;
      if (!file) {
        return NextResponse.json(
          { error: 'No file provided' },
          { status: 400 },
        );
      }
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (!ext || !ALLOWED.has(ext)) {
        return NextResponse.json(
          { error: `Unsupported format: ${ext || '(none)'}` },
          { status: 400 },
        );
      }
      return parseUpload(id, file, ext);
    }),
  );
}

export function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return validateAndParse(params, request.formData());
}

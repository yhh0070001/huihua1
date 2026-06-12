import archiver from 'archiver';
import { Response } from 'express';
import fs from 'fs';

export const streamZip = (
  res: Response,
  files: Array<{ path: string; name: string }>,
  zipName: string,
): Promise<void> => {
  return new Promise((resolve, reject) => {
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(zipName)}.zip"`);

    const archive = archiver('zip', { zlib: { level: 5 } });
    archive.on('error', reject);
    archive.on('end', resolve);
    archive.pipe(res);

    for (const file of files) {
      if (fs.existsSync(file.path)) {
        archive.file(file.path, { name: file.name });
      }
    }
    archive.finalize();
  });
};

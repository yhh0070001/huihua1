import path from 'path';

export const STORAGE_CONFIG = {
  uploadsDir: path.join(process.cwd(), 'uploads'),
  filesDir: path.join(process.cwd(), 'uploads/files'),
  chunksDir: path.join(process.cwd(), 'uploads/chunks'),
  avatarsDir: path.join(process.cwd(), 'uploads/avatars'),
  chunkSize: 2 * 1024 * 1024, // 2MB
  maxFileSize: 2 * 1024 * 1024 * 1024, // 2GB
  allowedExtensions: [
    '.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.svg',
    '.mp4', '.webm', '.avi', '.mov', '.mkv',
    '.mp3', '.wav', '.ogg', '.flac', '.aac',
    '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx',
    '.txt', '.md', '.js', '.ts', '.json', '.xml', '.html', '.css',
    '.zip', '.rar', '.7z', '.tar', '.gz',
  ],
  blockedExtensions: ['.exe', '.bat', '.sh', '.cmd', '.com', '.msi', '.dll', '.vbs'],
};

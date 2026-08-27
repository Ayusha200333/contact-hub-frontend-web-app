import client from './client';
import type { FileMetaData } from '../types/contact';

/**
 * Fetch all uploaded files from the file-service via the API Gateway.
 * GET /files
 *
 * Returns FileMetaData[]: array of { id, fileName, objectName, contentType, fileSize, fileUrl }
 */
export async function getFiles(): Promise<FileMetaData[]> {
  const response = await client.get<FileMetaData[]>('/files');
  return response.data;
}

/**
 * Upload a file to the file-service via the API Gateway.
 * POST /files/upload  (multipart/form-data, field name: "file")
 *
 * Returns FileMetaData: { id, fileName, objectName, contentType, fileSize, fileUrl }
 */
export async function uploadFile(file: File): Promise<FileMetaData> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await client.post<FileMetaData>('/files/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
}

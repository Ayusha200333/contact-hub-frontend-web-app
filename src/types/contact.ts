// TypeScript interfaces matching the real backend API contract.
// user-service: GET/POST /users → { id, name, email, contact }
// file-service: GET /files → FileMetaData[]

export interface Contact {
  id: number;
  name: string;
  email: string;
  contact: string;
}

export interface CreateContactRequest {
  name: string;
  email: string;
  contact: string;
}

export interface FileMetaData {
  id: string;
  fileName: string;
  objectName: string;
  contentType: string;
  fileSize: number;
  fileUrl: string;
}

export interface ApiErrorResponse {
  message: string;
  status: number;
  timestamp?: string;
}

// Form validation shape
export interface ContactFormValues {
  name: string;
  email: string;
  contact: string;
}

export interface ContactFormErrors {
  name?: string;
  email?: string;
  contact?: string;
}

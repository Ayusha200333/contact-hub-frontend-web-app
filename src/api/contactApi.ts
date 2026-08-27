import client from './client';
import type { Contact, CreateContactRequest } from '../types/contact';

/**
 * Fetch all contacts from the user-service via the API Gateway.
 * GET /users
 */
export async function getContacts(): Promise<Contact[]> {
  const response = await client.get<Contact[]>('/users');
  return response.data;
}

/**
 * Create a new contact via the user-service through the API Gateway.
 * POST /users
 */
export async function createContact(data: CreateContactRequest): Promise<Contact> {
  const response = await client.post<Contact>('/users', data);
  return response.data;
}

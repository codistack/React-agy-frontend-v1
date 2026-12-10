import axios from 'axios';
import type { ApiErrorResponse } from '../types';

/**
 * Checks whether an error was triggered by an aborted/canceled request.
 */
export function isRequestCanceled(error: unknown): boolean {
  return axios.isCancel(error) || (error instanceof DOMException && error.name === 'AbortError');
}

/**
 * Extracts a human-readable error message from an unknown thrown value.
 */
export function getApiErrorMessage(
  error: unknown,
  fallbackMessage: string,
  statusMessages?: Partial<Record<number, string>>
): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const status = error.response?.status;
    const responseMessage = error.response?.data?.message;
    if (responseMessage) {
      return responseMessage;
    }
    if (status && statusMessages?.[status]) {
      return statusMessages[status] as string;
    }
  }
  return fallbackMessage;
}

/**
 * Extracts field-level validation errors returned by the API, if present.
 */
export function getApiFieldErrors(error: unknown): Record<string, string> | null {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const fieldErrors = error.response?.data?.errors;
    if (fieldErrors && Object.keys(fieldErrors).length > 0) {
      return fieldErrors;
    }
  }
  return null;
}

/**
 * Checks whether an Axios error matches a specific HTTP status code.
 */
export function hasHttpStatus(error: unknown, status: number): boolean {
  return axios.isAxiosError(error) && error.response?.status === status;
}

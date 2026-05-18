/**
 * API 客户端工具
 */

import { ApiResponse } from './types';

const API_BASE_URL = '/api';

export interface ApiRequestError extends Error {
    status?: number;
}

class ApiClient {
    private get token(): string | null {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('token');
        }
        return null;
    }

    private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
        const url = `${API_BASE_URL}${path}`;
        const headers = new Headers(options.headers);

        if (this.token) {
            headers.set('Authorization', `Bearer ${this.token}`);
        }

        if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
            headers.set('Content-Type', 'application/json');
        }

        const response = await fetch(url, {
            ...options,
            headers,
        });

        const data = await response.json();

        if (!response.ok) {
            if (response.status === 401 && typeof window !== 'undefined') {
                localStorage.removeItem('token');
                if (window.location.pathname !== '/login') {
                    window.location.href = '/login';
                }
            }
            const error = new Error(data.error || '请求失败') as ApiRequestError;
            error.status = response.status;
            throw error;
        }

        return data;
    }

    async get<T>(path: string, options: RequestInit = {}): Promise<T> {
        return this.request<T>(path, { ...options, method: 'GET' });
    }

    async post<T>(path: string, body?: any, options: RequestInit = {}): Promise<T> {
        return this.request<T>(path, {
            ...options,
            method: 'POST',
            body: body instanceof FormData ? body : JSON.stringify(body),
        });
    }

    async put<T>(path: string, body?: any, options: RequestInit = {}): Promise<T> {
        return this.request<T>(path, {
            ...options,
            method: 'PUT',
            body: body instanceof FormData ? body : JSON.stringify(body),
        });
    }

    async delete<T>(path: string, options: RequestInit = {}): Promise<T> {
        return this.request<T>(path, { ...options, method: 'DELETE' });
    }
}

export const apiClient = new ApiClient();

/**
 * 类型定义文件
 */

export type Role = 'USER' | 'ADMIN';

export interface User {
    id: string;
    email: string;
    nickname: string;
    role: Role;
    createdAt?: string;
}

export interface LoginInput {
    email: string;
    password: string;
}

export interface RegisterInput {
    email: string;
    password: string;
    nickname: string;
}

export interface AuthResponse {
    token: string;
    user: User;
}

export type RentType = 'WHOLE' | 'SHARED';
export type ListingStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface Listing {
    id: string;
    title: string;
    rent: number;
    address: string;
    rentType: RentType;
    area?: number;
    floor?: string;
    tags: string[];
    description?: string;
    contactPhone?: string;
    images: string[];
    status: ListingStatus;
    rejectReason?: string;
    authorId: string;
    author?: {
        id: string;
        nickname: string;
        email?: string;
    };
    createdAt: string;
    updatedAt: string;
}

export interface CreateListingInput {
    title: string;
    rent: number;
    address: string;
    rentType: RentType;
    area?: number;
    floor?: string;
    tags?: string[];
    description?: string;
    contactPhone: string;
    images?: string[];
}

export interface UpdateListingInput extends Partial<CreateListingInput> { }

export interface ListingQuery {
    page?: number;
    limit?: number;
    rentType?: RentType;
    minRent?: number;
    maxRent?: number;
    keyword?: string;
}

export interface ReviewInput {
    status: 'APPROVED' | 'REJECTED';
    rejectReason?: string;
}

export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

export interface PaginatedResponse<T> {
    success: boolean;
    data: T[];
    pagination: PaginationInfo;
}

export interface PaginationInfo {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface ApiError {
    success: false;
    error: string;
}

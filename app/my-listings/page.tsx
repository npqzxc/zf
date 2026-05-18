'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { apiClient } from '@/lib/api-client';
import { Listing, PaginationInfo, PaginatedResponse } from '@/lib/types';
import Pagination from '@/components/common/Pagination';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/stores/auth-store';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import { Trash2, ExternalLink } from 'lucide-react';

export default function MyListingsPage() {
    const { isLoggedIn, loading: authLoading } = useAuth();
    const [listings, setListings] = useState<Listing[]>([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState<PaginationInfo | null>(null);
    const [page, setPage] = useState(1);
    const [pendingDelete, setPendingDelete] = useState<Listing | null>(null);
    const [deleteLoading, setDeleteLoading] = useState(false);

    const fetchMyListings = async (p: number) => {
        setLoading(true);
        try {
            const res = await apiClient.get<PaginatedResponse<Listing>>(`/listings/my?page=${p}&limit=10`);
            setListings(res.data);
            setPagination(res.pagination);
        } catch (error: any) {
            toast.error(error.message || '加载失败');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isLoggedIn) {
            fetchMyListings(page);
        }
    }, [isLoggedIn, page]);

    const handleDelete = async () => {
        if (!pendingDelete) return;
        setDeleteLoading(true);
        try {
            await apiClient.delete(`/listings/${pendingDelete.id}`);
            toast.success('删除成功');
            setPendingDelete(null);
            fetchMyListings(page);
        } catch (error: any) {
            toast.error(error.message || '删除失败');
        } finally {
            setDeleteLoading(false);
        }
    };

    const getStatusInfo = (status: string) => {
        switch (status) {
            case 'PENDING':
                return { text: '待审核', class: 'badge-pending' };
            case 'APPROVED':
                return { text: '已通过', class: 'badge-approved' };
            case 'REJECTED':
                return { text: '已驳回', class: 'badge-rejected' };
            default:
                return { text: status, class: '' };
        }
    };

    if (authLoading) return null;
    if (!isLoggedIn) return <div>请先登录</div>;

    return (
        <div className="min-h-screen flex flex-col bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.14),_transparent_26%),linear-gradient(180deg,_#f8fbff,_#ffffff)]">
            <Navbar />

            <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-10 sm:px-6 lg:px-8">
                <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-semibold tracking-tight text-slate-950">我的发布</h1>
                        <p className="mt-2 text-slate-500">管理您发布的房源、审核状态和联系方式展示。</p>
                    </div>
                    <Link href="/publish" className="btn btn-primary">
                        发布新房源
                    </Link>
                </div>

                {loading ? (
                    <div className="text-center py-20">
                        <p className="text-slate-500">加载中...</p>
                    </div>
                ) : listings.length === 0 ? (
                    <div className="rounded-[32px] border border-dashed border-slate-300 bg-white/80 py-20 text-center shadow-[0_20px_60px_rgba(15,23,42,0.06)]">
                        <p className="mb-6 text-lg font-medium text-slate-700">您还没有发布任何房源</p>
                        <Link href="/publish" className="btn btn-primary px-8">
                            立即发布
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {listings.map((listing) => {
                            const status = getStatusInfo(listing.status);
                            const coverImage = listing.images?.[0];
                            return (
                                <div key={listing.id} className="card flex flex-col gap-5 md:flex-row md:items-center">
                                    <div className="flex items-start gap-4 md:flex-1">
                                        <div className="h-24 w-28 flex-none overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                                            {coverImage ? (
                                                <img src={coverImage} alt={listing.title} className="h-full w-full object-cover" />
                                            ) : (
                                                <div className="flex h-full w-full items-center justify-center text-2xl">🏠</div>
                                            )}
                                        </div>

                                        <div className="flex-1">
                                            <div className="mb-2 flex flex-wrap items-center gap-2">
                                                <h3 className="line-clamp-1 text-lg font-semibold text-slate-950">{listing.title}</h3>
                                                <span className={`badge ${status.class}`}>
                                                    {status.text}
                                                </span>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
                                                <span className="text-base font-semibold text-slate-950">¥{listing.rent}/月</span>
                                                <span>{listing.rentType === 'WHOLE' ? '整租' : '合租'}</span>
                                                {listing.area && <span>{listing.area}㎡</span>}
                                                {listing.contactPhone && <span>{listing.contactPhone}</span>}
                                            </div>

                                            <p className="mt-2 text-sm text-slate-500">📍 {listing.address}</p>

                                            {listing.status === 'REJECTED' && listing.rejectReason && (
                                                <div className="mt-3 rounded-2xl border border-rose-100 bg-rose-50 p-3 text-sm text-rose-600">
                                                    驳回原因：{listing.rejectReason}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex w-full items-center gap-2 md:ml-auto md:w-auto md:justify-end">
                                        <Link
                                            href={`/listings/${listing.id}`}
                                            className="btn btn-secondary flex-1 text-sm md:flex-none"
                                        >
                                            <ExternalLink className="mr-1 h-4 w-4" />
                                            查看
                                        </Link>
                                        <button
                                            onClick={() => setPendingDelete(listing)}
                                            className="btn btn-danger flex-1 text-sm md:flex-none"
                                        >
                                            <Trash2 className="mr-1 h-4 w-4" />
                                            删除
                                        </button>
                                    </div>
                                </div>
                            );
                        })}

                        {pagination && pagination.totalPages > 1 && (
                            <div className="mt-8 flex justify-center">
                                <Pagination current={pagination.page} total={pagination.totalPages} onChange={setPage} />
                            </div>
                        )}
                    </div>
                )}
            </main>

            <Footer />

            <ConfirmDialog
                open={!!pendingDelete}
                title="删除房源"
                description={pendingDelete ? `确定删除“${pendingDelete.title}”吗？` : '确定删除当前房源吗？'}
                confirmLabel="确认删除"
                tone="danger"
                loading={deleteLoading}
                onCancel={() => {
                    if (deleteLoading) return;
                    setPendingDelete(null);
                }}
                onConfirm={handleDelete}
            />
        </div>
    );
}

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { apiClient } from '@/lib/api-client';
import { Listing, PaginationInfo, PaginatedResponse, ListingStatus } from '@/lib/types';
import Pagination from '@/components/common/Pagination';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/stores/auth-store';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import { Trash2, ExternalLink, CheckCircle, XCircle } from 'lucide-react';

export default function AdminPage() {
    const { isAdmin, loading: authLoading } = useAuth();
    const [listings, setListings] = useState<Listing[]>([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState<PaginationInfo | null>(null);
    const [page, setPage] = useState(1);
    const [currentStatus, setCurrentStatus] = useState<ListingStatus>('PENDING');
    const [pendingDelete, setPendingDelete] = useState<Listing | null>(null);
    const [deleteLoading, setDeleteLoading] = useState(false);

    // 审核相关的状态
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [reviewingListing, setReviewingListing] = useState<Listing | null>(null);
    const [reviewForm, setReviewForm] = useState({
        status: 'APPROVED' as 'APPROVED' | 'REJECTED',
        rejectReason: '',
    });
    const [reviewLoading, setReviewLoading] = useState(false);

    const fetchListings = async (p: number, status: ListingStatus) => {
        setLoading(true);
        try {
            const res = await apiClient.get<PaginatedResponse<Listing>>(`/admin/listings?page=${p}&limit=10&status=${status}`);
            setListings(res.data);
            setPagination(res.pagination);
        } catch (error: any) {
            toast.error(error.message || '加载失败');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isAdmin) {
            fetchListings(page, currentStatus);
        }
    }, [isAdmin, page, currentStatus]);

    const handleDelete = async () => {
        if (!pendingDelete) return;
        setDeleteLoading(true);
        try {
            await apiClient.delete(`/admin/listings/${pendingDelete.id}`);
            toast.success('删除成功');
            setPendingDelete(null);
            fetchListings(page, currentStatus);
        } catch (error: any) {
            toast.error(error.message || '删除失败');
        } finally {
            setDeleteLoading(false);
        }
    };

    const openReviewModal = (listing: Listing) => {
        setReviewingListing(listing);
        setReviewForm({ status: 'APPROVED', rejectReason: '' });
        setShowReviewModal(true);
    };

    const submitReview = async () => {
        if (!reviewingListing) return;
        if (reviewForm.status === 'REJECTED' && !reviewForm.rejectReason.trim()) {
            toast.error('请填写驳回原因');
            return;
        }

        setReviewLoading(true);
        try {
            await apiClient.post(`/admin/listings/${reviewingListing.id}/review`, reviewForm);
            toast.success(reviewForm.status === 'APPROVED' ? '已通过该房源' : '已驳回该房源');
            setShowReviewModal(false);
            fetchListings(page, currentStatus);
        } catch (error: any) {
            toast.error(error.message || '操作失败');
        } finally {
            setReviewLoading(false);
        }
    };

    if (authLoading) return null;
    if (!isAdmin) return <div className="p-8 text-center text-red-500">权限不足</div>;

    return (
        <div className="min-h-screen flex flex-col bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.14),_transparent_26%),linear-gradient(180deg,_#f8fbff,_#ffffff)]">
            <Navbar />

            <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-10 sm:px-6 lg:px-8">
                <h1 className="mb-8 text-3xl font-semibold tracking-tight text-slate-950">房源审核管理</h1>

                <div className="mb-8 flex w-fit space-x-2 rounded-[24px] border border-slate-200 bg-white/90 p-1.5 shadow-sm">
                    {(['PENDING', 'APPROVED', 'REJECTED'] as ListingStatus[]).map((status) => (
                        <button
                            key={status}
                            onClick={() => {
                                setCurrentStatus(status);
                                setPage(1);
                            }}
                            className={`rounded-2xl px-6 py-2.5 font-medium transition-all ${currentStatus === status
                                    ? 'bg-slate-950 text-white shadow-lg'
                                    : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            {status === 'PENDING' ? '待审核' : status === 'APPROVED' ? '已通过' : '已驳回'}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div className="text-center py-20">
                        <p className="text-slate-500">加载中...</p>
                    </div>
                ) : listings.length === 0 ? (
                    <div className="rounded-[32px] border border-dashed border-slate-300 bg-white/80 py-20 text-center shadow-[0_20px_60px_rgba(15,23,42,0.06)]">
                        <p className="text-slate-500">暂无{currentStatus === 'PENDING' ? '待审核' : currentStatus === 'APPROVED' ? '已通过' : '已驳回'}的房源</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {listings.map((listing) => (
                            <div key={listing.id} className="card border-l-4 border-l-sky-500">
                                <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                                    <div className="flex-1 space-y-3">
                                        <h3 className="text-lg font-semibold text-slate-950">{listing.title}</h3>

                                        <div className="grid grid-cols-2 gap-4 text-sm text-slate-600 lg:grid-cols-4">
                                            <div>
                                                <span className="text-slate-400">租金：</span>
                                                <span className="font-semibold text-slate-950">¥{listing.rent}/月</span>
                                            </div>
                                            <div>
                                                <span className="text-slate-400">类型：</span>
                                                {listing.rentType === 'WHOLE' ? '整租' : '合租'}
                                            </div>
                                            {listing.area && (
                                                <div>
                                                    <span className="text-slate-400">面积：</span>
                                                    {listing.area}㎡
                                                </div>
                                            )}
                                            <div>
                                                <span className="text-slate-400">时间：</span>
                                                {new Date(listing.createdAt).toLocaleDateString()}
                                            </div>
                                        </div>

                                        <p className="text-sm text-slate-600">
                                            <span className="text-slate-400">地址：</span>
                                            {listing.address}
                                        </p>

                                        {listing.author && (
                                            <p className="flex items-center text-xs text-slate-500">
                                                <span className="text-slate-400">发布者：</span>
                                                <span className="mr-2 font-medium">{listing.author.nickname}</span>
                                                <span className="text-slate-400">({listing.author.email})</span>
                                            </p>
                                        )}

                                        {listing.status === 'REJECTED' && listing.rejectReason && (
                                            <div className="rounded-2xl border border-rose-100 bg-rose-50 p-3 text-sm text-rose-600">
                                                驳回原因：{listing.rejectReason}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex w-full flex-col gap-2 md:w-auto">
                                        <Link
                                            href={`/listings/${listing.id}`}
                                            className="btn btn-secondary text-sm"
                                        >
                                            <ExternalLink className="mr-1 h-4 w-4" />
                                            查看详情
                                        </Link>
                                        {listing.status === 'PENDING' && (
                                            <button
                                                onClick={() => openReviewModal(listing)}
                                                className="btn btn-primary text-sm"
                                            >
                                                <CheckCircle className="mr-1 h-4 w-4" />
                                                立即审核
                                            </button>
                                        )}
                                        <button
                                            onClick={() => setPendingDelete(listing)}
                                            className="btn btn-danger text-sm"
                                        >
                                            <Trash2 className="mr-1 h-4 w-4" />
                                            删除
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {pagination && pagination.totalPages > 1 && (
                            <div className="mt-8 flex justify-center">
                                <Pagination current={pagination.page} total={pagination.totalPages} onChange={setPage} />
                            </div>
                        )}
                    </div>
                )}
            </main>

            <Footer />

            {/* 审核弹窗 */}
            {showReviewModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="w-full max-w-md rounded-[28px] border border-white/70 bg-white p-8 shadow-2xl animate-in fade-in zoom-in duration-200">
                        <h2 className="mb-2 text-2xl font-semibold text-slate-950">房源审核</h2>
                        <p className="mb-6 line-clamp-1 text-slate-500">{reviewingListing?.title}</p>

                        <div className="space-y-6">
                            <div className="flex rounded-2xl bg-slate-100 p-1">
                                <button
                                    onClick={() => setReviewForm({ ...reviewForm, status: 'APPROVED' })}
                                    className={`flex flex-1 items-center justify-center rounded-2xl py-2 font-medium transition-all ${reviewForm.status === 'APPROVED' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500'
                                        }`}
                                >
                                    <CheckCircle className="mr-2 h-4 w-4" />
                                    通过
                                </button>
                                <button
                                    onClick={() => setReviewForm({ ...reviewForm, status: 'REJECTED' })}
                                    className={`flex flex-1 items-center justify-center rounded-2xl py-2 font-medium transition-all ${reviewForm.status === 'REJECTED' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500'
                                        }`}
                                >
                                    <XCircle className="mr-2 h-4 w-4" />
                                    驳回
                                </button>
                            </div>

                            {reviewForm.status === 'REJECTED' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        驳回原因 <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        value={reviewForm.rejectReason}
                                        onChange={(e) => setReviewForm({ ...reviewForm, rejectReason: e.target.value })}
                                        rows={4}
                                        className="input min-h-[100px]"
                                        placeholder="请向发布者说明驳回的具体原因..."
                                    ></textarea>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-4 mt-8">
                            <button
                                onClick={() => setShowReviewModal(false)}
                                className="btn btn-secondary flex-1 py-3"
                            >
                                取消
                            </button>
                            <button
                                onClick={submitReview}
                                disabled={reviewLoading}
                                className={`btn flex-1 ${reviewForm.status === 'APPROVED' ? 'btn-primary' : 'btn-danger'
                                    }`}
                            >
                                {reviewLoading ? '提交中...' : '确认提交'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <ConfirmDialog
                open={!!pendingDelete}
                title="删除房源"
                description={pendingDelete ? `确定删除“${pendingDelete.title}”吗？此操作不可撤销。` : '确定删除当前房源吗？'}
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

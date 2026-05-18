'use client';

import { useEffect, useState } from 'react';
import { CalendarDays, LayoutGrid, MapPin, Ruler, Tag, User } from 'lucide-react';
import { toast } from 'react-hot-toast';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ContactPanel from '@/components/listing/ContactPanel';
import ListingImageGallery from '@/components/listing/ListingImageGallery';
import { ApiRequestError, apiClient } from '@/lib/api-client';
import { Listing } from '@/lib/types';

interface ListingDetailResponse {
    data: Listing;
}

function getRentTypeText(type: string) {
    return type === 'WHOLE' ? '整租' : '合租';
}

function getStatusBadge(status: string) {
    switch (status) {
        case 'APPROVED':
            return 'bg-emerald-100 text-emerald-700';
        case 'PENDING':
            return 'bg-amber-100 text-amber-700';
        case 'REJECTED':
            return 'bg-rose-100 text-rose-700';
        default:
            return 'bg-slate-100 text-slate-700';
    }
}

function getStatusText(status: string) {
    switch (status) {
        case 'APPROVED':
            return '已通过';
        case 'PENDING':
            return '审核中';
        case 'REJECTED':
            return '已驳回';
        default:
            return status;
    }
}

export default function ListingDetailPage({
    params,
}: {
    params: { id: string };
}) {
    const [listing, setListing] = useState<Listing | null>(null);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);

    useEffect(() => {
        const fetchListing = async () => {
            setLoading(true);
            setNotFound(false);

            try {
                const res = await apiClient.get<ListingDetailResponse>(`/listings/${params.id}`);
                setListing(res.data);
            } catch (error) {
                const apiError = error as ApiRequestError;
                if (apiError.status === 404) {
                    setNotFound(true);
                    setListing(null);
                    return;
                }
                toast.error(apiError.message || '加载失败');
                setListing(null);
            } finally {
                setLoading(false);
            }
        };

        void fetchListing();
    }, [params.id]);

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.18),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(250,204,21,0.16),_transparent_24%),linear-gradient(180deg,_#f8fbff,_#f8fafc_48%,_#ffffff)]">
                <Navbar />
                <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
                    <p className="text-slate-500">加载中...</p>
                </main>
                <Footer />
            </div>
        );
    }

    if (notFound || !listing) {
        return (
            <div className="min-h-screen flex flex-col bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.18),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(250,204,21,0.16),_transparent_24%),linear-gradient(180deg,_#f8fbff,_#f8fafc_48%,_#ffffff)]">
                <Navbar />
                <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
                    <p className="text-slate-500">房源不存在或无权查看</p>
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.18),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(250,204,21,0.16),_transparent_24%),linear-gradient(180deg,_#f8fbff,_#f8fafc_48%,_#ffffff)]">
            <Navbar />

            <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
                <section className="grid gap-8 lg:grid-cols-[1.6fr_0.85fr]">
                    <div className="space-y-6">
                        <div className="overflow-hidden rounded-[32px] border border-white/70 bg-white/92 p-6 shadow-[0_32px_120px_rgba(15,23,42,0.12)] backdrop-blur sm:p-8">
                            <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="rounded-full bg-sky-100 px-3 py-1 text-sm font-medium text-sky-700">
                                            {getRentTypeText(listing.rentType)}
                                        </span>
                                        <span className={`rounded-full px-3 py-1 text-sm font-medium ${getStatusBadge(listing.status)}`}>
                                            {getStatusText(listing.status)}
                                        </span>
                                    </div>

                                    <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                                        {listing.title}
                                    </h1>

                                    <div className="mt-4 flex items-start gap-2 text-slate-500">
                                        <MapPin className="mt-0.5 h-5 w-5 flex-none" />
                                        <span className="text-base leading-7">{listing.address}</span>
                                    </div>
                                </div>

                                <div className="rounded-[28px] bg-slate-950 px-6 py-5 text-white shadow-[0_20px_60px_rgba(15,23,42,0.28)]">
                                    <p className="text-xs uppercase tracking-[0.2em] text-white/60">Monthly Rent</p>
                                    <div className="mt-2 flex items-end gap-1">
                                        <span className="text-4xl font-semibold">¥{listing.rent}</span>
                                        <span className="pb-1 text-base text-white/70">/月</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                <div className="rounded-[24px] border border-slate-200 bg-slate-50 px-5 py-5">
                                    <div className="flex items-center gap-2 text-sm text-slate-500">
                                        <Ruler className="h-4 w-4" />
                                        面积
                                    </div>
                                    <p className="mt-3 text-2xl font-semibold text-slate-900">{listing.area || '--'} ㎡</p>
                                </div>
                                <div className="rounded-[24px] border border-slate-200 bg-slate-50 px-5 py-5">
                                    <div className="flex items-center gap-2 text-sm text-slate-500">
                                        <LayoutGrid className="h-4 w-4" />
                                        楼层
                                    </div>
                                    <p className="mt-3 text-2xl font-semibold text-slate-900">{listing.floor || '--'}</p>
                                </div>
                                <div className="rounded-[24px] border border-slate-200 bg-slate-50 px-5 py-5">
                                    <div className="flex items-center gap-2 text-sm text-slate-500">
                                        <Tag className="h-4 w-4" />
                                        类型
                                    </div>
                                    <p className="mt-3 text-2xl font-semibold text-slate-900">{getRentTypeText(listing.rentType)}</p>
                                </div>
                                <div className="rounded-[24px] border border-slate-200 bg-slate-50 px-5 py-5">
                                    <div className="flex items-center gap-2 text-sm text-slate-500">
                                        <CalendarDays className="h-4 w-4" />
                                        发布时间
                                    </div>
                                    <p className="mt-3 text-lg font-semibold text-slate-900">
                                        {new Date(listing.createdAt).toLocaleDateString('zh-CN')}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <ListingImageGallery images={listing.images} title={listing.title} />

                        <div className="rounded-[32px] border border-white/70 bg-white/92 p-6 shadow-[0_32px_120px_rgba(15,23,42,0.12)] backdrop-blur sm:p-8">
                            <h2 className="text-2xl font-semibold text-slate-950">房源描述</h2>
                            <p className="mt-4 whitespace-pre-wrap text-base leading-8 text-slate-600">
                                {listing.description || '发布者暂未补充详细描述。'}
                            </p>
                        </div>

                        {listing.tags && listing.tags.length > 0 && (
                            <div className="rounded-[32px] border border-white/70 bg-white/92 p-6 shadow-[0_32px_120px_rgba(15,23,42,0.12)] backdrop-blur sm:p-8">
                                <div className="flex items-center gap-2">
                                    <Tag className="h-5 w-5 text-sky-600" />
                                    <h2 className="text-2xl font-semibold text-slate-950">房源亮点</h2>
                                </div>
                                <div className="mt-5 flex flex-wrap gap-3">
                                    {listing.tags.map((tag: string) => (
                                        <span
                                            key={tag}
                                            className="rounded-full border border-sky-100 bg-sky-50 px-4 py-2 text-sm font-medium text-sky-700"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="space-y-6">
                        <div className="rounded-[32px] border border-white/70 bg-white/92 p-6 shadow-[0_32px_120px_rgba(15,23,42,0.12)] backdrop-blur">
                            <h2 className="text-lg font-semibold text-slate-900">发布者信息</h2>
                            <div className="mt-5 flex items-center gap-4">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
                                    <User className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-lg font-semibold text-slate-900">{listing.author?.nickname || '匿名发布者'}</p>
                                    <p className="mt-1 text-sm text-slate-500">
                                        {listing.status === 'APPROVED' ? '房源信息已通过审核，可直接联系。' : '房源当前处于内部查看状态。'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <ContactPanel contactPhone={listing.contactPhone} isApproved={listing.status === 'APPROVED'} />
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}

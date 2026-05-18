'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, ImageIcon } from 'lucide-react';

interface ListingImageGalleryProps {
    images?: string[];
    title: string;
}

export default function ListingImageGallery({ images = [], title }: ListingImageGalleryProps) {
    const [activeIndex, setActiveIndex] = useState(0);
    const hasImages = images.length > 0;
    const activeImage = hasImages ? images[Math.min(activeIndex, images.length - 1)] : null;

    const showPrevious = () => {
        setActiveIndex((current) => (current === 0 ? images.length - 1 : current - 1));
    };

    const showNext = () => {
        setActiveIndex((current) => (current === images.length - 1 ? 0 : current + 1));
    };

    if (!hasImages) {
        return (
            <div className="relative overflow-hidden rounded-[28px] border border-white/60 bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.18),_transparent_34%),linear-gradient(135deg,_#eff6ff,_#f8fafc_52%,_#fef3c7)] p-10 shadow-[0_24px_80px_rgba(15,23,42,0.12)]">
                <div className="absolute inset-x-0 top-0 h-px bg-white/90" />
                <div className="flex min-h-[320px] flex-col items-center justify-center gap-4 rounded-[22px] border border-dashed border-slate-300/80 bg-white/60 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-lg">
                        <ImageIcon className="h-7 w-7" />
                    </div>
                    <div>
                        <p className="text-lg font-semibold text-slate-900">暂无房源图片</p>
                        <p className="mt-2 text-sm text-slate-500">发布者还没有上传实拍图，可先查看描述和地址信息。</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="relative overflow-hidden rounded-[28px] border border-white/60 bg-white p-3 shadow-[0_24px_80px_rgba(15,23,42,0.12)]">
                <div className="absolute left-6 top-6 z-10 rounded-full bg-slate-950/75 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                    {activeIndex + 1} / {images.length}
                </div>
                <div className="relative aspect-[16/10] overflow-hidden rounded-[22px] bg-slate-100">
                    <img
                        src={activeImage || ''}
                        alt={`${title} - 图片 ${activeIndex + 1}`}
                        className="h-full w-full object-cover"
                    />
                    {images.length > 1 && (
                        <>
                            <button
                                type="button"
                                onClick={showPrevious}
                                className="absolute left-4 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg transition hover:bg-white"
                                aria-label="上一张图片"
                            >
                                <ChevronLeft className="h-5 w-5" />
                            </button>
                            <button
                                type="button"
                                onClick={showNext}
                                className="absolute right-4 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg transition hover:bg-white"
                                aria-label="下一张图片"
                            >
                                <ChevronRight className="h-5 w-5" />
                            </button>
                        </>
                    )}
                </div>
            </div>

            {images.length > 1 && (
                <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
                    {images.map((image, index) => (
                        <button
                            key={`${image}-${index}`}
                            type="button"
                            onClick={() => setActiveIndex(index)}
                            className={`relative aspect-[4/3] overflow-hidden rounded-2xl border transition ${index === activeIndex
                                ? 'border-sky-500 shadow-[0_10px_30px_rgba(14,165,233,0.24)]'
                                : 'border-slate-200 hover:border-slate-300'
                                }`}
                        >
                            <img
                                src={image}
                                alt={`${title} 缩略图 ${index + 1}`}
                                className="h-full w-full object-cover"
                            />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

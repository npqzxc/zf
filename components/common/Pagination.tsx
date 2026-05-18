'use client';

import React from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

interface PaginationProps {
    current: number;
    total: number;
    onChange?: (page: number) => void;
}

export default function Pagination({ current, total, onChange }: PaginationProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const handlePageChange = (page: number) => {
        if (onChange) {
            onChange(page);
            return;
        }

        const params = new URLSearchParams(searchParams);
        params.set('page', page.toString());
        router.push(`${pathname}?${params.toString()}`);
    };

    const pages = Array.from({ length: total }, (_, i) => i + 1);

    // Simple pagination logic, can be improved to show ellipsis
    const visiblePages = pages.filter(p =>
        p === 1 || p === total || (p >= current - 2 && p <= current + 2)
    );

    return (
        <div className="mt-8 flex flex-wrap justify-center gap-2">
            <button
                disabled={current <= 1}
                onClick={() => handlePageChange(current - 1)}
                className="btn btn-outline px-3 disabled:opacity-50"
            >
                上一页
            </button>

            {visiblePages.map((page, index) => (
                <React.Fragment key={page}>
                    {index > 0 && visiblePages[index - 1] < page - 1 && (
                        <span className="px-2 self-end">...</span>
                    )}
                    <button
                        onClick={() => handlePageChange(page)}
                        className={`btn px-3 ${current === page ? 'btn-primary' : 'btn-outline'
                            }`}
                    >
                        {page}
                    </button>
                </React.Fragment>
            ))}

            <button
                disabled={current >= total}
                onClick={() => handlePageChange(current + 1)}
                className="btn btn-outline px-3 disabled:opacity-50"
            >
                下一页
            </button>
        </div>
    );
}

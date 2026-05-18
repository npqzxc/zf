'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function SearchFilter() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
    const [rentType, setRentType] = useState(searchParams.get('rentType') || '');
    const [minRent, setMinRent] = useState(searchParams.get('minRent') || '');
    const [maxRent, setMaxRent] = useState(searchParams.get('maxRent') || '');

    const handleSearch = () => {
        const params = new URLSearchParams();
        if (keyword) params.set('keyword', keyword);
        if (rentType) params.set('rentType', rentType);
        if (minRent) params.set('minRent', minRent);
        if (maxRent) params.set('maxRent', maxRent);
        params.set('page', '1');
        router.push(`/?${params.toString()}`);
    };

    const resetFilters = () => {
        setKeyword('');
        setRentType('');
        setMinRent('');
        setMaxRent('');
        router.push('/');
    };

    return (
        <div className="rounded-[32px] border border-white/70 bg-white/90 p-5 shadow-[0_24px_80px_rgba(15,23,42,0.1)] backdrop-blur sm:p-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                <div className="md:col-span-2">
                    <input
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                        type="text"
                        placeholder="搜索标题、地址..."
                        className="input"
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    />
                </div>

                <div>
                    <select
                        value={rentType}
                        onChange={(e) => setRentType(e.target.value)}
                        className="input"
                    >
                        <option value="">全部类型</option>
                        <option value="WHOLE">整租</option>
                        <option value="SHARED">合租</option>
                    </select>
                </div>

                {/* 价格范围 */}
                <div className="flex items-center space-x-2">
                    <input
                        value={minRent}
                        onChange={(e) => setMinRent(e.target.value)}
                        type="number"
                        placeholder="最低价"
                        className="input"
                        min="0"
                    />
                    <span className="text-gray-500">-</span>
                    <input
                        value={maxRent}
                        onChange={(e) => setMaxRent(e.target.value)}
                        type="number"
                        placeholder="最高价"
                        className="input"
                        min="0"
                    />
                </div>
            </div>

            <div className="mt-5 flex flex-col justify-end gap-3 sm:flex-row">
                <button onClick={resetFilters} className="btn btn-secondary">
                    重置
                </button>
                <button onClick={handleSearch} className="btn btn-primary">
                    搜索
                </button>
            </div>
        </div>
    );
}

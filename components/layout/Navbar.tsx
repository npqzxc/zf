'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/stores/auth-store';
import { Home } from 'lucide-react';

export default function Navbar() {
    const router = useRouter();
    const { user, isLoggedIn, isAdmin, logout, loading } = useAuth();

    // 防止在加载认证状态时闪烁登录/注册按钮
    const renderUserActions = () => {
        if (loading) return <div className="h-10 w-20 animate-pulse rounded-2xl bg-slate-200" />;

        if (isLoggedIn) {
            return (
                <>
                    <span className="hidden text-sm text-slate-600 sm:inline">
                        {user?.nickname}
                        {isAdmin && <span className="ml-1 text-sky-600">(管理员)</span>}
                    </span>
                    <button
                        onClick={() => {
                            logout();
                            router.push('/login');
                        }}
                        className="btn btn-secondary text-sm"
                    >
                        退出
                    </button>
                </>
            );
        }

        return (
            <>
                <Link href="/login" className="btn btn-secondary text-sm">
                    登录
                </Link>
                <Link href="/register" className="btn btn-primary text-sm">
                    注册
                </Link>
            </>
        );
    };

    return (
        <header className="sticky top-0 z-50 border-b border-white/60 bg-white/78 backdrop-blur-xl">
            <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex min-h-[72px] items-center justify-between py-4">
                    <div className="flex items-center space-x-8">
                        <Link href="/" className="flex items-center text-xl font-semibold tracking-tight text-slate-950">
                            <span className="mr-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-lg">
                                <Home className="h-5 w-5" />
                            </span>
                            租房平台
                        </Link>
                        <div className="hidden md:flex items-center space-x-2">
                            <Link
                                href="/"
                                className="rounded-full px-4 py-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-950"
                            >
                                房源列表
                            </Link>
                            {isLoggedIn && (
                                <>
                                    <Link
                                        href="/publish"
                                        className="rounded-full px-4 py-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-950"
                                    >
                                        发布房源
                                    </Link>
                                    <Link
                                        href="/my-listings"
                                        className="rounded-full px-4 py-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-950"
                                    >
                                        我的发布
                                    </Link>
                                </>
                            )}
                            {isAdmin && (
                                <Link
                                    href="/admin"
                                    className="rounded-full px-4 py-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-950"
                                >
                                    审核管理
                                </Link>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center space-x-4">
                        {renderUserActions()}
                    </div>
                </div>
            </nav>
        </header>
    );
}

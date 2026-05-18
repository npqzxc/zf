'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/stores/auth-store';

export default function LoginPage() {
    const router = useRouter();
    const { login, loading } = useAuth();
    const [form, setForm] = useState({
        email: '',
        password: '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await login(form);
            const redirectPath =
                typeof window !== 'undefined'
                    ? new URLSearchParams(window.location.search).get('redirect') || '/'
                    : '/';
            router.push(redirectPath);
        } catch (err) {
            // Error handled by Toast in Zustand store
        }
    };

    return (
        <div className="min-h-screen flex flex-col">
            <div className="flex-1 flex items-center justify-center px-4 py-12">
                <div className="card w-full max-w-md">
                    <h1 className="text-2xl font-bold text-center mb-6 text-gray-900">欢迎回来</h1>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">邮箱</label>
                            <input
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                type="email"
                                required
                                className="input"
                                placeholder="请输入邮箱"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">密码</label>
                            <input
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                                type="password"
                                required
                                className="input"
                                placeholder="请输入密码"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn btn-primary w-full py-3"
                        >
                            {loading ? '登录中...' : '登录'}
                        </button>
                    </form>

                    <div className="text-center mt-6">
                        <p className="text-gray-600">
                            还没有账号？{' '}
                            <Link href="/register" className="text-primary-600 hover:underline font-medium">
                                立即注册
                            </Link>
                        </p>
                        <div className="mt-4">
                            <Link href="/" className="text-gray-500 text-sm hover:underline">
                                返回首页
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

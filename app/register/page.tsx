'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/stores/auth-store';

export default function RegisterPage() {
    const router = useRouter();
    const { register, loading } = useAuth();
    const [form, setForm] = useState({
        email: '',
        password: '',
        nickname: '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await register(form);
            router.push('/');
        } catch (err) {
            // Error handled by Toast in Zustand store
        }
    };

    return (
        <div className="min-h-screen flex flex-col">
            <div className="flex-1 flex items-center justify-center px-4 py-12">
                <div className="card w-full max-w-md">
                    <h1 className="text-2xl font-bold text-center mb-6 text-gray-900">创建账号</h1>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">昵称</label>
                            <input
                                value={form.nickname}
                                onChange={(e) => setForm({ ...form, nickname: e.target.value })}
                                type="text"
                                required
                                className="input"
                                placeholder="起个好听的名字"
                            />
                        </div>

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
                                placeholder="设置登录密码"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn btn-primary w-full py-3"
                        >
                            {loading ? '注册中...' : '注册'}
                        </button>
                    </form>

                    <div className="text-center mt-6">
                        <p className="text-gray-600">
                            已有账号？{' '}
                            <Link href="/login" className="text-primary-600 hover:underline font-medium">
                                直接登录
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

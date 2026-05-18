'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ImagePlus, Info, Phone, UploadCloud, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { apiClient } from '@/lib/api-client';
import { CreateListingInput, RentType } from '@/lib/types';
import { useAuth } from '@/stores/auth-store';

const MAX_IMAGE_COUNT = 6;
const MAX_FILE_SIZE_MB = 5;

function convertImageToDataUrl(file: File) {
    return new Promise<string>((resolve, reject) => {
        const objectUrl = URL.createObjectURL(file);
        const image = new Image();

        image.onload = () => {
            const maxDimension = 1600;
            const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
            const width = Math.max(1, Math.round(image.width * scale));
            const height = Math.max(1, Math.round(image.height * scale));
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');

            if (!context) {
                URL.revokeObjectURL(objectUrl);
                reject(new Error('图片处理失败'));
                return;
            }

            canvas.width = width;
            canvas.height = height;
            context.fillStyle = '#ffffff';
            context.fillRect(0, 0, width, height);
            context.drawImage(image, 0, 0, width, height);

            URL.revokeObjectURL(objectUrl);
            resolve(canvas.toDataURL('image/jpeg', 0.82));
        };

        image.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error('图片读取失败'));
        };

        image.src = objectUrl;
    });
}

export default function PublishPage() {
    const router = useRouter();
    const { isLoggedIn, loading: authLoading } = useAuth();
    const [loading, setLoading] = useState(false);
    const [uploadingImages, setUploadingImages] = useState(false);
    const [tagInput, setTagInput] = useState('');

    const [form, setForm] = useState<CreateListingInput>({
        title: '',
        rent: 0,
        address: '',
        rentType: 'WHOLE',
        area: undefined,
        floor: '',
        tags: [],
        description: '',
        contactPhone: '',
        images: [],
    });

    useEffect(() => {
        if (!authLoading && !isLoggedIn) {
            toast.error('请先登录后再发布房源');
            router.replace('/login?redirect=/publish');
        }
    }, [authLoading, isLoggedIn, router]);

    const addTag = () => {
        const tag = tagInput.trim();
        if (tag && form.tags && form.tags.length < 10 && !form.tags.includes(tag)) {
            setForm((current) => ({ ...current, tags: [...(current.tags || []), tag] }));
        }
        setTagInput('');
    };

    const removeTag = (index: number) => {
        const newTags = [...(form.tags || [])];
        newTags.splice(index, 1);
        setForm((current) => ({ ...current, tags: newTags }));
    };

    const removeImage = (index: number) => {
        setForm((current) => ({
            ...current,
            images: (current.images || []).filter((_, currentIndex) => currentIndex !== index),
        }));
    };

    const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFiles = Array.from(event.target.files || []);
        event.target.value = '';

        if (selectedFiles.length === 0) return;

        if ((form.images?.length || 0) >= MAX_IMAGE_COUNT) {
            toast.error(`最多上传 ${MAX_IMAGE_COUNT} 张图片`);
            return;
        }

        const availableSlots = MAX_IMAGE_COUNT - (form.images?.length || 0);
        const filesToUpload = selectedFiles.slice(0, availableSlots);
        const oversizeFile = filesToUpload.find((file) => file.size > MAX_FILE_SIZE_MB * 1024 * 1024);
        const invalidFile = filesToUpload.find((file) => !file.type.startsWith('image/'));

        if (invalidFile) {
            toast.error('仅支持上传图片文件');
            return;
        }

        if (oversizeFile) {
            toast.error(`单张图片不能超过 ${MAX_FILE_SIZE_MB}MB`);
            return;
        }

        setUploadingImages(true);

        try {
            const encodedImages = await Promise.all(filesToUpload.map(convertImageToDataUrl));
            setForm((current) => ({
                ...current,
                images: [...(current.images || []), ...encodedImages],
            }));

            if (selectedFiles.length > availableSlots) {
                toast.success(`已上传 ${availableSlots} 张图片，其余图片超过数量限制`);
            } else {
                toast.success(`已上传 ${encodedImages.length} 张图片`);
            }
        } catch (error: any) {
            toast.error(error.message || '图片上传失败');
        } finally {
            setUploadingImages(false);
        }
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setLoading(true);

        try {
            const data: any = {
                title: form.title.trim(),
                rent: Number(form.rent),
                address: form.address.trim(),
                rentType: form.rentType,
                contactPhone: form.contactPhone.trim(),
            };

            if (form.area) data.area = Number(form.area);
            if (form.floor) data.floor = form.floor.trim();
            if (form.tags && form.tags.length > 0) data.tags = form.tags;
            if (form.description) data.description = form.description.trim();
            if (form.images && form.images.length > 0) data.images = form.images;

            await apiClient.post('/listings', data);
            toast.success('发布成功，请等待管理员审核');
            router.push('/my-listings');
        } catch (error: any) {
            toast.error(error.message || '发布失败');
        } finally {
            setLoading(false);
        }
    };

    if (authLoading || !isLoggedIn) {
        return null;
    }

    return (
        <div className="min-h-screen flex flex-col bg-[radial-gradient(circle_at_top_left,_rgba(125,211,252,0.22),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(250,204,21,0.18),_transparent_24%),linear-gradient(180deg,_#f8fbff,_#f8fafc_45%,_#ffffff)]">
            <Navbar />

            <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
                <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                    <div className="rounded-[32px] border border-white/70 bg-slate-950 px-8 py-10 text-white shadow-[0_32px_120px_rgba(15,23,42,0.24)]">
                        <div className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs tracking-[0.18em] text-white/70">
                            LIST YOUR SPACE
                        </div>
                        <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">发布一套更完整的房源信息</h1>
                        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
                            填写联系电话、上传实拍图片和房源亮点，能让审核更快通过，也更容易被租客联系。
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
                        <div className="rounded-[28px] border border-slate-200 bg-white/85 p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur">
                            <Phone className="h-5 w-5 text-sky-600" />
                            <h2 className="mt-3 font-semibold text-slate-900">联系电话必填</h2>
                            <p className="mt-2 text-sm leading-6 text-slate-500">审核通过后，详情页的“立即联系”会弹出这个号码。</p>
                        </div>
                        <div className="rounded-[28px] border border-slate-200 bg-white/85 p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur">
                            <ImagePlus className="h-5 w-5 text-amber-600" />
                            <h2 className="mt-3 font-semibold text-slate-900">支持图片上传</h2>
                            <p className="mt-2 text-sm leading-6 text-slate-500">建议上传室内、采光、卫生间等实拍图，最多 {MAX_IMAGE_COUNT} 张。</p>
                        </div>
                        <div className="rounded-[28px] border border-slate-200 bg-white/85 p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur">
                            <Info className="h-5 w-5 text-emerald-600" />
                            <h2 className="mt-3 font-semibold text-slate-900">信息更全更容易过审</h2>
                            <p className="mt-2 text-sm leading-6 text-slate-500">标题、地址、租金和描述越清晰，审核与联系转化都会更好。</p>
                        </div>
                    </div>
                </section>

                <section className="rounded-[32px] border border-white/70 bg-white/90 p-6 shadow-[0_32px_120px_rgba(15,23,42,0.12)] backdrop-blur sm:p-8">
                    <form onSubmit={handleSubmit} className="space-y-10">
                        <div className="grid gap-10 xl:grid-cols-[1fr_0.92fr]">
                            <div className="space-y-8">
                                <div className="space-y-5">
                                    <div>
                                        <p className="text-sm font-medium uppercase tracking-[0.18em] text-sky-700">基础信息</p>
                                        <h2 className="mt-2 text-2xl font-semibold text-slate-900">让租客一眼看懂核心条件</h2>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-slate-700">
                                            标题 <span className="text-rose-500">*</span>
                                        </label>
                                        <input
                                            value={form.title}
                                            onChange={(event) => setForm({ ...form, title: event.target.value })}
                                            type="text"
                                            required
                                            minLength={5}
                                            maxLength={100}
                                            className="input"
                                            placeholder="例如：近地铁整租一室一厅，拎包入住"
                                        />
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                                月租金 <span className="text-rose-500">*</span>
                                            </label>
                                            <div className="relative">
                                                <input
                                                    value={form.rent === 0 ? '' : form.rent}
                                                    onChange={(event) => setForm({ ...form, rent: event.target.value ? Number(event.target.value) : 0 })}
                                                    type="number"
                                                    required
                                                    min={1}
                                                    className="input pr-14"
                                                    placeholder="请输入租金"
                                                />
                                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-400">元/月</span>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                                租房类型 <span className="text-rose-500">*</span>
                                            </label>
                                            <select
                                                value={form.rentType}
                                                onChange={(event) => setForm({ ...form, rentType: event.target.value as RentType })}
                                                className="input"
                                                required
                                            >
                                                <option value="WHOLE">整租</option>
                                                <option value="SHARED">合租</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-slate-700">
                                            地址 <span className="text-rose-500">*</span>
                                        </label>
                                        <input
                                            value={form.address}
                                            onChange={(event) => setForm({ ...form, address: event.target.value })}
                                            type="text"
                                            required
                                            minLength={5}
                                            maxLength={200}
                                            className="input"
                                            placeholder="请输入小区、楼栋、附近地标等详细地址"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-slate-700">
                                            联系电话 <span className="text-rose-500">*</span>
                                        </label>
                                        <input
                                            value={form.contactPhone}
                                            onChange={(event) => setForm({ ...form, contactPhone: event.target.value })}
                                            type="tel"
                                            required
                                            className="input"
                                            placeholder="审核通过后将展示给租客"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-5">
                                    <div>
                                        <p className="text-sm font-medium uppercase tracking-[0.18em] text-amber-700">补充信息</p>
                                        <h2 className="mt-2 text-2xl font-semibold text-slate-900">越具体，越容易被联系</h2>
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-slate-700">面积</label>
                                            <div className="relative">
                                                <input
                                                    value={form.area || ''}
                                                    onChange={(event) => setForm({ ...form, area: event.target.value ? Number(event.target.value) : undefined })}
                                                    type="number"
                                                    min={1}
                                                    step="0.1"
                                                    className="input pr-12"
                                                    placeholder="请输入面积"
                                                />
                                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-400">㎡</span>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-slate-700">楼层</label>
                                            <input
                                                value={form.floor}
                                                onChange={(event) => setForm({ ...form, floor: event.target.value })}
                                                type="text"
                                                maxLength={20}
                                                className="input"
                                                placeholder="例如：8/18"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-slate-700">标签</label>
                                        <div className="flex flex-col gap-3 sm:flex-row">
                                            <input
                                                value={tagInput}
                                                onChange={(event) => setTagInput(event.target.value)}
                                                type="text"
                                                maxLength={10}
                                                className="input flex-1"
                                                placeholder="例如：近地铁、有电梯、可短租"
                                                onKeyDown={(event) => event.key === 'Enter' && (event.preventDefault(), addTag())}
                                            />
                                            <button type="button" onClick={addTag} className="btn btn-secondary sm:w-auto">
                                                添加标签
                                            </button>
                                        </div>

                                        {form.tags && form.tags.length > 0 && (
                                            <div className="mt-3 flex flex-wrap gap-2">
                                                {form.tags.map((tag, index) => (
                                                    <span
                                                        key={`${tag}-${index}`}
                                                        className="inline-flex items-center rounded-full bg-sky-100 px-3 py-1 text-sm font-medium text-sky-700"
                                                    >
                                                        {tag}
                                                        <button
                                                            type="button"
                                                            onClick={() => removeTag(index)}
                                                            className="ml-2 text-sky-500 transition hover:text-sky-700"
                                                        >
                                                            <X className="h-3.5 w-3.5" />
                                                        </button>
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-slate-700">详细描述</label>
                                        <textarea
                                            value={form.description}
                                            onChange={(event) => setForm({ ...form, description: event.target.value })}
                                            rows={6}
                                            maxLength={2000}
                                            className="input min-h-[150px]"
                                            placeholder="建议写清户型、装修、家具家电、是否可做饭、入住时间、周边配套等。"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-5">
                                <div>
                                    <p className="text-sm font-medium uppercase tracking-[0.18em] text-emerald-700">图片上传</p>
                                    <h2 className="mt-2 text-2xl font-semibold text-slate-900">上传真实图片，提高可信度</h2>
                                    <p className="mt-2 text-sm leading-6 text-slate-500">
                                        支持 JPG、PNG、WebP 等格式。系统会自动压缩，建议单张不超过 {MAX_FILE_SIZE_MB}MB。
                                    </p>
                                </div>

                                <label className="flex cursor-pointer flex-col items-center justify-center rounded-[28px] border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center transition hover:border-sky-400 hover:bg-sky-50/60">
                                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-lg">
                                        <UploadCloud className="h-6 w-6" />
                                    </div>
                                    <p className="mt-5 text-lg font-semibold text-slate-900">
                                        {uploadingImages ? '图片处理中...' : '点击上传房源图片'}
                                    </p>
                                    <p className="mt-2 text-sm text-slate-500">
                                        最多 {MAX_IMAGE_COUNT} 张，当前已上传 {(form.images || []).length} 张
                                    </p>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        className="hidden"
                                        disabled={uploadingImages}
                                        onChange={handleImageUpload}
                                    />
                                </label>

                                {(form.images || []).length > 0 ? (
                                    <div className="grid grid-cols-2 gap-4">
                                        {(form.images || []).map((image, index) => (
                                            <div key={`${image}-${index}`} className="group relative overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-sm">
                                                <img src={image} alt={`房源图片 ${index + 1}`} className="aspect-[4/3] h-full w-full object-cover" />
                                                <button
                                                    type="button"
                                                    onClick={() => removeImage(index)}
                                                    className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/75 text-white opacity-0 transition group-hover:opacity-100"
                                                    aria-label="删除图片"
                                                >
                                                    <X className="h-4 w-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="rounded-[28px] border border-slate-200 bg-white px-6 py-8 text-sm leading-6 text-slate-500">
                                        当前还没有上传图片。建议至少上传 2 到 4 张实拍图，租客更容易判断房源是否合适。
                                    </div>
                                )}

                                <div className="rounded-[28px] border border-amber-200 bg-amber-50 px-5 py-5 text-sm leading-6 text-amber-900/85">
                                    审核建议：图片尽量包含卧室、客厅、厨房、卫生间或采光视角，避免只上传小区外景。
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-200 pt-6 sm:flex-row">
                            <button
                                type="button"
                                onClick={() => router.back()}
                                className="btn btn-secondary"
                            >
                                取消
                            </button>
                            <button
                                type="submit"
                                disabled={loading || uploadingImages}
                                className="btn btn-primary px-8"
                            >
                                {loading ? '发布中...' : '提交审核'}
                            </button>
                        </div>
                    </form>
                </section>
            </main>

            <Footer />
        </div>
    );
}

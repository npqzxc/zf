'use client';

import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { Copy, Phone, ShieldCheck } from 'lucide-react';
import Modal from '@/components/common/Modal';

interface ContactPanelProps {
    contactPhone?: string | null;
    isApproved: boolean;
}

export default function ContactPanel({ contactPhone, isApproved }: ContactPanelProps) {
    const [open, setOpen] = useState(false);
    const normalizedPhone = contactPhone?.trim();
    const canContact = isApproved && !!normalizedPhone;

    const copyPhone = async () => {
        if (!normalizedPhone) return;

        try {
            await navigator.clipboard.writeText(normalizedPhone);
            toast.success('号码已复制');
        } catch {
            toast.error('复制失败，请手动记录号码');
        }
    };

    return (
        <>
            <div className="rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.1)] backdrop-blur">
                <h2 className="text-lg font-semibold text-slate-900">联系发布者</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                    {isApproved
                        ? '确认看中后可直接拨打电话，与发布者约时间看房。'
                        : '房源尚未通过审核，联系方式暂不对外展示。'}
                </p>

                <button
                    type="button"
                    disabled={!canContact}
                    onClick={() => setOpen(true)}
                    className="btn btn-primary mt-6 w-full"
                >
                    <Phone className="mr-2 h-4 w-4" />
                    {canContact ? '立即联系' : isApproved ? '暂未提供电话' : '审核通过后可联系'}
                </button>

                <div className="mt-4 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-500">
                    仅在线下确认身份与房源信息后再进行后续交易。
                </div>
            </div>

            <div className="rounded-[28px] border border-sky-100 bg-sky-50/90 p-6 shadow-[0_24px_80px_rgba(14,165,233,0.08)]">
                <div className="flex items-center gap-2 text-sky-800">
                    <ShieldCheck className="h-5 w-5" />
                    <h2 className="font-semibold">安全提醒</h2>
                </div>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-sky-900/80">
                    <li>线下看房尽量结伴而行，优先在白天见面。</li>
                    <li>签订合同前，确认房东或转租人的身份及授权材料。</li>
                    <li>未实地看房前，不要支付定金、押金或任何预付款。</li>
                    <li>发现虚假信息或异常收费，请及时联系管理员处理。</li>
                </ul>
            </div>

            <Modal
                open={open}
                onClose={() => setOpen(false)}
                title="发布者联系电话"
                description="平台不会代为成交，请自行核实身份与房源信息。"
                footer={
                    <>
                        <button type="button" onClick={() => setOpen(false)} className="btn btn-secondary">
                            关闭
                        </button>
                        <a href={`tel:${normalizedPhone || ''}`} className="btn btn-primary">
                            <Phone className="mr-2 h-4 w-4" />
                            立即拨打
                        </a>
                    </>
                }
            >
                <div className="rounded-[24px] bg-[linear-gradient(135deg,_#0f172a,_#1d4ed8)] px-6 py-6 text-white shadow-[0_20px_60px_rgba(29,78,216,0.24)]">
                    <p className="text-sm text-white/70">联系电话</p>
                    <div className="mt-3 flex items-center justify-between gap-4">
                        <p className="text-3xl font-semibold tracking-[0.08em]">{normalizedPhone}</p>
                        <button
                            type="button"
                            onClick={copyPhone}
                            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/12 text-white transition hover:bg-white/20"
                            aria-label="复制电话号码"
                        >
                            <Copy className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    );
}

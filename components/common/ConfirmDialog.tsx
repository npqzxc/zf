'use client';

import Modal from '@/components/common/Modal';

interface ConfirmDialogProps {
    open: boolean;
    title: string;
    description: string;
    confirmLabel?: string;
    cancelLabel?: string;
    onConfirm: () => void;
    onCancel: () => void;
    loading?: boolean;
    tone?: 'primary' | 'danger';
}

export default function ConfirmDialog({
    open,
    title,
    description,
    confirmLabel = '确认',
    cancelLabel = '取消',
    onConfirm,
    onCancel,
    loading = false,
    tone = 'primary',
}: ConfirmDialogProps) {
    return (
        <Modal
            open={open}
            onClose={loading ? () => undefined : onCancel}
            title={title}
            description={description}
            footer={
                <>
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        className="btn btn-secondary"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading}
                        className={`btn ${tone === 'danger' ? 'btn-danger' : 'btn-primary'}`}
                    >
                        {loading ? '处理中...' : confirmLabel}
                    </button>
                </>
            }
        >
            <div className="rounded-2xl bg-slate-50 px-4 py-4 text-sm leading-6 text-slate-600">
                该操作将立即生效，请确认当前房源信息无误。
            </div>
        </Modal>
    );
}

'use client';

import { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    title?: string;
    description?: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
    panelClassName?: string;
}

export default function Modal({
    open,
    onClose,
    title,
    description,
    children,
    footer,
    panelClassName = '',
}: ModalProps) {
    useEffect(() => {
        if (!open) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        window.addEventListener('keydown', onKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className={`w-full max-w-lg rounded-[28px] border border-white/70 bg-white p-6 shadow-[0_32px_120px_rgba(15,23,42,0.24)] ${panelClassName}`}
                onClick={(event) => event.stopPropagation()}
            >
                {(title || description) && (
                    <div className="mb-6 flex items-start justify-between gap-4">
                        <div>
                            {title && <h2 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h2>}
                            {description && <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>}
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-slate-300 hover:text-slate-900"
                            aria-label="关闭弹窗"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                )}

                <div>{children}</div>

                {footer && <div className="mt-6 flex flex-wrap justify-end gap-3">{footer}</div>}
            </div>
        </div>
    );
}

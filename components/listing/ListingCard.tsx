import { Listing } from '@/lib/types';
import Link from 'next/link';
import { Building2, MapPin } from 'lucide-react';

interface ListingCardProps {
    listing: Listing;
}

export default function ListingCard({ listing }: ListingCardProps) {
    const getRentTypeText = (type: string) => {
        return type === 'WHOLE' ? '整租' : '合租';
    };

    const coverImage = listing.images?.[0];

    return (
        <Link
            href={`/listings/${listing.id}`}
            className="group block overflow-hidden rounded-[28px] border border-white/70 bg-white/92 shadow-[0_20px_60px_rgba(15,23,42,0.08)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_80px_rgba(15,23,42,0.14)]"
        >
            <div className="relative overflow-hidden">
                {coverImage ? (
                    <img
                        src={coverImage}
                        alt={listing.title}
                        className="aspect-[4/3] h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                ) : (
                    <div className="flex aspect-[4/3] items-center justify-center bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.18),_transparent_28%),linear-gradient(135deg,_#f8fafc,_#eff6ff_60%,_#fef3c7)]">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-xl">
                            <Building2 className="h-7 w-7" />
                        </div>
                    </div>
                )}

                <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-sm font-medium text-slate-900 shadow-sm backdrop-blur">
                    {getRentTypeText(listing.rentType)}
                </div>
            </div>

            <div className="space-y-4 p-5">
                <div className="flex items-start justify-between gap-3">
                    <h3 className="line-clamp-2 text-lg font-semibold leading-7 text-slate-950">{listing.title}</h3>
                    <div className="shrink-0 rounded-2xl bg-slate-950 px-3 py-2 text-right text-white shadow-lg">
                        <div className="text-lg font-semibold leading-none">¥{listing.rent}</div>
                        <div className="mt-1 text-xs text-white/65">/月</div>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2 text-sm text-slate-500">
                    {listing.area && <span className="rounded-full bg-slate-100 px-3 py-1">{listing.area}㎡</span>}
                    {listing.floor && <span className="rounded-full bg-slate-100 px-3 py-1">{listing.floor}</span>}
                </div>

                <p className="line-clamp-2 flex items-start text-sm leading-6 text-slate-500">
                    <MapPin className="mr-2 mt-1 h-4 w-4 flex-none text-sky-600" />
                    <span>{listing.address}</span>
                </p>

                {listing.tags && listing.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                        {listing.tags.slice(0, 3).map((tag) => (
                            <span
                                key={tag}
                                className="rounded-full border border-sky-100 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700"
                            >
                                {tag}
                            </span>
                        ))}
                        {listing.tags.length > 3 && (
                            <span className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-400">
                                +{listing.tags.length - 3}
                            </span>
                        )}
                    </div>
                )}
            </div>
        </Link>
    );
}

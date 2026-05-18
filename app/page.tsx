import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SearchFilter from '@/components/home/SearchFilter';
import ListingCard from '@/components/listing/ListingCard';
import Pagination from '@/components/common/Pagination';
import { getListings } from '@/lib/services/listing-service';
import { RentType } from '@/lib/types';

export default async function Home({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const query = {
    page: searchParams.page ? parseInt(searchParams.page as string) : 1,
    limit: 12,
    keyword: searchParams.keyword as string | undefined,
    rentType: searchParams.rentType as RentType | undefined,
    minRent: searchParams.minRent ? parseInt(searchParams.minRent as string) : undefined,
    maxRent: searchParams.maxRent ? parseInt(searchParams.maxRent as string) : undefined,
  };

  const { listings, pagination } = await getListings(query);

  return (
    <div className="min-h-screen flex flex-col bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.16),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(250,204,21,0.14),_transparent_24%),linear-gradient(180deg,_#f8fbff,_#f8fafc_48%,_#ffffff)]">
      <Navbar />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
        <section className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="rounded-[32px] border border-white/70 bg-slate-950 px-8 py-10 text-white shadow-[0_32px_120px_rgba(15,23,42,0.24)]">
            <div className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs tracking-[0.18em] text-white/70">
              CURATED RENTALS
            </div>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">发现更靠谱的学生租房房源</h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
              浏览已审核房源，按预算、类型和关键词快速筛选。发布者可上传实拍图并留下联系电话，减少无效沟通。
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            <div className="rounded-[28px] border border-slate-200 bg-white/90 p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur">
              <div className="text-sm uppercase tracking-[0.18em] text-sky-700">房源</div>
              <div className="mt-3 text-3xl font-semibold text-slate-950">{pagination.total}</div>
              <p className="mt-2 text-sm leading-6 text-slate-500">当前公开展示的已审核房源总数。</p>
            </div>
            <div className="rounded-[28px] border border-slate-200 bg-white/90 p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur">
              <div className="text-sm uppercase tracking-[0.18em] text-amber-700">联系</div>
              <div className="mt-3 text-3xl font-semibold text-slate-950">电话直达</div>
              <p className="mt-2 text-sm leading-6 text-slate-500">审核通过后，租客可直接查看发布者联系电话。</p>
            </div>
            <div className="rounded-[28px] border border-slate-200 bg-white/90 p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur">
              <div className="text-sm uppercase tracking-[0.18em] text-emerald-700">图片</div>
              <div className="mt-3 text-3xl font-semibold text-slate-950">支持上传</div>
              <p className="mt-2 text-sm leading-6 text-slate-500">优先展示实拍图，降低只看文字的筛选成本。</p>
            </div>
          </div>
        </section>

        <SearchFilter />

        {listings.length === 0 ? (
          <div className="rounded-[32px] border border-dashed border-slate-300 bg-white/80 py-20 text-center shadow-[0_20px_60px_rgba(15,23,42,0.06)]">
            <p className="text-lg font-medium text-slate-700">没有找到符合条件的房源</p>
            <p className="mt-2 text-slate-400">请尝试调整搜索条件或稍后再看</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {listings.map((listing: any) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <Pagination current={pagination.page} total={pagination.totalPages} />
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}

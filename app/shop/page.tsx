import { Suspense } from "react";
import Link from "next/link";
import ProductCard from "@/components/Cards/productCard";
import ShopFilters from "@/components/Shop/ShopFilters";
import Pagination from "@/components/Shop/Pagination";
import SortSelect from "@/components/Shop/SortSelect";
import CatalogUnavailable from "@/components/Shop/CatalogUnavailable";
import {
  getProducts,
  getCategories,
  getFilters,
  buildProductQuery,
  parseSort,
  CatalogError,
} from "@/lib/catalog";

type SearchParams = Record<string, string | string[] | undefined>;

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;

  // Filtrlash, tartiblash va betlash — hammasi serverda bajariladi.
  // Oldin butun katalog brauzerga yuborilib, JS'da filtrlanardi.
  const query = buildProductQuery(sp);

  let data;
  try {
    data = await Promise.all([getProducts(query), getCategories(), getFilters()]);
  } catch (err) {
    return <CatalogUnavailable reason={err instanceof CatalogError ? err.message : undefined} />;
  }

  const [{ products, pagination }, { categories, total }, filters] = data;

  const requested = typeof sp.category === "string" ? sp.category : undefined;
  // Noto'g'ri nom yozilsa (?category=xyz), filtr e'tiborsiz qoladi
  const activeCategory = categories.find((c) => c.name === requested)?.name;

  const sort = parseSort(typeof sp.sort === "string" ? sp.sort : undefined);

  // Pagination havolalarida page'dan boshqa barcha filtrlar saqlanadi
  const rest = new URLSearchParams(buildProductQuery(sp, { page: undefined }));
  const basePath = rest.size ? `/shop?${rest.toString()}` : "/shop";

  return (
    <div className="bg-[#faf8f3] py-8 sm:py-12 ">
      <div className="container">
        <div className="">
          <nav className="flex items-center gap-2 text-sm text-[#6b6b63]">
            <Link href="/" className="hover:text-black">
              Home
            </Link>
            <span>/</span>
            <Link href="/shop" className="hover:text-black">
              Shop
            </Link>
            <span>/</span>
            <span className="font-medium text-black">
              {activeCategory ?? "All products"}
            </span>
          </nav>

          <div className="mt-6 flex flex-col gap-4 border-b border-black/10 pb-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#6b6b63]">
                The collection
              </p>
              <h1 className="mt-2 text-4xl sm:text-5xl font-light text-black">
                {activeCategory ?? "Shop all"}
              </h1>
              <p className="mt-2 text-[#6b6b63]">
                {pagination.total} considered pieces
              </p>
            </div>
            <p className="max-w-sm text-sm text-[#6b6b63] lg:text-right">
              A modular wardrobe of refined essentials, designed for repeat wear
              and effortless combination.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-12 ">
          <Suspense>
            <ShopFilters
              categories={categories}
              total={total}
              activeCategory={activeCategory}
              sizes={filters.sizes}
              colors={filters.colors}
              priceRange={filters.price}
            />
          </Suspense>

          <div className="flex-1">
            <div className="mb-6 flex sm:justify-end gap-4 sm:flex-row sm:items-center sm:justify-between ">
              <Suspense>
                <SortSelect value={sort} />
              </Suspense>
            </div>

            {products.length === 0 ? (
              <div className="py-20 text-center text-[#6b6b63]">
                <p className="text-lg text-black">
                  No pieces match your filters
                </p>
                <Link
                  href="/shop"
                  className="mt-3 inline-block text-sm underline"
                >
                  Clear all filters
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((p) => (
                  <ProductCard key={p.id} {...p} />
                ))}
              </div>
            )}

            <Pagination
              current={pagination.page}
              total={pagination.totalPages}
              basePath={basePath}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

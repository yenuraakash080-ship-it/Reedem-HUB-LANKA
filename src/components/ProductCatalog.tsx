import { useState } from 'react';
import { Diamond, ShoppingBag, Smartphone } from 'lucide-react';
import {
  PlayRegion,
  Product,
  ProductCategory,
  ProductRegion,
  StockInventory,
} from '../types/store';
import { formatLkr } from '../utils/storage';

interface ProductCatalogProps {
  products: Product[];
  stock: StockInventory;
  activeCategory: ProductCategory;
  onChangeCategory: (category: ProductCategory) => void;
  playRegion: PlayRegion;
  onChangePlayRegion: (region: PlayRegion) => void;
  onBuyNow: (product: Product, region: ProductRegion) => void;
}

export function ProductCatalog({
  products,
  stock,
  activeCategory,
  onChangeCategory,
  playRegion,
  onChangePlayRegion,
  onBuyNow,
}: ProductCatalogProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredProducts = products.filter((p) => p.category === activeCategory);

  return (
    <section id="catalog" className="py-8 md:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Catalog Header & Main Category Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Digital Storefront
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              All prices displayed in Sri Lankan Rupees (LKR) · eZ Cash accepted
            </p>
          </div>

          {/* Two Main Storefront Tabs */}
          <div
            role="tablist"
            aria-label="Product categories"
            className="inline-flex p-1 rounded-xl bg-[#10141E] border border-slate-800 self-start md:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'freefire'}
              onClick={() => onChangeCategory('freefire')}
              className={`min-h-[42px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeCategory === 'freefire'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Free Fire Redeem Codes
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'googleplay'}
              onClick={() => onChangeCategory('googleplay')}
              className={`min-h-[42px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeCategory === 'googleplay'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Google Play Gift Cards
            </button>
          </div>
        </div>

        {/* Google Play Region Selector (US / Singapore) */}
        {activeCategory === 'googleplay' && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#10141E] border border-slate-800/90 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-white">
                Select Gift Card Region
              </p>
              <p className="text-xs text-slate-400">
                Choose the country matching your Google Play account settings
              </p>
            </div>
            <div className="inline-flex p-1 rounded-lg bg-[#090B10] border border-slate-800">
              <button
                type="button"
                onClick={() => onChangePlayRegion('US')}
                className={`min-h-[38px] px-4 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  playRegion === 'US'
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                US Region
              </button>
              <button
                type="button"
                onClick={() => onChangePlayRegion('SG')}
                className={`min-h-[38px] px-4 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  playRegion === 'SG'
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Singapore (SG)
              </button>
            </div>
          </div>
        )}

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {filteredProducts.map((product) => {
            const effectiveRegion: ProductRegion =
              product.category === 'freefire' ? 'Global' : playRegion;
            const stockCount = (stock[product.id] || []).length;
            const hasImageFailed = failedImages[product.id];

            return (
              <article
                key={product.id}
                className="group rounded-2xl bg-[#10141E] border border-slate-800/90 hover:border-blue-500/45 overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5"
              >
                {/* Product Visual (4:3) */}
                <div className="relative aspect-[4/3] bg-[#0B0E16] overflow-hidden border-b border-slate-800/80">
                  {!hasImageFailed ? (
                    <img
                      src={product.imageUrl}
                      alt={product.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [product.id]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#0F172A] via-[#13182E] to-[#1D1536] flex flex-col items-center justify-center p-6">
                      {product.category === 'freefire' ? (
                        <Diamond className="w-10 h-10 text-blue-400 mb-2" />
                      ) : (
                        <Smartphone className="w-10 h-10 text-violet-400 mb-2" />
                      )}
                      <span className="font-display text-sm font-semibold text-white">
                        {product.denominationLabel}
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#10141E] via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs font-medium text-slate-200">
                    <span className="font-mono text-blue-300">
                      {product.denominationLabel}
                    </span>
                    <span className="font-mono text-slate-300">
                      Region: {effectiveRegion}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-400">
                      {product.category === 'freefire'
                        ? 'Garena Free Fire'
                        : 'Google Play Store'}{' '}
                      · {effectiveRegion} ·{' '}
                      {stockCount > 0
                        ? `${stockCount} in stock`
                        : 'Instant / On-Demand'}
                    </p>
                    <h3 className="font-display text-lg font-bold text-white mt-1.5">
                      {product.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      {product.subtitle}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] text-slate-400">Price (LKR)</p>
                      <p className="font-mono text-lg font-bold text-white tabular-nums">
                        {formatLkr(product.priceLkr)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onBuyNow(product, effectiveRegion)}
                      className="min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>Buy Now</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

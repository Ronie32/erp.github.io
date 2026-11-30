import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Package, ShoppingCart, Sparkles } from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import { RICE_CATEGORIES } from '../../data/seedData';
import { formatCurrency, getStockStatus } from '../../utils/formatters';
import { RiceProductIllustration } from '../../components/common/RiceVisual';
import { EmptyState, SearchInput, StatusBadge } from '../../components/common/UIPrimitives';

export function CustomerCatalogPage() {
  const { products, addToCart } = useERP();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, search, category]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#245C3A]">Our Rice Products</h1>
        <p className="text-sm text-[#58685D] mt-1">
          Live prices and available stock directly synced with ARCR RICE Store’s ERP inventory.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl bg-white border border-[#A8BFA0]/55 p-4 shadow-xs flex flex-col sm:flex-row gap-3 sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search Sinandomeng, Jasmine, Dinorado..."
        />
        <div className="flex flex-wrap gap-1.5">
          {['All', ...RICE_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                category === cat
                  ? 'bg-[#245C3A] text-white border-[#245C3A]'
                  : 'bg-[#FAF9F3] text-[#29352D] border-[#A8BFA0]/50 hover:bg-[#E9DCC5]/45'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No rice varieties found"
          description="Try clearing your search or selecting All categories."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((p) => {
            const st = getStockStatus(p.availableQty, p.minStockLevel);
            return (
              <div
                key={p.id}
                className="rounded-2xl bg-white border border-[#A8BFA0]/55 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <RiceProductIllustration theme={p.visualTheme} name={p.name} />
                  <div className="mt-4 flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#4F8A55]">
                        {p.category}
                      </span>
                      <h2 className="text-lg font-bold text-[#29352D]">{p.name}</h2>
                    </div>
                    <StatusBadge
                      label={st.label}
                      variant={st.key === 'ok' ? 'green' : st.key === 'low' ? 'amber' : 'red'}
                    />
                  </div>
                  <p className="text-xs text-[#58685D] mt-2 leading-relaxed">{p.description}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#FAF9F3] space-y-3">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-xl font-bold text-[#245C3A]">
                        {formatCurrency(p.sellingPrice)}
                      </span>
                      <span className="text-xs text-[#58685D]">
                        {' '}
                        / {p.unit === 'kilogram' ? 'kg' : 'bag (25kg)'}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-[#58685D]">
                      {p.availableQty} {p.unit === 'kilogram' ? 'kg' : 'bags'} left
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      to={`/products/${p.id}`}
                      className="text-center py-2.5 px-3 rounded-xl border border-[#A8BFA0] text-xs font-semibold text-[#245C3A] hover:bg-[#FAF9F3]"
                    >
                      View Details
                    </Link>
                    <button
                      type="button"
                      disabled={p.availableQty <= 0}
                      onClick={() => addToCart(p.id, 1)}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#245C3A] text-white text-xs font-semibold hover:bg-[#1C492E] disabled:opacity-45"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, addToCart } = useERP();
  const [qty, setQty] = useState(1);

  const product = products.find((p) => p.id === id);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-14">
        <EmptyState
          icon={Package}
          title="Rice product not found"
          description="The requested rice variety could not be found in our catalog."
          action={
            <Link
              to="/products"
              className="inline-flex px-4 py-2 rounded-xl bg-[#245C3A] text-white text-sm font-semibold"
            >
              Back to Catalog
            </Link>
          }
        />
      </div>
    );
  }

  const st = getStockStatus(product.availableQty, product.minStockLevel);

  const handleAdd = () => {
    const res = addToCart(product.id, qty);
    if (res.ok) navigate('/cart');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Link
        to="/products"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#245C3A] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Our Products
      </Link>

      <div className="rounded-3xl bg-white border border-[#A8BFA0]/60 p-6 sm:p-8 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5">
          <RiceProductIllustration
            theme={product.visualTheme}
            name={product.name}
            className="h-72 w-full"
          />
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge label={product.category} variant="beige" />
            <StatusBadge
              label={st.label}
              variant={st.key === 'ok' ? 'green' : st.key === 'low' ? 'amber' : 'red'}
            />
            <span className="text-xs font-semibold text-[#58685D]">{product.id}</span>
          </div>

          <div>
            <h1 className="text-3xl font-bold text-[#29352D]">{product.name}</h1>
            <p className="text-2xl font-bold text-[#245C3A] mt-2">
              {formatCurrency(product.sellingPrice)}{' '}
              <span className="text-sm font-medium text-[#58685D]">
                / {product.unit === 'kilogram' ? 'kilogram (kg)' : '25kg bag'}
              </span>
            </p>
          </div>

          <p className="text-sm text-[#29352D] leading-relaxed">{product.description}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#FAF9F3] rounded-2xl p-4 border border-[#E9DCC5]">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#4F8A55] mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] font-semibold uppercase text-[#58685D]">Origin</p>
                <p className="text-xs font-bold text-[#29352D]">{product.origin || 'Nueva Ecija'}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-[#D6AE55] mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] font-semibold uppercase text-[#58685D]">Grain Profile</p>
                <p className="text-xs font-bold text-[#29352D]">
                  {product.grainType || 'Clean milled rice'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <div>
              <label className="block text-[11px] font-semibold uppercase text-[#58685D] mb-1">
                Quantity ({product.unit === 'kilogram' ? 'kg' : 'bags'})
              </label>
              <input
                type="number"
                min="1"
                max={Math.max(1, product.availableQty)}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                className="w-28 px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] bg-white text-sm font-bold"
              />
            </div>

            <div className="flex-1 min-w-[200px]">
              <p className="text-xs text-[#58685D] mb-1">
                Available Stock: <strong>{product.availableQty}</strong>{' '}
                {product.unit === 'kilogram' ? 'kg' : 'bags'}
              </p>
              <button
                type="button"
                disabled={product.availableQty <= 0}
                onClick={handleAdd}
                className="w-full py-3 px-6 rounded-xl bg-[#245C3A] text-white text-sm font-semibold hover:bg-[#1C492E] disabled:opacity-45 inline-flex items-center justify-center gap-2"
              >
                <ShoppingCart className="w-4 h-4" />
                Add to Cart — {formatCurrency(qty * product.sellingPrice)}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

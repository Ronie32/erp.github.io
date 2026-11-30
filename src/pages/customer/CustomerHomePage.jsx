import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Leaf, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import { formatCurrency, getStockStatus } from '../../utils/formatters';
import { Logo } from '../../components/common/Logo';
import {
  HeroRiceFieldIllustration,
  RiceProductIllustration,
} from '../../components/common/RiceVisual';
import { StatusBadge } from '../../components/common/UIPrimitives';

export function CustomerHomePage() {
  const { products, addToCart } = useERP();
  const featured = products.slice(0, 3);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-[#E9DCC5]/45 to-[#FAF9F3] border-b border-[#A8BFA0]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <Logo size="md" />
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E9F3EC] border border-[#A8BFA0] text-xs font-semibold text-[#245C3A]">
              <Leaf className="w-3.5 h-3.5" />
              Freshly Milled • Direct from Local Farmers
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#245C3A] tracking-tight leading-tight">
              Quality Rice for Every Filipino Home
            </h1>
            <p className="text-base sm:text-lg text-[#58685D] leading-relaxed max-w-xl">
              Your trusted source of quality rice for your everyday needs. Clean grains, honest weights, and fair prices for households and local eateries.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#245C3A] text-white font-semibold text-sm hover:bg-[#1C492E] transition-colors shadow-sm"
              >
                <span>Browse Our Rice Products</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-[#A8BFA0] bg-white text-[#245C3A] font-semibold text-sm hover:bg-[#E9DCC5]/40 transition-colors"
              >
                ERP Staff / Admin Login
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroRiceFieldIllustration />
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: ShieldCheck,
              title: 'Consistent Grain Quality',
              text: 'Every sack and kilogram is sourced from trusted Nueva Ecija, Isabela, and Mindoro mills.',
            },
            {
              icon: CheckCircle2,
              title: 'Live Store Stock Visibility',
              text: 'Connected directly to our ERP inventory system so displayed availability is always accurate.',
            },
            {
              icon: Truck,
              title: 'Easy Pickup & Local Delivery',
              text: 'Place simulated orders online for quick store pickup or neighborhood tricycle/van delivery.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl bg-white border border-[#A8BFA0]/50 p-6 shadow-xs flex items-start gap-4"
              >
                <div className="p-3 rounded-xl bg-[#E9F3EC] text-[#245C3A] shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#29352D]">{item.title}</h3>
                  <p className="text-sm text-[#58685D] mt-1 leading-relaxed">{item.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Rice Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-[#29352D]">Popular Rice Varieties</h2>
            <p className="text-sm text-[#58685D]">
              Explore our freshly stocked varieties available in bags and per kilogram.
            </p>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-[#245C3A] hover:underline inline-flex items-center gap-1"
          >
            View all {products.length} rice products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featured.map((p) => {
            const st = getStockStatus(p.availableQty, p.minStockLevel);
            return (
              <div
                key={p.id}
                className="rounded-2xl bg-white border border-[#A8BFA0]/55 p-4 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <RiceProductIllustration theme={p.visualTheme} name={p.name} />
                  <div className="mt-4 flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#4F8A55]">
                        {p.category}
                      </span>
                      <h3 className="text-lg font-bold text-[#29352D]">{p.name}</h3>
                    </div>
                    <StatusBadge
                      label={st.label}
                      variant={st.key === 'ok' ? 'green' : st.key === 'low' ? 'amber' : 'red'}
                    />
                  </div>
                  <p className="text-xs text-[#58685D] mt-2 line-clamp-2">{p.description}</p>
                </div>

                <div className="mt-4 pt-4 border-t border-[#FAF9F3] flex items-center justify-between gap-2">
                  <div>
                    <p className="text-lg font-bold text-[#245C3A]">
                      {formatCurrency(p.sellingPrice)}
                    </p>
                    <p className="text-[11px] text-[#58685D]">
                      per {p.unit === 'kilogram' ? 'kilogram' : '25kg bag'} • {p.availableQty} left
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/products/${p.id}`}
                      className="px-3 py-2 rounded-xl border border-[#A8BFA0] text-xs font-semibold text-[#245C3A] hover:bg-[#FAF9F3]"
                    >
                      View Details
                    </Link>
                    <button
                      type="button"
                      disabled={p.availableQty <= 0}
                      onClick={() => addToCart(p.id, 1)}
                      className="p-2 rounded-xl bg-[#245C3A] text-white hover:bg-[#1C492E] disabled:opacity-40"
                      title="Add to cart"
                    >
                      <ShoppingBag className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

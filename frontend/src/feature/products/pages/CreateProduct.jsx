import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router';
import { useProduct } from '../hooks/useProduct';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR'];
const MAX_IMAGES = 8;

/* ─────────────────────────────────────────────────────────────── */
const CreateProduct = () => {
  const navigate = useNavigate();
  const { handleCreateProduct } = useProduct();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priceAmount: '',
    priceCurrency: 'INR',
  });
  const [images, setImages]     = useState([]);
  const [previews, setPreviews] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  /* handlers */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
  };

  const processFiles = (files) => {
    const slots = MAX_IMAGES - images.length;
    const valid = Array.from(files).filter((f) => f.type.startsWith('image/')).slice(0, slots);
    if (!valid.length) return;
    setImages((p) => [...p, ...valid]);
    setPreviews((p) => [...p, ...valid.map((f) => URL.createObjectURL(f))]);
  };

  const handleFileChange = (e) => { processFiles(e.target.files); e.target.value = ''; };
  const handleDrop       = (e) => { e.preventDefault(); setIsDragging(false); processFiles(e.dataTransfer.files); };
  const removeImage      = (i) => {
    URL.revokeObjectURL(previews[i]);
    setImages((p) => p.filter((_, idx) => idx !== i));
    setPreviews((p) => p.filter((_, idx) => idx !== i));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!formData.title.trim()) return setError('Product title is required.');
    if (!formData.priceAmount || Number(formData.priceAmount) <= 0)
      return setError('Enter a valid price.');
    try {
      setIsSubmitting(true);
      const fd = new FormData();
      fd.append('title', formData.title);
      fd.append('description', formData.description);
      fd.append('priceAmount', formData.priceAmount);
      fd.append('priceCurrency', formData.priceCurrency);
      images.forEach((img) => fd.append('images', img));
      await handleCreateProduct(fd);
      navigate('/');
    } catch (err) {
      setError(err?.response?.data?.message || 'Something went wrong. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  /* shared class strings */
  const lbl = 'block text-[10px] font-normal uppercase tracking-[0.22em] text-[#d3c5ac] mb-3';
  const inp =
    'w-full bg-transparent border-0 border-b border-[#4f4633] focus:border-[#EAB308] ' +
    'focus:outline-none px-4 py-4 text-[15px] text-[#e5e2e1] transition-colors duration-300 caret-[#EAB308] ' +
    'placeholder:text-[#4f4633]';

  return (
    <div
      className="min-h-screen bg-[#131313] text-[#e5e2e1]"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >

      {/* ══ TOP NAV ══════════════════════════════════════════════ */}
      <nav className="flex items-center justify-between px-6 lg:px-16 xl:px-24 pt-10">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="text-[10px] uppercase tracking-[0.22em] text-[#9b8f79] hover:text-[#EAB308] transition-colors duration-300 focus:outline-none"
        >
          ← Products
        </button>

        <span className="text-lg font-light tracking-[0.3em] uppercase text-[#EAB308]">
          Snitch
        </span>
      </nav>

      {/* ══ PAGE HERO ════════════════════════════════════════════ */}
      <header className="px-6 lg:px-16 xl:px-24 mt-10">
        <h1
          className="text-5xl sm:text-6xl lg:text-8xl uppercase text-[#e5e2e1] leading-none"
          style={{ fontWeight: 200, letterSpacing: '0.12em' }}
        >
          New Listing
        </h1>
        <p className="mt-3 text-[10px] uppercase tracking-[0.22em] text-[#4f4633]">
          Seller Studio
        </p>
      </header>

      {/* thin rule */}
      <div className="px-6 lg:px-16 xl:px-24 mt-8">
        <div className="h-px bg-[#2a2a2a]" />
      </div>

      {/* ══ FORM ═════════════════════════════════════════════════ */}
      <form onSubmit={handleSubmit}>

        {/*
          Desktop: side-by-side   → lg:grid-cols-[1fr_380px]
          Mobile : single column  → grid-cols-1
        */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] xl:grid-cols-[1fr_420px] gap-0 lg:gap-16 xl:gap-24 px-6 lg:px-16 xl:px-24 pt-14 lg:pt-20 pb-10">

          {/* ── LEFT: text fields ─────────────────────────────── */}
          <section className="flex flex-col gap-12 lg:gap-14">

            {error && (
              <p className="text-[#ffb4ab] text-[10px] uppercase tracking-[0.18em] border-l-2 border-[#ffb4ab] pl-4 py-1">
                {error}
              </p>
            )}

            {/* Title */}
            <div>
              <label htmlFor="cp-title" className={lbl}>Product Title</label>
              <input
                id="cp-title"
                name="title"
                type="text"
                value={formData.title}
                onChange={handleChange}
                required
                className={inp}
                placeholder="e.g. Oversized Linen Blazer"
              />
            </div>

            {/* Description */}
            <div>
              <label htmlFor="cp-desc" className={lbl}>Description</label>
              <textarea
                id="cp-desc"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={5}
                className={`${inp} resize-none leading-7`}
                placeholder="Describe material, fit, care instructions…"
              />
            </div>

            {/* Price + Currency */}
            <div className="grid grid-cols-[1fr_120px] gap-6 items-end">
              <div>
                <label htmlFor="cp-price" className={lbl}>Price</label>
                <input
                  id="cp-price"
                  name="priceAmount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.priceAmount}
                  onChange={handleChange}
                  required
                  className={`${inp} [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
                  placeholder="0.00"
                />
              </div>
              <div>
                <label htmlFor="cp-currency" className={lbl}>Currency</label>
                <select
                  id="cp-currency"
                  name="priceCurrency"
                  value={formData.priceCurrency}
                  onChange={handleChange}
                  className={`${inp} cursor-pointer`}
                  style={{ appearance: 'none', WebkitAppearance: 'none' }}
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c} className="bg-[#1c1b1b]">{c}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Submit — desktop only, sits at bottom of left col */}
            <div className="hidden lg:block pt-4">
              <PublishButton isSubmitting={isSubmitting} />
            </div>
          </section>

          {/* ── RIGHT: image upload ───────────────────────────── */}
          <aside className="mt-12 lg:mt-0 lg:sticky lg:top-12 lg:self-start">

            {/* label row */}
            <div className="flex items-baseline justify-between mb-5">
              <span className={lbl} style={{ marginBottom: 0 }}>Product Images</span>
              <span className="text-[10px] text-[#4f4633] tracking-wider">
                {images.length} / {MAX_IMAGES}
              </span>
            </div>

            {/* Drop zone */}
            {images.length < MAX_IMAGES && (
              <div
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={[
                  'border border-dashed py-14 px-6 text-center cursor-pointer',
                  'transition-all duration-300 focus:outline-none select-none',
                  isDragging
                    ? 'border-[#EAB308] bg-[#EAB308]/5'
                    : 'border-[#4f4633] hover:border-[#9b8f79] hover:bg-[#1c1b1b]',
                ].join(' ')}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleFileChange}
                  className="sr-only"
                />
                <div className="pointer-events-none space-y-3">
                  {/* arrow-up icon */}
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                    className={`mx-auto w-7 h-7 transition-colors duration-300 ${isDragging ? 'text-[#EAB308]' : 'text-[#4f4633]'}`}
                  >
                    <path d="M12 16V4m-4 4 4-4 4 4" />
                    <path d="M4 20h16" />
                  </svg>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#d3c5ac]">
                    Drag &amp; drop or click
                  </p>
                  <p className="text-[10px] text-[#4f4633] tracking-widest">
                    JPG · PNG · WEBP
                  </p>
                </div>
              </div>
            )}

            {/* Preview thumbnails */}
            {previews.length > 0 && (
              <div className="mt-4 grid grid-cols-4 gap-2">
                {previews.map((src, i) => (
                  <div
                    key={i}
                    className="relative aspect-square border border-[#4f4633] overflow-hidden group"
                  >
                    <img src={src} alt={`img-${i + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      aria-label={`Remove image ${i + 1}`}
                      className="absolute inset-0 bg-[#131313]/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 focus:outline-none"
                    >
                      <span className="text-[#ffb4ab] text-[9px] uppercase tracking-widest">✕ Remove</span>
                    </button>
                  </div>
                ))}
                {/* ghost slots to fill row of 4 */}
                {Array.from({ length: (4 - (previews.length % 4)) % 4 }).map((_, i) => (
                  <div key={`g${i}`} className="aspect-square border border-dashed border-[#2a2a2a]" />
                ))}
              </div>
            )}

            {/* hint */}
            <p className="mt-5 text-[10px] text-[#4f4633] uppercase tracking-widest leading-6">
              First image becomes the cover.
              <br />High-res photos perform best.
            </p>
          </aside>
        </div>

        {/* Submit — mobile only, full width below grid */}
        <div className="lg:hidden px-6 pb-20 pt-4">
          <PublishButton isSubmitting={isSubmitting} />
        </div>
      </form>
    </div>
  );
};

/* ── reusable submit button ───────────────────────────────────── */
const PublishButton = ({ isSubmitting }) => (
  <button
    id="publish-listing-btn"
    type="submit"
    disabled={isSubmitting}
    style={{ borderRadius: 0 }}
    className={[
      'w-full py-5 text-[11px] font-medium uppercase tracking-[0.22em]',
      'bg-[#EAB308] text-[#251A00] hover:bg-[#FFD165]',
      'transition-colors duration-300 focus:outline-none',
      'focus:ring-2 focus:ring-[#EAB308] focus:ring-offset-2 focus:ring-offset-[#131313]',
      'disabled:opacity-40 disabled:cursor-not-allowed',
    ].join(' ')}
  >
    {isSubmitting ? 'Publishing…' : 'Publish Listing'}
  </button>
);

export default CreateProduct;

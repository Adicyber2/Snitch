import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router';
import { useProduct } from '../hooks/useProduct';

const CURRENCIES = ['INR', 'USD', 'EUR', 'GB'];
const MAX_VARIANT_IMAGES = 7;

const SellerProductDetails = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { handleGetProductById, handleCreateVariant, handleUpdateStock } = useProduct();
  const fileInputRef = useRef(null);

  // States
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  // Stock update state (keeps track of stocks being edited)
  const [stockInputs, setStockInputs] = useState({}); // { [variantId]: number }
  const [updatingStocks, setUpdatingStocks] = useState({}); // { [variantId]: boolean }

  // New variant form state
  const [varPriceAmount, setVarPriceAmount] = useState('');
  const [varPriceCurrency, setVarPriceCurrency] = useState('INR');
  const [varStock, setVarStock] = useState('0');
  const [varColor, setVarColor] = useState('');
  const [varSize, setVarSize] = useState('');
  const [varImages, setVarImages] = useState([]);
  const [varPreviews, setVarPreviews] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Gallery helpers for parent product
  const validImages = product?.images?.filter(img => img !== null) || [];

  const handlePrevImage = () => {
    setCurrentImageIndex(prev =>
      prev === 0 ? validImages.length - 1 : prev - 1
    );
  };

  const handleNextImage = () => {
    setCurrentImageIndex(prev =>
      prev === validImages.length - 1 ? 0 : prev + 1
    );
  };

  // Fetch product data
  const fetchProductDetails = async () => {
    try {
      setLoading(true);
      const data = await handleGetProductById(productId);
      const prod = data?.product || data;
      setProduct(prod);

      // Initialize stock inputs
      if (prod?.variants) {
        const stocks = {};
        prod.variants.forEach(v => {
          stocks[v._id] = v.stock;
        });
        setStockInputs(stocks);
      }
    } catch (err) {
      console.error('Failed to fetch product details', err);
      setError('Failed to load product details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (productId) {
      fetchProductDetails();
    }
  }, [productId]);

  // Handle stock input change
  const handleStockChange = (variantId, val) => {
    setStockInputs(prev => ({
      ...prev,
      [variantId]: val
    }));
  };

  // Submit stock update
  const handleSaveStock = async (variantId) => {
    const newStock = Number(stockInputs[variantId]);
    if (isNaN(newStock) || newStock < 0) {
      setError('Please enter a valid stock number.');
      return;
    }
    
    try {
      setUpdatingStocks(prev => ({ ...prev, [variantId]: true }));
      setError('');
      setSuccessMsg('');
      
      const updatedProduct = await handleUpdateStock(productId, variantId, newStock);
      if (updatedProduct) {
        setProduct(updatedProduct);
        setSuccessMsg('Stock level updated successfully.');
        setTimeout(() => setSuccessMsg(''), 4000);
      } else {
        // Fallback: refetch product details
        await fetchProductDetails();
        setSuccessMsg('Stock level updated.');
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update stock.');
    } finally {
      setUpdatingStocks(prev => ({ ...prev, [variantId]: false }));
    }
  };

  // Files management
  const processFiles = (files) => {
    const slots = MAX_VARIANT_IMAGES - varImages.length;
    const valid = Array.from(files).filter(f => f.type.startsWith('image/')).slice(0, slots);
    if (!valid.length) return;
    setVarImages(prev => [...prev, ...valid]);
    setVarPreviews(prev => [...prev, ...valid.map(f => URL.createObjectURL(f))]);
  };

  const handleFileChange = (e) => {
    processFiles(e.target.files);
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    processFiles(e.dataTransfer.files);
  };

  const removeImage = (index) => {
    URL.revokeObjectURL(varPreviews[index]);
    setVarImages(prev => prev.filter((_, idx) => idx !== index));
    setVarPreviews(prev => prev.filter((_, idx) => idx !== index));
  };

  // Submit variant creation
  const handleCreateVariantSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    let priceAmt = '';
    if (varPriceAmount) {
      const parsed = Number(varPriceAmount);
      if (isNaN(parsed) || parsed < 0) {
        setError('Please enter a valid price amount.');
        return;
      }
      priceAmt = parsed;
    }

    // Build attributes object (Color and Size only)
    const attrObj = {};
    if (varColor.trim()) {
      attrObj['Color'] = varColor.trim();
    }
    if (varSize.trim()) {
      attrObj['Size'] = varSize.trim();
    }

    if (Object.keys(attrObj).length === 0) {
      setError('At least one attribute (Color or Size) is required.');
      return;
    }

    try {
      setIsSubmitting(true);
      const fd = new FormData();
      if (priceAmt !== '') {
        fd.append('priceAmount', priceAmt);
      }
      fd.append('priceCurrency', varPriceCurrency);
      fd.append('stock', Number(varStock) || 0);
      fd.append('attributes', JSON.stringify(attrObj));

      // Append images
      varImages.forEach(img => {
        fd.append('images', img);
      });

      const updatedProduct = await handleCreateVariant(productId, fd);
      
      if (updatedProduct) {
        setProduct(updatedProduct);
        // Reset stock inputs for new variants
        const stocks = {};
        updatedProduct.variants.forEach(v => {
          stocks[v._id] = v.stock;
        });
        setStockInputs(stocks);
      } else {
        await fetchProductDetails();
      }

      setSuccessMsg('Variant added successfully.');
      setTimeout(() => setSuccessMsg(''), 4000);

      // Reset form
      setVarPriceAmount('');
      setVarPriceCurrency('INR');
      setVarStock('0');
      setVarColor('');
      setVarSize('');
      setVarImages([]);
      // Revoke preview URLs to avoid memory leak
      varPreviews.forEach(url => URL.revokeObjectURL(url));
      setVarPreviews([]);

    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to add variant. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  console.log(product)

  // Loading indicator
  if (loading && !product) {
    return (
      <div className="min-h-screen bg-[#131313] text-[#e5e2e1] flex items-center justify-center">
        <div className="text-[#EAB308] uppercase tracking-[0.2em] animate-pulse text-lg">
          Loading Studio...
        </div>
      </div>
    );
  }

  // Not found
  if (!product) {
    return (
      <div className="min-h-screen bg-[#131313] text-[#e5e2e1] flex flex-col items-center justify-center gap-6">
        <div className="text-xl uppercase tracking-widest text-[#a89d89]">
          Product not found
        </div>
        <button
          onClick={() => navigate('/seller/dashboard')}
          className="text-[#EAB308] hover:text-[#FFD165] uppercase tracking-widest text-sm transition-colors border-b border-[#EAB308] pb-1"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  // Shared class strings matching design system
  const lbl = 'block text-[10px] font-normal uppercase tracking-[0.22em] text-[#d3c5ac] mb-3';
  const inp =
    'w-full bg-transparent border-0 border-b border-[#4f4633] focus:border-[#EAB308] ' +
    'focus:outline-none px-4 py-3 text-[14px] text-[#e5e2e1] transition-colors duration-300 caret-[#EAB308] ' +
    'placeholder:text-[#4f4633]';

  return (
    <div
      className="min-h-screen bg-[#131313] text-[#e5e2e1] flex flex-col font-sans"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* ── TOP NAV ── */}
      <nav className="flex items-center justify-between px-6 lg:px-16 xl:px-24 py-8 border-b border-[#2a2a2a] bg-[#0a0a0a] sticky top-0 z-50">
        <button
          type="button"
          onClick={() => navigate('/seller/dashboard')}
          className="text-[10px] uppercase tracking-[0.22em] text-[#9b8f79] hover:text-[#EAB308] transition-colors duration-300 focus:outline-none"
        >
          ← Dashboard
        </button>
        <span className="text-lg font-light tracking-[0.3em] uppercase text-[#EAB308]">
          Snitch
        </span>
        <span className="text-[10px] uppercase tracking-[0.22em] text-[#a89d89] hidden sm:inline-block">
          Variant Studio
        </span>
      </nav>

      {/* ── ALERTS ── */}
      {(error || successMsg) && (
        <div className="sticky top-20 z-40 px-6 lg:px-16 xl:px-24 py-4 bg-[#0a0a0a]/90 backdrop-blur-md border-b border-[#2a2a2a]">
          {error && (
            <p className="text-[#ffb4ab] text-[10px] uppercase tracking-[0.18em] border-l-2 border-[#ffb4ab] pl-4 py-1">
              ✕ {error}
            </p>
          )}
          {successMsg && (
            <p className="text-[#EAB308] text-[10px] uppercase tracking-[0.18em] border-l-2 border-[#EAB308] pl-4 py-1">
              ✓ {successMsg}
            </p>
          )}
        </div>
      )}

      {/* ── SPLIT LAYOUT ── */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-0 lg:divide-x lg:divide-[#2a2a2a]">
        
        {/* ─── LEFT PANEL: Product details & Variant Management ─── */}
        <section className="p-6 lg:p-12 xl:p-16 flex flex-col gap-10 lg:gap-14">
          
          {/* Parent Product Info with Image Gallery */}
          <div className="bg-[#0e0e0e] border border-[#2a2a2a] p-6 lg:p-8 relative">
            <span className="absolute top-4 right-4 text-[9px] uppercase tracking-widest text-[#4f4633]">
              Parent Product ID: {product._id?.substring(16)}
            </span>
            
            <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 mt-4">
              
              {/* Image Gallery */}
              <div className="w-full max-w-[180px] mx-auto">
                <div className="flex flex-row gap-2">
                  
                  {/* Vertical Thumbnails */}
                  {validImages.length > 1 && (
                    <div className="flex flex-col items-center gap-1 w-10 flex-shrink-0">
                      <button
                        type="button"
                        onClick={handlePrevImage}
                        className="w-full flex items-center justify-center py-1 bg-[#131313] border border-[#2a2a2a] text-[#EAB308] hover:border-[#EAB308] transition-all"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                        </svg>
                      </button>

                      <div className="flex flex-col gap-1 overflow-y-auto max-h-[110px]" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                        {validImages.map((img, idx) => (
                          <button
                            key={img._id || idx}
                            type="button"
                            onClick={() => setCurrentImageIndex(idx)}
                            className={`w-10 h-14 flex-shrink-0 bg-[#131313] border relative overflow-hidden transition-all ${
                              idx === currentImageIndex
                                ? 'border-[#EAB308] opacity-100'
                                : 'border-[#2a2a2a] opacity-50 hover:opacity-90'
                            }`}
                          >
                            <img
                              src={img.url}
                              alt={`thumbnail ${idx + 1}`}
                              className="absolute inset-0 w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={handleNextImage}
                        className="w-full flex items-center justify-center py-1 bg-[#131313] border border-[#2a2a2a] text-[#EAB308] hover:border-[#EAB308] transition-all"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                    </div>
                  )}

                  {/* Main Image */}
                  <div className="flex-1 aspect-[3/4] bg-[#131313] border border-[#2a2a2a] relative overflow-hidden group">
                    {validImages.length > 0 ? (
                      <img
                        src={validImages[currentImageIndex]?.url}
                        alt={product.title}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-[#4f4633]">
                        <span className="text-[10px] uppercase tracking-widest">No Image</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Text Info */}
              <div className="flex flex-col justify-between">
                <div>
                  <span className="text-[9px] uppercase tracking-widest text-[#a89d89] mb-2 block">
                    Currently Managing
                  </span>
                  <h1 className="text-xl lg:text-2xl font-light uppercase tracking-wide text-[#e5e2e1] mb-2">
                    {product.title}
                  </h1>
                  <p className="text-xs text-[#9b8f79] font-light leading-relaxed mb-4 line-clamp-3">
                    {product.description}
                  </p>
                </div>
                
                <div className="flex gap-8 border-t border-[#2a2a2a]/60 pt-4">
                  <div>
                    <span className="block text-[8px] uppercase tracking-wider text-[#4f4633] mb-1">Base Price</span>
                    <span className="text-[#EAB308] font-light tracking-widest text-xs">
                      {product.price?.currency === 'INR' ? '₹' : product.price?.currency} {product.price?.amount?.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[8px] uppercase tracking-wider text-[#4f4633] mb-1">Total Variants</span>
                    <span className="text-[#e5e2e1] font-light tracking-widest text-xs">
                      {product.variants?.length || 0}
                    </span>
                  </div>
                </div>
              </div>
              
            </div>
          </div>

          {/* Variants Sheet */}
          <div>
            <h2 className="text-sm uppercase tracking-[0.2em] text-[#d3c5ac] mb-6 border-b border-[#2a2a2a] pb-3">
              Variants Stock Ledger
            </h2>

            {product.variants && product.variants.length > 0 ? (
              <div className="flex flex-col gap-6">
                {product.variants.map((variant) => {
                  const hasDirtyStock = stockInputs[variant._id] !== undefined && stockInputs[variant._id] !== variant.stock;
                  
                  return (
                    <div 
                      key={variant._id} 
                      className="bg-[#0e0e0e] border border-[#2a2a2a] hover:border-[#9b8f79] transition-colors p-4 lg:p-6 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between"
                    >
                      {/* Image + Info */}
                      <div className="flex gap-4 items-center w-full md:w-auto">
                        <div className="w-16 h-20 bg-[#131313] border border-[#2a2a2a] overflow-hidden flex-shrink-0 flex items-center justify-center">
                          {variant.images && variant.images[0] ? (
                            <img 
                              src={variant.images[0].url} 
                              alt="variant thumbnail" 
                              className="w-full h-full object-cover"
                            />
                          ) : product.images && product.images[0] ? (
                            <img 
                              src={product.images[0].url} 
                              alt="product cover fallback" 
                              className="w-full h-full object-cover opacity-40"
                            />
                          ) : (
                            <span className="text-[8px] uppercase tracking-widest text-[#4f4633]">No Img</span>
                          )}
                        </div>

                        {/* Specs */}
                        <div>
                          {/* Attributes display */}
                          <div className="flex flex-wrap gap-2 mb-2">
                            {variant.attributes && Object.entries(variant.attributes).length > 0 ? (
                              Object.entries(variant.attributes).map(([key, value]) => (
                                <span 
                                  key={key} 
                                  className="text-[9px] uppercase tracking-wider bg-[#131313] border border-[#2a2a2a] px-2 py-0.5 text-[#d3c5ac]"
                                >
                                  {key}: {value}
                                </span>
                              ))
                            ) : (
                              <span className="text-[9px] uppercase tracking-wider text-[#4f4633]">
                                Standard Style
                              </span>
                            )}
                          </div>

                          {/* Custom variant price */}
                          <span className="text-[12px] tracking-widest text-[#9b8f79] block">
                            Price:{' '}
                            <span className="text-[#e5e2e1]">
                              {variant.price?.currency || 'INR'} {variant.price?.amount}
                            </span>
                          </span>
                        </div>
                      </div>

                      {/* Stock Adjustment Controller */}
                      <div className="flex items-center gap-3 w-full md:w-auto justify-end border-t md:border-t-0 border-[#2a2a2a]/60 pt-4 md:pt-0">
                        <div className="flex flex-col items-end">
                          <label className="text-[8px] uppercase tracking-widest text-[#4f4633] mb-1">
                            Ledger Stock
                          </label>
                          <div className="flex items-center bg-[#131313] border border-[#2a2a2a]">
                            <button
                              type="button"
                              onClick={() => {
                                const current = Number(stockInputs[variant._id] ?? variant.stock);
                                if (current > 0) handleStockChange(variant._id, current - 1);
                              }}
                              className="px-3 py-2 text-[#9b8f79] hover:text-[#EAB308] hover:bg-[#0e0e0e] transition-colors focus:outline-none"
                            >
                              −
                            </button>
                            <input
                              type="number"
                              min="0"
                              value={stockInputs[variant._id] ?? variant.stock}
                              onChange={(e) => handleStockChange(variant._id, e.target.value)}
                              className="w-12 text-center bg-transparent border-0 focus:outline-none text-[13px] text-[#e5e2e1]"
                              style={{ appearance: 'textfield', MozAppearance: 'textfield' }}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const current = Number(stockInputs[variant._id] ?? variant.stock);
                                handleStockChange(variant._id, current + 1);
                              }}
                              className="px-3 py-2 text-[#9b8f79] hover:text-[#EAB308] hover:bg-[#0e0e0e] transition-colors focus:outline-none"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        {/* Save Stock Button */}
                        <button
                          type="button"
                          disabled={updatingStocks[variant._id] || !hasDirtyStock}
                          onClick={() => handleSaveStock(variant._id)}
                          className={[
                            'px-4 py-3.5 text-[9px] uppercase tracking-widest font-medium transition-all duration-300',
                            hasDirtyStock
                              ? 'bg-[#EAB308] text-[#131313] hover:bg-[#FFD165]'
                              : 'bg-transparent border border-[#2a2a2a] text-[#4f4633] cursor-default'
                          ].join(' ')}
                          style={{ borderRadius: 0 }}
                        >
                          {updatingStocks[variant._id] ? 'Updating…' : 'Save'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-16 flex flex-col items-center justify-center border border-dashed border-[#2a2a2a] bg-[#0e0e0e]">
                <p className="text-[#9b8f79] uppercase tracking-widest text-xs mb-3">
                  No variants registered.
                </p>
                <p className="text-[10px] text-[#4f4633] uppercase tracking-wider">
                  Fill out the panel on the right to register the first variant.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* ─── RIGHT PANEL: Variant Creator Form ─── */}
        <section className="p-6 lg:p-12 bg-[#0e0e0e] flex flex-col gap-8">
          <div>
            <h2 className="text-lg uppercase tracking-[0.2em] text-[#EAB308]">
              Register Variant
            </h2>
            <p className="text-[10px] text-[#9b8f79] uppercase tracking-[0.15em] mt-1">
              Add new inventory specifications
            </p>
          </div>

          <form onSubmit={handleCreateVariantSubmit} className="flex flex-col gap-8">
            
            {/* Price Row (optional) */}
            <div className="grid grid-cols-[1fr_100px] gap-4 items-end">
              <div>
                <label className={lbl}>Variant Price</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={varPriceAmount}
                  onChange={(e) => setVarPriceAmount(e.target.value)}
                  className={`${inp} [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
                  placeholder={product?.price?.amount ? `Inherit (${product.price.amount})` : '0.00'}
                />
              </div>
              <div>
                <label className={lbl}>Currency</label>
                <select
                  value={varPriceCurrency}
                  onChange={(e) => setVarPriceCurrency(e.target.value)}
                  className={`${inp} cursor-pointer`}
                  style={{ appearance: 'none', WebkitAppearance: 'none' }}
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c} className="bg-[#1c1b1b]">{c}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Initial Stock */}
            <div>
              <label className={lbl}>Initial Stock Level</label>
              <input
                type="number"
                min="0"
                value={varStock}
                onChange={(e) => setVarStock(e.target.value)}
                required
                className={inp}
                placeholder="0"
              />
            </div>

            {/* Attributes (Color & Size) */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={lbl}>Color</label>
                <input
                  type="text"
                  placeholder="e.g. Noir"
                  value={varColor}
                  onChange={(e) => setVarColor(e.target.value)}
                  className={inp}
                />
              </div>
              <div>
                <label className={lbl}>Size</label>
                <input
                  type="text"
                  placeholder="e.g. XL"
                  value={varSize}
                  onChange={(e) => setVarSize(e.target.value)}
                  className={inp}
                />
              </div>
            </div>

            {/* Variant Image upload */}
            <div>
              <div className="flex justify-between items-baseline mb-3">
                <span className={lbl} style={{ marginBottom: 0 }}>Variant Images</span>
                <span className="text-[9px] text-[#4f4633] tracking-wider">
                  {varImages.length} / {MAX_VARIANT_IMAGES}
                </span>
              </div>

              {varImages.length < MAX_VARIANT_IMAGES && (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={[
                    'border border-dashed py-10 px-4 text-center cursor-pointer',
                    'transition-all duration-300 focus:outline-none select-none',
                    isDragging
                      ? 'border-[#EAB308] bg-[#EAB308]/5'
                      : 'border-[#4f4633] hover:border-[#9b8f79] hover:bg-[#131313]',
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
                  <div className="pointer-events-none space-y-2">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1"
                      strokeLinecap="square"
                      strokeLinejoin="miter"
                      className={`mx-auto w-6 h-6 transition-colors duration-300 ${isDragging ? 'text-[#EAB308]' : 'text-[#4f4633]'}`}
                    >
                      <path d="M12 16V4m-4 4 4-4 4 4" />
                      <path d="M4 20h16" />
                    </svg>
                    <p className="text-[9px] uppercase tracking-[0.22em] text-[#d3c5ac]">
                      Drag &amp; drop or click
                    </p>
                  </div>
                </div>
              )}

              {/* Thumbnails of new variant images */}
              {varPreviews.length > 0 && (
                <div className="mt-4 grid grid-cols-4 gap-2">
                  {varPreviews.map((src, i) => (
                    <div
                      key={i}
                      className="relative aspect-square border border-[#4f4633] overflow-hidden group"
                    >
                      <img src={src} alt={`new-var-img-${i + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        className="absolute inset-0 bg-[#131313]/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 focus:outline-none"
                      >
                        <span className="text-[#ffb4ab] text-[8px] uppercase tracking-widest">✕ Remove</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit Button */}
            <button
              id="register-variant-btn"
              type="submit"
              disabled={isSubmitting}
              className={[
                'w-full py-4 text-[10px] font-medium uppercase tracking-[0.22em]',
                'bg-[#EAB308] text-[#251A00] hover:bg-[#FFD165] disabled:opacity-40 disabled:cursor-not-allowed',
                'transition-colors duration-300 focus:outline-none',
              ].join(' ')}
              style={{ borderRadius: 0 }}
            >
              {isSubmitting ? 'Registering Variant…' : 'Register Variant'}
            </button>
          </form>
        </section>

      </main>
    </div>
  );
};

export default SellerProductDetails;

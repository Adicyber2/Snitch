import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router'
import { useProduct } from '../hooks/useProduct'

const ProductDetail = () => {
  const { productId } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  const { handleGetProductById } = useProduct()

  useEffect(() => {
    async function fetchProductDetails() {
      try {
        setLoading(true)
        const data = await handleGetProductById(productId)
        setProduct(data)
      } catch (error) {
        console.error("Failed to fetch product", error)
      } finally {
        setLoading(false)
      }
    }
    if (productId) {
      fetchProductDetails()
    }
  }, [productId])

  const validImages = product?.images?.filter(img => img !== null) || []

  const handlePrevImage = () => {
    setCurrentImageIndex(prev =>
      prev === 0 ? validImages.length - 1 : prev - 1
    )
  }

  const handleNextImage = () => {
    setCurrentImageIndex(prev =>
      prev === validImages.length - 1 ? 0 : prev + 1
    )
  }
  console.log(product);
  

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-[#131313] text-[#e5e2e1] flex items-center justify-center">
        <div className="text-[#EAB308] uppercase tracking-[0.2em] animate-pulse text-lg">
          Loading...
        </div>
      </div>
    )
  }

  // Not found state
  if (!product) {
    return (
      <div className="min-h-screen bg-[#131313] text-[#e5e2e1] flex flex-col items-center justify-center gap-6">
        <div className="text-xl uppercase tracking-widest text-[#a89d89]">
          Product not found
        </div>
        <button
          onClick={() => navigate('/')}
          className="text-[#EAB308] hover:text-[#FFD165] uppercase tracking-widest text-sm transition-colors border-b border-[#EAB308] pb-1"
        >
          Return Home
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#131313] text-[#e5e2e1] font-sans flex flex-col">

      {/* ── Header ── */}
      <header className="px-6 py-5 lg:px-12 border-b border-[#2a2a2a] flex justify-between items-center bg-[#0a0a0a] sticky top-0 z-50">
        <div
          onClick={() => navigate('/')}
          className="text-2xl lg:text-3xl font-light tracking-[0.2em] uppercase text-[#EAB308] cursor-pointer select-none"
        >
          Snitch
        </div>
        <button
          onClick={() => navigate('/')}
          className="text-xs uppercase tracking-[0.15em] text-[#a89d89] hover:text-[#EAB308] transition-colors"
        >
          Back to Collection
        </button>
      </header>

      {/* ── Main Content ── */}
      <main className="flex-grow flex flex-col lg:flex-row w-full max-w-[1400px] mx-auto">

        {/* ─── Left: Image Gallery ─── */}
        <div className="w-full lg:w-1/2 p-6 lg:p-10 flex flex-col items-center justify-center lg:border-r border-[#2a2a2a]">
          <div className="w-full lg:sticky lg:top-28 max-w-[560px] mx-auto">

            {/* Gallery Row: Vertical Thumbnails + Main Image */}
            <div className="flex flex-row gap-4">

              {/* Vertical Thumbnail Strip (left of main image) */}
              {validImages.length > 1 && (
                <div className="hidden sm:flex flex-col items-center gap-2 w-20 flex-shrink-0">
                  {/* Up Arrow */}
                  <button
                    onClick={handlePrevImage}
                    className="w-full flex items-center justify-center py-1.5 bg-[#0a0a0a] border border-[#2a2a2a] text-[#EAB308] hover:border-[#EAB308] hover:bg-[#0a0a0a]/90 transition-all"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                    </svg>
                  </button>

                  {/* Thumbnails */}
                  <div className="flex flex-col gap-2 overflow-y-auto max-h-[400px]" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                    {validImages.map((img, idx) => (
                      <button
                        key={img._id || idx}
                        onClick={() => setCurrentImageIndex(idx)}
                        className={`w-20 h-24 flex-shrink-0 bg-[#0a0a0a] border relative overflow-hidden transition-all ${
                          idx === currentImageIndex
                            ? 'border-[#EAB308] opacity-100'
                            : 'border-[#2a2a2a] opacity-60 hover:opacity-90 hover:border-[#555]'
                        }`}
                      >
                        <img
                          src={img.url}
                          alt={`${product.title} thumbnail ${idx + 1}`}
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>

                  {/* Down Arrow */}
                  <button
                    onClick={handleNextImage}
                    className="w-full flex items-center justify-center py-1.5 bg-[#0a0a0a] border border-[#2a2a2a] text-[#EAB308] hover:border-[#EAB308] hover:bg-[#0a0a0a]/90 transition-all"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>
              )}

              {/* Main Image */}
              <div className="flex-1 aspect-[3/4] bg-[#0a0a0a] border border-[#2a2a2a] relative overflow-hidden group">
                {validImages.length > 0 ? (
                  <img
                    src={validImages[currentImageIndex]?.url}
                    alt={product.title}
                    className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-[#4f4633]">
                    <svg className="w-12 h-12 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-sm uppercase tracking-[0.2em]">No Image</span>
                  </div>
                )}

                {/* Prev / Next Arrows on Main Image (mobile fallback + desktop hover) */}
                {validImages.length > 1 && (
                  <button
                    onClick={handlePrevImage}
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 flex items-center justify-center bg-[#0a0a0a]/70 backdrop-blur-sm text-[#EAB308] border border-[#2a2a2a] hover:border-[#EAB308] hover:bg-[#0a0a0a]/90 transition-all sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                )}
                {validImages.length > 1 && (
                  <button
                    onClick={handleNextImage}
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 flex items-center justify-center bg-[#0a0a0a]/70 backdrop-blur-sm text-[#EAB308] border border-[#2a2a2a] hover:border-[#EAB308] hover:bg-[#0a0a0a]/90 transition-all sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                )}

                {/* Image Counter */}
                {validImages.length > 1 && (
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-[#0a0a0a]/70 backdrop-blur-sm px-3 py-1 text-[10px] uppercase tracking-widest text-[#a89d89] border border-[#2a2a2a]">
                    {currentImageIndex + 1} / {validImages.length}
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* ─── Right: Product Info ─── */}
        <div className="w-full lg:w-1/2 p-6 lg:p-10 xl:p-16 flex flex-col justify-center">
          <div className="max-w-2xl w-full mx-auto lg:mx-0 lg:my-auto">

            {/* Title */}
            <h1 className="text-3xl lg:text-5xl font-light tracking-tight text-[#e5e2e1] uppercase mb-4 lg:mb-6 leading-tight">
              {product.title}
            </h1>

            {/* Price */}
            <div className="text-xl lg:text-3xl text-[#EAB308] font-light tracking-widest mb-6 lg:mb-8 border-b border-[#2a2a2a] pb-4 lg:pb-6">
              {product.price?.currency === 'INR' ? '₹' : product.price?.currency}{' '}
              {product.price?.amount?.toLocaleString()}
            </div>

            {/* Description */}
            <div className="mb-6 lg:mb-10">
              <h3 className="text-xs uppercase tracking-[0.2em] text-[#a89d89] mb-4">
                Description
              </h3>
              <p className="text-[#d3c5ac] leading-relaxed font-light whitespace-pre-wrap text-base lg:text-lg">
                {product.description}
              </p>
            </div>

            {/* ── Action Buttons ── */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button className="w-full sm:flex-1 bg-transparent border border-[#EAB308] text-[#EAB308] hover:bg-[#EAB308] hover:text-[#131313] font-medium uppercase tracking-[0.15em] py-4 lg:py-5 transition-colors focus:outline-none focus:ring-2 focus:ring-[#EAB308] focus:ring-offset-2 focus:ring-offset-[#131313]">
                Add to Cart
              </button>
              <button className="w-full sm:flex-1 bg-[#EAB308] text-[#131313] hover:bg-[#FFD165] font-medium uppercase tracking-[0.15em] py-4 lg:py-5 transition-colors focus:outline-none focus:ring-2 focus:ring-[#EAB308] focus:ring-offset-2 focus:ring-offset-[#131313]">
                Buy Now
              </button>
            </div>

            {/* ── Info Rows ── */}
            <div className="flex flex-col border-t border-[#2a2a2a] mt-8 pt-6">
              <div className="py-4 border-b border-[#2a2a2a] flex justify-between items-center">
                <span className="text-[10px] text-[#a89d89] uppercase tracking-widest">Shipping</span>
                <span className="text-[10px] text-[#e5e2e1] uppercase tracking-widest">Complimentary over ₹15,000</span>
              </div>
              <div className="py-4 border-b border-[#2a2a2a] flex justify-between items-center">
                <span className="text-[10px] text-[#a89d89] uppercase tracking-widest">Returns</span>
                <span className="text-[10px] text-[#e5e2e1] uppercase tracking-widest">Within 14 days of delivery</span>
              </div>
              <div className="py-4 border-b border-[#2a2a2a] flex justify-between items-center">
                <span className="text-[10px] text-[#a89d89] uppercase tracking-widest">Authenticity</span>
                <span className="text-[10px] text-[#e5e2e1] uppercase tracking-widest">100% Guaranteed</span>
              </div>
            </div>

            {/* Product ID */}
            <div className="mt-4 text-xs text-[#4f4633] uppercase tracking-[0.15em]">
              Product ID: {product._id?.substring(0, 8)}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default ProductDetail

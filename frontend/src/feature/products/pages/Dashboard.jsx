import React, { useEffect } from "react";
import { useProduct } from "../hooks/useProduct";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router";

function Dashboard() {
    const { handleGetSellerProduct } = useProduct();
    const sellerProducts = useSelector(state => state.product.sellerProducts);
    const navigate = useNavigate();

    useEffect(() => {
        handleGetSellerProduct();
    }, []);

    return (
        <div className="h-screen bg-[#131313] text-[#e5e2e1] font-sans flex flex-col overflow-hidden">
            {/* Header */}
            <header className="p-4 lg:px-12 lg:py-4 border-b border-[#2a2a2a] flex justify-between items-center bg-[#0a0a0a] flex-shrink-0">
                <div className="text-2xl lg:text-3xl font-light tracking-[0.2em] uppercase text-[#EAB308] cursor-pointer" onClick={() => navigate('/')}>
                    Snitch
                </div>
                <div className="flex items-center space-x-6">
                    <span className="hidden sm:inline-block text-xs uppercase tracking-[0.15em] text-[#a89d89]">Seller Dashboard</span>
                    <button 
                        onClick={() => navigate('/seller/create-product')} 
                        className="text-xs uppercase tracking-[0.2em] text-[#e5e2e1] hover:text-[#EAB308] transition-colors border border-[#2a2a2a] px-4 py-2 hover:border-[#EAB308]"
                    >
                        Add Product
                    </button>
                </div>
            </header>

            {/* Main Content Area (Scrollable) */}
            <main 
                className="flex-1 overflow-y-auto p-4 lg:p-8 max-w-[1600px] mx-auto w-full scrollbar-hide"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-8 border-b border-[#2a2a2a] pb-4">
                    <div>
                        <h1 className="text-2xl lg:text-3xl font-light tracking-tight text-[#e5e2e1] uppercase mb-2">
                            Dashboard
                        </h1>
                        <p className="text-[#a89d89] tracking-wider uppercase text-sm">
                            Manage your collection
                        </p>
                    </div>
                    <div className="mt-4 lg:mt-0 text-[#EAB308] text-sm uppercase tracking-widest font-medium">
                        {sellerProducts?.length || 0} Products Listed
                    </div>
                </div>

                {sellerProducts && sellerProducts.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 lg:gap-10 pb-8">
                        {sellerProducts.map(product => (
                            <div
                                key={product._id}
                                className="group cursor-pointer flex flex-col"
                                onClick={() => navigate(`/seller/product/${product._id}`)}
                            >
                                {/* Image Container */}
                                <div className="w-full aspect-[3/4] bg-[#0a0a0a] relative mb-4 overflow-hidden border border-[#2a2a2a] group-hover:border-[#EAB308] transition-colors duration-500">
                                    {product.images && product.images[0] ? (
                                        <img 
                                            src={product.images?.[0]?.url} 
                                            alt={product.title} 
                                            className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 ease-out"
                                        />
                                    ) : (
                                        <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center text-[#4f4633]">
                                            <svg className="w-8 h-8 mb-2 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                            <span className="text-xs uppercase tracking-[0.2em]">No Image</span>
                                        </div>
                                    )}
                                </div>
                                
                                {/* Product Details */}
                                <div className="flex flex-col flex-grow">
                                    <h2 className="text-lg tracking-[0.1em] text-[#e5e2e1] mb-2 uppercase line-clamp-1 group-hover:text-[#EAB308] transition-colors">
                                        {product.title}
                                    </h2>
                                    <p className="text-sm text-[#a89d89] mb-2 line-clamp-2 font-light leading-relaxed">
                                        {product.description}
                                    </p>
                                    <div className="mt-auto flex items-center justify-between border-t border-[#2a2a2a] pt-3">
                                        <span className="text-[#EAB308] font-medium tracking-widest text-lg">
                                            {product.price?.currency === 'INR' ? '₹' : product.price?.currency} {product.price?.amount?.toLocaleString()}
                                        </span>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); navigate(`/seller/product/${product._id}`); }}
                                            className="text-xs uppercase tracking-[0.2em] text-[#e5e2e1] hover:text-[#EAB308] transition-colors relative overflow-hidden group/btn"
                                        >
                                            <span className="relative z-10">Manage</span>
                                            <div className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#EAB308] transition-all duration-300 group-hover/btn:w-full"></div>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="py-24 flex flex-col items-center justify-center border border-[#2a2a2a] bg-[#0a0a0a]">
                        <p className="text-[#a89d89] uppercase tracking-widest mb-6">No products listed yet.</p>
                        <button onClick={() => navigate('/seller/create-product')} className="text-[#EAB308] border border-[#EAB308] hover:bg-[#EAB308] hover:text-[#131313] px-6 py-3 uppercase tracking-widest text-sm transition-colors">
                            Add Your First Product
                        </button>
                    </div>
                )}
            </main>
        </div>
    );
}

export default Dashboard;

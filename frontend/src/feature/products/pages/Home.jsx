
import { useSelector } from 'react-redux'
import { useProduct } from '../hooks/useProduct.js'
import { useEffect } from 'react'
import { useNavigate } from 'react-router'

const Home = () => {
    const products = useSelector(state => state.product.products)
    const { handleGetAllProducts } = useProduct()
    const navigate = useNavigate()

    useEffect(() => {
        handleGetAllProducts()
    }, [])

    return (
        <div className="h-screen bg-[#131313] text-[#e5e2e1] font-sans flex flex-col overflow-hidden">
            {/* Header */}
            <header className="p-4 lg:px-12 lg:py-4 border-b border-[#2a2a2a] flex justify-between items-center bg-[#0a0a0a] flex-shrink-0">
                <div className="text-2xl lg:text-3xl font-light tracking-[0.2em] uppercase text-[#EAB308]">
                    Snitch
                </div>
                <nav className="flex space-x-6 text-sm uppercase tracking-widest text-[#a89d89]">
                    <a href="/login" className="hover:text-[#EAB308] transition-colors">Login</a>
                    <a href="/register" className="hover:text-[#EAB308] transition-colors">Register</a>
                </nav>
            </header>

            {/* Main Content */}
            <main 
                className="flex-1 overflow-y-auto p-4 lg:p-6 max-w-[1600px] mx-auto w-full scrollbar-hide"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-4 border-b border-[#2a2a2a] pb-3">
                    <div>
                        <h1 className="text-3xl lg:text-4xl font-light tracking-tight text-[#e5e2e1] uppercase mb-2">
                            The Collection
                        </h1>
                        <p className="text-[#a89d89] tracking-wider uppercase text-sm">
                            Curated pieces for the modern aesthetic
                        </p>
                    </div>
                    <div className="mt-6 lg:mt-0 text-[#EAB308] text-sm uppercase tracking-widest font-medium">
                        {products?.length || 0} Products
                    </div>
                </div>

                {/* Product Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 lg:gap-10">
                    {products && products.length > 0 ? (
                        products.map(product => (
                            <div
                                key={product._id}
                                className="group cursor-pointer flex flex-col"
                                onClick={() => navigate(`/product/${product._id}`)}
                            >
                                {/* Image Container */}
                                <div className="w-full aspect-[3/4] bg-[#0a0a0a] relative mb-4 overflow-hidden border border-[#2a2a2a] group-hover:border-[#EAB308] transition-colors duration-500">
                                    {product.images && product.images[0] ? (
                                        <img 
                                            src={product.images?.[0]?.url} 
                                            alt={product.title} 
                                            className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 ease-out"
                                        />
                                        
                                        
                                    )  : (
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
                                            onClick={(e) => { e.stopPropagation(); navigate(`/product/${product._id}`); }}
                                            className="text-xs uppercase tracking-[0.2em] text-[#e5e2e1] hover:text-[#EAB308] transition-colors relative overflow-hidden group/btn"
                                        >
                                            <span className="relative z-10">View Details</span>
                                            <div className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#EAB308] transition-all duration-300 group-hover/btn:w-full"></div>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-full py-24 text-center text-[#a89d89] uppercase tracking-widest border border-[#2a2a2a] bg-[#0a0a0a]">
                            No products available at the moment.
                        </div>
                    )}
                </div>
            </main>
        </div>
    )
}

export default Home

import { Plus } from 'lucide-react';
import { Product } from '../App';
import { ProductCard } from './ProductCard';

interface DashboardPageProps {
  products: Product[];
  onAddProduct: () => void;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (id: string) => void;
}

export function DashboardPage({ products, onAddProduct, onEditProduct, onDeleteProduct }: DashboardPageProps) {
  return (
    <>
      {/* Header */}
      <header className="bg-white border-b border-blue-100 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-blue-600">Dashboard Marketplace</h1>
              <p className="text-gray-600 mt-1">Kelola produk Anda dengan mudah</p>
            </div>
            <button
              onClick={onAddProduct}
              className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg"
            >
              <Plus className="w-5 h-5" />
              Tambah Produk
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-blue-100">
            <div className="text-gray-600 mb-2">Total Produk</div>
            <div className="text-blue-600">{products.length}</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-blue-100">
            <div className="text-gray-600 mb-2">Total Stok</div>
            <div className="text-blue-600">{products.reduce((sum, p) => sum + p.stock, 0)}</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-blue-100">
            <div className="text-gray-600 mb-2">Terjual</div>
            <div className="text-blue-600">{products.reduce((sum, p) => sum + p.sold, 0)}</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-blue-100">
            <div className="text-gray-600 mb-2">Kategori</div>
            <div className="text-blue-600">{new Set(products.map(p => p.category)).size}</div>
          </div>
        </div>

        {/* Products Grid */}
        {products.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-blue-100">
            <div className="text-gray-400 mb-2">Belum ada produk</div>
            <p className="text-gray-500">Klik tombol "Tambah Produk" untuk memulai</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onEdit={() => onEditProduct(product)}
                onDelete={() => onDeleteProduct(product.id)}
              />
            ))}
          </div>
        )}
      </main>
    </>
  );
}

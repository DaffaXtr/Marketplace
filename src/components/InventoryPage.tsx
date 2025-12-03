import { Package, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';
import { Product } from '../App';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface InventoryPageProps {
  products: Product[];
}

export function InventoryPage({ products }: InventoryPageProps) {
  // Calculate stats
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
  const totalSold = products.reduce((sum, p) => sum + p.sold, 0);
  const lowStockProducts = products.filter(p => p.stock < 10);
  const stockValue = products.reduce((sum, p) => sum + (p.stock * p.costPrice), 0);

  // Sort products by different criteria
  const productsByStock = [...products].sort((a, b) => b.stock - a.stock);
  const productsBySold = [...products].sort((a, b) => b.sold - a.sold);

  return (
    <>
      {/* Header */}
      <header className="bg-white border-b border-blue-100 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div>
            <h1 className="text-blue-600">Persediaan</h1>
            <p className="text-gray-600 mt-1">Monitor stok dan pergerakan barang</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-blue-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Package className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-gray-600">Total Stok</div>
            </div>
            <div className="text-blue-600">{totalStock} unit</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-blue-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <div className="text-gray-600">Terjual</div>
            </div>
            <div className="text-blue-600">{totalSold} unit</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-blue-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div className="text-gray-600">Stok Rendah</div>
            </div>
            <div className="text-blue-600">{lowStockProducts.length} produk</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-blue-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-purple-600" />
              </div>
              <div className="text-gray-600">Nilai Stok</div>
            </div>
            <div className="text-blue-600">Rp {(stockValue / 1000000).toFixed(1)}jt</div>
          </div>
        </div>

        {/* Low Stock Alert */}
        {lowStockProducts.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-8">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <div>
                <div className="text-red-900">Peringatan Stok Rendah</div>
                <p className="text-red-700 mt-1">
                  {lowStockProducts.length} produk memiliki stok di bawah 10 unit
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Inventory Table */}
        <div className="bg-white rounded-xl shadow-sm border border-blue-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-blue-100">
            <h2 className="text-gray-900">Detail Persediaan</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-blue-50 border-b border-blue-100">
                <tr>
                  <th className="px-6 py-4 text-left text-gray-600">Produk</th>
                  <th className="px-6 py-4 text-center text-gray-600">Kategori</th>
                  <th className="px-6 py-4 text-center text-gray-600">Stok Tersedia</th>
                  <th className="px-6 py-4 text-center text-gray-600">Terjual</th>
                  <th className="px-6 py-4 text-center text-gray-600">Total Unit</th>
                  <th className="px-6 py-4 text-right text-gray-600">Harga Modal</th>
                  <th className="px-6 py-4 text-right text-gray-600">Nilai Stok</th>
                  <th className="px-6 py-4 text-center text-gray-600">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-50">
                {products.map(product => {
                  const stockStatus = product.stock === 0 ? 'habis' : product.stock < 10 ? 'rendah' : 'aman';
                  const totalUnits = product.stock + product.sold;
                  const stockPercentage = totalUnits > 0 ? (product.stock / totalUnits) * 100 : 0;

                  return (
                    <tr key={product.id} className="hover:bg-blue-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <ImageWithFallback
                            src={product.image}
                            alt={product.name}
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                          <div>
                            <div className="text-gray-900">{product.name}</div>
                            <div className="text-gray-500">#{product.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-600 rounded-full">
                          {product.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center text-gray-900">
                        {product.stock}
                      </td>
                      <td className="px-6 py-4 text-center text-gray-600">
                        {product.sold}
                      </td>
                      <td className="px-6 py-4 text-center text-gray-600">
                        {totalUnits}
                      </td>
                      <td className="px-6 py-4 text-right text-gray-600">
                        Rp {product.costPrice.toLocaleString('id-ID')}
                      </td>
                      <td className="px-6 py-4 text-right text-blue-600">
                        Rp {(product.stock * product.costPrice).toLocaleString('id-ID')}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full ${
                            stockStatus === 'aman' ? 'bg-green-100 text-green-600' :
                            stockStatus === 'rendah' ? 'bg-yellow-100 text-yellow-600' :
                            'bg-red-100 text-red-600'
                          }`}>
                            {stockStatus === 'aman' ? 'Aman' : stockStatus === 'rendah' ? 'Rendah' : 'Habis'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Performance Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          {/* Top Stock */}
          <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-6">
            <div className="flex items-center gap-3 mb-4">
              <Package className="w-5 h-5 text-blue-600" />
              <h3 className="text-gray-900">Stok Terbanyak</h3>
            </div>
            <div className="space-y-3">
              {productsByStock.slice(0, 5).map(product => (
                <div key={product.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <ImageWithFallback
                      src={product.image}
                      alt={product.name}
                      className="w-10 h-10 rounded-lg object-cover"
                    />
                    <div>
                      <div className="text-gray-900">{product.name}</div>
                      <div className="text-gray-500">{product.category}</div>
                    </div>
                  </div>
                  <div className="text-blue-600">{product.stock} unit</div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Sold */}
          <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-6">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <h3 className="text-gray-900">Paling Laku</h3>
            </div>
            <div className="space-y-3">
              {productsBySold.slice(0, 5).map(product => (
                <div key={product.id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <ImageWithFallback
                      src={product.image}
                      alt={product.name}
                      className="w-10 h-10 rounded-lg object-cover"
                    />
                    <div>
                      <div className="text-gray-900">{product.name}</div>
                      <div className="text-gray-500">{product.category}</div>
                    </div>
                  </div>
                  <div className="text-green-600">{product.sold} terjual</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

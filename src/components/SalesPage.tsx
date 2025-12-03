import { useState } from 'react';
import { ShoppingBag, TrendingUp, Calendar, Package } from 'lucide-react';
import { Product, SaleTransaction } from '../App';
import { SellProductModal } from './SellProductModal';

interface SalesPageProps {
  products: Product[];
  sales: SaleTransaction[];
  onSellProduct: (sale: Omit<SaleTransaction, 'id' | 'date'>) => void;
}

export function SalesPage({ products, sales, onSellProduct }: SalesPageProps) {
  const [isSellModalOpen, setIsSellModalOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');

  // Calculate stats
  const totalRevenue = sales.reduce((sum, sale) => sum + sale.totalPrice, 0);
  const totalItemsSold = sales.reduce((sum, sale) => sum + sale.quantity, 0);
  const averageSale = sales.length > 0 ? totalRevenue / sales.length : 0;

  // Filter sales
  const getFilteredSales = () => {
    const now = new Date();
    switch (filter) {
      case 'today':
        return sales.filter(sale => {
          const saleDate = new Date(sale.date);
          return saleDate.toDateString() === now.toDateString();
        });
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return sales.filter(sale => new Date(sale.date) >= weekAgo);
      case 'month':
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        return sales.filter(sale => new Date(sale.date) >= monthAgo);
      default:
        return sales;
    }
  };

  const filteredSales = getFilteredSales();

  return (
    <>
      {/* Header */}
      <header className="bg-white border-b border-blue-100 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-blue-600">Penjualan</h1>
              <p className="text-gray-600 mt-1">Histori dan transaksi penjualan</p>
            </div>
            <button
              onClick={() => setIsSellModalOpen(true)}
              className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg"
            >
              <ShoppingBag className="w-5 h-5" />
              Jual Produk
            </button>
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
                <TrendingUp className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-gray-600">Total Penjualan</div>
            </div>
            <div className="text-blue-600">Rp {totalRevenue.toLocaleString('id-ID')}</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-blue-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-green-600" />
              </div>
              <div className="text-gray-600">Transaksi</div>
            </div>
            <div className="text-blue-600">{sales.length}</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-blue-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Package className="w-5 h-5 text-purple-600" />
              </div>
              <div className="text-gray-600">Total Item</div>
            </div>
            <div className="text-blue-600">{totalItemsSold}</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-blue-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-orange-600" />
              </div>
              <div className="text-gray-600">Rata-rata</div>
            </div>
            <div className="text-blue-600">Rp {Math.round(averageSale).toLocaleString('id-ID')}</div>
          </div>
        </div>

        {/* Filter */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-blue-100 mb-6">
          <div className="flex items-center gap-3">
            <span className="text-gray-600">Filter:</span>
            <div className="flex gap-2">
              {(['all', 'today', 'week', 'month'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    filter === f
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                  }`}
                >
                  {f === 'all' && 'Semua'}
                  {f === 'today' && 'Hari Ini'}
                  {f === 'week' && 'Minggu Ini'}
                  {f === 'month' && 'Bulan Ini'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sales Table */}
        <div className="bg-white rounded-xl shadow-sm border border-blue-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-blue-50 border-b border-blue-100">
                <tr>
                  <th className="px-6 py-4 text-left text-gray-600">Tanggal</th>
                  <th className="px-6 py-4 text-left text-gray-600">Nama Produk</th>
                  <th className="px-6 py-4 text-center text-gray-600">Kuantitas</th>
                  <th className="px-6 py-4 text-right text-gray-600">Harga Satuan</th>
                  <th className="px-6 py-4 text-right text-gray-600">Total Harga</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-50">
                {filteredSales.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                      Belum ada transaksi penjualan
                    </td>
                  </tr>
                ) : (
                  filteredSales.map(sale => (
                    <tr key={sale.id} className="hover:bg-blue-50/50 transition-colors">
                      <td className="px-6 py-4 text-gray-600">
                        {new Date(sale.date).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td className="px-6 py-4 text-gray-900">{sale.productName}</td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-flex items-center justify-center px-3 py-1 bg-blue-100 text-blue-600 rounded-full">
                          {sale.quantity}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right text-gray-600">
                        Rp {sale.pricePerUnit.toLocaleString('id-ID')}
                      </td>
                      <td className="px-6 py-4 text-right text-blue-600">
                        Rp {sale.totalPrice.toLocaleString('id-ID')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary */}
        {filteredSales.length > 0 && (
          <div className="mt-6 bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-blue-100 mb-1">Total Penjualan ({filter === 'all' ? 'Semua' : filter === 'today' ? 'Hari Ini' : filter === 'week' ? 'Minggu Ini' : 'Bulan Ini'})</div>
                <div className="text-white">
                  Rp {filteredSales.reduce((sum, sale) => sum + sale.totalPrice, 0).toLocaleString('id-ID')}
                </div>
              </div>
              <div className="text-right">
                <div className="text-blue-100 mb-1">Transaksi</div>
                <div className="text-white">{filteredSales.length} transaksi</div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Sell Modal */}
      <SellProductModal
        isOpen={isSellModalOpen}
        products={products}
        onClose={() => setIsSellModalOpen(false)}
        onSell={onSellProduct}
      />
    </>
  );
}

import { useState } from 'react';
import { X } from 'lucide-react';
import { Product, SaleTransaction } from '../App';

interface SellProductModalProps {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onSell: (sale: Omit<SaleTransaction, 'id' | 'date'>) => void;
}

export function SellProductModal({ isOpen, products, onClose, onSell }: SellProductModalProps) {
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState('1');

  const selectedProduct = products.find(p => p.id === selectedProductId);
  const totalPrice = selectedProduct ? selectedProduct.price * Number(quantity) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    if (Number(quantity) > selectedProduct.stock) {
      alert('Stok tidak mencukupi!');
      return;
    }

    onSell({
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      quantity: Number(quantity),
      pricePerUnit: selectedProduct.price,
      totalPrice: totalPrice
    });

    setSelectedProductId('');
    setQuantity('1');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
        {/* Header */}
        <div className="border-b border-blue-100 px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <h2 className="text-blue-600">Jual Produk</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-gray-700 mb-2">Pilih Produk</label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full px-4 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="">-- Pilih Produk --</option>
              {products.filter(p => p.stock > 0).map(product => (
                <option key={product.id} value={product.id}>
                  {product.name} (Stok: {product.stock})
                </option>
              ))}
            </select>
          </div>

          {selectedProduct && (
            <>
              <div className="bg-blue-50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-gray-600">
                  <span>Harga Satuan:</span>
                  <span>Rp {selectedProduct.price.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Stok Tersedia:</span>
                  <span>{selectedProduct.stock} unit</span>
                </div>
              </div>

              <div>
                <label className="block text-gray-700 mb-2">Kuantitas</label>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full px-4 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                  min="1"
                  max={selectedProduct.stock}
                />
              </div>

              <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-4 text-white">
                <div className="text-blue-100 mb-1">Total Harga</div>
                <div className="text-white">Rp {totalPrice.toLocaleString('id-ID')}</div>
              </div>
            </>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!selectedProductId}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Proses Penjualan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

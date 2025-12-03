import { useState } from 'react';
import { Plus } from 'lucide-react';
import { ProductCard } from './components/ProductCard';
import { AddProductModal } from './components/AddProductModal';
import { EditProductModal } from './components/EditProductModal';
import { Sidebar } from './components/Sidebar';
import { DashboardPage } from './components/DashboardPage';
import { SalesPage } from './components/SalesPage';
import { InventoryPage } from './components/InventoryPage';
import { FinancePage } from './components/FinancePage';

export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  category: string;
  stock: number;
  sold: number;
  costPrice: number;
}

export interface SaleTransaction {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  pricePerUnit: number;
  totalPrice: number;
  date: Date;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: Date;
}

const initialProducts: Product[] = [];

const initialSales: SaleTransaction[] = [];

const initialExpenses: Expense[] = [];

export default function App() {
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'sales' | 'inventory' | 'finance'>('dashboard');
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [sales, setSales] = useState<SaleTransaction[]>(initialSales);
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const handleAddProduct = (product: Omit<Product, 'id' | 'sold'>) => {
    const newProduct: Product = {
      ...product,
      id: Date.now().toString(),
      sold: 0
    };
    setProducts([...products, newProduct]);
    setIsAddModalOpen(false);
  };

  const handleEditProduct = (updatedProduct: Product) => {
    setProducts(products.map(p => p.id === updatedProduct.id ? updatedProduct : p));
    setEditingProduct(null);
  };

  const handleDeleteProduct = (id: string) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus produk ini?')) {
      setProducts(products.filter(p => p.id !== id));
    }
  };

  const handleSellProduct = (sale: Omit<SaleTransaction, 'id' | 'date'>) => {
    const newSale: SaleTransaction = {
      ...sale,
      id: Date.now().toString(),
      date: new Date()
    };
    
    setSales([newSale, ...sales]);
    
    setProducts(products.map(p => 
      p.id === sale.productId 
        ? { ...p, stock: p.stock - sale.quantity, sold: p.sold + sale.quantity }
        : p
    ));
  };

  const handleAddExpense = (expense: Omit<Expense, 'id' | 'date'>) => {
    const newExpense: Expense = {
      ...expense,
      id: Date.now().toString(),
      date: new Date()
    };
    setExpenses([newExpense, ...expenses]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex">
      <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />
      
      <div className="flex-1 ml-64">
        {currentPage === 'dashboard' && (
          <DashboardPage
            products={products}
            onAddProduct={() => setIsAddModalOpen(true)}
            onEditProduct={setEditingProduct}
            onDeleteProduct={handleDeleteProduct}
          />
        )}

        {currentPage === 'sales' && (
          <SalesPage
            products={products}
            sales={sales}
            onSellProduct={handleSellProduct}
          />
        )}

        {currentPage === 'inventory' && (
          <InventoryPage products={products} />
        )}

        {currentPage === 'finance' && (
          <FinancePage
            products={products}
            sales={sales}
            expenses={expenses}
            onAddExpense={handleAddExpense}
          />
        )}
      </div>

      {/* Modals */}
      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddProduct}
      />

      {editingProduct && (
        <EditProductModal
          isOpen={true}
          product={editingProduct}
          onClose={() => setEditingProduct(null)}
          onSave={handleEditProduct}
        />
      )}
    </div>
  );
}
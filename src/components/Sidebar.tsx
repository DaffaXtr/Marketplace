import { LayoutDashboard, ShoppingCart, Package, Wallet } from 'lucide-react';

interface SidebarProps {
  currentPage: 'dashboard' | 'sales' | 'inventory' | 'finance';
  onNavigate: (page: 'dashboard' | 'sales' | 'inventory' | 'finance') => void;
}

export function Sidebar({ currentPage, onNavigate }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'sales' as const, label: 'Penjualan', icon: ShoppingCart },
    { id: 'inventory' as const, label: 'Persediaan', icon: Package },
    { id: 'finance' as const, label: 'Keuangan', icon: Wallet }
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-white border-r border-blue-100 shadow-lg z-20">
      {/* Logo */}
      <div className="p-6 border-b border-blue-100">
        <h2 className="text-blue-600">Marketplace Cipaa</h2>
        <p className="text-gray-500 mt-1">Management System</p>
      </div>

      {/* Navigation */}
      <nav className="p-4 space-y-2">
        {menuItems.map(item => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-700 hover:bg-blue-50'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-blue-600'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-blue-100">
        <div className="text-gray-500 text-center">
          <p>© 2025 Marketplace Cipaa</p>
        </div>
      </div>
    </aside>
  );
}

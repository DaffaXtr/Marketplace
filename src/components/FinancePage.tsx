import { useState } from 'react';
import { TrendingUp, TrendingDown, DollarSign, PieChart, Plus, Download } from 'lucide-react';
import { Product, SaleTransaction, Expense } from '../App';
import { AddExpenseModal } from './AddExpenseModal';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface FinancePageProps {
  products: Product[];
  sales: SaleTransaction[];
  expenses: Expense[];
  onAddExpense: (expense: Omit<Expense, 'id' | 'date'>) => void;
}

export function FinancePage({ products, sales, expenses, onAddExpense }: FinancePageProps) {
  const [isAddExpenseModalOpen, setIsAddExpenseModalOpen] = useState(false);
  const [period, setPeriod] = useState<'all' | 'month' | 'week'>('all');

  // Filter by period
  const getFilteredData = () => {
    const now = new Date();
    let filteredSales = sales;
    let filteredExpenses = expenses;

    if (period === 'month') {
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      filteredSales = sales.filter(s => new Date(s.date) >= monthAgo);
      filteredExpenses = expenses.filter(e => new Date(e.date) >= monthAgo);
    } else if (period === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      filteredSales = sales.filter(s => new Date(s.date) >= weekAgo);
      filteredExpenses = expenses.filter(e => new Date(e.date) >= weekAgo);
    }

    return { filteredSales, filteredExpenses };
  };

  const { filteredSales, filteredExpenses } = getFilteredData();

  // Calculate revenue (total sales)
  const totalRevenue = filteredSales.reduce((sum, sale) => sum + sale.totalPrice, 0);

  // Calculate COGS (Cost of Goods Sold)
  const cogs = filteredSales.reduce((sum, sale) => {
    const product = products.find(p => p.id === sale.productId);
    return sum + (product ? product.costPrice * sale.quantity : 0);
  }, 0);

  // Calculate gross profit
  const grossProfit = totalRevenue - cogs;

  // Calculate total expenses
  const totalExpenses = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  // Calculate net profit
  const netProfit = grossProfit - totalExpenses;

  // Calculate margins
  const grossMargin = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;
  const netMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

  // Group expenses by category
  const expensesByCategory = filteredExpenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
    return acc;
  }, {} as Record<string, number>);

  // Function to export data to PDF
  const exportToPDF = () => {
    const doc = new jsPDF();
    
    // Header with blue background
    doc.setFillColor(37, 99, 235); // Blue color
    doc.rect(0, 0, 210, 40, 'F');
    
    // Company name/title
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.text('Marketplace Pro', 14, 15);
    
    doc.setFontSize(14);
    doc.text('Laporan Keuangan', 14, 25);
    
    // Period info
    doc.setFontSize(10);
    const periodText = period === 'all' ? 'Semua Waktu' : period === 'month' ? 'Bulan Ini' : 'Minggu Ini';
    doc.text(`Periode: ${periodText}`, 14, 32);
    
    // Date generated
    doc.text(`Tanggal: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`, 14, 37);
    
    // Reset text color
    doc.setTextColor(0, 0, 0);
    
    let yPos = 50;
    
    // Main Statistics Table
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Ringkasan Keuangan', 14, yPos);
    doc.setFont('helvetica', 'normal');
    
    yPos += 5;
    autoTable(doc, {
      startY: yPos,
      head: [['Keterangan', 'Jumlah', 'Detail']],
      body: [
        ['Pemasukan', `Rp ${totalRevenue.toLocaleString('id-ID')}`, `${filteredSales.length} transaksi`],
        ['Pengeluaran', `Rp ${totalExpenses.toLocaleString('id-ID')}`, `${filteredExpenses.length} item`],
        ['HPP (COGS)', `Rp ${cogs.toLocaleString('id-ID')}`, 'Harga Pokok Penjualan'],
        ['Laba Bersih', `Rp ${netProfit.toLocaleString('id-ID')}`, `Margin: ${netMargin.toFixed(2)}%`]
      ],
      headStyles: { fillColor: [37, 99, 235], textColor: 255 },
      alternateRowStyles: { fillColor: [239, 246, 255] },
      margin: { left: 14, right: 14 }
    });
    
    yPos = (doc as any).lastAutoTable.finalY + 15;
    
    // Profit Breakdown Table
    doc.setFont('helvetica', 'bold');
    doc.text('Rincian Laba', 14, yPos);
    doc.setFont('helvetica', 'normal');
    
    yPos += 5;
    autoTable(doc, {
      startY: yPos,
      head: [['Pos', 'Jumlah', 'Persentase']],
      body: [
        ['Pendapatan Kotor', `Rp ${totalRevenue.toLocaleString('id-ID')}`, '100%'],
        ['HPP (Cost of Goods Sold)', `- Rp ${cogs.toLocaleString('id-ID')}`, `${totalRevenue > 0 ? ((cogs / totalRevenue) * 100).toFixed(2) : 0}%`],
        ['Laba Kotor', `Rp ${grossProfit.toLocaleString('id-ID')}`, `${grossMargin.toFixed(2)}%`],
        ['Biaya Operasional', `- Rp ${totalExpenses.toLocaleString('id-ID')}`, `${totalRevenue > 0 ? ((totalExpenses / totalRevenue) * 100).toFixed(2) : 0}%`],
        ['Laba Bersih', `Rp ${netProfit.toLocaleString('id-ID')}`, `${netMargin.toFixed(2)}%`]
      ],
      headStyles: { fillColor: [37, 99, 235], textColor: 255 },
      alternateRowStyles: { fillColor: [239, 246, 255] },
      margin: { left: 14, right: 14 },
      didParseCell: function(data) {
        // Highlight the last row (Laba Bersih)
        if (data.row.index === 4) {
          data.cell.styles.fillColor = netProfit >= 0 ? [220, 252, 231] : [254, 226, 226];
          data.cell.styles.textColor = netProfit >= 0 ? [22, 101, 52] : [153, 27, 27];
          data.cell.styles.fontStyle = 'bold';
        }
      }
    });
    
    yPos = (doc as any).lastAutoTable.finalY + 15;
    
    // Expense by Category Table
    if (Object.entries(expensesByCategory).length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.text('Pengeluaran per Kategori', 14, yPos);
      doc.setFont('helvetica', 'normal');
      
      yPos += 5;
      autoTable(doc, {
        startY: yPos,
        head: [['Kategori', 'Jumlah', 'Persentase']],
        body: Object.entries(expensesByCategory).map(([category, amount]) => {
          const percentage = totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0;
          return [
            category,
            `Rp ${amount.toLocaleString('id-ID')}`,
            `${percentage.toFixed(2)}%`
          ];
        }),
        foot: [['TOTAL', `Rp ${totalExpenses.toLocaleString('id-ID')}`, '100%']],
        headStyles: { fillColor: [37, 99, 235], textColor: 255 },
        alternateRowStyles: { fillColor: [239, 246, 255] },
        footStyles: { fillColor: [37, 99, 235], textColor: 255, fontStyle: 'bold' },
        margin: { left: 14, right: 14 }
      });
      
      yPos = (doc as any).lastAutoTable.finalY + 15;
    }
    
    // Check if we need a new page
    if (yPos > 250) {
      doc.addPage();
      yPos = 20;
    }
    
    // Expense List Table
    if (filteredExpenses.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.text('Riwayat Pengeluaran', 14, yPos);
      doc.setFont('helvetica', 'normal');
      
      yPos += 5;
      autoTable(doc, {
        startY: yPos,
        head: [['Tanggal', 'Deskripsi', 'Kategori', 'Jumlah']],
        body: filteredExpenses.map(expense => [
          new Date(expense.date).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
          }),
          expense.description,
          expense.category,
          `Rp ${expense.amount.toLocaleString('id-ID')}`
        ]),
        foot: [['', '', 'TOTAL', `Rp ${totalExpenses.toLocaleString('id-ID')}`]],
        headStyles: { fillColor: [37, 99, 235], textColor: 255 },
        alternateRowStyles: { fillColor: [239, 246, 255] },
        footStyles: { fillColor: [37, 99, 235], textColor: 255, fontStyle: 'bold' },
        margin: { left: 14, right: 14 }
      });
      
      yPos = (doc as any).lastAutoTable.finalY + 10;
    }
    
    // Check if we need a new page for sales table
    if (filteredSales.length > 0) {
      if (yPos > 250) {
        doc.addPage();
        yPos = 20;
      }
      
      doc.setFont('helvetica', 'bold');
      doc.text('Riwayat Penjualan', 14, yPos);
      doc.setFont('helvetica', 'normal');
      
      yPos += 5;
      
      // Calculate total quantity
      const totalQuantity = filteredSales.reduce((sum, sale) => sum + sale.quantity, 0);
      
      autoTable(doc, {
        startY: yPos,
        head: [['Tanggal', 'Produk', 'Qty', 'Harga/Unit', 'Total']],
        body: filteredSales.map(sale => [
          new Date(sale.date).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
          }),
          sale.productName,
          sale.quantity.toString(),
          `Rp ${sale.pricePerUnit.toLocaleString('id-ID')}`,
          `Rp ${sale.totalPrice.toLocaleString('id-ID')}`
        ]),
        foot: [['', 'TOTAL', totalQuantity.toString(), '', `Rp ${totalRevenue.toLocaleString('id-ID')}`]],
        headStyles: { fillColor: [37, 99, 235], textColor: 255 },
        alternateRowStyles: { fillColor: [239, 246, 255] },
        footStyles: { fillColor: [37, 99, 235], textColor: 255, fontStyle: 'bold' },
        margin: { left: 14, right: 14 }
      });
    }
    
    // Footer on each page
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(128, 128, 128);
      doc.text(
        `Halaman ${i} dari ${pageCount} | Dibuat oleh Marketplace Pro`,
        doc.internal.pageSize.width / 2,
        doc.internal.pageSize.height - 10,
        { align: 'center' }
      );
    }
    
    // Save the PDF
    const fileName = `Laporan_Keuangan_${periodText.replace(' ', '_')}_${new Date().toLocaleDateString('id-ID').replace(/\//g, '-')}.pdf`;
    doc.save(fileName);
  };

  return (
    <>
      {/* Header */}
      <header className="bg-white border-b border-blue-100 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-blue-600">Keuangan</h1>
              <p className="text-gray-600 mt-1">Laporan pemasukan, pengeluaran, dan laba</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setIsAddExpenseModalOpen(true)}
                className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg"
              >
                <Plus className="w-5 h-5" />
                Tambah Pengeluaran
              </button>
              <button
                onClick={exportToPDF}
                className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg"
              >
                <Download className="w-5 h-5" />
                Unduh PDF
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Period Filter */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-blue-100 mb-6">
          <div className="flex items-center gap-3">
            <span className="text-gray-600">Periode:</span>
            <div className="flex gap-2">
              {(['all', 'month', 'week'] as const).map(p => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    period === p
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                  }`}
                >
                  {p === 'all' && 'Semua Waktu'}
                  {p === 'month' && 'Bulan Ini'}
                  {p === 'week' && 'Minggu Ini'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-blue-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <div className="text-gray-600">Pemasukan</div>
            </div>
            <div className="text-blue-600 mb-2">Rp {totalRevenue.toLocaleString('id-ID')}</div>
            <div className="text-gray-500">{filteredSales.length} transaksi</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-blue-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-red-600" />
              </div>
              <div className="text-gray-600">Pengeluaran</div>
            </div>
            <div className="text-blue-600 mb-2">Rp {totalExpenses.toLocaleString('id-ID')}</div>
            <div className="text-gray-500">{filteredExpenses.length} item</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-blue-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-orange-600" />
              </div>
              <div className="text-gray-600">HPP (COGS)</div>
            </div>
            <div className="text-blue-600 mb-2">Rp {cogs.toLocaleString('id-ID')}</div>
            <div className="text-gray-500">Harga Pokok</div>
          </div>

          <div className={`rounded-xl p-6 shadow-sm border ${
            netProfit >= 0 ? 'bg-gradient-to-br from-green-500 to-green-600' : 'bg-gradient-to-br from-red-500 to-red-600'
          }`}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                <PieChart className="w-5 h-5 text-white" />
              </div>
              <div className="text-white/90">Laba Bersih</div>
            </div>
            <div className="text-white mb-2">Rp {netProfit.toLocaleString('id-ID')}</div>
            <div className="text-white/80">Margin: {netMargin.toFixed(1)}%</div>
          </div>
        </div>

        {/* Profit Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-6">
            <h3 className="text-gray-900 mb-4">Rincian Laba</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="text-gray-600">Pendapatan Kotor</span>
                <span className="text-green-600">Rp {totalRevenue.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                <span className="text-gray-600">HPP (Cost of Goods Sold)</span>
                <span className="text-orange-600">- Rp {cogs.toLocaleString('id-ID')}</span>
              </div>
              <div className="border-t border-blue-100 pt-2"></div>
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                <span className="text-gray-700">Laba Kotor</span>
                <span className="text-blue-600">Rp {grossProfit.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between items-center text-gray-500">
                <span>Margin Kotor</span>
                <span>{grossMargin.toFixed(1)}%</span>
              </div>
              <div className="border-t border-blue-100 pt-2"></div>
              <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                <span className="text-gray-600">Biaya Operasional</span>
                <span className="text-red-600">- Rp {totalExpenses.toLocaleString('id-ID')}</span>
              </div>
              <div className="border-t-2 border-blue-200 pt-3"></div>
              <div className={`flex justify-between items-center p-4 rounded-lg ${
                netProfit >= 0 ? 'bg-green-100' : 'bg-red-100'
              }`}>
                <span className={netProfit >= 0 ? 'text-green-900' : 'text-red-900'}>Laba Bersih</span>
                <span className={netProfit >= 0 ? 'text-green-600' : 'text-red-600'}>
                  Rp {netProfit.toLocaleString('id-ID')}
                </span>
              </div>
            </div>
          </div>

          {/* Expense by Category */}
          <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-6">
            <h3 className="text-gray-900 mb-4">Pengeluaran per Kategori</h3>
            <div className="space-y-3">
              {Object.entries(expensesByCategory).length === 0 ? (
                <div className="text-center text-gray-400 py-8">Belum ada pengeluaran</div>
              ) : (
                Object.entries(expensesByCategory).map(([category, amount]) => {
                  const percentage = totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0;
                  return (
                    <div key={category} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700">{category}</span>
                        <span className="text-blue-600">Rp {amount.toLocaleString('id-ID')}</span>
                      </div>
                      <div className="w-full bg-blue-100 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <div className="text-gray-500 text-right">{percentage.toFixed(1)}%</div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Expense List */}
        <div className="bg-white rounded-xl shadow-sm border border-blue-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-blue-100">
            <h2 className="text-gray-900">Riwayat Pengeluaran</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-blue-50 border-b border-blue-100">
                <tr>
                  <th className="px-6 py-4 text-left text-gray-600">Tanggal</th>
                  <th className="px-6 py-4 text-left text-gray-600">Deskripsi</th>
                  <th className="px-6 py-4 text-center text-gray-600">Kategori</th>
                  <th className="px-6 py-4 text-right text-gray-600">Jumlah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-50">
                {filteredExpenses.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-gray-400">
                      Belum ada pengeluaran
                    </td>
                  </tr>
                ) : (
                  filteredExpenses.map(expense => (
                    <tr key={expense.id} className="hover:bg-blue-50/50 transition-colors">
                      <td className="px-6 py-4 text-gray-600">
                        {new Date(expense.date).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </td>
                      <td className="px-6 py-4 text-gray-900">{expense.description}</td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-600 rounded-full">
                          {expense.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right text-red-600">
                        Rp {expense.amount.toLocaleString('id-ID')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Add Expense Modal */}
      <AddExpenseModal
        isOpen={isAddExpenseModalOpen}
        onClose={() => setIsAddExpenseModalOpen(false)}
        onAdd={onAddExpense}
      />
    </>
  );
}
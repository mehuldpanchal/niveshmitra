"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { txnSchema, type TxnFormData } from "@/lib/tax/schema";
import { computeBatch } from "@/lib/tax/compute";
import type { Txn, ComputedTxn } from "@/lib/tax/types";
import Papa from "papaparse";
import { format } from "date-fns";
import Image from "next/image";

export default function Home() {
  const [items, setItems] = useState<Txn[]>([]);
  const [results, setResults] = useState<ComputedTxn[]>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingData, setEditingData] = useState<Partial<Txn>>({});

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<TxnFormData>({
    resolver: zodResolver(txnSchema),
    defaultValues: {
      redemptionDate: new Date().toISOString().split('T')[0] // Today's date in YYYY-MM-DD format
    }
  });

  const onSubmit = (data: TxnFormData) => {
    const newTxn: Txn = {
      ...data,
      oldNav: data.oldNav,
      newNav: data.newNav,
      units: data.units
    };
    setItems(prev => [...prev, newTxn]);
    reset();
  };

  const handleCompute = () => {
    if (items.length === 0) return;
    
    const computedResults = computeBatch(items);
    setResults(computedResults);
  };

  const handleExportCSV = () => {
    if (results.length === 0) return;
    
    const csv = Papa.unparse(results);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'niveshmitra-results.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDuplicateTransaction = (index: number) => {
    const transactionToDuplicate = items[index];
    const duplicatedTransaction = { ...transactionToDuplicate };
    setItems(prev => [...prev, duplicatedTransaction]);
  };

  const handleDeleteTransaction = (index: number) => {
    setItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleEditTransaction = (index: number) => {
    setEditingIndex(index);
    setEditingData({ ...items[index] });
  };

  const handleSaveEdit = () => {
    if (editingIndex !== null) {
      setItems(prev => prev.map((item, index) => 
        index === editingIndex ? { ...item, ...editingData } : item
      ));
      setEditingIndex(null);
      setEditingData({});
    }
  };

  const handleCancelEdit = () => {
    setEditingIndex(null);
    setEditingData({});
  };

  const handleEditFieldChange = (field: keyof Txn, value: string | number) => {
    setEditingData(prev => ({ ...prev, [field]: value }));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd MMM yyyy');
    } catch {
      return dateString; // fallback to original string if parsing fails
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="flex justify-center mb-8">
        <Image
          src="/LOGO-SAMPLE.png"
          alt="Nivesh Mitra Logo"
          width={300}
          height={100}
          className="object-contain"
        />
      </div>
      

      {/* Add Transaction Form */}
      <div className="mb-8 p-4 bg-white border rounded-lg shadow-sm">
        <h2 className="text-xl font-semibold mb-4">Add Transaction</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Client ID (Optional)</label>
            <input
              {...register("clientId")}
              className="w-full p-2 border border-gray-300 rounded-md"
              placeholder="Client ID"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Purchase Date *</label>
            <input
              {...register("purchaseDate")}
              type="date"
              className="w-full p-2 border border-gray-300 rounded-md"
            />
            {errors.purchaseDate && (
              <p className="text-red-500 text-sm mt-1">{errors.purchaseDate.message}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Redemption Date *</label>
            <input
              {...register("redemptionDate")}
              type="date"
              className="w-full p-2 border border-gray-300 rounded-md"
            />
            {errors.redemptionDate && (
              <p className="text-red-500 text-sm mt-1">{errors.redemptionDate.message}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Purchase NAV *</label>
            <input
              {...register("oldNav", { valueAsNumber: true })}
              type="number"
              step="0.01"
              className="w-full p-2 border border-gray-300 rounded-md"
              placeholder="0.00"
            />
            {errors.oldNav && (
              <p className="text-red-500 text-sm mt-1">{errors.oldNav.message}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Redemption NAV *</label>
            <input
              {...register("newNav", { valueAsNumber: true })}
              type="number"
              step="0.01"
              className="w-full p-2 border border-gray-300 rounded-md"
              placeholder="0.00"
            />
            {errors.newNav && (
              <p className="text-red-500 text-sm mt-1">{errors.newNav.message}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Units *</label>
            <input
              {...register("units", { valueAsNumber: true })}
              type="number"
              step="0.01"
              className="w-full p-2 border border-gray-300 rounded-md"
              placeholder="0.00"
            />
            {errors.units && (
              <p className="text-red-500 text-sm mt-1">{errors.units.message}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Investment Type *</label>
            <select
              {...register("investmentType")}
              className="w-full p-2 border border-gray-300 rounded-md"
            >
              <option value="SIP">SIP</option>
              <option value="Lumpsum">Lumpsum</option>
            </select>
            {errors.investmentType && (
              <p className="text-red-500 text-sm mt-1">{errors.investmentType.message}</p>
            )}
          </div>
          
          <div className="md:col-span-3">
            <button
              type="submit"
              className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors"
            >
              Add Transaction
            </button>
          </div>
        </form>
      </div>

      {/* Pending Transactions */}
      {items.length > 0 && (
        <div className="mb-8 p-4 bg-white border rounded-lg shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Pending Transactions ({items.length})</h2>
          <div className="overflow-x-auto">
            <table className="table-auto w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Client ID</th>
                  <th className="text-left p-2">Purchase Date</th>
                  <th className="text-left p-2">Redemption Date</th>
                  <th className="text-right p-2">Purchase NAV</th>
                  <th className="text-right p-2">Redemption NAV</th>
                  <th className="text-right p-2">Units</th>
                  <th className="text-left p-2">Type</th>
                  <th className="text-center p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={index} className="border-b">
                    <td className="p-2">{item.clientId || '-'}</td>
                    <td className="p-2">
                      {editingIndex === index ? (
                        <input
                          type="date"
                          value={editingData.purchaseDate || ''}
                          onChange={(e) => handleEditFieldChange('purchaseDate', e.target.value)}
                          className="w-full p-1 border border-gray-300 rounded text-sm"
                        />
                      ) : (
                        item.purchaseDate
                      )}
                    </td>
                    <td className="p-2">
                      {editingIndex === index ? (
                        <input
                          type="date"
                          value={editingData.redemptionDate || ''}
                          onChange={(e) => handleEditFieldChange('redemptionDate', e.target.value)}
                          className="w-full p-1 border border-gray-300 rounded text-sm"
                        />
                      ) : (
                        item.redemptionDate
                      )}
                    </td>
                    <td className="p-2 text-right">
                      {editingIndex === index ? (
                        <input
                          type="number"
                          step="0.01"
                          value={editingData.oldNav || ''}
                          onChange={(e) => handleEditFieldChange('oldNav', parseFloat(e.target.value) || 0)}
                          className="w-full p-1 border border-gray-300 rounded text-sm text-right"
                        />
                      ) : (
                        item.oldNav.toFixed(2)
                      )}
                    </td>
                    <td className="p-2 text-right">
                      {editingIndex === index ? (
                        <input
                          type="number"
                          step="0.01"
                          value={editingData.newNav || ''}
                          onChange={(e) => handleEditFieldChange('newNav', parseFloat(e.target.value) || 0)}
                          className="w-full p-1 border border-gray-300 rounded text-sm text-right"
                        />
                      ) : (
                        item.newNav.toFixed(2)
                      )}
                    </td>
                    <td className="p-2 text-right">
                      {editingIndex === index ? (
                        <input
                          type="number"
                          step="0.01"
                          value={editingData.units || ''}
                          onChange={(e) => handleEditFieldChange('units', parseFloat(e.target.value) || 0)}
                          className="w-full p-1 border border-gray-300 rounded text-sm text-right"
                        />
                      ) : (
                        item.units.toFixed(2)
                      )}
                    </td>
                    <td className="p-2">
                      {editingIndex === index ? (
                        <select
                          value={editingData.investmentType || ''}
                          onChange={(e) => handleEditFieldChange('investmentType', e.target.value)}
                          className="w-full p-1 border border-gray-300 rounded text-sm"
                        >
                          <option value="SIP">SIP</option>
                          <option value="Lumpsum">Lumpsum</option>
                        </select>
                      ) : (
                        item.investmentType
                      )}
                    </td>
                    <td className="p-2 text-center">
                      <div className="flex gap-1 justify-center">
                        {editingIndex === index ? (
                          <>
                            <button
                              onClick={handleSaveEdit}
                              className="p-2 text-green-600 hover:text-green-800 hover:bg-green-50 rounded-md transition-colors"
                              title="Save Changes"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-md transition-colors"
                              title="Cancel Edit"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => handleEditTransaction(index)}
                              className="p-2 text-yellow-600 hover:text-yellow-800 hover:bg-yellow-50 rounded-md transition-colors"
                              title="Edit Transaction"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDuplicateTransaction(index)}
                              className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors"
                              title="Duplicate Transaction"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDeleteTransaction(index)}
                              className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors"
                              title="Delete Transaction"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="mt-4 flex gap-4">
            <button
              onClick={handleCompute}
              className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 transition-colors"
            >
              Compute Tax
            </button>
            <button
              onClick={() => setItems([])}
              className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition-colors"
            >
              Clear All
            </button>
          </div>
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div className="mb-8 p-4 bg-white border rounded-lg shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Tax Computation Results</h2>
            <button
              onClick={handleExportCSV}
              className="bg-purple-500 text-white px-4 py-2 rounded-md hover:bg-purple-600 transition-colors"
            >
              Export CSV
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="table-auto w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left p-2">Client ID</th>
                  <th className="text-left p-2">Purchase Date</th>
                  <th className="text-left p-2">Redemption Date</th>
                  <th className="text-center p-2">Investment Type</th>
                  <th className="text-right p-2">Holding Days</th>
                  <th className="text-right p-2">Holding Months</th>
                  <th className="text-right p-2">Invested</th>
                  <th className="text-right p-2">Redeemed</th>
                  <th className="text-right p-2">Profit</th>
                  <th className="text-center p-2">Gain Type</th>
                  <th className="text-right p-2">Taxable LTCG</th>
                  <th className="text-right p-2">LTCG Tax</th>
                  <th className="text-right p-2">STCG Tax</th>
                  <th className="text-right p-2">Total Tax</th>
                </tr>
              </thead>
              <tbody>
                {results.map((result, index) => (
                  <tr key={index} className="border-b">
                    <td className="p-2">{result.clientId || '-'}</td>
                    <td className="p-2">{formatDate(result.purchaseDate)}</td>
                    <td className="p-2">{formatDate(result.redemptionDate)}</td>
                    <td className="p-2 text-center">
                      <span className={`px-2 py-1 rounded text-xs ${
                        result.investmentType === 'SIP' ? 'bg-green-100 text-green-800' :
                        'bg-purple-100 text-purple-800'
                      }`}>
                        {result.investmentType}
                      </span>
                    </td>
                    <td className="p-2 text-right">{result.holdingDays}</td>
                    <td className="p-2 text-right">{result.holdingMonths}</td>
                    <td className="p-2 text-right">{formatCurrency(result.invested)}</td>
                    <td className="p-2 text-right">{formatCurrency(result.redeemed)}</td>
                    <td className={`p-2 text-right ${result.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(result.profit)}
                    </td>
                    <td className="p-2 text-center">
                      <span className={`px-2 py-1 rounded text-xs ${
                        result.gainType === 'LTCG' ? 'bg-blue-100 text-blue-800' :
                        result.gainType === 'STCG' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {result.gainType}
                      </span>
                    </td>
                    <td className="p-2 text-right">{formatCurrency(result.taxableLTCG)}</td>
                    <td className="p-2 text-right">{formatCurrency(result.ltcgTax)}</td>
                    <td className="p-2 text-right">{formatCurrency(result.stcgTax)}</td>
                    <td className="p-2 text-right font-semibold">{formatCurrency(result.totalTax)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Summary */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 text-sm">
              <div>
                <span className="font-medium">Total Investment:</span>
                <div className="text-lg font-semibold">
                  {formatCurrency(results.reduce((sum, r) => sum + r.invested, 0))}
                </div>
              </div>
              <div>
                <span className="font-medium">Total Profit:</span>
                <div className="text-lg font-semibold">
                  {formatCurrency(results.reduce((sum, r) => sum + r.profit, 0))}
                </div>
              </div>
              <div>
                <span className="font-medium">Total LTCG Tax:</span>
                <div className="text-lg font-semibold">
                  {formatCurrency(results.reduce((sum, r) => sum + r.ltcgTax, 0))}
                </div>
              </div>
              <div>
                <span className="font-medium">Total STCG Tax:</span>
                <div className="text-lg font-semibold">
                  {formatCurrency(results.reduce((sum, r) => sum + r.stcgTax, 0))}
                </div>
              </div>
              <div>
                <span className="font-medium">Total Tax:</span>
                <div className="text-lg font-semibold text-red-600">
                  {formatCurrency(results.reduce((sum, r) => sum + r.totalTax, 0))}
                </div>
              </div>
            </div>
            
            {/* Tax Rules Info */}
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">Tax Rules Applied:</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• <strong>LTCG:</strong> 12.5% tax on profits from investments held &gt;12 months</li>
                <li>• <strong>LTCG Exemption:</strong> ₹1,25,000 exemption applied to LTCG transactions</li>
                <li>• <strong>STCG:</strong> 20% tax on profits from investments held ≤12 months</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

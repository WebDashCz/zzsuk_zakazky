import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { contractService } from '../services/supabaseService';
import type { Contract } from '../types';
import { Plus, Search, Edit, Trash2, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const ContractsList: React.FC = () => {
  const { user } = useAuth();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [filteredContracts, setFilteredContracts] = useState<Contract[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadContracts();
  }, []);

  useEffect(() => {
    const filtered = contracts.filter(contract =>
      contract.serial_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contract.public_contract_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contract.part_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contract.cpv.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredContracts(filtered);
  }, [contracts, searchTerm]);

  const loadContracts = async () => {
    setLoading(true);
    try {
      const allContracts = await contractService.getAll();
      setContracts(allContracts);
    } catch (error) {
      toast.error('Chyba při načítání zakázek');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Opravdu chcete smazat tuto zakázku?')) {
      try {
        const success = await contractService.delete(id);
        if (success) {
          toast.success('Zakázka byla smazána');
          loadContracts();
        } else {
          toast.error('Chyba při mazání zakázky');
        }
      } catch (error) {
        toast.error('Chyba při mazání zakázky');
      }
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('cs-CZ', {
      style: 'currency',
      currency: 'CZK',
    }).format(amount);
  };

  const canEdit = user?.role === 'admin' || user?.role === 'superadmin';

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Zakázky</h1>
          <p className="mt-1 text-sm text-gray-500">
            Seznam všech veřejných zakázek
          </p>
        </div>
        {canEdit && (
          <Link
            to="/contracts/new"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nová zakázka
          </Link>
        )}
      </div>

      {/* Search */}
      <div className="search-container max-w-md">
        <Search className="h-4 w-4 text-gray-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
          placeholder="Hledat zakázky, CPV, dodavatele..."
        />
      </div>

      {/* Contracts Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        {filteredContracts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">
              {searchTerm ? 'Žádné zakázky neodpovídají vyhledávání.' : 'Zatím nejsou žádné zakázky.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Pořadové číslo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Název veřejné zakázky
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Název části
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    CPV
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cena bez DPH
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Vysoutěžená cena
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Dodavatel
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Akce
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredContracts.map((contract) => (
                  <tr key={contract.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {contract.serial_number}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                      {contract.public_contract_name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {contract.part_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {contract.cpv}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatCurrency(contract.price_without_vat)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {contract.awarded_price_with_vat ? formatCurrency(contract.awarded_price_with_vat) : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                      {contract.selected_supplier || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <Link
                          to={`/contracts/${contract.id}`}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        {canEdit && (
                          <>
                            <Link
                              to={`/contracts/${contract.id}/edit`}
                              className="text-indigo-600 hover:text-indigo-900"
                            >
                              <Edit className="h-4 w-4" />
                            </Link>
                            <button
                              onClick={() => handleDelete(contract.id)}
                              className="text-red-600 hover:text-red-900"
                            >
                              <Trash2 className="h-4 w-4" />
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
        )}
      </div>

      {/* Summary */}
      <div className="text-sm text-gray-500">
        Zobrazeno {filteredContracts.length} z {contracts.length} zakázek
      </div>
    </div>
  );
};

export default ContractsList;

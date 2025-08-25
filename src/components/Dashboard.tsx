import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { contractService } from '../services/supabaseService';
import type { Contract } from '../types';
import { FileText, Users, Calendar, DollarSign, TrendingUp, Clock, CheckCircle, AlertCircle, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    totalContracts: 0,
    totalValue: 0,
    thisMonth: 0,
    pendingContracts: 0,
  });

  useEffect(() => {
    const loadContracts = async () => {
      const allContracts = await contractService.getAll();
      setContracts(allContracts);

      const now = new Date();
      const thisMonth = now.getMonth();
      const thisYear = now.getFullYear();

      const totalValue = allContracts.reduce((sum, contract) => sum + (contract.awarded_price_with_vat || 0), 0);
      const thisMonthContracts = allContracts.filter(contract => {
        const contractDate = new Date(contract.created_at);
        return contractDate.getMonth() === thisMonth && contractDate.getFullYear() === thisYear;
      });
      const pendingContracts = allContracts.filter(contract => !contract.selected_supplier).length;

      setStats({
        totalContracts: allContracts.length,
        totalValue,
        thisMonth: thisMonthContracts.length,
        pendingContracts,
      });
      setLoading(false);
    };

    loadContracts();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('cs-CZ', {
      style: 'currency',
      currency: 'CZK',
    }).format(amount);
  };

  const getStatusBadge = (contract: Contract) => {
    if (!contract.selected_supplier) {
      return <span className="badge badge-red">Čekající</span>;
    }
    return <span className="badge badge-green">Dokončené</span>;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome section */}
      <div className="hero-section rounded-2xl">
        <div className="hero-content text-center">
          <h1 className="text-3xl font-bold mb-4">
            Vítejte v systému správy zakázek
          </h1>
          <p className="text-xl opacity-90 mb-6">
            Zdravotnická záchranná služba ústeckého kraje
          </p>
          <div className="flex items-center justify-center space-x-4 text-sm opacity-75">
            <span>Přihlášen jako: {user?.username}</span>
            <span>•</span>
            <span>Role: {user?.role === 'user' ? 'Uživatel' : user?.role === 'admin' ? 'Administrátor' : 'Super administrátor'}</span>
          </div>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="stats-card">
          <div className="stats-icon">
            <FileText className="h-6 w-6" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            {stats.totalContracts}
          </h3>
          <p className="text-gray-600">Celkem zakázek</p>
        </div>

        <div className="stats-card">
          <div className="stats-icon">
            <DollarSign className="h-6 w-6" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            {formatCurrency(stats.totalValue)}
          </h3>
          <p className="text-gray-600">Celková hodnota</p>
        </div>

        <div className="stats-card">
          <div className="stats-icon">
            <TrendingUp className="h-6 w-6" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            {stats.thisMonth}
          </h3>
          <p className="text-gray-600">Tento měsíc</p>
        </div>

        <div className="stats-card">
          <div className="stats-icon">
            <Clock className="h-6 w-6" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            {stats.pendingContracts}
          </h3>
          <p className="text-gray-600">Čekající</p>
        </div>
      </div>

      {/* Quick actions */}
      {(user?.role === 'admin' || user?.role === 'superadmin') && (
        <div className="card">
          <div className="card-header">
            <h2 className="text-xl font-semibold text-gray-900">Rychlé akce</h2>
          </div>
          <div className="card-body">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link
                to="/contracts/new"
                className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all"
              >
                <Plus className="h-8 w-8 text-blue-600 mr-3" />
                <div>
                  <h3 className="font-semibold text-gray-900">Nová zakázka</h3>
                  <p className="text-sm text-gray-600">Vytvořit novou veřejnou zakázku</p>
                </div>
              </Link>

              <Link
                to="/contracts"
                className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all"
              >
                <FileText className="h-8 w-8 text-blue-600 mr-3" />
                <div>
                  <h3 className="font-semibold text-gray-900">Přehled zakázek</h3>
                  <p className="text-sm text-gray-600">Zobrazit všechny zakázky</p>
                </div>
              </Link>

              {user?.role === 'superadmin' && (
                <Link
                  to="/users"
                  className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all"
                >
                  <Users className="h-8 w-8 text-blue-600 mr-3" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Správa uživatelů</h3>
                    <p className="text-sm text-gray-600">Spravovat uživatelské účty</p>
                  </div>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Recent contracts */}
      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Poslední zakázky</h2>
          <Link
            to="/contracts"
            className="btn btn-secondary btn-sm"
          >
            Zobrazit všechny
          </Link>
        </div>
        <div className="card-body">
          {contracts.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Žádné zakázky</h3>
              <p className="text-gray-600 mb-4">Zatím nebyly vytvořeny žádné zakázky.</p>
              {(user?.role === 'admin' || user?.role === 'superadmin') && (
                <Link to="/contracts/new" className="btn btn-primary">
                  Vytvořit první zakázku
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Pořadové číslo</th>
                    <th>Název zakázky</th>
                    <th>Vysoutěžená cena</th>
                    <th>Datum vytvoření</th>
                    <th>Stav</th>
                  </tr>
                </thead>
                <tbody>
                  {contracts.slice(0, 5).map((contract) => (
                    <tr key={contract.id} className="hover:bg-gray-50">
                      <td className="font-medium text-gray-900">
                        {contract.serial_number}
                      </td>
                      <td className="max-w-xs truncate">
                        <Link
                          to={`/contracts/${contract.id}`}
                          className="text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          {contract.public_contract_name}
                        </Link>
                      </td>
                      <td>
                        {contract.awarded_price_with_vat ? formatCurrency(contract.awarded_price_with_vat) : '-'}
                      </td>
                      <td>
                        {new Date(contract.created_at).toLocaleDateString('cs-CZ')}
                      </td>
                      <td>
                        {getStatusBadge(contract)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* System status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h2 className="text-xl font-semibold text-gray-900">Stav systému</h2>
          </div>
          <div className="card-body">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                  <span className="text-gray-700">Databáze</span>
                </div>
                <span className="badge badge-green">Online</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                  <span className="text-gray-700">API</span>
                </div>
                <span className="badge badge-green">Online</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                  <span className="text-gray-700">Autentifikace</span>
                </div>
                <span className="badge badge-green">Online</span>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="text-xl font-semibold text-gray-900">Aktivity</h2>
          </div>
          <div className="card-body">
            <div className="space-y-4">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                <span className="text-sm text-gray-600">Systém spuštěn</span>
                <span className="text-xs text-gray-400 ml-auto">Právě teď</span>
              </div>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                <span className="text-sm text-gray-600">Databáze připojena</span>
                <span className="text-xs text-gray-400 ml-auto">Právě teď</span>
              </div>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-yellow-500 rounded-full mr-3"></div>
                <span className="text-sm text-gray-600">Uživatel přihlášen</span>
                <span className="text-xs text-gray-400 ml-auto">Právě teď</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

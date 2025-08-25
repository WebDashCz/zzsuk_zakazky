import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { auditLogService } from '../services/supabaseService';
import type { AuditLogView } from '../types';
import { 
  FileText, 
  User, 
  Plus, 
  Edit, 
  Trash2, 
  Filter,
  Eye,
  Search,
  ChevronDown,
  ChevronUp,
  X
} from 'lucide-react';
import toast from 'react-hot-toast';

const AuditLogs: React.FC = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState<AuditLogView[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [filter, setFilter] = useState({
    table: '',
    action: '',
    user: '',
    startDate: '',
    endDate: '',
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [filtersExpanded, setFiltersExpanded] = useState(false);

  useEffect(() => {
    loadLogs();
    loadStats();
  }, []);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const data = await auditLogService.getAll();
      setLogs(data);
    } catch (error) {
      toast.error('Chyba při načítání audit logů');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const data = await auditLogService.getStats();
      setStats(data);
    } catch (error) {
      console.error('Chyba při načítání statistik');
    }
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'CREATE':
        return <Plus className="h-5 w-5 text-green-600" />;
      case 'UPDATE':
        return <Edit className="h-5 w-5 text-blue-600" />;
      case 'DELETE':
        return <Trash2 className="h-5 w-5 text-red-600" />;
      default:
        return <FileText className="h-5 w-5 text-gray-600" />;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'CREATE':
        return 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border border-green-200 shadow-sm';
      case 'UPDATE':
        return 'bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-800 border border-blue-200 shadow-sm';
      case 'DELETE':
        return 'bg-gradient-to-r from-red-100 to-pink-100 text-red-800 border border-red-200 shadow-sm';
      default:
        return 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-800 border border-gray-200 shadow-sm';
    }
  };

  const getTableName = (tableName: string) => {
    switch (tableName) {
      case 'contracts':
        return 'Zakázky';
      case 'users':
        return 'Uživatelé';
      default:
        return tableName;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('cs-CZ', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const filteredLogs = logs.filter(log => {
    if (filter.table && log.table_name !== filter.table) return false;
    if (filter.action && log.action !== filter.action) return false;
    if (filter.user && log.username !== filter.user) return false;
    if (filter.startDate && new Date(log.created_at) < new Date(filter.startDate)) return false;
    if (filter.endDate && new Date(log.created_at) > new Date(filter.endDate)) return false;
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      return (
        log.username?.toLowerCase().includes(searchLower) ||
        log.table_name.toLowerCase().includes(searchLower) ||
        log.action_cz.toLowerCase().includes(searchLower) ||
        log.changed_fields?.some(field => field.toLowerCase().includes(searchLower)) ||
        false
      );
    }
    return true;
  });

  const clearFilters = () => {
    setFilter({
      table: '',
      action: '',
      user: '',
      startDate: '',
      endDate: '',
    });
    setSearchTerm('');
  };

  const hasActiveFilters = () => {
    return searchTerm || Object.values(filter).some(v => v);
  };

  const renderChangedFields = (log: AuditLogView) => {
    if (!log.changed_fields || log.changed_fields.length === 0) {
      return (
        <div className="text-center py-3">
          <span className="text-gray-400 text-sm italic bg-gray-50 px-3 py-1 rounded-full">
            Žádné změny
          </span>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <div className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
          Změněná pole ({log.changed_fields.length})
        </div>
        <div className="flex flex-wrap gap-2">
          {log.changed_fields.map((field, index) => (
            <span
              key={index}
              className="inline-flex items-center px-4 py-2 text-sm font-medium bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-700 rounded-xl border border-indigo-200 shadow-sm hover:shadow-md transition-all duration-200"
            >
              <div className="w-2 h-2 bg-indigo-500 rounded-full mr-2 animate-pulse"></div>
              {field}
            </span>
          ))}
        </div>
      </div>
    );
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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
            Audit Logy
          </h1>
          <p className="text-gray-600 mt-2 text-lg">Přehled všech změn v systému</p>
        </div>
        <button
          onClick={loadLogs}
          className="btn btn-primary flex items-center space-x-2 px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
        >
          <Eye className="h-5 w-5" />
          <span>Obnovit</span>
        </button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200 shadow-md">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
              <div className="text-xs text-blue-700 font-medium">Celkem změn</div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200 shadow-md">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{stats.byAction.CREATE || 0}</div>
              <div className="text-xs text-green-700 font-medium">Vytvoření</div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-cyan-50 to-blue-50 rounded-xl p-4 border border-cyan-200 shadow-md">
            <div className="text-center">
              <div className="text-2xl font-bold text-cyan-600">{stats.byAction.UPDATE || 0}</div>
              <div className="text-xs text-cyan-700 font-medium">Úpravy</div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl p-4 border border-red-200 shadow-md">
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{stats.byAction.DELETE || 0}</div>
              <div className="text-xs text-red-700 font-medium">Smazání</div>
            </div>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-8">
              <h3 className="text-xl font-semibold text-gray-900 flex items-center">
                <Search className="h-6 w-6 mr-3 text-blue-600" />
                Vyhledávání
              </h3>
              <button
                onClick={() => setFiltersExpanded(!filtersExpanded)}
                className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all duration-200 border-0 outline-none"
              >
                <Filter className="h-4 w-4" />
                <span>Filtry</span>
                {filtersExpanded ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
            </div>
            {hasActiveFilters() && (
              <button
                onClick={clearFilters}
                className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-xl transition-all duration-200"
              >
                <X className="h-4 w-4" />
                <span>Vymazat vše</span>
              </button>
            )}
          </div>
          
          {/* Search */}
          <div className="mb-6">
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-4 text-gray-900 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                placeholder="Hledat v audit logách..."
              />
            </div>
          </div>

          {/* Collapsible Filters */}
          {filtersExpanded && (
            <div className="border-t border-gray-200 pt-6">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Tabulka
                  </label>
                  <select
                    value={filter.table}
                    onChange={(e) => setFilter({ ...filter, table: e.target.value })}
                    className="w-full px-4 py-3 text-gray-900 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  >
                    <option value="">Všechny tabulky</option>
                    <option value="contracts">Zakázky</option>
                    <option value="users">Uživatelé</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Akce
                  </label>
                  <select
                    value={filter.action}
                    onChange={(e) => setFilter({ ...filter, action: e.target.value })}
                    className="w-full px-4 py-3 text-gray-900 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  >
                    <option value="">Všechny akce</option>
                    <option value="CREATE">Vytvoření</option>
                    <option value="UPDATE">Úprava</option>
                    <option value="DELETE">Smazání</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Uživatel
                  </label>
                  <input
                    type="text"
                    value={filter.user}
                    onChange={(e) => setFilter({ ...filter, user: e.target.value })}
                    className="w-full px-4 py-3 text-gray-900 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="Zadejte uživatele"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Od data
                  </label>
                  <input
                    type="date"
                    value={filter.startDate}
                    onChange={(e) => setFilter({ ...filter, startDate: e.target.value })}
                    className="w-full px-4 py-3 text-gray-900 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Do data
                  </label>
                  <input
                    type="date"
                    value={filter.endDate}
                    onChange={(e) => setFilter({ ...filter, endDate: e.target.value })}
                    className="w-full px-4 py-3 text-gray-900 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Results Summary */}
      <div className="flex items-center justify-between mb-4">
        <div className="text-lg font-medium text-gray-700">
          Nalezeno <span className="text-blue-600 font-bold">{filteredLogs.length}</span> záznamů
        </div>
        {hasActiveFilters() && (
          <div className="flex items-center space-x-2 text-sm text-gray-600 bg-blue-50 px-4 py-2 rounded-xl">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
            <span>Filtry aktivní</span>
          </div>
        )}
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full divide-y divide-gray-200">
            <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
              <tr>
                <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider w-48">
                  Akce
                </th>
                <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider w-48">
                  Tabulka
                </th>
                <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider w-48">
                  Uživatel
                </th>
                <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider min-w-64">
                  Změny
                </th>
                <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider w-48">
                  Datum
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-200">
                  <td className="px-8 py-6">
                    <div className="flex items-center">
                      {getActionIcon(log.action)}
                      <span className={`ml-3 inline-flex px-4 py-2 text-sm font-bold rounded-xl ${getActionColor(log.action)}`}>
                        {log.action_cz}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="font-semibold text-gray-900 text-lg">{getTableName(log.table_name)}</div>
                    <div className="text-gray-500 text-sm">ID: {log.record_id}</div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center mr-3">
                        <User className="h-5 w-5 text-white" />
                      </div>
                      <span className="text-gray-900 font-semibold text-lg">
                        {log.username || 'Neznámý uživatel'}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    {renderChangedFields(log)}
                  </td>
                  <td className="px-8 py-6">
                    <div className="font-semibold text-gray-900 text-lg">{formatDate(log.created_at)}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredLogs.length === 0 && (
          <div className="text-center py-12">
            <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">
              {searchTerm || Object.values(filter).some(v => v) 
                ? 'Žádné záznamy neodpovídají zadaným filtrům'
                : 'Žádné audit logy nebyly nalezeny'
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuditLogs;

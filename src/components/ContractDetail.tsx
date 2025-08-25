import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { contractService, userService } from '../services/supabaseService';
import type { Contract, User } from '../types';
import { ArrowLeft, Edit, Calendar, DollarSign, User as UserIcon } from 'lucide-react';
import toast from 'react-hot-toast';

const ContractDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [contract, setContract] = useState<Contract | null>(null);
  const [creator, setCreator] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadContract();
  }, [id]);

  const loadContract = async () => {
    try {
      if (!id) return;
      
      const contractData = await contractService.getById(parseInt(id));
      if (contractData) {
        setContract(contractData);
        
        // Load creator info
        const creatorData = await userService.getById(contractData.created_by);
        setCreator(creatorData);
      } else {
        toast.error('Zakázka nebyla nalezena');
      }
    } catch (error) {
      toast.error('Chyba při načítání zakázky');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('cs-CZ', {
      style: 'currency',
      currency: 'CZK',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('cs-CZ');
  };

  const getRoleName = (role: string) => {
    switch (role) {
      case 'user': return 'Uživatel';
      case 'admin': return 'Administrátor';
      case 'superadmin': return 'Super administrátor';
      default: return role;
    }
  };

  const canEdit = user?.role === 'admin' || user?.role === 'superadmin';

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!contract) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Zakázka nebyla nalezena.</p>
        <Link
          to="/contracts"
          className="mt-4 inline-flex items-center text-blue-600 hover:text-blue-700"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Zpět na seznam
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            to="/contracts"
            className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Zpět na seznam
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">
            Zakázka: {contract.serial_number}
          </h1>
        </div>
        {canEdit && (
          <Link
            to={`/contracts/${contract.id}/edit`}
            className="btn btn-primary"
          >
            <Edit className="h-4 w-4 mr-2" />
            Upravit
          </Link>
        )}
      </div>

      {/* Basic Information */}
      <div className="card">
        <div className="card-body">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <DollarSign className="h-5 w-5 mr-2" />
            Základní informace
          </h3>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-gray-500">Pořadové číslo</dt>
              <dd className="mt-1 text-sm text-gray-900">{contract.serial_number}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Název veřejné zakázky</dt>
              <dd className="mt-1 text-sm text-gray-900">{contract.public_contract_name}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Název části</dt>
              <dd className="mt-1 text-sm text-gray-900">{contract.part_name}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">CPV</dt>
              <dd className="mt-1 text-sm text-gray-900">{contract.cpv}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Cena části bez DPH</dt>
              <dd className="mt-1 text-sm text-gray-900">{formatCurrency(contract.part_price_without_vat)}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Cena bez DPH</dt>
              <dd className="mt-1 text-sm text-gray-900">{formatCurrency(contract.price_without_vat)}</dd>
            </div>
          </div>
        </div>
      </div>

      {/* Contract Details */}
      <div className="card">
        <div className="card-body">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Detaily zakázky</h3>
          <div className="space-y-6">
            <div>
              <dt className="text-sm font-medium text-gray-500">Předmět veřejné zakázky</dt>
              <dd className="mt-1 text-sm text-gray-900">{contract.contract_subject}</dd>
            </div>
            
            {contract.description && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Popis</dt>
                <dd className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">{contract.description}</dd>
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-medium text-gray-500">Režim zakázky</dt>
                <dd className="mt-1 text-sm text-gray-900">{contract.contract_mode}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Administrator/manažer</dt>
                <dd className="mt-1 text-sm text-gray-900">{contract.administrator}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Garant podkladů a smluv</dt>
                <dd className="mt-1 text-sm text-gray-900">{contract.guarantee}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Předání dokladů</dt>
                <dd className="mt-1 text-sm text-gray-900">{formatDate(contract.document_handover)}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Plánované dokončení</dt>
                <dd className="mt-1 text-sm text-gray-900">{formatDate(contract.planned_completion)}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Vybraný dodavatel</dt>
                <dd className="mt-1 text-sm text-gray-900">{contract.selected_supplier || '-'}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Vysoutěžená cena vč. DPH</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {contract.awarded_price_with_vat ? formatCurrency(contract.awarded_price_with_vat) : '-'}
                </dd>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contract Validity */}
      <div className="card">
        <div className="card-body">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <Calendar className="h-5 w-5 mr-2" />
            Platnost smlouvy
          </h3>
          <div className="space-y-4">
            <div>
              <dt className="text-sm font-medium text-gray-500">Platnost smlouvy do</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {contract.contract_validity === 'untilAmountExhausted' 
                  ? 'Do vyčerpání částky' 
                  : 'Do data'
                }
              </dd>
            </div>
            {contract.contract_validity === 'untilDate' && contract.contract_validity_date && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Datum platnosti</dt>
                <dd className="mt-1 text-sm text-gray-900">{formatDate(contract.contract_validity_date)}</dd>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Additional Information */}
      <div className="card">
        <div className="card-body">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Další informace</h3>
          <div className="space-y-6">
            {contract.notes && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Poznámka</dt>
                <dd className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">{contract.notes}</dd>
              </div>
            )}
            
            {contract.supplement && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Dodatek</dt>
                <dd className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">{contract.supplement}</dd>
              </div>
            )}
            
            {contract.contract_information && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Informace o veřejné zakázce</dt>
                <dd className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">{contract.contract_information}</dd>
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-medium text-gray-500">Zdroj financování</dt>
                <dd className="mt-1 text-sm text-gray-900">{contract.funding_source}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Účet</dt>
                <dd className="mt-1 text-sm text-gray-900">{contract.account}</dd>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Metadata */}
      <div className="card">
        <div className="card-body">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <UserIcon className="h-5 w-5 mr-2" />
            Metainformace
          </h3>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div>
              <dt className="text-sm font-medium text-gray-500">Vytvořil</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {creator ? `${creator.username} (${getRoleName(creator.role)})` : 'Neznámý uživatel'}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Vytvořeno</dt>
              <dd className="mt-1 text-sm text-gray-900">{formatDate(contract.created_at)}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Aktualizováno</dt>
              <dd className="mt-1 text-sm text-gray-900">{formatDate(contract.updated_at)}</dd>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContractDetail;

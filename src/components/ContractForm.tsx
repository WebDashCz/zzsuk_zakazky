import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { contractService } from '../services/supabaseService';
import type { Contract, ContractForm as ContractFormType } from '../types';
import toast from 'react-hot-toast';
import { ArrowLeft, Save } from 'lucide-react';
import { Link } from 'react-router-dom';

const contractSchema = z.object({
  serial_number: z.string().min(1, 'Pořadové číslo je povinné'),
  public_contract_name: z.string().min(1, 'Název veřejné zakázky je povinný'),
  part_name: z.string().nullish(),
  cpv: z.string().min(1, 'CPV je povinné'),
  part_price_without_vat: z.number().min(0, 'Cena části bez DPH musí být nezáporná'),
  price_without_vat: z.number().min(0, 'Cena bez DPH musí být nezáporná'),
  contract_subject: z.string().min(1, 'Předmět veřejné zakázky je povinný'),
  description: z.string().nullish(),
  contract_mode: z.string().min(1, 'Režim zakázky je povinný'),
  administrator: z.string().min(1, 'Administrátor/manažer je povinný'),
  guarantee: z.string().min(1, 'Garant podkladů a smluv je povinný'),
  document_handover: z.string().min(1, 'Předání dokladů je povinné'),
  planned_completion: z.string().min(1, 'Plánované dokončení je povinné'),
  selected_supplier: z.string().nullish(),
  awarded_price_with_vat: z.number().min(0, 'Vysoutěžená cena musí být nezáporná').nullish(),
  contract_validity: z.enum(['untilAmountExhausted', 'untilDate']),
  contract_validity_date: z.string().nullish(),
  notes: z.string().nullish(),
  supplement: z.string().nullish(),
  contract_information: z.string().nullish(),
  funding_source: z.string().min(1, 'Zdroj financování je povinný'),
  account: z.string().min(1, 'Účet je povinný'),
});

type ContractFormData = z.infer<typeof contractSchema>;

const ContractForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!!id);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ContractFormData>({
    resolver: zodResolver(contractSchema),
    defaultValues: {
      contract_validity: 'untilAmountExhausted',
    },
  });

  const contractValidity = watch('contract_validity');

  useEffect(() => {
    if (id) {
      loadContract();
    }
  }, [id]);

  const loadContract = async () => {
    try {
      if (!id) return;
      const contract = await contractService.getById(parseInt(id));
      if (contract) {
        // Map database fields to form fields
        setValue('serial_number', contract.serial_number);
        setValue('public_contract_name', contract.public_contract_name);
        setValue('part_name', contract.part_name);
        setValue('cpv', contract.cpv);
        setValue('part_price_without_vat', contract.part_price_without_vat);
        setValue('price_without_vat', contract.price_without_vat);
        setValue('contract_subject', contract.contract_subject);
        setValue('description', contract.description || '');
        setValue('contract_mode', contract.contract_mode);
        setValue('administrator', contract.administrator);
        setValue('guarantee', contract.guarantee);
        setValue('document_handover', contract.document_handover || '');
        setValue('planned_completion', contract.planned_completion || '');
        setValue('selected_supplier', contract.selected_supplier || '');
        setValue('awarded_price_with_vat', contract.awarded_price_with_vat || 0);
        setValue('contract_validity', contract.contract_validity);
        setValue('contract_validity_date', contract.contract_validity_date || '');
        setValue('notes', contract.notes || '');
        setValue('supplement', contract.supplement || '');
        setValue('contract_information', contract.contract_information || '');
        setValue('funding_source', contract.funding_source);
        setValue('account', contract.account);
      } else {
        toast.error('Zakázka nebyla nalezena');
        navigate('/contracts');
      }
    } catch (error) {
      toast.error('Chyba při načítání zakázky');
      navigate('/contracts');
    } finally {
      setInitialLoading(false);
    }
  };

  const onSubmit = async (data: ContractFormData) => {
    setLoading(true);
    try {
      if (id) {
        // Update existing contract
        const success = await contractService.update(parseInt(id), data);
        if (success) {
          toast.success('Zakázka byla aktualizována');
          navigate('/contracts');
        } else {
          toast.error('Chyba při aktualizaci zakázky');
        }
      } else {
        // Create new contract
        const contractData = {
          ...data,
          part_name: data.part_name ?? null,
          description: data.description ?? null,
          selected_supplier: data.selected_supplier ?? null,
          awarded_price_with_vat: data.awarded_price_with_vat ?? null,
          contract_validity_date: data.contract_validity_date ?? null,
          notes: data.notes ?? null,
          supplement: data.supplement ?? null,
          contract_information: data.contract_information ?? null,
          created_by: user!.id,
        };
        const newId = await contractService.create(contractData);
        if (newId) {
          toast.success('Zakázka byla vytvořena');
          navigate('/contracts');
        } else {
          toast.error('Chyba při vytváření zakázky');
        }
      }
    } catch (error) {
      toast.error('Chyba při ukládání zakázky');
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Modern Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link
              to="/contracts"
              className="inline-flex items-center px-4 py-2 text-sm font-semibold text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Zpět na seznam
            </Link>
            <div className="h-8 w-px bg-gradient-to-b from-gray-200 to-gray-300"></div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                {id ? 'Upravit zakázku' : 'Nová zakázka'}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                {id ? 'Upravte existující zakázku' : 'Vytvořte novou veřejnou zakázku'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Validation Errors Summary */}
        {Object.keys(errors).length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  Prosím opravte následující:
                </h3>
                <div className="mt-2 text-sm text-red-700">
                  <ul className="list-disc pl-5 space-y-1">
                    {Object.entries(errors).map(([field, error]) => (
                      <li key={field}>
                        {error?.message || `${field} je povinné pole`}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
        {/* Basic Information */}
        <div className="card">
          <div className="card-body">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Základní informace</h3>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Pořadové číslo *
                </label>
                <input
                  {...register('serial_number')}
                  type="text"
                  className="form-input mt-1"
                />
                {errors.serial_number && (
                  <p className="mt-1 text-sm text-red-600">{errors.serial_number.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Název veřejné zakázky *
                </label>
                <input
                  {...register('public_contract_name')}
                  type="text"
                  className="form-input mt-1"
                />
                {errors.public_contract_name && (
                  <p className="mt-1 text-sm text-red-600">{errors.public_contract_name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Název části
                </label>
                <input
                  {...register('part_name')}
                  type="text"
                  className="form-input mt-1"
                />
                {errors.part_name && (
                  <p className="mt-1 text-sm text-red-600">{errors.part_name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  CPV *
                </label>
                <div className="relative">
                  <input
                    {...register('cpv')}
                    type="text"
                    className="form-input mt-1 pr-10"
                    placeholder="např. 33157000-5"
                  />
                  <a
                    href="https://isvz.nipez.cz/ciselniky/nipez"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-blue-600 hover:text-blue-800 transition-colors"
                    title="Najít CPV kód na NIPEZ"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                </div>
                {errors.cpv && (
                  <p className="mt-1 text-sm text-red-600">{errors.cpv.message}</p>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  <a
                    href="https://isvz.nipez.cz/ciselniky/nipez"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 underline"
                  >
                    Najít CPV kód na oficiální stránce NIPEZ →
                  </a>
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Cena části bez DPH *
                </label>
                <input
                  {...register('part_price_without_vat', { 
                    valueAsNumber: true,
                    setValueAs: (value) => {
                      if (value === '' || value === null || value === undefined) return 0;
                      const num = parseFloat(value);
                      return isNaN(num) ? 0 : Math.round(num * 100) / 100;
                    }
                  })}
                  type="number"
                  step="0.01"
                  min="0"
                  className="form-input mt-1"
                />
                {errors.part_price_without_vat && (
                  <p className="mt-1 text-sm text-red-600">{errors.part_price_without_vat.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Cena bez DPH *
                </label>
                <input
                  {...register('price_without_vat', { 
                    valueAsNumber: true,
                    setValueAs: (value) => {
                      if (value === '' || value === null || value === undefined) return 0;
                      const num = parseFloat(value);
                      return isNaN(num) ? 0 : Math.round(num * 100) / 100;
                    }
                  })}
                  type="number"
                  step="0.01"
                  min="0"
                  className="form-input mt-1"
                />
                {errors.price_without_vat && (
                  <p className="mt-1 text-sm text-red-600">{errors.price_without_vat.message}</p>
                )}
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
                <label className="block text-sm font-medium text-gray-700">
                  Předmět veřejné zakázky *
                </label>
                <input
                  {...register('contract_subject')}
                  type="text"
                  className="form-input mt-1"
                />
                {errors.contract_subject && (
                  <p className="mt-1 text-sm text-red-600">{errors.contract_subject.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Popis
                </label>
                <textarea
                  {...register('description')}
                  rows={3}
                  className="form-textarea mt-1"
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Režim zakázky *
                  </label>
                  <input
                    {...register('contract_mode')}
                    type="text"
                    className="form-input mt-1"
                  />
                  {errors.contract_mode && (
                    <p className="mt-1 text-sm text-red-600">{errors.contract_mode.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Administrator/manažer *
                  </label>
                  <input
                    {...register('administrator')}
                    type="text"
                    className="form-input mt-1"
                  />
                  {errors.administrator && (
                    <p className="mt-1 text-sm text-red-600">{errors.administrator.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Garant podkladů a smluv *
                  </label>
                  <input
                    {...register('guarantee')}
                    type="text"
                    className="form-input mt-1"
                  />
                  {errors.guarantee && (
                    <p className="mt-1 text-sm text-red-600">{errors.guarantee.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Předání dokladů *
                  </label>
                  <input
                    {...register('document_handover')}
                    type="date"
                    className="form-input mt-1"
                  />
                  {errors.document_handover && (
                    <p className="mt-1 text-sm text-red-600">{errors.document_handover.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Plánované dokončení *
                  </label>
                  <input
                    {...register('planned_completion')}
                    type="date"
                    className="form-input mt-1"
                  />
                  {errors.planned_completion && (
                    <p className="mt-1 text-sm text-red-600">{errors.planned_completion.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Vybraný dodavatel
                  </label>
                  <input
                    {...register('selected_supplier')}
                    type="text"
                    className="form-input mt-1"
                  />
                  {errors.selected_supplier && (
                    <p className="mt-1 text-sm text-red-600">{errors.selected_supplier.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Vysoutěžená cena vč. DPH
                  </label>
                  <input
                    {...register('awarded_price_with_vat', { 
                      valueAsNumber: true,
                      setValueAs: (value) => {
                        if (value === '' || value === null || value === undefined) return null;
                        const num = parseFloat(value);
                        return isNaN(num) ? null : Math.round(num * 100) / 100;
                      }
                    })}
                    type="number"
                    step="0.01"
                    min="0"
                    className="form-input mt-1"
                  />
                  {errors.awarded_price_with_vat && (
                    <p className="mt-1 text-sm text-red-600">{errors.awarded_price_with_vat.message}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contract Validity */}
        <div className="card">
          <div className="card-body">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Platnost smlouvy</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Platnost smlouvy do *
                </label>
                <div className="mt-2 space-y-2">
                  <label className="flex items-center">
                    <input
                      {...register('contract_validity')}
                      type="radio"
                      value="untilAmountExhausted"
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    <span className="ml-2 text-sm text-gray-700">Do vyčerpání částky</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      {...register('contract_validity')}
                      type="radio"
                      value="untilDate"
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    <span className="ml-2 text-sm text-gray-700">Do data</span>
                  </label>
                </div>
                {errors.contract_validity && (
                  <p className="mt-1 text-sm text-red-600">{errors.contract_validity.message}</p>
                )}
              </div>

              {contractValidity === 'untilDate' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Datum platnosti
                  </label>
                  <input
                    {...register('contract_validity_date')}
                    type="date"
                    className="form-input mt-1"
                  />
                  {errors.contract_validity_date && (
                    <p className="mt-1 text-sm text-red-600">{errors.contract_validity_date.message}</p>
                  )}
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
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Poznámka
                </label>
                <textarea
                  {...register('notes')}
                  rows={3}
                  className="form-textarea mt-1"
                />
                {errors.notes && (
                  <p className="mt-1 text-sm text-red-600">{errors.notes.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Dodatek
                </label>
                <textarea
                  {...register('supplement')}
                  rows={3}
                  className="form-textarea mt-1"
                />
                {errors.supplement && (
                  <p className="mt-1 text-sm text-red-600">{errors.supplement.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Informace o veřejné zakázce
                </label>
                <textarea
                  {...register('contract_information')}
                  rows={3}
                  className="form-textarea mt-1"
                />
                {errors.contract_information && (
                  <p className="mt-1 text-sm text-red-600">{errors.contract_information.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Zdroj financování *
                  </label>
                  <input
                    {...register('funding_source')}
                    type="text"
                    className="form-input mt-1"
                  />
                  {errors.funding_source && (
                    <p className="mt-1 text-sm text-red-600">{errors.funding_source.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Účet *
                  </label>
                  <input
                    {...register('account')}
                    type="text"
                    className="form-input mt-1"
                  />
                  {errors.account && (
                    <p className="mt-1 text-sm text-red-600">{errors.account.message}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none border-2 border-blue-600 hover:border-blue-700"
          >
            {loading ? (
              <>
                <div className="spinner mr-3"></div>
                Ukládání...
              </>
            ) : (
              <>
                <Save className="h-5 w-5 mr-3" />
                {id ? 'Aktualizovat zakázku' : 'Vytvořit zakázku'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ContractForm;

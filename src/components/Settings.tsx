import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Settings as SettingsIcon, Database, Shield, Info } from 'lucide-react';

const Settings: React.FC = () => {
  const { user } = useAuth();

  if (user?.role !== 'superadmin') {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Nemáte oprávnění pro přístup k této stránce.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Nastavení</h1>
        <p className="mt-1 text-sm text-gray-500">
          Systémová nastavení a konfigurace
        </p>
      </div>

      {/* Settings Sections */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* System Information */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center mb-4">
            <Info className="h-5 w-5 text-blue-600 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Informace o systému</h3>
          </div>
          <div className="space-y-3">
            <div>
              <dt className="text-sm font-medium text-gray-500">Název aplikace</dt>
              <dd className="mt-1 text-sm text-gray-900">ZZÚK - Systém správy zakázek</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Verze</dt>
              <dd className="mt-1 text-sm text-gray-900">1.0.0</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Vývojář</dt>
              <dd className="mt-1 text-sm text-gray-900">Zdravotnická záchranná služba ústeckého kraje</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Technologie</dt>
              <dd className="mt-1 text-sm text-gray-900">React, TypeScript, SQLite, Tailwind CSS</dd>
            </div>
          </div>
        </div>

        {/* Database Information */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center mb-4">
            <Database className="h-5 w-5 text-green-600 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Databáze</h3>
          </div>
          <div className="space-y-3">
            <div>
              <dt className="text-sm font-medium text-gray-500">Typ databáze</dt>
              <dd className="mt-1 text-sm text-gray-900">SQLite</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Soubor databáze</dt>
              <dd className="mt-1 text-sm text-gray-900">zzuk.db</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Stav</dt>
              <dd className="mt-1 text-sm text-green-600">Aktivní</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Zálohování</dt>
              <dd className="mt-1 text-sm text-gray-900">Manuální (kopie souboru zzuk.db)</dd>
            </div>
          </div>
        </div>

        {/* Security Settings */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center mb-4">
            <Shield className="h-5 w-5 text-red-600 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Bezpečnost</h3>
          </div>
          <div className="space-y-3">
            <div>
              <dt className="text-sm font-medium text-gray-500">Autentifikace</dt>
              <dd className="mt-1 text-sm text-gray-900">Uživatelské jméno a heslo</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Role</dt>
              <dd className="mt-1 text-sm text-gray-900">Uživatel, Administrátor, Super administrátor</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Session</dt>
              <dd className="mt-1 text-sm text-gray-900">LocalStorage</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Doporučení</dt>
              <dd className="mt-1 text-sm text-yellow-600">Pravidelně měňte hesla</dd>
            </div>
          </div>
        </div>

        {/* System Settings */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center mb-4">
            <SettingsIcon className="h-5 w-5 text-purple-600 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Systém</h3>
          </div>
          <div className="space-y-3">
            <div>
              <dt className="text-sm font-medium text-gray-500">Jazyk</dt>
              <dd className="mt-1 text-sm text-gray-900">Čeština</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Měna</dt>
              <dd className="mt-1 text-sm text-gray-900">CZK (Kč)</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Formát data</dt>
              <dd className="mt-1 text-sm text-gray-900">DD.MM.YYYY</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Časové pásmo</dt>
              <dd className="mt-1 text-sm text-gray-900">Europe/Prague</dd>
            </div>
          </div>
        </div>
      </div>

      {/* Maintenance Information */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Údržba systému</h3>
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
            <h4 className="text-sm font-medium text-blue-800">Zálohování databáze</h4>
            <p className="mt-1 text-sm text-blue-700">
              Pro zálohování databáze zkopírujte soubor <code className="bg-blue-100 px-1 rounded">zzuk.db</code> do bezpečného umístění.
            </p>
          </div>
          
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
            <h4 className="text-sm font-medium text-yellow-800">Obnovení databáze</h4>
            <p className="mt-1 text-sm text-yellow-700">
              Pro obnovení databáze nahraďte soubor <code className="bg-yellow-100 px-1 rounded">zzuk.db</code> zálohovaným souborem.
            </p>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-md p-4">
            <h4 className="text-sm font-medium text-green-800">Nasazení</h4>
            <p className="mt-1 text-sm text-green-700">
              Aplikace je připravena k nasazení. Stačí zkopírovat všechny soubory včetně databáze na cílový server.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;

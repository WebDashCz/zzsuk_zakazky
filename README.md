# Contract Management System

Moderní webová aplikace pro správu veřejných zakázek postavená na React, TypeScript a Supabase.

## 🚀 Funkce

- **Správa zakázek**: Přidávání, editace a mazání veřejných zakázek
- **Vyhledávání**: Pokročilé vyhledávání podle názvu, CPV kódu a dodavatele
- **Uživatelské role**: Systém oprávnění pro admin a superadmin
- **Audit log**: Sledování změn v systému
- **Responsivní design**: Moderní UI postavené na Tailwind CSS
- **Autentifikace**: Bezpečné přihlášení přes Supabase Auth

## 🛠️ Technologie

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Real-time)
- **Routing**: React Router DOM
- **Form handling**: React Hook Form + Zod validation
- **UI Components**: Lucide React icons
- **Notifications**: React Hot Toast

## 📦 Instalace

1. **Klonujte repozitář**
   ```bash
   git clone https://github.com/kiko4cz/contract-management-system.git
   cd contract-management-system
   ```

2. **Nainstalujte závislosti**
   ```bash
   npm install
   ```

3. **Nastavte environment proměnné**
   Vytvořte `.env` soubor v root adresáři:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Spusťte vývojový server**
   ```bash
   npm run dev
   ```

## 🗄️ Databáze

Pro správné fungování aplikace je potřeba nastavit Supabase databázi podle schématu v `supabase-schema.sql`.

## 🚀 Nasazení

Aplikace je připravena k nasazení na Vercel:

1. Propojte GitHub repozitář s Vercel
2. Nastavte environment proměnné v Vercel dashboardu
3. Deploy!

## 📱 Screenshots

*Zde budou screenshots aplikace*

## 🤝 Přispívání

1. Fork repozitáře
2. Vytvořte feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit změny (`git commit -m 'Add some AmazingFeature'`)
4. Push do branch (`git push origin feature/AmazingFeature`)
5. Otevřete Pull Request

## 📄 Licence

Tento projekt je licencován pod MIT licencí.

## 👨‍💻 Autor

**kiko4cz** - [GitHub](https://github.com/kiko4cz)

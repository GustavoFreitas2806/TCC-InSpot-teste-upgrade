import { AppProvider, useApp } from './context/AppContext';
import { ToastContainer } from './components/ui/Toast';
import { MyEstablishmentsPage } from './pages/MyEstablishmentsPage';
import { EstablishmentDashboardPage } from './pages/EstablishmentDashboardPage';
import { EditEstablishmentPage } from './pages/EditEstablishmentPage';
import { RegisterEstablishmentPage } from './pages/RegisterEstablishmentPage';
import { EstablishmentLoginPage } from './pages/EstablishmentLoginPage';
import { RegisterOwnerPage } from './pages/RegisterOwnerPage';
import { Store, LogOut } from 'lucide-react';

function AppContent() {
  const { currentPage } = useApp();

  const isNoLayout = ['establishment-login', 'register-owner'].includes(currentPage);

  const renderPage = () => {
    switch (currentPage) {
      case 'establishment-login':
        return <EstablishmentLoginPage />;
      case 'register-owner':
        return <RegisterOwnerPage />;
      case 'edit-establishment':
        return <EditEstablishmentPage />;
      case 'establishment-dashboard':
        return <EstablishmentDashboardPage />;
      case 'register-establishment':
        return <RegisterEstablishmentPage />;
      default:
        // Default page for establishment
        return <MyEstablishmentsPage />;
    }
  };

  if (isNoLayout) {
    return (
      <>
        {renderPage()}
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="bg-gray-900 text-white p-4 sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center shadow-sm">
              <Store size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                In<span className="text-red-500">Spot</span> <span className="text-gray-400 font-normal text-lg">Business</span>
              </h1>
            </div>
          </div>
          <a href="/" className="flex items-center gap-2 text-sm text-gray-300 hover:text-white transition-colors bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg">
            <LogOut size={16} />
            <span>Sair / Voltar ao App Cliente</span>
          </a>
        </div>
      </header>
      <main className="flex-1 w-full">
        {renderPage()}
      </main>
      <ToastContainer />
    </div>
  );
}

export default function AppEstabelecimento() {
  return (
    <AppProvider initialPage="establishment-login">
      <AppContent />
    </AppProvider>
  );
}

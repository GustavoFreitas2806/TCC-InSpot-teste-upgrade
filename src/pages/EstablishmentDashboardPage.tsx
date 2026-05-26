import { useState, useMemo, useEffect } from 'react';
import { ArrowLeft, Calendar as CalendarIcon, Clock, Users, CheckCircle, XCircle, TrendingUp, DollarSign, Activity } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';

// Utility for calendar
const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

const DAY_NAMES = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

export function EstablishmentDashboardPage() {
  const { user, navigate, selectedEstablishment, reservations, updateReservationStatus, addToast } = useApp();
  
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !selectedEstablishment) {
      navigate('my-establishments');
    }
  }, [user, selectedEstablishment, navigate]);

  // Filter reservations for this establishment
  const myReservations = useMemo(() => {
    if (!selectedEstablishment) return [];
    return reservations.filter(r => r.establishmentId === selectedEstablishment.id);
  }, [reservations, selectedEstablishment]);

  // Analytics calculations
  const analytics = useMemo(() => {
    const confirmed = myReservations.filter(r => r.status === 'confirmed');
    const pending = myReservations.filter(r => r.status === 'pending');
    
    const totalRevenue = confirmed.reduce((sum, r) => sum + r.total, 0);
    const totalPeople = confirmed.reduce((sum, r) => sum + r.people, 0);
    const totalReservations = confirmed.length;
    
    return {
      totalRevenue,
      totalPeople,
      totalReservations,
      pendingCount: pending.length
    };
  }, [myReservations]);

  // Calendar calculations
  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };

  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  // Group reservations by date for the calendar
  const reservationsByDate = useMemo(() => {
    const map = new Map<string, number>();
    myReservations.forEach(r => {
      if (r.status !== 'cancelled') {
        const count = map.get(r.date) || 0;
        map.set(r.date, count + 1);
      }
    });
    return map;
  }, [myReservations]);

  const displayedReservations = useMemo(() => {
    let list = myReservations;
    if (selectedDate) {
      list = list.filter(r => r.date === selectedDate);
    }
    // Sort by date and time
    return list.sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.time.localeCompare(b.time);
    });
  }, [myReservations, selectedDate]);

  const handleStatusUpdate = (id: string, newStatus: 'confirmed' | 'cancelled') => {
    updateReservationStatus(id, newStatus);
    addToast(`Reserva ${newStatus === 'confirmed' ? 'confirmada' : 'rejeitada/cancelada'}.`, newStatus === 'confirmed' ? 'success' : 'info');
  };

  if (!user || !selectedEstablishment) {
    return null;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <button onClick={() => navigate('my-establishments')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-2">
            <ArrowLeft size={16} /> Voltar para Meus Estabelecimentos
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard: {selectedEstablishment.name}</h1>
          <p className="text-gray-500 mt-1">Gerencie reservas e acompanhe o desempenho.</p>
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center shrink-0">
            <DollarSign size={24} className="text-green-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Receita (Confirmada)</p>
            <p className="text-2xl font-bold text-gray-900">R$ {analytics.totalRevenue.toFixed(2).replace('.', ',')}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
            <Users size={24} className="text-blue-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Pessoas Recebidas</p>
            <p className="text-2xl font-bold text-gray-900">{analytics.totalPeople}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center shrink-0">
            <Activity size={24} className="text-purple-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Reservas Confirmadas</p>
            <p className="text-2xl font-bold text-gray-900">{analytics.totalReservations}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-amber-200 shadow-sm flex items-center gap-4 relative overflow-hidden">
          <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center shrink-0 relative z-10">
            <TrendingUp size={24} className="text-amber-600" />
          </div>
          <div className="relative z-10">
            <p className="text-sm font-medium text-amber-800">Pendentes de Confirmação</p>
            <p className="text-2xl font-bold text-amber-900">{analytics.pendingCount}</p>
          </div>
          {analytics.pendingCount > 0 && (
             <div className="absolute top-0 right-0 w-2 h-full bg-amber-500"></div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Interactive Calendar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sticky top-24">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <CalendarIcon size={18} className="text-red-500" />
              Calendário de Reservas
            </h2>
            
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <button onClick={prevMonth} className="p-1.5 rounded-full hover:bg-gray-100 transition-colors">
                <span className="text-gray-600 font-bold">{'<'}</span>
              </button>
              <h3 className="font-medium text-gray-900">
                {MONTH_NAMES[viewMonth]} {viewYear}
              </h3>
              <button onClick={nextMonth} className="p-1.5 rounded-full hover:bg-gray-100 transition-colors">
                <span className="text-gray-600 font-bold">{'>'}</span>
              </button>
            </div>

            {/* Day names */}
            <div className="grid grid-cols-7 mb-2">
              {DAY_NAMES.map(d => (
                <div key={d} className="text-center text-xs font-medium text-gray-400 py-1">{d}</div>
              ))}
            </div>

            {/* Days grid */}
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const resCount = reservationsByDate.get(dateStr) || 0;
                const isSelected = dateStr === selectedDate;
                const isToday = dateStr === today.toISOString().split('T')[0];

                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDate(isSelected ? null : dateStr)}
                    className={`relative aspect-square flex flex-col items-center justify-center rounded-xl text-sm transition-all ${
                      isSelected
                        ? 'bg-red-600 text-white font-bold'
                        : isToday
                        ? 'bg-red-50 text-red-600 border border-red-200 font-bold'
                        : resCount > 0
                        ? 'bg-red-50 hover:bg-red-100 text-red-900 font-medium'
                        : 'hover:bg-gray-50 text-gray-600'
                    }`}
                  >
                    <span>{day}</span>
                    {resCount > 0 && !isSelected && (
                      <span className="absolute bottom-1 w-1 h-1 bg-red-500 rounded-full"></span>
                    )}
                  </button>
                );
              })}
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-100">
               {selectedDate && (
                  <button 
                    onClick={() => setSelectedDate(null)}
                    className="w-full text-sm text-gray-500 hover:text-gray-800 text-center py-1"
                  >
                    Mostrar todos os dias
                  </button>
               )}
            </div>
          </div>
        </div>

        {/* Reservations List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              {selectedDate 
                ? `Reservas para ${new Date(selectedDate + 'T12:00:00').toLocaleDateString('pt-BR')}` 
                : 'Todas as Reservas'}
            </h2>
            <span className="bg-gray-100 text-gray-600 text-sm px-3 py-1 rounded-full font-medium">
              {displayedReservations.length} encontradas
            </span>
          </div>

          {displayedReservations.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 shadow-sm">
              <CalendarIcon size={32} className="text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">Nenhuma reserva encontrada para os filtros atuais.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {displayedReservations.map(r => (
                <div key={r.id} className={`bg-white rounded-2xl p-5 border shadow-sm transition-all ${
                  r.status === 'pending' ? 'border-amber-200 shadow-amber-100/50' : 'border-gray-100'
                }`}>
                  <div className="flex flex-col sm:flex-row justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          r.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                          r.status === 'pending' ? 'bg-amber-100 text-amber-700 animate-pulse' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {r.status === 'confirmed' ? 'Confirmada' : r.status === 'pending' ? 'Aguardando Confirmação' : 'Cancelada'}
                        </span>
                        <span className="text-xs text-gray-500">ID: {r.id}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-x-6 gap-y-2 mb-3">
                        <div className="flex items-center gap-1.5 text-sm text-gray-700">
                           <CalendarIcon size={14} className="text-red-500" />
                           {new Date(r.date + 'T12:00:00').toLocaleDateString('pt-BR')}
                        </div>
                        <div className="flex items-center gap-1.5 text-sm text-gray-700">
                           <Clock size={14} className="text-red-500" />
                           {r.time}
                        </div>
                        <div className="flex items-center gap-1.5 text-sm text-gray-700">
                           <Users size={14} className="text-red-500" />
                           {r.people} pessoas
                        </div>
                        <div className="flex items-center gap-1.5 text-sm font-medium text-gray-900">
                           <DollarSign size={14} className="text-green-600" />
                           R$ {r.total.toFixed(2).replace('.', ',')}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    {r.status === 'pending' && (
                      <div className="flex sm:flex-col gap-2 shrink-0">
                        <Button 
                          size="sm" 
                          onClick={() => handleStatusUpdate(r.id, 'confirmed')}
                          className="bg-green-600 hover:bg-green-700 focus:ring-green-500"
                        >
                          <CheckCircle size={16} /> Aceitar
                        </Button>
                        <Button 
                          size="sm" 
                          variant="danger"
                          onClick={() => handleStatusUpdate(r.id, 'cancelled')}
                        >
                          <XCircle size={16} /> Rejeitar
                        </Button>
                      </div>
                    )}
                    {r.status === 'confirmed' && (
                      <div className="flex sm:flex-col justify-end shrink-0">
                         <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleStatusUpdate(r.id, 'cancelled')}
                        >
                          Cancelar
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { ArrowLeft, MapPin, Users, Calendar, Clock, Tag, CheckCircle, Copy, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { typeLabels, priceRangeLabels } from '../data/mockData';
import { supabase } from '../lib/supabase';

const timeSlots = [
  '12:00', '12:30', '13:00', '13:30', '14:00',
  '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00',
];

const pricePerPerson: Record<string, number> = {
  '$': 40,
  '$$': 80,
  '$$$': 150,
  '$$$$': 280,
};

const POINTS_PER_RESERVATION = 100;

export function ReservationPage() {
  const { selectedEstablishment, navigate, addToast, filters, addReservation, addPoints, user } = useApp();
  const [date, setDate] = useState(filters.date || '');
  const [time, setTime] = useState('');
  const [people, setPeople] = useState(filters.people || 2);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [couponCode] = useState(() => `INSPOT-${Math.random().toString(36).slice(2, 8).toUpperCase()}`);

  if (!selectedEstablishment) {
    navigate('home');
    return null;
  }

  const e = selectedEstablishment;
  const basePrice = pricePerPerson[e.priceRange] ?? 80;
  const subtotal = basePrice * people;
  const discount = Math.round(subtotal * 0.08);
  const total = subtotal - discount;

  const handleConfirm = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!date || !time) {
      addToast('Selecione data e horario para continuar', 'error');
      return;
    }
    
    // Proteção de usuário
    if (!user?.id) {
      addToast('Você precisa estar logado para reservar.', 'error');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.from('reservations').insert({
        user_id: user.id, // Vínculo com o usuário logado
        establishment_id: e.id,
        establishment_name: e.name,
        establishment_image: e.images[0],
        establishment_type: e.type,
        establishment_neighborhood: e.neighborhood,
        establishment_city: e.city,
        date: date,
        time: time,
        people: people,
        subtotal: subtotal,
        discount: discount,
        total: total,
        coupon_code: couponCode,
        status: 'pending'
      });

      if (error) throw error;

      // Atualiza o contexto local
      addReservation({
        id: Math.random().toString(36).slice(2),
        establishmentId: e.id,
        establishmentName: e.name,
        establishmentImage: e.images[0],
        establishmentType: e.type,
        establishmentNeighborhood: e.neighborhood,
        establishmentCity: e.city,
        date,
        time,
        people,
        subtotal,
        discount,
        total,
        couponCode,
        status: 'pending',
        createdAt: new Date().toISOString(),
      });
      
      addPoints(POINTS_PER_RESERVATION);
      setSuccess(true);
    } catch (err: any) {
      addToast('Erro ao salvar reserva: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-8 space-y-6">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle size={40} className="text-green-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Reserva confirmada!</h1>
            <p className="text-gray-500">
              Sua reserva em <strong>{e.name}</strong> foi realizada com sucesso.
            </p>
          </div>
          <Button fullWidth onClick={() => navigate('home')}>
            Explorar mais espacos
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <button onClick={() => navigate('detail')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-6 transition-colors">
        <ArrowLeft size={16} /> Voltar para o espaco
      </button>

      <h1 className="text-2xl font-bold text-gray-900 mb-6">Finalizar reserva</h1>

      <form onSubmit={handleConfirm} className="space-y-5">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
          <h2 className="font-semibold text-gray-900 pb-2 border-b border-gray-100">Detalhes da reserva</h2>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
              <Calendar size={14} className="text-red-500" /> Data do evento
            </label>
            <input
              type="date"
              value={date}
              onChange={ev => setDate(ev.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 transition-all"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
              <Clock size={14} className="text-red-500" /> Horario
            </label>
            <div className="flex flex-wrap gap-2">
              {timeSlots.map(slot => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTime(slot)}
                  className={`px-3 py-1.5 rounded-xl text-sm border transition-all ${
                    time === slot
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-red-300'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
              <Users size={14} className="text-red-500" /> Numero de pessoas
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPeople(p => Math.max(1, p - 1))}
                className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors font-medium"
              >
                −
              </button>
              <span className="font-semibold text-gray-900 w-8 text-center text-lg">{people}</span>
              <button
                type="button"
                onClick={() => setPeople(p => Math.min(e.capacity, p + 1))}
                className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors font-medium"
              >
                +
              </button>
              <span className="text-sm text-gray-400">max. {e.capacity}</span>
            </div>
          </div>
        </div>

        <Button type="submit" fullWidth size="lg" loading={loading}>
          Confirmar reserva
        </Button>
      </form>
    </div>
  );
}
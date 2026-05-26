import { useState } from 'react';
import { Eye, EyeOff, Store, ArrowRight, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { supabase } from '../lib/supabase';

export function RegisterOwnerPage() {
  const { navigate, setUser, addToast } = useApp();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    cpf: '',
    password: '',
    confirmPassword: '',
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!formData.name) e.name = 'Nome é obrigatório';
    if (!formData.email) e.email = 'Email é obrigatório';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) e.email = 'Email inválido';
    if (!formData.cpf) e.cpf = 'CPF é obrigatório';
    if (!formData.password) e.password = 'Senha é obrigatória';
    else if (formData.password.length < 6) e.password = 'A senha deve ter no mínimo 6 caracteres';
    if (formData.password !== formData.confirmPassword) e.confirmPassword = 'As senhas não coincidem';
    
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error("Erro ao criar usuário.");

      const { error: profileError } = await supabase.from('profiles').insert({
        id: authData.user.id,
        role: 'owner',
        full_name: formData.name,
        email: formData.email,
        cpf: formData.cpf,
        phone: formData.phone
      });

      if (profileError) throw profileError;

      setUser({ id: authData.user.id, name: formData.name, email: formData.email, role: 'owner' });
      addToast('Conta criada! Cadastre seu estabelecimento.', 'success');
      navigate('register-establishment'); // CORRIGIDO: Removida a barra '/'
    } catch (err: any) {
      addToast(err.message || 'Erro ao criar conta.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 group mb-6">
            <div className="w-12 h-12 bg-red-600 rounded-xl flex items-center justify-center shadow-lg">
              <Store size={24} className="text-white" />
            </div>
            <span className="text-3xl font-bold text-white tracking-tight">
              In<span className="text-red-500">Spot</span> <span className="text-gray-400 font-normal text-2xl">Business</span>
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white">Crie sua Conta Corporativa</h1>
          <p className="text-gray-400 mt-1">O primeiro passo para gerenciar seu negócio</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Nome Completo do Responsável"
              name="name"
              placeholder="Seu nome"
              value={formData.name}
              onChange={handleChange}
              error={errors.name}
              icon={<User size={18} className="text-gray-400" />} // CORRIGIDO: mudado de leftIcon para icon
            />

            <Input
              label="CPF"
              name="cpf"
              placeholder="000.000.000-00"
              value={formData.cpf}
              onChange={handleChange}
              error={errors.cpf}
            />

            <Input
              label="Email Corporativo / Comercial"
              name="email"
              type="email"
              placeholder="contato@seunegocio.com.br"
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
            />

            <Input
              label="Telefone / WhatsApp"
              name="phone"
              placeholder="(00) 00000-0000"
              value={formData.phone}
              onChange={handleChange}
            />

            <Input
              label="Senha"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Mínimo 6 caracteres"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
              rightIcon={
                <button type="button" onClick={() => setShowPassword(p => !p)} className="hover:text-gray-600 transition-colors">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              }
            />

            <Input
              label="Confirmar Senha"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Digite a senha novamente"
              value={formData.confirmPassword}
              onChange={handleChange}
              error={errors.confirmPassword}
              rightIcon={
                <button type="button" onClick={() => setShowConfirmPassword(p => !p)} className="hover:text-gray-600 transition-colors">
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              }
            />

            <div className="pt-2">
              <Button type="submit" fullWidth size="lg" loading={loading} className="bg-gray-900 hover:bg-gray-800 text-white gap-2">
                Continuar para cadastro do negócio
                <ArrowRight size={18} />
              </Button>
            </div>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Já possui uma conta corporativa?{' '}
            <button
              type="button"
              onClick={() => navigate('establishment-login')}
              className="text-red-600 font-semibold hover:text-red-700 transition-colors"
            >
              Fazer login
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
import { useState } from 'react';
import { Eye, EyeOff, Store } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { supabase } from '../lib/supabase'; // <-- Importação do Supabase adicionada

export function EstablishmentLoginPage() {
  const { navigate, setUser, addToast } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!email) e.email = 'Email é obrigatório';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Email inválido';
    if (!password) e.password = 'Senha é obrigatória';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);

    try {
      // 1. Tenta fazer o login no Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error("Erro ao fazer login.");

      // 2. Busca o perfil para verificar se ele é realmente um DONO (owner)
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      if (profileError) throw profileError;

      // TRAVA DE SEGURANÇA: Impede clientes de acessarem o painel de negócios
      if (profile.role !== 'owner') {
        // Se não for dono, desloga imediatamente por segurança
        await supabase.auth.signOut();
        throw new Error("Acesso negado. Esta não é uma conta corporativa (Business).");
      }

      // 3. Sucesso! Libera o acesso ao Dashboard
      setUser({ 
        id: authData.user.id, 
        name: profile.full_name, 
        email: authData.user.email!,
        role: profile.role 
      });

      addToast('Login realizado com sucesso! Bem-vindo ao painel.', 'success');
      navigate('my-establishments');

    } catch (err: any) {
      const errorMessage = err.message === 'Invalid login credentials' 
        ? 'E-mail ou senha incorretos.' 
        : err.message;
      addToast(errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 group mb-6">
            <div className="w-12 h-12 bg-red-600 rounded-xl flex items-center justify-center shadow-lg">
              <Store size={24} className="text-white" />
            </div>
            <span className="text-3xl font-bold text-white tracking-tight">
              In<span className="text-red-500">Spot</span> <span className="text-gray-400 font-normal text-2xl">Business</span>
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white">Gestão do seu Negócio</h1>
          <p className="text-gray-400 mt-1">Entre para gerenciar suas reservas</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Email corporativo"
              type="email"
              placeholder="contato@seunegocio.com.br"
              value={email}
              onChange={e => setEmail(e.target.value)}
              error={errors.email}
              autoComplete="email"
            />

            <Input
              label="Senha"
              type={showPassword ? 'text' : 'password'}
              placeholder="Sua senha"
              value={password}
              onChange={e => setPassword(e.target.value)}
              error={errors.password}
              autoComplete="current-password"
              rightIcon={
                <button type="button" onClick={() => setShowPassword(p => !p)} className="hover:text-gray-600 transition-colors">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              }
            />

            <div className="flex justify-end">
              <button type="button" className="text-sm text-gray-500 hover:text-gray-700 font-medium transition-colors">
                Esqueceu a senha?
              </button>
            </div>

            <Button type="submit" fullWidth size="lg" loading={loading} className="bg-gray-900 hover:bg-gray-800 text-white">
              Entrar no Painel
            </Button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-3 bg-white text-gray-500">ou</span>
            </div>
          </div>

          <a href="/" className="w-full flex items-center justify-center gap-3 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all">
            Voltar para o App de Clientes
          </a>
        </div>

        <p className="text-center text-sm text-gray-400 mt-6">
          Quer cadastrar seu estabelecimento?{' '}
          <button
            onClick={() => navigate('register-owner')}
            className="text-red-500 font-semibold hover:text-red-400 transition-colors"
          >
            Crie sua conta corporativa
          </button>
        </p>
      </div>
    </div>
  );
}
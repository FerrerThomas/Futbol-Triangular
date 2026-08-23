import React, { useState, useRef } from 'react';
import { useTournament } from '../context/TournamentContext';
import { X, Camera, User, Check } from 'lucide-react';

interface RegisterPlayerModalProps {
  onClose: () => void;
  onPlayerCreated?: (newPlayerId: string) => void;
}

export const RegisterPlayerModal: React.FC<RegisterPlayerModalProps> = ({
  onClose,
  onPlayerCreated,
}) => {
  const { createPlayer, currentFecha } = useTournament();

  const [nombre, setNombre] = useState('');
  const [apodo, setApodo] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string>('');
  const [confirmAttendance, setConfirmAttendance] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle Photo Upload (Convert to Base64)
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!nombre.trim()) {
      alert('Por favor ingresá tu nombre o cómo te gustaría figurar.');
      return;
    }

    const newPlayer = await createPlayer({
      nombre: nombre.trim(),
      apodo: apodo.trim() || undefined,
      avatarUrl: avatarUrl || undefined,
      autoConfirm: confirmAttendance,
    });

    if (onPlayerCreated) {
      onPlayerCreated(newPlayer.id);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn">
      <div className="bg-white w-full max-w-[440px] rounded-t-3xl sm:rounded-3xl p-5 max-h-[92vh] flex flex-col shadow-2xl overflow-y-auto">
        {/* Handle */}
        <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-2 sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div>
            <span className="text-[10px] font-extrabold text-brand-green uppercase tracking-widest font-athletic">
              REGISTRO RÁPIDO
            </span>
            <h3 className="font-athletic-header text-2xl font-black text-gray-900 tracking-wide">
              CREAR JUGADOR
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {/* Avatar Upload Preview */}
          <div className="flex flex-col items-center justify-center gap-2">
            <div className="relative group">
              <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-brand-green/40 shadow-md bg-gray-100 flex items-center justify-center">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-10 h-10 text-gray-400" />
                )}
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-brand-green text-white flex items-center justify-center shadow-md hover:bg-brand-darkGreen transition-colors"
                title="Subir foto"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </div>
            <span className="text-[11px] font-semibold text-gray-400">
              Foto de perfil (opcional)
            </span>
          </div>

          {/* Nombre */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 font-athletic mb-1">
              Nombre y Apellido *
            </label>
            <input
              type="text"
              required
              placeholder="Ej: Tomás González o T. González"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green"
            />
          </div>

          {/* Apodo */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 font-athletic mb-1">
              Apodo (opcional)
            </label>
            <input
              type="text"
              placeholder="Ej: Tomi, Chapa, Galgo..."
              value={apodo}
              onChange={(e) => setApodo(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green"
            />
          </div>

          {/* Confirm attendance checkbox */}
          <div className="p-3 bg-[#e8f5e9]/70 border border-brand-green/20 rounded-2xl flex items-center gap-3">
            <input
              type="checkbox"
              id="confirmCheck"
              checked={confirmAttendance}
              onChange={(e) => setConfirmAttendance(e.target.checked)}
              className="w-4 h-4 text-brand-green rounded focus:ring-brand-green accent-[#0d5c2f]"
            />
            <label htmlFor="confirmCheck" className="text-xs font-bold text-emerald-950 cursor-pointer">
              Confirmar asistencia para la Fecha #{currentFecha.numeroFecha} ({currentFecha.fechaFormateada})
            </label>
          </div>

          {/* Submit CTA */}
          <button
            type="submit"
            className="w-full py-3.5 px-5 rounded-2xl bg-brand-green text-white font-athletic-header text-xl tracking-wider flex items-center justify-center gap-2 shadow-float hover:bg-brand-darkGreen active:scale-95 transition-all"
          >
            <Check className="w-5 h-5 stroke-[3]" />
            <span>¡GUARDAR Y SUMARME AL TORNEO!</span>
          </button>
        </form>
      </div>
    </div>
  );
};

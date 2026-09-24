import React, { useState, useRef } from 'react';
import { UserProfileAccount, PRESET_AVATARS } from '../types/multiuser';
import { AgeBracketKey } from '../types/godot';
import { AGE_BRACKETS } from '../data/profiles';
import { triggerHaptic } from '../utils/haptics';
import { Camera, Plus, Check, User, Users, Trash2, X, Sparkles, Award } from 'lucide-react';

interface MultiUserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profiles: UserProfileAccount[];
  activeProfileId: string;
  onSelectProfile: (id: string) => void;
  onCreateProfile: (profile: Omit<UserProfileAccount, 'id' | 'createdAt'>) => void;
  onUpdateActiveProfilePhoto: (avatarUrl: string) => void;
}

export const MultiUserProfileModal: React.FC<MultiUserProfileModalProps> = ({
  isOpen,
  onClose,
  profiles,
  activeProfileId,
  onSelectProfile,
  onCreateProfile,
  onUpdateActiveProfilePhoto,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<'child' | 'parent' | 'senior' | 'solo'>('child');
  const [newAgeBracket, setNewAgeBracket] = useState<AgeBracketKey>('5-11');
  const [newAvatar, setNewAvatar] = useState(PRESET_AVATARS[0].url);

  if (!isOpen) return null;

  const activeProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0];

  // Handle local image file upload -> convert to base64
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2.5 * 1024 * 1024) {
      alert('Please upload an image smaller than 2.5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      if (base64) {
        triggerHaptic('correct');
        onUpdateActiveProfilePhoto(base64);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateNewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    onCreateProfile({
      name: newName.trim(),
      role: newRole,
      ageBracket: newAgeBracket,
      avatarUrl: newAvatar,
      avatarType: 'preset',
      bpi: 650,
      tier: 1,
      unlockedTodayLevel: 1,
      levelScores: {},
    });

    setNewName('');
    setIsCreatingNew(false);
    triggerHaptic('levelUp');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border-2 border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-6 relative overflow-hidden max-h-[90vh] overflow-y-auto no-scrollbar">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-xl bg-slate-950 border border-slate-800 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-pink-400 text-xs font-mono font-bold uppercase tracking-wider">
            <Users className="w-4 h-4" />
            <span>Multi-User Family Hub</span>
          </div>
          <h3 className="text-xl font-black text-white">Player Profiles &amp; Avatar</h3>
          <p className="text-xs text-slate-400">
            Upload custom profile pictures and switch between active family members seamlessly.
          </p>
        </div>

        {/* ACTIVE PROFILE PHOTO UPLOAD SECTION */}
        <div className="bg-slate-950 p-4.5 rounded-2xl border border-slate-800 space-y-4">
          <span className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider block">
            Active Profile Picture ({activeProfile?.name})
          </span>

          <div className="flex items-center gap-4">
            {/* Avatar Preview */}
            <div className="relative group shrink-0">
              <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-indigo-500/50 shadow-xl bg-slate-900 flex items-center justify-center">
                {activeProfile?.avatarUrl ? (
                  <img
                    src={activeProfile.avatarUrl}
                    alt={activeProfile.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-10 h-10 text-slate-400" />
                )}
              </div>

              {/* Upload trigger button on avatar */}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-all rounded-2xl text-[10px] text-white font-bold cursor-pointer gap-1"
                title="Upload Photo"
              >
                <Camera className="w-4 h-4 text-indigo-400" />
                <span>Upload</span>
              </button>
            </div>

            <div className="space-y-2 flex-1">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>{activeProfile?.name}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    {activeProfile?.role.toUpperCase()}
                  </span>
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Age Cohort: {AGE_BRACKETS[activeProfile?.ageBracket || '26-55']?.name}
                </p>
              </div>

              {/* Upload button & file input */}
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Upload Photo</span>
                </button>
              </div>
            </div>
          </div>

          {/* Quick Preset Avatars Picker */}
          <div className="space-y-1.5 pt-1">
            <span className="text-[10px] font-mono text-slate-500 uppercase block">Or choose a preset avatar:</span>
            <div className="flex items-center gap-2 flex-wrap">
              {PRESET_AVATARS.map((av) => (
                <button
                  key={av.id}
                  onClick={() => {
                    triggerHaptic('tap');
                    onUpdateActiveProfilePhoto(av.url);
                  }}
                  className="w-10 h-10 rounded-xl overflow-hidden border border-slate-800 hover:border-indigo-400 hover:scale-105 transition-all bg-slate-900 cursor-pointer"
                  title={av.label}
                >
                  <img src={av.url} alt={av.label} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* MULTIPLE USERS LIST & SWITCHER */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
              Family &amp; Player Profiles ({profiles.length})
            </span>
            {!isCreatingNew && (
              <button
                onClick={() => setIsCreatingNew(true)}
                className="flex items-center gap-1 text-xs text-pink-400 hover:text-pink-300 font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Player</span>
              </button>
            )}
          </div>

          {/* Profiles grid */}
          <div className="space-y-2">
            {profiles.map((p) => {
              const isActive = p.id === activeProfileId;
              return (
                <div
                  key={p.id}
                  onClick={() => {
                    triggerHaptic('selection');
                    onSelectProfile(p.id);
                  }}
                  className={`p-3 rounded-2xl border flex items-center justify-between gap-3 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-indigo-950/40 border-indigo-500 shadow-md ring-1 ring-indigo-500/40'
                      : 'bg-slate-950 hover:bg-slate-850 border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl overflow-hidden border border-slate-800 bg-slate-900 shrink-0">
                      <img src={p.avatarUrl} alt={p.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{p.name}</span>
                        {isActive && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono block">
                        {p.role.toUpperCase()} • {p.ageBracket} • BPI {p.bpi}
                      </span>
                    </div>
                  </div>

                  <span className={`text-[10px] font-mono px-2 py-1 rounded-lg border ${
                    isActive ? 'bg-indigo-600 text-white border-indigo-400' : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}>
                    {isActive ? 'Active' : 'Select'}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Create New Profile Form */}
          {isCreatingNew && (
            <form onSubmit={handleCreateNewSubmit} className="p-4 bg-slate-950 rounded-2xl border border-indigo-500/30 space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">Create New Profile</span>
                <button
                  type="button"
                  onClick={() => setIsCreatingNew(false)}
                  className="text-slate-400 hover:text-white text-xs"
                >
                  Cancel
                </button>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-mono block mb-1">Player Name</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Leo, Jordan, Grandpa"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-400 font-mono block mb-1">Role</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as any)}
                    className="w-full px-2.5 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white"
                  >
                    <option value="child">Child (Learner)</option>
                    <option value="parent">Parent (Guide)</option>
                    <option value="senior">Senior (Reserve)</option>
                    <option value="solo">Adult (Peak)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 font-mono block mb-1">Age Cohort</label>
                  <select
                    value={newAgeBracket}
                    onChange={(e) => setNewAgeBracket(e.target.value as any)}
                    className="w-full px-2.5 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white"
                  >
                    <option value="5-11">Kids (5-11)</option>
                    <option value="12-17">Teens (12-17)</option>
                    <option value="18-25">Young Adults (18-25)</option>
                    <option value="26-55">Adults (26-55)</option>
                    <option value="56+">Seniors (56+)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 text-white font-bold rounded-xl text-xs uppercase tracking-wider cursor-pointer"
              >
                Create Player Profile ➔
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

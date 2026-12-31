import React, { useState, useRef, useEffect } from 'react';
import { UserProfileAccount, PRESET_AVATARS } from '../types/multiuser';
import { AgeBracketKey } from '../types/godot';
import { AGE_BRACKETS } from '../data/profiles';
import { triggerHaptic } from '../utils/haptics';
import {
  Camera,
  Plus,
  Check,
  User,
  Users,
  AlertCircle,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { ResponsiveModalShell } from './ResponsiveModalShell';
import { compressImageToAvatar } from '../services/storageService';

interface MultiUserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profiles: UserProfileAccount[];
  activeProfileId: string;
  onSelectProfile: (id: string) => void;
  onCreateProfile: (profile: Omit<UserProfileAccount, 'id' | 'createdAt'>) => void;
  onUpdateProfile: (profile: UserProfileAccount) => void;
  onDeleteProfile: (id: string) => void;
  onUpdateActiveProfilePhoto: (avatarUrl: string) => void;
}

type ModalMode = 'list' | 'create' | 'edit';
type RoleType = 'child' | 'parent' | 'senior' | 'solo';

const MAX_NAME_LENGTH = 40;
const MAX_UPLOAD_BYTES = 2.5 * 1024 * 1024;

export const MultiUserProfileModal: React.FC<MultiUserProfileModalProps> = ({
  isOpen,
  onClose,
  profiles,
  activeProfileId,
  onSelectProfile,
  onCreateProfile,
  onUpdateProfile,
  onDeleteProfile,
  onUpdateActiveProfilePhoto,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formFileInputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<ModalMode>('list');
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [deletingProfileId, setDeletingProfileId] = useState<string | null>(null);

  const [formName, setFormName] = useState('');
  const [formRole, setFormRole] = useState<RoleType>('child');
  const [formAgeBracket, setFormAgeBracket] = useState<AgeBracketKey>('5-11');
  const [formAvatarUrl, setFormAvatarUrl] = useState<string>(PRESET_AVATARS[0].url);
  const [formAvatarType, setFormAvatarType] = useState<'preset' | 'upload'>('preset');

  const [formError, setFormError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setMode('list');
      setEditingProfileId(null);
      setDeletingProfileId(null);
      setFormError(null);
      setUploadError(null);
      setNotice(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (deletingProfileId && !profiles.some((p) => p.id === deletingProfileId)) {
      setDeletingProfileId(null);
    }
    if (editingProfileId && !profiles.some((p) => p.id === editingProfileId)) {
      setEditingProfileId(null);
      setMode('list');
    }
  }, [profiles, deletingProfileId, editingProfileId]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 2400);
    return () => window.clearTimeout(t);
  }, [notice]);

  if (!isOpen) return null;

  const activeProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0];
  const editingProfile = editingProfileId
    ? profiles.find((p) => p.id === editingProfileId) || null
    : null;
  const canDelete = profiles.length > 1;

  const readImageFile = (file: File, onLoaded: (base64: string) => void) => {
    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError('Please upload an image smaller than 2.5MB.');
      return;
    }
    setUploadError(null);
    compressImageToAvatar(file, 128, 0.78)
      .then((compressed) => {
        triggerHaptic('correct');
        onLoaded(compressed);
      })
      .catch((err) => {
        setUploadError(err instanceof Error ? err.message : 'Could not process image.');
      });
  };

  const handleActiveFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    readImageFile(file, (base64) => {
      onUpdateActiveProfilePhoto(base64);
      setNotice('Profile photo updated.');
    });
  };

  const handleFormFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    readImageFile(file, (base64) => {
      setFormAvatarUrl(base64);
      setFormAvatarType('upload');
    });
  };

  const openCreateForm = () => {
    triggerHaptic('tap');
    setDeletingProfileId(null);
    setEditingProfileId(null);
    setFormName('');
    setFormRole('child');
    setFormAgeBracket('5-11');
    setFormAvatarUrl(PRESET_AVATARS[0].url);
    setFormAvatarType('preset');
    setFormError(null);
    setUploadError(null);
    setMode('create');
  };

  const openEditForm = (target: UserProfileAccount) => {
    triggerHaptic('tap');
    setDeletingProfileId(null);
    setEditingProfileId(target.id);
    setFormName(target.name);
    setFormRole(target.role);
    setFormAgeBracket(target.ageBracket);
    setFormAvatarUrl(target.avatarUrl);
    setFormAvatarType(target.avatarType);
    setFormError(null);
    setUploadError(null);
    setMode('edit');
  };

  const closeForm = () => {
    setMode('list');
    setEditingProfileId(null);
    setFormError(null);
    setUploadError(null);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = formName.trim();
    if (!trimmed) {
      setFormError('Please enter a player name.');
      triggerHaptic('error');
      return;
    }

    if (mode === 'create') {
      onCreateProfile({
        name: trimmed.slice(0, MAX_NAME_LENGTH),
        role: formRole,
        ageBracket: formAgeBracket,
        avatarUrl: formAvatarUrl,
        avatarType: formAvatarType,
        bpi: 650,
        tier: 1,
        unlockedTodayLevel: 1,
        levelScores: {},
        questProgress: {},
      });
      setMode('list');
      setFormName('');
      setFormError(null);
      triggerHaptic('levelUp');
      return;
    }

    if (mode === 'edit' && editingProfile) {
      onUpdateProfile({
        ...editingProfile,
        name: trimmed.slice(0, MAX_NAME_LENGTH),
        role: formRole,
        ageBracket: formAgeBracket,
        avatarUrl: formAvatarUrl,
        avatarType: formAvatarType,
      });
      setMode('list');
      setEditingProfileId(null);
      setFormError(null);
      setNotice(`Saved changes for ${trimmed.slice(0, MAX_NAME_LENGTH)}.`);
      triggerHaptic('correct');
    }
  };

  const handleConfirmDelete = (target: UserProfileAccount) => {
    if (!canDelete) return;
    triggerHaptic('selection');
    onDeleteProfile(target.id);
    setDeletingProfileId(null);
    setNotice(`Deleted ${target.name}.`);
  };

  const handleBack = () => {
    if (mode !== 'list') {
      closeForm();
    } else if (deletingProfileId) {
      setDeletingProfileId(null);
    } else {
      onClose();
    }
  };

  return (
    <ResponsiveModalShell
      isOpen={isOpen}
      onClose={onClose}
      onBack={handleBack}
      onCancel={onClose}
      variant="dark"
      maxWidthClass="max-w-lg"
      title={
        mode === 'create'
          ? 'Add Player Profile'
          : mode === 'edit'
          ? 'Edit Player Profile'
          : 'Player Profiles'
      }
      subtitle="Multi-User Family Hub"
      icon={
        <span className="p-2 rounded-xl bg-pink-500/15 text-pink-400 border border-pink-500/30 flex items-center justify-center">
          <Users className="w-5 h-5" />
        </span>
      }
    >
      <div className="space-y-5">
        {uploadError && (
          <div className="p-2.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        {notice && (
          <div className="p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-200 flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {/* Active Profile Quick Card */}
        {mode === 'list' && activeProfile && (
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">
                Active Profile ({activeProfile.name})
              </span>
              <button
                type="button"
                onClick={() => openEditForm(activeProfile)}
                className="flex items-center gap-1 text-[11px] text-indigo-300 hover:text-indigo-200 font-bold cursor-pointer px-2 py-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/25 transition-colors"
              >
                <Pencil className="w-3 h-3" />
                <span>Edit</span>
              </button>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative group shrink-0">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-indigo-500/50 shadow-xl bg-slate-900 flex items-center justify-center">
                  {activeProfile.avatarUrl ? (
                    <img
                      src={activeProfile.avatarUrl}
                      alt={activeProfile.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-9 h-9 text-slate-400" />
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-all rounded-2xl text-[10px] text-white font-bold cursor-pointer gap-1"
                  title="Upload Photo"
                >
                  <Camera className="w-4 h-4 text-indigo-400" />
                  <span>Upload</span>
                </button>
              </div>

              <div className="space-y-2 flex-1 min-w-0">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2 flex-wrap">
                    <span className="truncate">{activeProfile.name}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {activeProfile.role.toUpperCase()}
                    </span>
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Age Cohort: {AGE_BRACKETS[activeProfile.ageBracket || '26-55']?.name}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleActiveFileUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Upload Photo</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <span className="text-[10px] font-mono text-slate-400 uppercase block">
                Or choose a preset avatar:
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                {PRESET_AVATARS.map((av) => {
                  const selected = activeProfile.avatarUrl === av.url;
                  return (
                    <button
                      type="button"
                      key={av.id}
                      onClick={() => {
                        triggerHaptic('tap');
                        onUpdateActiveProfilePhoto(av.url);
                      }}
                      className={`w-10 h-10 rounded-xl overflow-hidden border transition-all bg-slate-900 cursor-pointer ${
                        selected
                          ? 'border-indigo-400 ring-2 ring-indigo-500/50 scale-105'
                          : 'border-slate-800 hover:border-indigo-400 hover:scale-105'
                      }`}
                      title={av.label}
                    >
                      <img src={av.url} alt={av.label} className="w-full h-full object-cover" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Create / Edit Profile Form */}
        {mode !== 'list' ? (
          <form
            onSubmit={handleFormSubmit}
            className="p-4 bg-slate-950 rounded-2xl border border-indigo-500/30 space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-white">
                {mode === 'create' ? 'Create New Profile' : `Editing ${editingProfile?.name}`}
              </span>
              <button
                type="button"
                onClick={closeForm}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Cancel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Avatar Selector inside form */}
            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-indigo-500/50 bg-slate-900 shrink-0 flex items-center justify-center">
                {formAvatarUrl ? (
                  <img src={formAvatarUrl} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-7 h-7 text-slate-400" />
                )}
              </div>
              <div className="space-y-2 flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {PRESET_AVATARS.map((av) => {
                    const selected = formAvatarUrl === av.url;
                    return (
                      <button
                        type="button"
                        key={av.id}
                        onClick={() => {
                          triggerHaptic('tap');
                          setFormAvatarUrl(av.url);
                          setFormAvatarType('preset');
                        }}
                        className={`w-9 h-9 rounded-lg overflow-hidden border transition-all bg-slate-900 cursor-pointer ${
                          selected
                            ? 'border-indigo-400 ring-2 ring-indigo-500/50 scale-105'
                            : 'border-slate-800 hover:border-indigo-400'
                        }`}
                        title={av.label}
                      >
                        <img src={av.url} alt={av.label} className="w-full h-full object-cover" />
                      </button>
                    );
                  })}
                  <input
                    type="file"
                    ref={formFileInputRef}
                    onChange={handleFormFileUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => formFileInputRef.current?.click()}
                    className="h-9 px-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    title="Upload custom photo"
                  >
                    <Camera className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Upload</span>
                  </button>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="profile-name-input"
                  className="text-[10px] text-slate-400 font-mono uppercase tracking-wider"
                >
                  Player Name
                </label>
                <span className="text-[10px] font-mono text-slate-500">
                  {formName.length}/{MAX_NAME_LENGTH}
                </span>
              </div>
              <input
                id="profile-name-input"
                type="text"
                value={formName}
                maxLength={MAX_NAME_LENGTH}
                onChange={(e) => {
                  setFormName(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="e.g. Leo, Jordan, Grandpa"
                className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                autoFocus
              />
              {formError && (
                <p className="text-[11px] text-rose-400 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{formError}</span>
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="profile-role-select"
                  className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block mb-1"
                >
                  Role
                </label>
                <select
                  id="profile-role-select"
                  value={formRole}
                  onChange={(e) => setFormRole(e.target.value as RoleType)}
                  className="w-full px-2.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="child">Child (Learner)</option>
                  <option value="parent">Parent (Guide)</option>
                  <option value="senior">Senior (Reserve)</option>
                  <option value="solo">Adult (Peak)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="profile-age-select"
                  className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block mb-1"
                >
                  Age Cohort
                </label>
                <select
                  id="profile-age-select"
                  value={formAgeBracket}
                  onChange={(e) => setFormAgeBracket(e.target.value as AgeBracketKey)}
                  className="w-full px-2.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="5-11">Kids (5-11)</option>
                  <option value="12-17">Teens (12-17)</option>
                  <option value="18-25">Young Adults (18-25)</option>
                  <option value="26-55">Adults (26-55)</option>
                  <option value="56+">Seniors (56+)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={closeForm}
                className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold rounded-xl text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 text-white font-bold rounded-xl text-xs uppercase tracking-wider cursor-pointer shadow"
              >
                {mode === 'create' ? 'Create Player Profile' : 'Save Changes'}
              </button>
            </div>
          </form>
        ) : (
          /* Profile List */
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
                Family &amp; Player Profiles ({profiles.length})
              </span>
              <button
                type="button"
                onClick={openCreateForm}
                className="flex items-center gap-1 text-xs text-pink-400 hover:text-pink-300 font-bold cursor-pointer px-2.5 py-1 rounded-lg bg-pink-500/10 hover:bg-pink-500/20 border border-pink-500/25 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Player</span>
              </button>
            </div>

            <div className="space-y-2">
              {profiles.map((p) => {
                const isActive = p.id === activeProfileId;
                const isConfirmingDelete = deletingProfileId === p.id;

                return (
                  <div
                    key={p.id}
                    className={`rounded-2xl border transition-all overflow-hidden ${
                      isConfirmingDelete
                        ? 'bg-rose-950/30 border-rose-500/60'
                        : isActive
                        ? 'bg-indigo-950/40 border-indigo-500 shadow-md ring-1 ring-indigo-500/40'
                        : 'bg-slate-950 hover:bg-slate-900 border-slate-800'
                    }`}
                  >
                    <div className="p-3 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          triggerHaptic('selection');
                          setDeletingProfileId(null);
                          onSelectProfile(p.id);
                        }}
                        className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <div className="w-10 h-10 rounded-xl overflow-hidden border border-slate-800 bg-slate-900 shrink-0">
                          <img src={p.avatarUrl} alt={p.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-white truncate">{p.name}</span>
                            {isActive && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono block truncate">
                            {p.role.toUpperCase()} · {p.ageBracket} · BPI {p.bpi}
                          </span>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`hidden sm:inline-block text-[10px] font-mono px-2 py-1 rounded-lg border ${
                            isActive
                              ? 'bg-indigo-600 text-white border-indigo-400'
                              : 'bg-slate-900 text-slate-400 border-slate-800'
                          }`}
                        >
                          {isActive ? 'Active' : 'Select'}
                        </span>

                        <button
                          type="button"
                          onClick={() => openEditForm(p)}
                          aria-label={`Edit ${p.name}`}
                          title={`Edit ${p.name}`}
                          className="p-2 rounded-lg bg-slate-900 hover:bg-indigo-600/30 border border-slate-800 hover:border-indigo-500/50 text-slate-300 hover:text-indigo-200 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          disabled={!canDelete}
                          onClick={() => {
                            triggerHaptic('tap');
                            setDeletingProfileId(isConfirmingDelete ? null : p.id);
                          }}
                          aria-label={`Delete ${p.name}`}
                          title={canDelete ? `Delete ${p.name}` : 'At least one profile is required'}
                          className="p-2 rounded-lg bg-slate-900 hover:bg-rose-600/25 disabled:opacity-35 disabled:cursor-not-allowed border border-slate-800 hover:border-rose-500/50 text-slate-300 hover:text-rose-300 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {isConfirmingDelete && (
                      <div className="px-3 pb-3 pt-2 border-t border-rose-500/30 flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-[11px] text-rose-200 font-medium">
                          Delete <strong>{p.name}</strong> and their saved progress?
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDeletingProfileId(null)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-[11px] font-bold cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleConfirmDelete(p)}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold cursor-pointer"
                          >
                            Delete Profile
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </ResponsiveModalShell>
  );
};

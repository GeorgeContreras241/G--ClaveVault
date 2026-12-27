import type { ReactNode } from 'react';

export type {
  IconButtonProps,
  ChevronButtonProps,
} from './components/ui/IconButton';

/** Entrada de una contraseña dentro de la bóveda. */
export interface PasswordEntry {
  id: string;
  title: string;
  username: string;
  password: string;
  favorite: boolean;
  url: string;
  category: string;
}

/** Estado de visibilidad de las contraseñas: id -> visible. */
export type ShowPasswords = {
  [id: string]: boolean;
};

export interface PasswordActionsProps {
  showPassword: boolean;
  onGenerate: () => void;
  onToggleVisibility: () => void;
  onCopy: () => void;
}

export interface AddPasswordProps {
  /** Vuelve al selector cuando otra sesión modificó la bóveda (409). */
  onLock?: () => void;
}

export interface EditPasswordProps {
  password: PasswordEntry;
  onClose: () => void;
  /** Vuelve al selector cuando otra sesión modificó la bóveda (409). */
  onLock?: () => void;
}

export interface PasswordCardProps {
  password: PasswordEntry;
  showPassword: boolean;
  onTogglePasswordVisibility: (id: string) => void;
  onCopyToClipboard: (text: string) => Promise<boolean>;
  onEditPassword: (password: PasswordEntry) => void;
  onDeletePassword: (id: string) => void;
  onToggleFavorite: (id: string) => void | Promise<void>;
  getCategoryIcon: (category: string) => ReactNode;
}

export interface VaultHeaderProps {
  setSearchTerm: (value: string) => void;
  setSelectedCategory: (value: string) => void;
  selectedCategory: string;
  searchTerm: string;
  /** Vuelve al selector de bóvedas (solo modo online). */
  onLock?: () => void;
  /** Fusiona las entradas importadas de un `.enc` y devuelve si se guardó. */
  onImportEntries: (entries: PasswordEntry[]) => Promise<boolean>;
}

export interface ImportVaultDialogProps {
  fileName: string;
  busy: boolean;
  error: string;
  onCancel: () => void;
  onConfirm: (password: string) => void;
}

export interface FormErrors {
  title?: string;
  username?: string;
  password?: string;
  url?: string;
}

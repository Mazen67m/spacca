// ============================================
// SPACCA — Branch & Printer Settings
// Stored in localStorage (per-device, per-branch)
// ============================================

export interface BranchSettings {
  branchName: string;
  branchAddress: string;
  branchPhone: string;
  kitchenPrinterLabel: string;
  customerPrinterLabel: string;
}

const STORAGE_KEY = 'spacca-branch-settings';

const DEFAULTS: BranchSettings = {
  branchName: 'ON PUBLIC',
  branchAddress: '',
  branchPhone: '',
  kitchenPrinterLabel: '',
  customerPrinterLabel: '',
};

export function getBranchSettings(): BranchSettings {
  if (typeof window === 'undefined') return DEFAULTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return DEFAULTS;
  }
}

export function saveBranchSettings(settings: BranchSettings): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

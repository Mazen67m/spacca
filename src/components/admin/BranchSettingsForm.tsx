'use client';

import { useState, useEffect } from 'react';
import { Save, Store, Printer, MapPin, Phone, CheckCircle2 } from 'lucide-react';
import { getBranchSettings, saveBranchSettings, type BranchSettings } from '@/lib/branch-settings';
import toast from 'react-hot-toast';

export function BranchSettingsForm() {
  const [settings, setSettings] = useState<BranchSettings>({
    branchName: '',
    branchAddress: '',
    branchPhone: '',
    kitchenPrinterLabel: '',
    customerPrinterLabel: '',
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSettings(getBranchSettings());
  }, []);

  const handleSave = () => {
    saveBranchSettings(settings);
    setSaved(true);
    toast.success('Settings saved!');
    setTimeout(() => setSaved(false), 3000);
  };

  const inputClass = "w-full rounded-xl px-4 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 transition-all";
  const inputStyle = {
    border: '1.5px solid rgba(49,27,146,0.2)',
    color: '#1A237E',
    background: '#FFFFFF',
    boxShadow: '0 1px 4px rgba(49,27,146,0.04)',
  };
  const labelClass = "text-xs font-bold mb-1.5 flex items-center gap-1.5";
  const labelStyle = { color: '#1A237E' };

  return (
    <div className="flex flex-col gap-8 max-w-2xl">
      {/* Header */}
      <div>
        <h1
          className="text-2xl font-bold"
          style={{ color: '#311B92', fontFamily: 'Fredoka One, sans-serif' }}
        >
          Settings
        </h1>
        <p className="text-sm mt-1" style={{ color: 'rgba(26,35,126,0.6)' }}>
          Configure branch information and printer labels. Settings are saved to this device.
        </p>
      </div>

      {/* Branch Info Card */}
      <div
        className="rounded-2xl p-6 space-y-5"
        style={{
          background: '#FFFFFF',
          border: '1.5px solid rgba(49,27,146,0.15)',
          boxShadow: '0 4px 20px rgba(49,27,146,0.06)',
        }}
      >
        <div className="flex items-center gap-3 pb-3" style={{ borderBottom: '1px solid rgba(49,27,146,0.1)' }}>
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={{ background: 'rgba(49,27,146,0.08)' }}
          >
            <Store className="h-5 w-5" style={{ color: '#311B92' }} />
          </div>
          <div>
            <h2 className="text-sm font-bold" style={{ color: '#311B92' }}>Branch Information</h2>
            <p className="text-xs" style={{ color: 'rgba(26,35,126,0.5)' }}>Appears on printed receipts</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className={labelClass} style={labelStyle}>
              <Store className="h-3.5 w-3.5" />
              Branch Name
            </label>
            <input
              className={inputClass}
              style={{ ...inputStyle, fontStyle: settings.branchName ? 'normal' : 'italic' }}
              value={settings.branchName}
              onChange={(e) => setSettings({ ...settings, branchName: e.target.value })}
              placeholder="e.g. Burger Planet — Nasr City"
            />
          </div>
          <div>
            <label className={labelClass} style={labelStyle}>
              <MapPin className="h-3.5 w-3.5" />
              Address
            </label>
            <input
              className={inputClass}
              style={inputStyle}
              value={settings.branchAddress}
              onChange={(e) => setSettings({ ...settings, branchAddress: e.target.value })}
              placeholder="e.g. 12 El-Nasr St., Nasr City, Cairo"
            />
          </div>
          <div>
            <label className={labelClass} style={labelStyle}>
              <Phone className="h-3.5 w-3.5" />
              Phone Number
            </label>
            <input
              className={inputClass}
              style={inputStyle}
              value={settings.branchPhone}
              onChange={(e) => setSettings({ ...settings, branchPhone: e.target.value })}
              placeholder="e.g. 010-XXXX-XXXX"
              type="tel"
            />
          </div>
        </div>
      </div>

      {/* Printer Labels Card */}
      <div
        className="rounded-2xl p-6 space-y-5"
        style={{
          background: '#FFFFFF',
          border: '1.5px solid rgba(49,27,146,0.15)',
          boxShadow: '0 4px 20px rgba(49,27,146,0.06)',
        }}
      >
        <div className="flex items-center gap-3 pb-3" style={{ borderBottom: '1px solid rgba(49,27,146,0.1)' }}>
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={{ background: 'rgba(49,27,146,0.08)' }}
          >
            <Printer className="h-5 w-5" style={{ color: '#311B92' }} />
          </div>
          <div>
            <h2 className="text-sm font-bold" style={{ color: '#311B92' }}>Printer Labels</h2>
            <p className="text-xs" style={{ color: 'rgba(26,35,126,0.5)' }}>
              Reference labels shown in print windows to help staff select the right printer
            </p>
          </div>
        </div>

        <div
          className="rounded-xl p-4 text-xs"
          style={{ background: 'rgba(255,213,79,0.15)', border: '1px solid rgba(255,213,79,0.4)', color: '#92700A' }}
        >
          <strong>💡 How this works:</strong> Since browsers can't auto-select a printer, these labels are
          shown as a reminder in the print window title. Your staff will still need to select the correct
          printer from the browser's print dialog.
        </div>

        <div className="space-y-4">
          <div>
            <label className={labelClass} style={labelStyle}>
              <Printer className="h-3.5 w-3.5" />
              Kitchen Printer Name
            </label>
            <input
              className={inputClass}
              style={inputStyle}
              value={settings.kitchenPrinterLabel}
              onChange={(e) => setSettings({ ...settings, kitchenPrinterLabel: e.target.value })}
              placeholder="e.g. HP LaserJet Kitchen"
            />
            <p className="text-xs mt-1.5" style={{ color: 'rgba(26,35,126,0.5)' }}>
              Shown in the kitchen ticket print window title
            </p>
          </div>
          <div>
            <label className={labelClass} style={labelStyle}>
              <Printer className="h-3.5 w-3.5" />
              Customer Receipt Printer Name
            </label>
            <input
              className={inputClass}
              style={inputStyle}
              value={settings.customerPrinterLabel}
              onChange={(e) => setSettings({ ...settings, customerPrinterLabel: e.target.value })}
              placeholder="e.g. Epson TM-T88 Receipt"
            />
            <p className="text-xs mt-1.5" style={{ color: 'rgba(26,35,126,0.5)' }}>
              Shown in the customer receipt print window title
            </p>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex items-center gap-4">
        <button
          onClick={handleSave}
          className="flex items-center gap-2.5 rounded-xl px-6 py-3 text-sm font-bold text-white transition-all"
          style={{
            background: saved ? '#16A34A' : '#311B92',
            boxShadow: saved ? '0 4px 12px rgba(22,163,74,0.3)' : '0 4px 12px rgba(49,27,146,0.25)',
          }}
          onMouseEnter={(e) => {
            if (!saved) (e.currentTarget as HTMLButtonElement).style.background = '#1A237E';
          }}
          onMouseLeave={(e) => {
            if (!saved) (e.currentTarget as HTMLButtonElement).style.background = '#311B92';
          }}
        >
          {saved ? (
            <><CheckCircle2 className="h-4 w-4" /> Saved!</>
          ) : (
            <><Save className="h-4 w-4" /> Save Settings</>
          )}
        </button>
        <p className="text-xs" style={{ color: 'rgba(26,35,126,0.4)' }}>
          Settings are saved to this device (localStorage)
        </p>
      </div>
    </div>
  );
}

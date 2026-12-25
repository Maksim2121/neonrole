import { useState } from 'react';
import { Bot, KeyRound, Link2, Cpu } from 'lucide-react';
import { Modal } from './Modal';
import { DEFAULT_AI_SETTINGS, type AiSettings } from '@/lib/aiSettings';

interface AiSettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: AiSettings;
  onSave: (s: AiSettings) => void;
}

export function AiSettingsModal({ open, onClose, settings, onSave }: AiSettingsModalProps) {
  const [baseUrl, setBaseUrl] = useState(settings.baseUrl);
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [model, setModel] = useState(settings.model);

  const save = () => {
    onSave({
      baseUrl: baseUrl.trim() || DEFAULT_AI_SETTINGS.baseUrl,
      apiKey: apiKey.trim(),
      model: model.trim() || DEFAULT_AI_SETTINGS.model,
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Настройки ИИ">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <label className="block">
          <span className="mb-1.5 flex items-center gap-2 text-xs font-medium text-slate-400">
            <Link2 size={14} /> Base URL
          </span>
          <input
            className="input"
            placeholder="https://openrouter.ai"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 flex items-center gap-2 text-xs font-medium text-slate-400">
            <KeyRound size={14} /> API Key
          </span>
          <input
            className="input"
            type="password"
            placeholder="sk-or-v1-..."
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            autoComplete="off"
          />
          <span className="mt-1.5 block text-[11px] text-slate-500">
            Ключ хранится только в вашем браузере. Без ключа работает тестовый режим.
          </span>
        </label>
        <label className="block">
          <span className="mb-1.5 flex items-center gap-2 text-xs font-medium text-slate-400">
            <Cpu size={14} /> Модель
          </span>
          <input
            className="input"
            placeholder="deepseek/deepseek-chat:free"
            value={model}
            onChange={(e) => setModel(e.target.value)}
          />
        </label>

        <button type="submit" className="btn-primary w-full">
          <Bot size={16} /> Сохранить
        </button>
      </form>
    </Modal>
  );
}

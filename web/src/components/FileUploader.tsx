import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, FileCode, FileText, Loader2, UploadCloud } from 'lucide-react';
import { parseHoleriteXML } from '../utils/xmlParser';
import { convertPdf, uploadXml } from '../services/api';
import { Holerite } from '../types';
import { cx } from '../utils/cx';
import { pluralize } from '../utils/format';

interface Props {
  onDataLoaded: (data: Holerite[]) => void;
}

type Status = 'idle' | 'loading' | 'success' | 'error';

const STATUS_STYLES: Record<Status, { frame: string; icon: React.ReactNode; message: string }> = {
  idle: {
    frame: 'border-indigo-300 bg-indigo-50/60 hover:border-indigo-400 hover:bg-indigo-50',
    icon: <UploadCloud className="text-indigo-600" />,
    message: 'text-slate-500',
  },
  loading: {
    frame: 'border-indigo-300 bg-indigo-50/60 cursor-wait',
    icon: <Loader2 className="animate-spin text-indigo-600" />,
    message: 'text-slate-600',
  },
  success: {
    frame: 'border-emerald-400 bg-emerald-50/70',
    icon: <CheckCircle2 className="text-emerald-600" />,
    message: 'text-emerald-700',
  },
  error: {
    frame: 'border-rose-300 bg-rose-50/70 hover:border-rose-400',
    icon: <AlertCircle className="text-rose-600" />,
    message: 'text-rose-700',
  },
};

const TITLES: Record<Status, string> = {
  idle: 'Importar holerite',
  loading: 'Processando arquivo',
  success: 'Importação concluída',
  error: 'Não foi possível importar',
};

const FileUploader: React.FC<Props> = ({ onDataLoaded }) => {
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (status !== 'success') return;
    const t = setTimeout(() => {
      setStatus('idle');
      setMessage('');
    }, 3500);
    return () => clearTimeout(t);
  }, [status]);

  const processFile = useCallback(async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    setStatus('loading');
    setMessage(file.name);

    try {
      if (ext !== 'pdf' && ext !== 'xml') {
        throw new Error('Formato não suportado. Envie um arquivo .pdf ou .xml.');
      }
      const res = ext === 'pdf' ? await convertPdf(file) : await uploadXml(file);

      const parsed = parseHoleriteXML(res.xml);
      if (parsed.length === 0) throw new Error('Nenhum holerite encontrado no arquivo.');
      if (res.fileId) parsed.forEach(h => (h.fileId = res.fileId));

      onDataLoaded(parsed);
      setStatus('success');
      setMessage(`${pluralize(parsed.length, 'holerite importado', 'holerites importados')} de ${file.name}.`);
    } catch (err) {
      setStatus('error');
      const reason = err instanceof Error && err.message ? err.message : 'Erro ao processar o arquivo.';
      setMessage(`${reason} Selecione outro arquivo para tentar novamente.`);
    }
  }, [onDataLoaded]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) processFile(file);
  };

  const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    if (status === 'loading') return;
    const file = event.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const style = STATUS_STYLES[status];
  const busy = status === 'loading';

  return (
    <label
      onDragOver={e => { e.preventDefault(); if (!busy) setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={cx(
        'relative mx-auto flex w-full max-w-2xl cursor-pointer flex-col items-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors duration-150',
        'focus-within:ring-2 focus-within:ring-indigo-500 focus-within:ring-offset-2',
        dragging ? 'border-indigo-500 bg-indigo-100/70' : style.frame,
      )}
    >
      <input
        type="file"
        accept=".xml,.pdf,application/pdf,text/xml,application/xml"
        onChange={handleChange}
        disabled={busy}
        className="sr-only"
      />
      <span className="grid size-14 place-items-center rounded-full bg-white shadow-sm ring-1 ring-slate-900/5 [&_svg]:size-7">
        {dragging ? <UploadCloud className="text-indigo-600" /> : style.icon}
      </span>

      <h3 className="mt-4 text-base font-semibold text-slate-900">
        {dragging ? 'Solte o arquivo para importar' : TITLES[status]}
      </h3>
      <p aria-live="polite" className={cx('mt-1 max-w-md text-sm', message ? style.message : 'text-slate-500')}>
        {message || 'Arraste um arquivo até aqui ou clique para selecionar.'}
      </p>

      <div className="mt-5 flex items-center gap-2 text-xs font-medium text-slate-600">
        <span className="inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1 shadow-xs ring-1 ring-slate-900/5">
          <FileText className="size-3.5 text-rose-500" /> PDF
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1 shadow-xs ring-1 ring-slate-900/5">
          <FileCode className="size-3.5 text-indigo-500" /> XML
        </span>
      </div>
    </label>
  );
};

export default FileUploader;

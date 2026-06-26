import { useRef, useState } from 'react';
import { Upload, X, ImageIcon } from 'lucide-react';
import { cn, getImageUrl } from '@/utils';
import { Button } from './Button';

interface ImageUploadProps {
  currentImage?: string;
  onUpload: (file: File) => Promise<void>;
  onDelete?: () => Promise<void>;
  isLoading?: boolean;
  className?: string;
}

export function ImageUpload({
  currentImage,
  onUpload,
  onDelete,
  isLoading,
  className,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const displayImage = preview || (currentImage ? getImageUrl(currentImage) : null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    setPreview(URL.createObjectURL(file));
    await onUpload(file);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleDelete = async () => {
    setPreview(null);
    if (onDelete) await onDelete();
  };

  return (
    <div className={cn('space-y-3', className)}>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          'relative aspect-video rounded-xl border-2 border-dashed cursor-pointer overflow-hidden transition-colors',
          dragOver
            ? 'border-primary-500 bg-primary-50 dark:bg-primary-950/30'
            : 'border-slate-300 dark:border-slate-600 hover:border-primary-400'
        )}
      >
        {displayImage ? (
          <img src={displayImage} alt="Preview" className="w-full h-full object-cover" />
        ) : (
          <div className="flex flex-col items-center justify-center h-full min-h-[120px] text-slate-400">
            <ImageIcon className="w-10 h-10 mb-2" />
            <p className="text-sm">Click or drag image to upload</p>
            <p className="text-xs mt-1">JPEG, PNG, WebP (max 5MB)</p>
          </div>
        )}
        {isLoading && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          </div>
        )}
      </div>

      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleChange} />

      <div className="flex gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => inputRef.current?.click()}
          leftIcon={<Upload className="w-4 h-4" />}
          isLoading={isLoading}
        >
          {displayImage ? 'Change Image' : 'Upload Image'}
        </Button>
        {displayImage && onDelete && (
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={handleDelete}
            leftIcon={<X className="w-4 h-4" />}
          >
            Remove
          </Button>
        )}
      </div>
    </div>
  );
}

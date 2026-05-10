'use client';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';

interface ImageUploadProps {
  onUpload: (url: string) => void;
  current?: string;
}

export default function ImageUpload({ onUpload, current }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!);
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: 'POST', body: formData }
      );
      const data = await res.json();
      if (data.secure_url) {
        onUpload(data.secure_url);
      } else {
        const msg = data.error?.message || JSON.stringify(data);
        console.error('Cloudinary error:', data);
        alert(`Upload failed: ${msg}`);
      }
    } catch (err: any) {
      console.error('Cloudinary upload error:', err);
      alert(`Upload failed: ${err?.message || 'Network error'}`);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex items-center gap-4">
      {current && (
        <img src={current} alt="Profile" className="h-16 w-16 rounded-full object-cover" />
      )}
      <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
      >
        {uploading ? 'Uploading...' : 'Upload photo'}
      </Button>
    </div>
  );
}

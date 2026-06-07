"use client";

import {
  AlertTriangle,
  ArrowLeft,
  CloudUpload,
  ImagePlus,
  Layers3,
  PackagePlus,
  Save,
  Search,
  Sparkles,
  Store,
  X,
  Wallet,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, type ComponentType, type DragEvent, type ReactNode } from 'react';
import { productsUtils } from '@/app/lib/products';

type FieldCardProps = {
  icon: ComponentType<{ className?: string }>;
  title: string;
  children: ReactNode;
};

type LabeledInputProps = {
  name: string;
  label: string;
  placeholder: string;
  type?: string;
};

type LabeledSelectProps = {
  name: string;
  label: string;
  options: string[];
};

const categories = ['Électronique', 'Énergie', 'Logistique', 'IoT'];
const warehouses = ['Entrepôt Central - Paris', 'Entrepôt Nord - Lille', 'Entrepôt Sud - Lyon'];
const DRAFT_KEY = 'pocket:new-product-draft';
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MIN_IMAGE_DIMENSION = 500;

function FieldCard({ icon: Icon, title, children }: FieldCardProps) {
  return (
    <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6">
      <div className="flex items-center gap-2 font-semibold text-gray-900">
        <Icon className="h-4 w-4 text-gray-500" />
        <span>{title}</span>
      </div>
      <div className="mt-4 border-t border-gray-200 pt-5">{children}</div>
    </section>
  );
}

function LabeledInput({ name, label, placeholder, type = 'text' }: LabeledInputProps) {
  return (
    <div>
      <label className="mb-2 block text-xs font-medium text-gray-700">{label}</label>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
      />
    </div>
  );
}

function LabeledSelect({ name, label, options }: LabeledSelectProps) {
  return (
    <div>
      <label className="mb-2 block text-xs font-medium text-gray-700">{label}</label>
      <select name={name} className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-700 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100">
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </div>
  );
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();

    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Impossible de charger l’image.'));
    image.src = src;
  });
}

async function buildCroppedDataUrl(
  src: string,
  dimensions: { width: number; height: number },
  crop: { x: number; y: number; zoom: number; rotation: number },
  viewportSize: number,
) {
  const image = await loadImage(src);
  const canvasSize = 1024;
  const baseScale = Math.max(viewportSize / dimensions.width, viewportSize / dimensions.height);
  const scaleFactor = canvasSize / viewportSize;
  const drawWidth = dimensions.width * baseScale * crop.zoom * scaleFactor;
  const drawHeight = dimensions.height * baseScale * crop.zoom * scaleFactor;
  const offsetX = crop.x * scaleFactor;
  const offsetY = crop.y * scaleFactor;

  const canvas = document.createElement('canvas');
  canvas.width = canvasSize;
  canvas.height = canvasSize;

  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Impossible de préparer le stockage local.');
  }

  context.translate(canvasSize / 2 + offsetX, canvasSize / 2 + offsetY);
  context.rotate((crop.rotation * Math.PI) / 180);
  context.drawImage(image, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);

  return canvas.toDataURL('image/png');
}

function readImageSize(file: File) {
  return new Promise<{ width: number; height: number }>((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Impossible de lire cette image.'));
    };

    image.src = objectUrl;
  });
}

async function cropImageToSquare(file: File) {
  const objectUrl = URL.createObjectURL(file);

  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();

      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error('Impossible de charger l’image.'));
      element.src = objectUrl;
    });

    const side = Math.min(image.naturalWidth, image.naturalHeight);
    const sourceX = Math.floor((image.naturalWidth - side) / 2);
    const sourceY = Math.floor((image.naturalHeight - side) / 2);

    const canvas = document.createElement('canvas');
    canvas.width = side;
    canvas.height = side;

    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Impossible de créer le recadrage.');
    }

    context.drawImage(image, sourceX, sourceY, side, side, 0, 0, side, side);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((result) => {
        if (!result) {
          reject(new Error('Impossible de générer l’aperçu.'));
          return;
        }

        resolve(result);
      }, file.type || 'image/png', 0.92);
    });

    const croppedFile = new File([blob], file.name, {
      type: blob.type || file.type || 'image/png',
      lastModified: file.lastModified,
    });

    const previewUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Impossible de générer le stockage local.'));
      reader.readAsDataURL(blob);
    });

    return { croppedFile, previewUrl };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export default function NewProductForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const cropViewportRef = useRef<HTMLDivElement>(null);
  const cropDragRef = useRef<{ startX: number; startY: number; originX: number; originY: number } | null>(null);
  const [imageMeta, setImageMeta] = useState<{ name: string; size: number } | null>(null);
  const [sourceImageDataUrl, setSourceImageDataUrl] = useState<string | null>(null);
  const [sourceImageDimensions, setSourceImageDimensions] = useState<{ width: number; height: number } | null>(null);
  const [cropViewportSize, setCropViewportSize] = useState(320);
  const [crop, setCrop] = useState({ x: 0, y: 0, zoom: 1, rotation: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isCropping, setIsCropping] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const previewDescription = useMemo(() => {
    if (imageMeta) {
      return `${imageMeta.name} • ${formatFileSize(imageMeta.size)} • recadrage manuel actif`;
    }

    return 'PNG, JPG jusqu’à 5MB';
  }, [imageMeta]);

  useEffect(() => {
    const element = cropViewportRef.current;
    if (!element) return;

    const updateSize = () => {
      setCropViewportSize(element.getBoundingClientRect().width || 320);
    };

    updateSize();

    const observer = new ResizeObserver(updateSize);
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const rawDraft = localStorage.getItem(DRAFT_KEY);
    if (!rawDraft || !formRef.current) return;

    try {
      const draft = JSON.parse(rawDraft) as Record<string, string | number | null>;

      const setValue = (name: string, value: string | null | undefined) => {
        const field = formRef.current?.elements.namedItem(name);
        if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement) {
          field.value = value ?? '';
        }
      };

      setValue('name', String(draft.name ?? ''));
      setValue('category', String(draft.category ?? ''));
      setValue('supplier', String(draft.supplier ?? ''));
      setValue('description', String(draft.description ?? ''));
      setValue('unitPrice', String(draft.unitPrice ?? ''));
      setValue('quantity', String(draft.quantity ?? ''));
      setValue('alertThreshold', String(draft.alertThreshold ?? ''));
      setValue('warehouse', String(draft.warehouse ?? ''));
      setValue('location', String(draft.location ?? ''));

      if (typeof draft.image === 'string' && draft.image) {
        setSourceImageDataUrl(draft.image);
        setImageMeta({
          name: String(draft.imageName ?? 'Image locale'),
          size: Number(draft.imageSize ?? 0),
        });

        if (draft.crop && typeof draft.crop === 'object') {
          const nextCrop = draft.crop as Partial<{ x: number; y: number; zoom: number; rotation: number }>;
          setCrop({
            x: Number(nextCrop.x ?? 0),
            y: Number(nextCrop.y ?? 0),
            zoom: Number(nextCrop.zoom ?? 1),
            rotation: Number(nextCrop.rotation ?? 0),
          });
        }

        loadImage(draft.image)
          .then((image) => {
            setSourceImageDimensions({ width: image.naturalWidth, height: image.naturalHeight });
          })
          .catch(() => {
            setSourceImageDimensions(null);
          });
      }
    } catch {
      // Brouillon local invalide ignoré
    }
  }, []);

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  const getCropBounds = () => {
    if (!sourceImageDimensions) {
      return { maxX: 0, maxY: 0 };
    }

    const baseScale = Math.max(cropViewportSize / sourceImageDimensions.width, cropViewportSize / sourceImageDimensions.height);
    const drawWidth = sourceImageDimensions.width * baseScale * crop.zoom;
    const drawHeight = sourceImageDimensions.height * baseScale * crop.zoom;

    return {
      maxX: Math.max(0, (drawWidth - cropViewportSize) / 2),
      maxY: Math.max(0, (drawHeight - cropViewportSize) / 2),
    };
  };

  const clampCrop = (nextCrop: { x: number; y: number; zoom: number; rotation: number }) => {
    if (!sourceImageDimensions) return nextCrop;

    const baseScale = Math.max(cropViewportSize / sourceImageDimensions.width, cropViewportSize / sourceImageDimensions.height);
    const drawWidth = sourceImageDimensions.width * baseScale * nextCrop.zoom;
    const drawHeight = sourceImageDimensions.height * baseScale * nextCrop.zoom;

    const maxX = Math.max(0, (drawWidth - cropViewportSize) / 2);
    const maxY = Math.max(0, (drawHeight - cropViewportSize) / 2);

    return {
      ...nextCrop,
      x: clamp(nextCrop.x, -maxX, maxX),
      y: clamp(nextCrop.y, -maxY, maxY),
    };
  };

  const imageStyle = useMemo(() => {
    if (!sourceImageDimensions) return null;

    const baseScale = Math.max(cropViewportSize / sourceImageDimensions.width, cropViewportSize / sourceImageDimensions.height);

    return {
      width: `${sourceImageDimensions.width * baseScale * crop.zoom}px`,
      height: `${sourceImageDimensions.height * baseScale * crop.zoom}px`,
      transform: `translate(-50%, -50%) translate(${crop.x}px, ${crop.y}px) rotate(${crop.rotation}deg)`,
    };
  }, [crop.rotation, crop.x, crop.y, crop.zoom, cropViewportSize, sourceImageDimensions]);

  const handleCropPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!sourceImageDataUrl || !sourceImageDimensions) return;

    event.preventDefault();
    setIsCropping(true);
    cropDragRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      originX: crop.x,
      originY: crop.y,
    };

    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleCropPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isCropping || !cropDragRef.current) return;

    const deltaX = event.clientX - cropDragRef.current.startX;
    const deltaY = event.clientY - cropDragRef.current.startY;
    setCrop((current) =>
      clampCrop({
        x: cropDragRef.current!.originX + deltaX,
        y: cropDragRef.current!.originY + deltaY,
        zoom: current.zoom,
        rotation: current.rotation,
      }),
    );
  };

  const stopCropInteraction = () => {
    setIsCropping(false);
    cropDragRef.current = null;
  };

  const handleZoomChange = (value: number) => {
    setCrop((current) => clampCrop({ x: current.x, y: current.y, zoom: value, rotation: current.rotation }));
  };

  const rotateLeft = () => {
    setCrop((current) => ({ ...current, rotation: (current.rotation - 90 + 360) % 360 }));
  };

  const rotateRight = () => {
    setCrop((current) => ({ ...current, rotation: (current.rotation + 90) % 360 }));
  };

  const handleFile = async (file: File | null) => {
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMessage('Le fichier sélectionné doit être une image.');
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setErrorMessage('L’image est trop lourde. La taille maximale est de 5 Mo.');
      return;
    }

    try {
      const { width, height } = await readImageSize(file);

      if (width < MIN_IMAGE_DIMENSION || height < MIN_IMAGE_DIMENSION) {
        setErrorMessage(`L’image est trop petite. Minimum requis : ${MIN_IMAGE_DIMENSION} × ${MIN_IMAGE_DIMENSION} px.`);
        return;
      }

      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Impossible de lire l’image.'));
        reader.readAsDataURL(file);
      });

      setSourceImageDataUrl(dataUrl);
      setSourceImageDimensions({ width, height });
      setImageMeta({ name: file.name, size: file.size });
      setCrop({ x: 0, y: 0, zoom: 1, rotation: 0 });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Impossible de traiter l’image.');
    }
  };

  const handleInputChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    await handleFile(event.target.files?.[0] ?? null);
  };

  const handleDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    await handleFile(event.dataTransfer.files?.[0] ?? null);
  };

  const removeImage = () => {
    setImageMeta(null);
    setSourceImageDataUrl(null);
    setSourceImageDimensions(null);
    setCrop({ x: 0, y: 0, zoom: 1, rotation: 0 });
    setErrorMessage(null);
    setSuccessMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const saveDraft = async () => {
    setErrorMessage(null);
    if (!formRef.current) return;

    const name = (formRef.current.elements.namedItem('name') as HTMLInputElement)?.value;
    const category = (formRef.current.elements.namedItem('category') as HTMLSelectElement)?.value;
    const quantity = parseInt((formRef.current.elements.namedItem('quantity') as HTMLInputElement)?.value || '0', 10);
    const unitPrice = parseFloat((formRef.current.elements.namedItem('unitPrice') as HTMLInputElement)?.value || '0');
    const alertThreshold = parseInt((formRef.current.elements.namedItem('alertThreshold') as HTMLInputElement)?.value || '20', 10);

    if (!name || !category) {
      setErrorMessage('Veuillez remplir au moins le nom et la catégorie.');
      return;
    }

    let finalImageDataUrl: string | null = null;
    if (sourceImageDataUrl && sourceImageDimensions) {
      finalImageDataUrl = await buildCroppedDataUrl(sourceImageDataUrl, sourceImageDimensions, crop, cropViewportSize);
    }

    const formData = new FormData(formRef.current);
    const priceStr = unitPrice > 0 ? `${unitPrice.toFixed(2)} €` : '0,00 €';

    try {
      productsUtils.addProduct({
        name,
        category,
        stock: quantity,
        price: priceStr,
        supplier: String(formData.get('supplier') ?? ''),
        description: String(formData.get('description') ?? ''),
        quantity,
        alertThreshold,
        warehouse: String(formData.get('warehouse') ?? ''),
        location: String(formData.get('location') ?? ''),
        image: finalImageDataUrl || undefined,
      });

      productsUtils.emitUpdate();

      setSuccessMessage('Produit créé avec succès! Redirection en cours...');

      setTimeout(() => {
        router.push('/dashboard/produits');
      }, 1500);
    } catch (error) {
      setErrorMessage('Erreur lors de la création du produit.');
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await saveDraft();
  };

  return (
    <main className="min-h-full space-y-6 overflow-x-hidden bg-gray-50 p-4 sm:p-6 lg:p-8">
      <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6">
        <div className="flex min-w-0 flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2 text-sm text-gray-500">
              <Link href="/dashboard/produits" className="inline-flex items-center gap-2 hover:text-[#0B2460]">
                <ArrowLeft className="h-4 w-4" /> Produits
              </Link>
              <span>›</span>
              <span>Nouveau produit</span>
            </div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <Sparkles className="h-3.5 w-3.5" /> Catalogue produits
            </div>
            <h1 className="text-wrap text-2xl font-semibold text-gray-900 [font-family:var(--font-poppins)] sm:text-3xl">
              Ajouter un produit au catalogue
            </h1>
            <p className="mt-2 max-w-3xl text-sm text-gray-600 sm:text-base">
              Saisissez les informations techniques et logistiques du nouvel article.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <Link
              href="/dashboard/produits"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Annuler
            </Link>
            <button onClick={saveDraft} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#0B2460] px-4 text-sm font-semibold text-white hover:bg-[#08193f]">
              <Save className="h-4 w-4" /> Enregistrer le produit
            </button>
          </div>
        </div>
      </section>

      <form id="new-product-form" ref={formRef} onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 min-w-0 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.65fr)]">
        <div className="space-y-6 min-w-0">
          <FieldCard icon={Layers3} title="Informations générales">
            <div className="space-y-5 min-w-0">
              <LabeledInput name="name" label="Nom du produit" placeholder="Ex: Capteur Industriel Pro X-200" />

              <div className="grid grid-cols-1 gap-4 min-w-0 md:grid-cols-2">
                <LabeledSelect name="category" label="Catégorie" options={categories} />
                <div>
                  <label className="mb-2 block text-xs font-medium text-gray-700">Fournisseur</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      name="supplier"
                      type="text"
                      placeholder="Rechercher un fournisseur..."
                      className="h-11 w-full rounded-lg border border-gray-300 bg-white pl-9 pr-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-gray-700">Description technique</label>
                <textarea
                  name="description"
                  rows={5}
                  placeholder="Détails, spécifications techniques..."
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
          </FieldCard>

          <FieldCard icon={Wallet} title="Prix & inventaire">
            <div className="grid grid-cols-1 gap-4 min-w-0 md:grid-cols-3">
              <div>
                <label className="mb-2 block text-xs font-medium text-gray-700">Prix unitaire (HT)</label>
                <div className="relative">
                  <input
                    name="unitPrice"
                    type="number"
                    placeholder="0.00"
                    className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 pr-12 text-sm text-gray-700 placeholder:text-gray-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-500">EUR</span>
                </div>
              </div>
              <LabeledInput name="quantity" label="Quantité initiale" placeholder="0" type="number" />
              <div>
                <label className="mb-2 block text-xs font-medium text-gray-700">Seuil d’alerte</label>
                <div className="relative">
                  <AlertTriangle className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    name="alertThreshold"
                    type="number"
                    placeholder="5"
                    className="h-11 w-full rounded-lg border border-gray-300 bg-white pl-9 pr-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>
            </div>
          </FieldCard>
        </div>

        <div className="space-y-6 min-w-0">
          <FieldCard icon={ImagePlus} title="Image produit">
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleInputChange} />

            <div
              role="button"
              tabIndex={0}
              onClick={openFilePicker}
              onDragEnter={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragOver={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`cursor-pointer rounded-2xl border-2 border-dashed p-4 text-center transition sm:p-6 ${
                isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-gray-50 hover:border-blue-300 hover:bg-blue-50/60'
              }`}
            >
              {sourceImageDataUrl ? (
                <div className="space-y-4">
                  <div
                    ref={cropViewportRef}
                    className="relative mx-auto aspect-square w-full max-w-90 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
                  >
                    <img
                      src={sourceImageDataUrl}
                      alt="Aperçu du produit"
                      draggable={false}
                      onPointerDown={handleCropPointerDown}
                      onPointerMove={handleCropPointerMove}
                      onPointerUp={stopCropInteraction}
                      onPointerCancel={stopCropInteraction}
                      onPointerLeave={stopCropInteraction}
                      className="absolute left-1/2 top-1/2 select-none object-cover"
                      style={imageStyle ?? { width: '100%', height: '100%', transform: 'translate(-50%, -50%)' }}
                    />
                    <div className="pointer-events-none absolute inset-0 border border-white/60">
                      <div className="absolute left-1/3 top-0 h-full w-px bg-white/40" />
                      <div className="absolute left-2/3 top-0 h-full w-px bg-white/40" />
                      <div className="absolute top-1/3 left-0 h-px w-full bg-white/40" />
                      <div className="absolute top-2/3 left-0 h-px w-full bg-white/40" />
                    </div>
                  </div>

                  <div className="rounded-2xl border border-gray-200 bg-white p-4 text-left shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-gray-900">{imageMeta?.name}</p>
                        <p className="mt-1 text-xs text-gray-500">{imageMeta ? formatFileSize(imageMeta.size) : ''}</p>
                      </div>
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          removeImage();
                        }}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                      >
                        <X className="h-4 w-4" /> Supprimer
                      </button>
                    </div>

                    <div className="mt-4 space-y-3">
                      <div>
                        <div className="mb-2 flex items-center justify-between text-xs text-gray-500">
                          <span>Zoom</span>
                          <span>{Math.round(crop.zoom * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min="1"
                          max="3"
                          step="0.01"
                          value={crop.zoom}
                          onChange={(event) => handleZoomChange(Number(event.target.value))}
                          className="w-full accent-[#0B2460]"
                        />
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={rotateLeft}
                          className="inline-flex h-9 items-center justify-center rounded-lg border border-gray-300 bg-white px-3 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                        >
                          Rotation -90°
                        </button>
                        <button
                          type="button"
                          onClick={rotateRight}
                          className="inline-flex h-9 items-center justify-center rounded-lg border border-gray-300 bg-white px-3 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                        >
                          Rotation +90°
                        </button>
                        <span className="inline-flex h-9 items-center rounded-lg bg-gray-100 px-3 text-xs font-medium text-gray-600">
                          Angle actuel {crop.rotation}°
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-2 text-xs text-gray-500 sm:grid-cols-2">
                        <p>Déplacer l’image dans le cadre pour ajuster le recadrage.</p>
                        <p>Le résultat final sera stocké localement avec ce cadrage.</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-500">
                    <CloudUpload className="h-6 w-6" />
                  </div>
                  <p className="mt-4 text-sm font-semibold text-gray-900">Glisser-déposer l’image ici</p>
                  <p className="mt-1 text-xs text-gray-500">PNG, JPG jusqu’à 5MB • min {MIN_IMAGE_DIMENSION}×{MIN_IMAGE_DIMENSION}px</p>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      openFilePicker();
                    }}
                    className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#0B2460] px-4 text-sm font-semibold text-white hover:bg-[#08193f]"
                  >
                    Parcourir
                  </button>
                </>
              )}
            </div>

            <div className="mt-4 grid grid-cols-4 gap-3 min-w-0">
              <div className="col-span-3 flex h-20 items-center justify-center overflow-hidden rounded-xl bg-gray-100 sm:h-24">
                {sourceImageDataUrl ? (
                  <img src={sourceImageDataUrl} alt="Aperçu miniature" className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full bg-[linear-gradient(135deg,#d1d5db,#f3f4f6)]" />
                )}
              </div>
              <button
                type="button"
                onClick={openFilePicker}
                className="flex items-center justify-center rounded-xl border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              >
                <ImagePlus className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-3 text-xs text-gray-500">{previewDescription}</p>
            {errorMessage ? (
              <p className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{errorMessage}</p>
            ) : null}
            {successMessage ? (
              <p className="mt-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">{successMessage}</p>
            ) : null}
          </FieldCard>

          <FieldCard icon={Store} title="Localisation">
            <div className="space-y-4 min-w-0">
              <LabeledSelect name="warehouse" label="Entrepôt" options={warehouses} />
              <div>
                <label className="mb-2 block text-xs font-medium text-gray-700">Rayonnage / Allée</label>
                <input
                  name="location"
                  type="text"
                  placeholder="Ex: B-12-04"
                  className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
          </FieldCard>

          <section className="min-w-0 rounded-2xl border border-[#0B2460] bg-[#111d3b] p-5 text-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6">
            <div className="mb-3 flex items-center gap-2 text-xs uppercase tracking-wide text-blue-200">
              <PackagePlus className="h-4 w-4" /> Aperçu valorisation
            </div>
            <p className="text-sm text-blue-100">Stock initial estimé :</p>
            <div className="mt-2 flex items-end justify-between gap-4">
              <p className="text-3xl font-semibold [font-family:var(--font-poppins)]">0.00 €</p>
              <p className="text-xs text-blue-200">Calculé sur le prix HT</p>
            </div>
          </section>
        </div>
      </form>

      <section className="flex flex-col justify-end gap-3 pt-2 sm:flex-row">
        <button
          type="button"
          onClick={() => {
            formRef.current?.reset();
            removeImage();
            setSuccessMessage(null);
          }}
          className="inline-flex h-11 items-center justify-center rounded-lg border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          Réinitialiser le formulaire
        </button>
        <button type="submit" form="new-product-form" className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#0B2460] px-4 text-sm font-semibold text-white hover:bg-[#08193f]">
          <PackagePlus className="h-4 w-4" /> Confirmer l’ajout
        </button>
      </section>
    </main>
  );
}

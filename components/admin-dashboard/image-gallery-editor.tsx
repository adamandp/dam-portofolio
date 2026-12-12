"use client";

import { useRef, useState, type DragEvent } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ImagePlus, UploadCloud, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getImageSrc } from "./project-model";

export function ImageGalleryEditor({
  images,
  onChange,
  createPreview,
  getImageName,
}: {
  images: string[];
  onChange: (images: string[]) => void;
  createPreview: (file: File) => string;
  getImageName: (path: string) => string;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [uploadError, setUploadError] = useState("");

  function addImages(fileList: FileList | File[]) {
    const files = Array.from(fileList);
    if (!files.length) return;
    setUploadError("");
    setUploadStatus("");

    try {
      if (images.length + files.length > 60) throw new Error("A project can contain at most 60 images.");
      for (const file of files) {
        if (!["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"].includes(file.type) || file.size === 0 || file.size > 4 * 1024 * 1024) {
          throw new Error("Choose a supported image up to 4 MB.");
        }
      }
      onChange([...images, ...files.map(createPreview)]);
      setUploadStatus(files.length + " image(s) selected. Save the project to upload.");
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Unable to preview images.");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    addImages(event.dataTransfer.files);
  }

  function moveImage(index: number, direction: -1 | 1) {
    const next = [...images];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  return (
    <section className="shrink-0 rounded-xl border border-border/80 bg-card p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold">Project gallery</h3>
            <Badge variant="secondary">{images.length} images</Badge>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">The first image becomes the project cover. Reorder images with the arrows.</p>
        </div>
        <Button type="button" size="sm" onClick={() => fileInputRef.current?.click()}>
          <ImagePlus />
          Add images
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          multiple
          className="sr-only"
          onChange={(event) => { if (event.target.files) addImages(event.target.files); }}
        />
      </div>

      <div
        onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
        onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false); }}
        onDrop={handleDrop}
        className={"rounded-xl border border-dashed p-3 transition-colors sm:p-4 " + (dragging ? "border-primary bg-primary/5" : "border-border bg-muted/20")}
      >
        {images.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {images.map((path, index) => (
              <div key={path + index} className="group/image relative aspect-[4/3] overflow-hidden rounded-lg border bg-muted">
                <Image src={getImageSrc(path)} alt={"Project image " + (index + 1)} fill unoptimized sizes="(max-width: 640px) 50vw, 240px" className="object-cover transition-transform duration-200 group-hover/image:scale-[1.03]" />
                <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/60 to-transparent p-2">
                  {index === 0 ? <Badge className="border-0 bg-white/95 text-black hover:bg-white">Cover</Badge> : <span className="rounded-md bg-black/45 px-2 py-1 text-[10px] font-medium text-white">Image {index + 1}</span>}
                  <Button type="button" size="icon-xs" variant="secondary" aria-label={"Remove image " + (index + 1)} className="size-7 rounded-full bg-white/95 text-black hover:bg-white" onClick={() => onChange(images.filter((_, imageIndex) => imageIndex !== index))}>
                    <X />
                  </Button>
                </div>
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/65 to-transparent p-2 opacity-100 transition-opacity sm:opacity-0 sm:group-hover/image:opacity-100">
                  <span className="max-w-[65%] truncate text-[10px] text-white">{getImageName(path)}</span>
                  <span className="flex gap-1">
                    <Button type="button" size="icon-xs" variant="secondary" aria-label="Move image left" disabled={index === 0} className="size-7 rounded-md" onClick={() => moveImage(index, -1)}><ArrowLeft /></Button>
                    <Button type="button" size="icon-xs" variant="secondary" aria-label="Move image right" disabled={index === images.length - 1} className="size-7 rounded-md" onClick={() => moveImage(index, 1)}><ArrowRight /></Button>
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <button type="button" onClick={() => fileInputRef.current?.click()} className="flex min-h-40 w-full flex-col items-center justify-center rounded-lg px-4 py-7 text-center transition-colors hover:bg-background/70 disabled:cursor-not-allowed disabled:opacity-70">
            <span className="mb-3 flex size-11 items-center justify-center rounded-xl border bg-background shadow-sm"><UploadCloud className="size-5 text-muted-foreground" /></span>
            <span className="text-sm font-medium">Drop project images here</span>
            <span className="mt-1 text-xs text-muted-foreground">or click to browse your files</span>
            <span className="mt-3 text-[11px] text-muted-foreground">JPG, PNG, WebP, GIF or AVIF · Max 4 MB per image</span>
          </button>
        )}
        {images.length > 0 && <p className="mt-3 text-center text-[11px] text-muted-foreground">Drop more images here to add them to the gallery.</p>}
      </div>

      {uploadStatus && <p role="status" className="mt-3 text-xs text-muted-foreground">{uploadStatus}</p>}
      {uploadError && <p role="alert" className="mt-3 rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2 text-xs text-destructive">{uploadError}</p>}
    </section>
  );
}

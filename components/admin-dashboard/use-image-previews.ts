"use client";

import { useCallback, useEffect, useRef } from "react";
import type { Project } from "./project-model";

export function useImagePreviews(projects: Project[], editorOpen: boolean) {
  const previews = useRef(new Map<string, { file: File; uploaded?: string }>());

  const createPreview = useCallback((file: File) => {
    const url = URL.createObjectURL(file);
    previews.current.set(url, { file });
    return url;
  }, []);

  const getImageName = useCallback((path: string) => {
    return previews.current.get(path)?.file.name ?? path.split("/").pop() ?? "";
  }, []);

  useEffect(() => {
    if (editorOpen) return;
    const retained = new Set(projects.flatMap((project) => project.images));
    for (const url of previews.current.keys()) {
      if (!retained.has(url)) {
        URL.revokeObjectURL(url);
        previews.current.delete(url);
      }
    }
  }, [projects, editorOpen]);

  useEffect(() => {
    const registry = previews.current;
    return () => {
      for (const url of registry.keys()) URL.revokeObjectURL(url);
      registry.clear();
    };
  }, []);

  const persistImages = useCallback(async (images: string[]) => {
    const results: string[] = [];
    for (const path of images) {
      if (!path.startsWith("blob:")) { results.push(path); continue; }
      const item = previews.current.get(path);
      if (!item) throw new Error("An image preview is no longer available.");
      if (!item.uploaded) {
        const body = new FormData();
        body.append("file", item.file);
        const response = await fetch("/api/admin/uploads", { method: "POST", body });
        const payload: { data?: { url?: string }; error?: string } | null = await response.json().catch(() => null);
        if (!response.ok || typeof payload?.data?.url !== "string") throw new Error(payload?.error ?? "Image upload failed.");
        item.uploaded = payload.data.url;
      }
      results.push(item.uploaded);
    }
    return results;
  }, []);

  return { createPreview, getImageName, persistImages };
}

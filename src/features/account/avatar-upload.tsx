"use client";
import { T } from "@/components/i18n";
import { useState } from "react";
import { button } from "@/components/ui";
import { Avatar } from "@/components/layout/profile-panel";

/** Local preview only. Storing the picture belongs to the real backend. */
export function AvatarUpload({ name }: { name: string }) {
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  function pick(file?: File) {
    if (!file) return;
    if (!/^image\/(jpeg|png|gif)$/.test(file.type) || file.size > 1024 * 1024) return setError("Use a JPG, GIF or PNG up to 1 MB.");
    setError("");
    setPreview(URL.createObjectURL(file));
  }
  return (
    <div className="mb-4 flex flex-col items-center gap-3">
      {preview ? <img src={preview} alt="New profile picture" className="size-24 animate-pop rounded-full object-cover" /> : <Avatar name={name} className="size-24 text-2xl" />}
      <div>
        <label className={button("ghost")}><T>Upload</T><input type="file" accept="image/jpeg,image/png,image/gif" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} /></label>
        <p className="mt-1 text-xs text-mut">{error || "JPG, GIF or PNG, up to 1 MB. Demo: preview only."}</p>
      </div>
    </div>
  );
}

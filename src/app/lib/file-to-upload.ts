import type { PartnerUploadFile } from "./partner-application";

const MAX_INLINE_UPLOAD_BYTES = 750_000;
const MAX_IMAGE_DIMENSION = 1200;
const COMPRESSED_IMAGE_TYPE = "image/jpeg";
const COMPRESSED_IMAGE_QUALITY = 0.82;

function readFileAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Could not read upload file"));
        return;
      }

      resolve(reader.result);
    });
    reader.addEventListener("error", () => reject(new Error("Could not read upload file")));
    reader.readAsDataURL(file);
  });
}

function loadFileImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.addEventListener("load", () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    });
    image.addEventListener("error", () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not optimize this image. Please upload a JPG or PNG under 2 MB."));
    });
    image.src = objectUrl;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob === null) {
        reject(new Error("Could not optimize this image. Please upload a JPG or PNG under 2 MB."));
        return;
      }

      resolve(blob);
    }, COMPRESSED_IMAGE_TYPE, COMPRESSED_IMAGE_QUALITY);
  });
}

function compressedFileName(fileName: string) {
  return fileName.replace(/\.[^.]+$/, "") + ".jpg";
}

async function compressImage(file: File): Promise<Blob> {
  const image = await loadFileImage(file);
  const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  if (context === null) {
    throw new Error("Could not optimize this image. Please upload a JPG or PNG under 2 MB.");
  }

  canvas.width = width;
  canvas.height = height;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);

  return canvasToBlob(canvas);
}

export async function fileToUpload(file: File | null): Promise<PartnerUploadFile | null> {
  if (file === null) return null;

  if (!file.type.startsWith("image/")) {
    throw new Error("Please upload an image file for your organization logo.");
  }

  if (file.size <= MAX_INLINE_UPLOAD_BYTES) {
    return { data: await readFileAsDataUrl(file), name: file.name, type: file.type || "application/octet-stream" };
  }

  const compressedLogo = await compressImage(file);

  if (compressedLogo.size > MAX_INLINE_UPLOAD_BYTES) {
    throw new Error("Your organization logo is too large to submit. Please upload a smaller JPG or PNG under 2 MB.");
  }

  return { data: await readFileAsDataUrl(compressedLogo), name: compressedFileName(file.name), type: COMPRESSED_IMAGE_TYPE };
}

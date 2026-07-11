import type { PartnerUploadFile } from "./partner-application";

export function fileToUpload(file: File | null): Promise<PartnerUploadFile | null> {
  if (file === null) return Promise.resolve(null);

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Could not read upload file"));
        return;
      }

      resolve({ data: reader.result, name: file.name, type: file.type || "application/octet-stream" });
    });
    reader.addEventListener("error", () => reject(new Error("Could not read upload file")));
    reader.readAsDataURL(file);
  });
}

// Server side of uploads from forms. Node 19 (local) has no global File, so never `instanceof File`.

/** A real uploaded file in FormData (not an empty file input or a string). */
export function isUpload(value: FormDataEntryValue | null): value is File {
  return !!value && typeof value === "object" && "arrayBuffer" in value && (value as Blob).size > 0;
}

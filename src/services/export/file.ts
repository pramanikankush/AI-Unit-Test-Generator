/* eslint-disable @typescript-eslint/no-explicit-any */
export async function downloadFile(content: string, fileName: string, mime = "text/plain") {
  if ((window as any).showSaveFilePicker) {
    const handle = await (window as any).showSaveFilePicker({
      suggestedName: fileName,
      types: [{ description: "Test File", accept: { "text/plain": [`.${fileName.split(".").pop()}`] } }],
    });
    const writable = await handle.createWritable();
    await writable.write(content);
    await writable.close();
    return;
  }

  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

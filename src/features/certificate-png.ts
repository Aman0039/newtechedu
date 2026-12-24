/** Turns the certificate drawing into a PNG photo, 3360 pixels wide so it also prints sharply on A4. Browser only. */
export async function certificatePng(svg: string, width = 3360): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    const image = new Image(1120, 792);
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = Math.round((width * 792) / 1120);
    const paint = canvas.getContext("2d");
    if (!paint) throw new Error("No canvas");
    paint.drawImage(image, 0, 0, canvas.width, canvas.height);
    // Safari can miss the fonts inside the drawing the first time, so it is painted once more.
    await new Promise((done) => setTimeout(done, 150));
    paint.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise((done, fail) => canvas.toBlob((blob) => (blob ? done(blob) : fail(new Error("No picture"))), "image/png"));
  } finally {
    URL.revokeObjectURL(url);
  }
}

import sharp from "sharp";
import fs from "fs";
import path from "path";

const imagesDir = path.resolve("public/images");

const images = [
  {
    input: "bgimg.jpg",
    output: "bgimg.webp",
    width: 1920,
    quality: 75,
  },
  {
    input: "courseimg.jpg",
    output: "courseimg.webp",
    width: 1200,
    quality: 70,
  },
  {
    input: "director.jpg",
    output: "director.webp",
    width: 160,
    quality: 80,
  },
];

(async () => {
  for (const img of images) {
    const inputPath = path.join(imagesDir, img.input);
    const outputPath = path.join(imagesDir, img.output);

    if (!fs.existsSync(inputPath)) {
      console.warn(`⚠️ Skipping: ${img.input} not found`);
      continue;
    }

    await sharp(inputPath)
      .resize({ width: img.width })
      .webp({ quality: img.quality })
      .toFile(outputPath);

    console.log(`✅ Converted: ${img.input} → ${img.output}`);
  }
})();

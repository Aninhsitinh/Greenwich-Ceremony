import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function pngToPng(pngPath, size, outputPath) {
    await sharp(pngPath)
        .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .toFormat('png')
        .toFile(outputPath);

    console.log(`Generated: ${outputPath} (${size}x${size})`);
}

async function generateAllIcons() {
    const pngPath = path.join(__dirname, 'src', 'assets', 'images', 'logo Greenwich Dark.png');

    await pngToPng(pngPath, 60, path.join(__dirname, 'public', 'apple-touch-icon.png'));
    await pngToPng(pngPath, 180, path.join(__dirname, 'public', 'pwa-180x180.png'));
    await pngToPng(pngPath, 192, path.join(__dirname, 'public', 'pwa-192x192.png'));
    await pngToPng(pngPath, 512, path.join(__dirname, 'public', 'pwa-512x512.png'));

    console.log('\n✅ Successfully generated all PWA and Apple Touch icons from logo Greenwich Dark!');
}

generateAllIcons().catch(console.error);

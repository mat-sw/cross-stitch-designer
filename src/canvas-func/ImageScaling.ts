import { unit, X } from "../Exports";
import { Color, PixelType } from "../func/types";

/**
 * Reduces each colour channel to `colorLevels` values (posterisation), so the pattern needs fewer thread colours.
 */
export function compressImage(pixels: PixelType[][], colorLevels: number = 16): PixelType[][] {
    const factor = 256 / colorLevels;
    const level = (v: number) => Math.floor(v / factor) * factor;
    return pixels.map(row => row.map(p => ({ r: level(p.r), g: level(p.g), b: level(p.b), a: p.a })));
}

/**
 * Box-averages raw image data down to newWidth × newHeight. Reads the flat RGBA buffer directly:
 * building an object per source pixel used to take gigabytes for phone photos.
 * @returns pixels[y][x]
 */
export function scaleImage(image: ImageData, newWidth: number, newHeight: number): PixelType[][] {
    const { width, height, data } = image;
    const scaleX = width / newWidth;
    const scaleY = height / newHeight;

    return Array.from({ length: newHeight }, (_, y) => {
        const startY = Math.floor(y * scaleY);
        const endY = Math.min(Math.max(Math.ceil((y + 1) * scaleY), startY + 1), height);
        return Array.from({ length: newWidth }, (_, x) => {
            const startX = Math.floor(x * scaleX);
            const endX = Math.min(Math.max(Math.ceil((x + 1) * scaleX), startX + 1), width);
            let r = 0, g = 0, b = 0, a = 0, count = 0;
            for (let sy = startY; sy < endY; sy++) {
                for (let sx = startX; sx < endX; sx++) {
                    const i = (sy * width + sx) * 4;
                    r += data[i]; g += data[i + 1]; b += data[i + 2]; a += data[i + 3];
                    count++;
                }
            }
            return { r: Math.round(r / count), g: Math.round(g / count), b: Math.round(b / count), a: Math.round(a / count) };
        });
    });
}

/** One cross per pixel; fully transparent pixels stay empty. */
export function pixelsToBoard(pixels: PixelType[][], lineWidth: number): X[] {
    const board: X[] = [];
    pixels.forEach((row, y) => row.forEach((p, x) => {
        if (p.a === 0) return;
        const color = `rgba(${p.r}, ${p.g}, ${p.b}, ${+(p.a / 255).toFixed(3)})` as Color;
        board.push(new X({ x: x * unit, y: y * unit, color, lineWidth, type: 'draw' }));
    }));
    return board;
}

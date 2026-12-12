/**
 * Rekomenduje rozmiar canvasu na podstawie rozmiaru obrazu
 * Bierze pod uwagę:
 * - Każdy box (większy kwadrat) to 5x5 pikseli
 * - Maksimum 35 boxów po dłuższym boku (175 pikseli max)
 * - Proporcje obrazu są zachowywane
 * - Normalizacja dla bardzo dużych/małych obrazów
 */
export function getRecommendedCanvasSize(
    imageWidth: number,
    imageHeight: number,
    maxBoxes: number = 35
): { width: number; height: number } {
    const BOX_SIZE_PIXELS = 5; // Każdy box to 5x5 pikseli
    const MAX_PIXELS = maxBoxes * BOX_SIZE_PIXELS; // 175 pikseli max (35 boxów * 5)

    // Sprawdź większy wymiar
    const maxDimension = Math.max(imageWidth, imageHeight);

    // Jeśli obraz jest mały (< 50 pikseli w którymś wymiarze), 
    // podnieś go do minimum 50 pikseli
    if (maxDimension < 50) {
        const scale = 50 / maxDimension;
        const scaledWidth = Math.round(imageWidth * scale);
        const scaledHeight = Math.round(imageHeight * scale);
        return pixelsToBoxes(scaledWidth, scaledHeight, maxBoxes);
    }

    // Jeśli obraz jest w normalnym zakresie (50-175 pikseli), użyj go bezpośrednio
    if (maxDimension <= MAX_PIXELS) {
        return pixelsToBoxes(imageWidth, imageHeight, maxBoxes);
    }

    // Jeśli obraz jest za duży (> 175 pikseli), skaluj go proporcjonalnie
    // tak aby największy wymiar = MAX_PIXELS (175 pikseli = 35 boxów)
    const scaleFactor = MAX_PIXELS / maxDimension;
    const scaledWidth = Math.round(imageWidth * scaleFactor);
    const scaledHeight = Math.round(imageHeight * scaleFactor);

    return pixelsToBoxes(scaledWidth, scaledHeight, maxBoxes);
}

/**
 * Konwertuje piksele do boxów z zachowaniem maksimum
 */
function pixelsToBoxes(
    pixelWidth: number,
    pixelHeight: number,
    maxBoxes: number
): { width: number; height: number } {
    const BOX_SIZE_PIXELS = 5;

    // Konwertuj piksele na boxy
    let boxWidth = Math.round(pixelWidth / BOX_SIZE_PIXELS);
    let boxHeight = Math.round(pixelHeight / BOX_SIZE_PIXELS);

    // Upewnij się że mamy co najmniej 1 box
    boxWidth = Math.max(1, boxWidth);
    boxHeight = Math.max(1, boxHeight);

    // Jeśli jakiś wymiar przekracza maksimum, skaluj proporcjonalnie
    if (boxWidth > maxBoxes || boxHeight > maxBoxes) {
        const scale = Math.min(maxBoxes / boxWidth, maxBoxes / boxHeight);
        boxWidth = Math.round(boxWidth * scale);
        boxHeight = Math.round(boxHeight * scale);
    }

    return {
        width: Math.max(1, boxWidth),
        height: Math.max(1, boxHeight),
    };
}

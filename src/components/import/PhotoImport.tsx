import { createContext, lazy, ReactNode, Suspense, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import showNotification, { NotificationTypes } from '../../func/showNotification';
import { getRecommendedCanvasSize } from '../../func/recommendCanvasSize';
import { scaleImage, compressImage, pixelsToBoard } from '../../canvas-func/ImageScaling';
import { useCanvas } from '../../context/CanvasContext';
import { useCatalogue } from '../../colors/catalogue';
import { applyPalette, PaletteOptions } from '../../colors/palette';
// only needed once a photo is picked
const ImportDialog = lazy(() => import('./ImportDialog'));

const validFileExtension = ['jpg', 'png', 'jpeg', 'bmp', 'webp'];
const validMime = ['image/jpeg', 'image/png', 'image/bmp', 'image/webp'];
// A pasted image can arrive without a file extension, so the MIME type counts too
const isImageFile = (f: File) => validMime.includes(f.type) || validFileExtension.includes(f.name.toLowerCase().split('.').at(-1)!);

type PhotoImportContextType = {
    /** Opens the file chooser. */
    pick: () => void;
    /** True while a file is being dragged over the window. */
    dragging: boolean;
};

const PhotoImportContext = createContext<PhotoImportContextType | null>(null);

export function usePhotoImport(): PhotoImportContextType {
    const ctx = useContext(PhotoImportContext);
    if (!ctx) throw new Error('usePhotoImport must be used within PhotoImportProvider');
    return ctx;
}

/**
 * Owns the file input, window-wide drop and paste handling and the size dialog, so any trigger
 * (sidebar dropzone, tablet rail button, phone sheet) just calls `pick()`.
 * The pipeline itself is unchanged: scaleImage → compressImage → pixelsToBoard → loadImage.
 */
export function PhotoImportProvider({ children }: { children: ReactNode }) {
    const { t } = useTranslation();
    const { state, actions } = useCanvas();
    const { boxesHeight, boxesWidth, lineWidth } = state;

    const catalogue = useCatalogue();
    // kept between imports: whoever limits colours once usually wants it for the next photo too
    const [palette, setPalette] = useState<PaletteOptions>({ snap: false, limit: false, maxColors: 30 });
    const inputRef = useRef<HTMLInputElement>(null);
    const [dragging, setDragging] = useState(false);
    const [open, setOpen] = useState(false);
    const [file, setFile] = useState<{ name: string; width: number; height: number } | null>(null);
    const [selected, setSelected] = useState({ width: boxesWidth, height: boxesHeight });
    const [recommended, setRecommended] = useState({ width: boxesWidth, height: boxesHeight });
    // The decoded image waiting for the size dialog; pixels are read only after confirming
    const pendingImage = useRef<HTMLImageElement | null>(null);

    const handleFile = useCallback((f: File, pasted = false) => {
        if (!isImageFile(f)) {
            showNotification({ message: t('dragDrop.incorrectFormat'), type: NotificationTypes.warning });
            return;
        }
        const url = URL.createObjectURL(f);
        const img = new Image();
        img.onload = () => {
            URL.revokeObjectURL(url);
            pendingImage.current = img;
            const rec = getRecommendedCanvasSize(img.width, img.height);
            setFile({ name: pasted ? t('import.pasted') : f.name, width: img.width, height: img.height });
            setRecommended(rec);
            setSelected(rec);
            setOpen(true);
        };
        img.onerror = () => {
            URL.revokeObjectURL(url);
            showNotification({ message: t('dragDrop.loadFailed'), type: NotificationTypes.warning });
        };
        img.src = url;
    }, [t]);

    // Dropping a file anywhere on the page imports it; without this the browser would navigate to the image.
    useEffect(() => {
        const hasFiles = (e: DragEvent) => e.dataTransfer?.types.includes('Files');
        const over = (e: DragEvent) => { if (hasFiles(e)) { e.preventDefault(); setDragging(true); } };
        const leave = (e: DragEvent) => { if (!e.relatedTarget) setDragging(false); };
        const drop = (e: DragEvent) => {
            if (!hasFiles(e)) return;
            e.preventDefault();
            setDragging(false);
            const f = e.dataTransfer?.files?.[0];
            if (f) handleFile(f);
        };
        window.addEventListener('dragover', over);
        window.addEventListener('dragleave', leave);
        window.addEventListener('drop', drop);
        return () => {
            window.removeEventListener('dragover', over);
            window.removeEventListener('dragleave', leave);
            window.removeEventListener('drop', drop);
        };
    }, [handleFile]);

    // Ctrl/Cmd+V anywhere imports an image from the clipboard; text fields keep their normal paste.
    useEffect(() => {
        const onPaste = (e: ClipboardEvent) => {
            const el = e.target instanceof HTMLElement ? e.target : null;
            if (el && (el.isContentEditable || el.closest('input, textarea, select'))) return;
            const files = Array.from(e.clipboardData?.files ?? []);
            if (!files.length) return;
            const f = files.find(isImageFile);
            if (!f) {
                showNotification({ message: t('dragDrop.incorrectFormat'), type: NotificationTypes.warning });
                return;
            }
            e.preventDefault();
            handleFile(f, true);
        };
        window.addEventListener('paste', onPaste);
        return () => window.removeEventListener('paste', onPaste);
    }, [handleFile, t]);

    const close = () => {
        setOpen(false);
        pendingImage.current = null;
    };

    const process = () => {
        const img = pendingImage.current;
        if (!img) return;

        // Temporary canvas, garbage-collected after this function
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
        ctx.drawImage(img, 0, 0);
        const { width, height } = selected;
        const pixels = applyPalette(compressImage(scaleImage(ctx.getImageData(0, 0, img.width, img.height), width * 5, height * 5), 16), palette, catalogue?.threads);

        actions.loadImage(pixelsToBoard(pixels, lineWidth), width, height);
        close();
        showNotification({ message: t('dragDrop.uploadSuccess'), type: NotificationTypes.success });
    };

    return (
        <PhotoImportContext.Provider value={{ pick: () => inputRef.current?.click(), dragging }}>
            <input
                ref={inputRef}
                type="file"
                className="visually-hidden"
                tabIndex={-1}
                aria-hidden="true"
                accept={validFileExtension.map(e => `.${e}`).join(',')}
                onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFile(f);
                    e.target.value = ''; // allow picking the same file again
                }}
            />
            {children}
            {file && (
                <Suspense fallback={null}>
                    <ImportDialog
                        open={open}
                        image={pendingImage.current}
                        file={file}
                        selected={selected}
                        recommended={recommended}
                        palette={palette}
                        onPalette={setPalette}
                        onChange={setSelected}
                        onCancel={close}
                        onConfirm={process}
                    />
                </Suspense>
            )}
        </PhotoImportContext.Provider>
    );
}

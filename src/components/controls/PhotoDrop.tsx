import { ImagePlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePhotoImport } from '../import/PhotoImport';
import { isMac, useLayout } from '../../hooks/useMedia';

/** What the photo section accepts, for its "i": the formats, privacy, and the paste shortcut (not on touch: no keyboard). */
export function PhotoInfo() {
    const { t } = useTranslation();
    const { touch } = useLayout();
    return (
        <>
            <p>{t('photo.formats')}</p>
            {!touch && <p>{t('photo.pasteHint', { shortcut: isMac ? '⌘V' : 'Ctrl+V' })}</p>}
        </>
    );
}

/** Sidebar dropzone. Dropping and pasting work window-wide (see PhotoImportProvider); this one just lights up and opens the chooser. */
export default function PhotoDrop() {
    const { t } = useTranslation();
    const { pick, dragging } = usePhotoImport();
    return (
        <button type="button" className={`dropzone ${dragging ? 'is-over' : ''}`} onClick={pick}>
            <ImagePlus size={18} strokeWidth={1.5} aria-hidden="true" />
            <span className="dropzone__title">{t('photo.drop')}</span>
        </button>
    );
}

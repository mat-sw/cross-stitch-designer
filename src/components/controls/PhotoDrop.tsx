import { ImagePlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePhotoImport } from '../import/PhotoImport';

/** Sidebar dropzone. Dropping works window-wide (see PhotoImportProvider); this one just lights up and opens the chooser. */
export default function PhotoDrop() {
    const { t } = useTranslation();
    const { pick, dragging } = usePhotoImport();
    return (
        <button type="button" className={`dropzone ${dragging ? 'is-over' : ''}`} onClick={pick}>
            <ImagePlus size={18} strokeWidth={1.5} aria-hidden="true" />
            <span className="dropzone__title">{t('photo.drop')}</span>
            <span className="dropzone__hint">{t('photo.formats')}</span>
        </button>
    );
}

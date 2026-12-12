import React from 'react';
import { Modal } from 'antd';
import { useTranslation } from 'react-i18next';

interface HelpModalProps {
    visible: boolean;
    onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ visible, onClose }) => {
    const { t } = useTranslation();

    const HelpContent = () => (
        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            <div style={{ marginBottom: '16px' }}>
                <h4 style={{ marginBottom: '8px', fontWeight: 'bold' }}>{t('help.gridSizing.title')}</h4>
                <p style={{ fontSize: '13px' }}>{t('help.gridSizing.description')}</p>
            </div>
            <div style={{ marginBottom: '16px' }}>
                <h4 style={{ marginBottom: '8px', fontWeight: 'bold' }}>{t('help.drawingMode.title')}</h4>
                <p style={{ fontSize: '13px' }}>{t('help.drawingMode.description')}</p>
            </div>
            <div style={{ marginBottom: '16px' }}>
                <h4 style={{ marginBottom: '8px', fontWeight: 'bold' }}>{t('help.clearCanvas.title')}</h4>
                <p style={{ fontSize: '13px' }}>{t('help.clearCanvas.description')}</p>
            </div>
            <div style={{ marginBottom: '16px' }}>
                <h4 style={{ marginBottom: '8px', fontWeight: 'bold' }}>{t('help.colorPicker.title')}</h4>
                <p style={{ fontSize: '13px' }}>{t('help.colorPicker.description')}</p>
            </div>
            <div style={{ marginBottom: '16px' }}>
                <h4 style={{ marginBottom: '8px', fontWeight: 'bold' }}>{t('help.lineWidth.title')}</h4>
                <p style={{ fontSize: '13px' }}>{t('help.lineWidth.description')}</p>
            </div>
            <div style={{ marginBottom: '16px' }}>
                <h4 style={{ marginBottom: '8px', fontWeight: 'bold' }}>{t('help.download.title')}</h4>
                <p style={{ fontSize: '13px' }}>{t('help.download.description')}</p>
            </div>
            <div style={{ marginBottom: '16px' }}>
                <h4 style={{ marginBottom: '8px', fontWeight: 'bold' }}>{t('help.theme.title')}</h4>
                <p style={{ fontSize: '13px' }}>{t('help.theme.description')}</p>
            </div>
            <div style={{ marginBottom: '16px' }}>
                <h4 style={{ marginBottom: '8px', fontWeight: 'bold' }}>{t('help.language.title')}</h4>
                <p style={{ fontSize: '13px' }}>{t('help.language.description')}</p>
            </div>
            <div style={{ marginBottom: '16px' }}>
                <h4 style={{ marginBottom: '8px', fontWeight: 'bold' }}>{t('help.dragDrop.title')}</h4>
                <p style={{ fontSize: '13px' }}>{t('help.dragDrop.description')}</p>
            </div>
            <div>
                <h4 style={{ marginBottom: '8px', fontWeight: 'bold' }}>{t('help.shortcuts.title')}</h4>
                <p style={{ fontSize: '13px' }}>{t('help.shortcuts.description')}</p>
                <ul style={{ fontSize: '13px', marginTop: '8px' }}>
                    <li><strong>Ctrl+Z / ⌘+Z:</strong> {t('help.shortcuts.undo')}</li>
                </ul>
            </div>
        </div>
    );

    return (
        <Modal
            title={t('help.title')}
            open={visible}
            onCancel={onClose}
            footer={null}
            width={600}
            style={{ maxHeight: '80vh' }}
        >
            <HelpContent />
        </Modal>
    );
};

// src/components/HeaderRefactored.tsx
import { useState } from 'react';
import { Select, message, Button, Input, Segmented, Popconfirm } from 'antd';
import { useTranslation } from 'react-i18next';
import { canvasFrontID, canvasBackID } from "../Exports";
import DecimalSlider from './DecimalSlider';
import { ThemeToggle } from './ThemeToggle';
import { HelpModal } from './HelpModal';
import { Brush, Eraser, Download, Trash2, HelpCircle } from 'lucide-react';
import '../styling/Header.scss';
import { Color, OrientationValues, SizeValues } from '../func/types';
import { useCanvas } from '../context/CanvasContext';

const isMobile = window.navigator.userAgent.indexOf('Mobile') >= 0;

export default function Header() {
    const { t, i18n } = useTranslation();
    const { state, actions } = useCanvas();
    const [helpModalVisible, setHelpModalVisible] = useState(false);
    
    const {
        lineWidth,
        boxesHeight,
        boxesWidth,
        size,
        preSizes,
        orientation,
        color,
        draw,
        mobileAction
    } = state;
    
    const {
        setLineWidth,
        setSizing,
        setColor,
        setDraw,
        setMobileAction,
        clearBoard
    } = actions;

    // Dynamicznie generuj opcje rozmiarów
    const sizeOptions = [
        { value: 'a4', label: t('sizes.a4') },
        { value: 'a5', label: t('sizes.a5') },
        { value: 'a6', label: t('sizes.a6') }
    ];

    const orientationOptions = [
        { value: 'portrait', label: t('sizes.portrait') },
        { value: 'landscape', label: t('sizes.landscape') }
    ];

    const languageOptions = [
        { 
            label: (
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '18px' }}>🇬🇧</span>
                    <span>English</span>
                </span>
            ), 
            value: 'en' 
        },
        { 
            label: (
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '18px' }}>🇵🇱</span>
                    <span>Polski</span>
                </span>
            ), 
            value: 'pl' 
        }
    ];

    function handleDownload() {
        const canvasB = document.getElementById(canvasBackID) as HTMLCanvasElement;
        const canvasF = document.getElementById(canvasFrontID) as HTMLCanvasElement;
        // Merge grid + crosses on a temporary canvas; drawing onto canvasB would bake erased crosses into the grid
        const out = document.createElement('canvas');
        out.width = canvasB.width;
        out.height = canvasB.height;
        const ctx = out.getContext('2d')!;
        ctx.drawImage(canvasB, 0, 0);
        ctx.drawImage(canvasF, 0, 0);
        out.toBlob(blob => {
            if (!blob) return;
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'Canvas.png';
            a.click();
            setTimeout(() => URL.revokeObjectURL(url));
        }, 'image/png');
    }

    function handleClearCanvas() {
        clearBoard();
        message.success(t('header.canvasCleared'));
    }

    return (
        <div className="section header" style={{ padding: '16px' }}>
            {/* 3x5 Grid Layout */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(5, 1fr)',
                gridTemplateRows: 'repeat(3, auto)',
                gap: '16px',
                alignItems: 'start'
            }}>
                {/* Row 1, Col 1-2: Grid Size Mode - Segmented */}
                <div style={{ gridColumn: '1 / 3', gridRow: '1' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '12px' }}>
                        {t('header.gridSizing')}
                    </label>
                    <Segmented
                        value={preSizes}
                        onChange={(value) => setSizing({ preSizes: value as boolean })}
                        options={[
                            { label: t('header.cm'), value: true },
                            { label: t('header.boxes'), value: false },
                        ]}
                        block
                    />
                </div>

                {/* Row 1, Col 3: Drawing Mode */}
                <div style={{ gridColumn: '3', gridRow: '1' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '12px' }}>
                        {t('header.drawingMode')}
                    </label>
                    <button
                        type="button"
                        className={`drawing-mode-toggle ${draw ? 'drawing-mode-toggle--draw' : 'drawing-mode-toggle--erase'}`}
                        role="switch"
                        aria-checked={draw}
                        aria-label={t(`header.${draw ? 'erase' : 'fill'}`)}
                        onClick={() => setDraw(!draw)}
                        title={t(`header.${draw ? 'erase' : 'fill'}`)}
                        style={{ width: '100%' }}
                    >
                        <span className="drawing-mode-toggle__icon drawing-mode-toggle__icon--brush" aria-hidden="true">
                            <Brush size={16} />
                        </span>
                        <span className="drawing-mode-toggle__icon drawing-mode-toggle__icon--eraser" aria-hidden="true">
                            <Eraser size={16} />
                        </span>
                        <span className="drawing-mode-toggle__thumb" aria-hidden="true" />
                        
                        {/* Paint dots for draw mode */}
                        <span className="drawing-mode-toggle__dot drawing-mode-toggle__dot--1" aria-hidden="true"></span>
                        <span className="drawing-mode-toggle__dot drawing-mode-toggle__dot--2" aria-hidden="true"></span>
                        <span className="drawing-mode-toggle__dot drawing-mode-toggle__dot--3" aria-hidden="true"></span>
                        <span className="drawing-mode-toggle__dot drawing-mode-toggle__dot--4" aria-hidden="true"></span>
                        <span className="drawing-mode-toggle__dot drawing-mode-toggle__dot--5" aria-hidden="true"></span>
                    </button>

                </div>
                {/* Clear Canvas Button with Popconfirm */}
                <Popconfirm
                    style={{ gridColumn: '3', gridRow: '2' }}
                    title={t('header.clearCanvasTitle') || 'Clear Canvas'}
                    description={t('header.confirmClearCanvas') || 'Are you sure you want to clear the entire canvas?'}
                    onConfirm={handleClearCanvas}
                    okText={t('header.yes') || 'Yes'}
                    cancelText={t('header.no') || 'No'}
                    icon={<Trash2 size={16} style={{ color: '#ff4d4f' }} />}
                >
                    <Button
                        className="clear-canvas-btn"
                        style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                            marginTop: '12px'
                        }}
                        danger
                    >
                        <Trash2 size={24} className="trash-icon" />
                        {t('header.clearCanvas') || 'Wyczyść'}
                    </Button>
                </Popconfirm>

                {/* Row 1, Col 4: Language */}
                <div style={{ gridColumn: '4', gridRow: '1' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '12px' }}>
                        {t('header.language')}
                    </label>
                    <Select
                        value={i18n.resolvedLanguage}
                        onChange={(value) => i18n.changeLanguage(value)}
                        options={languageOptions}
                        style={{ width: '100%' }}
                        optionLabelProp="label"
                    >
                        {languageOptions.map(option => (
                            <Select.Option key={option.value} value={option.value} label={
                                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ fontSize: '16px' }}>{option.value === 'en' ? '🇬🇧' : '🇵🇱'}</span>
                                    <span>{option.value === 'en' ? 'English' : 'Polski'}</span>
                                </span>
                            }>
                                {option.label}
                            </Select.Option>
                        ))}
                    </Select>
                </div>

                {/* Row 1, Col 5: Help Button */}
                <div style={{ gridColumn: '5', gridRow: '1' }}>
                    <Button
                        onClick={() => setHelpModalVisible(true)}
                        type="default"
                        style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                            marginTop: '28px'
                        }}
                    >
                        <HelpCircle size={16} />
                        {t('header.help')}
                    </Button>
                </div>

                {/* Row 2, Col 1-2: Grid Size Mode - Size/Orientation or Width/Height */}
                <div style={{ gridColumn: '1 / 3', gridRow: '2' }}>
                    {/* Predefined Sizes (A4, A5, A6) */}
                    <div style={{ display: preSizes ? 'grid' : 'none', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '11px', fontWeight: 'bold' }}>
                                {t('header.size')}
                            </label>
                            <Select
                                options={sizeOptions}
                                value={size}
                                onChange={(value) => setSizing({ size: value as SizeValues })}
                                style={{ width: '100%' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '11px', fontWeight: 'bold' }}>
                                {t('header.orientation')}
                            </label>
                            <Select
                                options={orientationOptions}
                                value={orientation}
                                onChange={(value) => setSizing({ orientation: value as OrientationValues })}
                                style={{ width: '100%' }}
                            />
                        </div>
                    </div>

                    {/* Custom Sizes (Width/Height) */}
                    <div style={{ display: preSizes ? 'none' : 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '11px', fontWeight: 'bold' }}>
                                {t('header.width')}
                            </label>
                            <DecimalSlider 
                                min={1} 
                                max={50} 
                                setVal={(boxesWidth) => setSizing({ boxesWidth })} 
                                step={1} 
                                value={boxesWidth} 
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '11px', fontWeight: 'bold' }}>
                                {t('header.height')}
                            </label>
                            <DecimalSlider 
                                min={1} 
                                max={50} 
                                setVal={(boxesHeight) => setSizing({ boxesHeight })} 
                                step={1} 
                                value={boxesHeight} 
                            />
                        </div>
                    </div>
                </div>

                {/* Row 2, Col 3: Drawing Mode (empty space for alignment) */}
                {/* <div style={{ gridColumn: '3', gridRow: '2' }}>
                </div> */}

                {/* Row 2, Col 4: Light/Dark Mode */}
                <div style={{ gridColumn: '4', gridRow: '2', margin: 'auto' }}>
                    <ThemeToggle />
                </div>

                {/* Row 2, Col 5: Download Button */}
                <div style={{ gridColumn: '5', gridRow: '2' }}>
                    <Button
                        onClick={() => handleDownload()}
                        type='primary'
                        className="download-btn"
                        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                    >
                        <Download size={16} />
                        {t('header.download')}
                    </Button>
                </div>

                {/* Row 3, Col 1-2: Color Picker */}
                <div style={{ gridColumn: '1', gridRow: '3' }}>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '11px', fontWeight: 'bold' }}>
                        {t('header.selectColor')}
                    </label>
                    <Input
                        type='color'
                        value={color}
                        onChange={(e) => setColor(e.target.value as Color)}
                        style={{ width: '100%', cursor: 'pointer' }}
                    />
                </div>

                {/* Row 3, Col 3-5: Line Width */}
                <div style={{ gridColumn: '2 / 4', gridRow: '3' }}>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '11px', fontWeight: 'bold' }}>
                        {t('header.lineWidth')}
                    </label>
                    <DecimalSlider 
                        min={0.5} 
                        max={5} 
                        setVal={setLineWidth} 
                        step={0.1} 
                        value={lineWidth} 
                    />
                </div>
            </div>

            {/* Mobile Controls */}
            {isMobile && (
                <>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                            {t('header.mobileAction')}:
                        </label>
                        <Segmented
                            value={mobileAction}
                            onChange={(value) => setMobileAction(value as boolean)}
                            options={[
                                { label: t('header.draw'), value: true },
                                { label: t('header.move'), value: false }
                            ]}
                            block
                        />
                    </div>
                </>
            )}

            {/* Help Modal */}
            <HelpModal visible={helpModalVisible} onClose={() => setHelpModalVisible(false)} />
        </div>
    );
}

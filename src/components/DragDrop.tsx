import React, { useState, useRef } from 'react';
import { Button, Modal, InputNumber, Row, Col } from 'antd';
import { useTranslation } from 'react-i18next';
import showNotification, {NotificationTypes} from '../func/showNotification.js';
import { getRecommendedCanvasSize } from '../func/recommendCanvasSize';
import '../styling/DragDrop.scss';
import { MyDragEvent } from '../func/types.js';
import { scaleImage, compressImage, pixelsToBoard } from '../canvas-func/ImageScaling';
import { useCanvas } from '../context/CanvasContext';

const validFileExtension = ['jpg', 'png', 'jpeg', 'bmp', 'webp'];
// Same limit as the boxes sliders in Header; each box is a 25 mm canvas square, so this caps canvas memory
const MAX_BOXES = 50;

export default function DragDropFile() {
    const { t } = useTranslation();
    const { state, actions } = useCanvas();
    const { boxesHeight, boxesWidth, lineWidth } = state;

    const inputRef = React.createRef<HTMLInputElement>();
    const [dragActive, setDragActive] = useState(false);
    const [isHovering, setIsHovering] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(null);
    const [selectedDimensions, setSelectedDimensions] = useState<{ width: number; height: number }>({ width: boxesWidth, height: boxesHeight });
    // The decoded image waiting for the size modal; pixels are read only after confirming
    const pendingImage = useRef<HTMLImageElement | null>(null);

    const handleDrag = function(e : Event) {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = function(e : MyDragEvent) {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files?.[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = function(e : React.ChangeEvent<HTMLInputElement>) {
        e.preventDefault();
        if (e.target.files?.[0]) {
            handleFile(e.target.files[0]);
        }
        e.target.value = ''; // allow picking the same file again
    };

    const onButtonClick = () => {
        inputRef.current!.click();
    };

    const handleFile = (file : File) => {
        if (!validFileExtension.includes(file.name.toLowerCase().split('.').at(-1)!)) {
            showNotification({message: t('dragDrop.incorrectFormat'), type: NotificationTypes.warning});
            return;
        }
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            URL.revokeObjectURL(url);
            pendingImage.current = img;
            setImageDimensions({ width: img.width, height: img.height });
            setSelectedDimensions(getRecommendedCanvasSize(img.width, img.height));
            setModalVisible(true);
        };
        img.onerror = () => {
            URL.revokeObjectURL(url);
            showNotification({message: t('dragDrop.loadFailed'), type: NotificationTypes.warning});
        };
        img.src = url;
    };

    const closeModal = () => {
        setModalVisible(false);
        pendingImage.current = null;
    };

    const handleImageProcessing = () => {
        const img = pendingImage.current;
        if (!img) return;

        // Temporary canvas, garbage-collected after this function
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
        ctx.drawImage(img, 0, 0);
        const { width, height } = selectedDimensions;
        const pixels = compressImage(scaleImage(ctx.getImageData(0, 0, img.width, img.height), width * 5, height * 5), 16);

        actions.loadImage(pixelsToBoard(pixels, lineWidth), width, height);
        closeModal();
        showNotification({message: t('dragDrop.uploadSuccess'), type: NotificationTypes.success});
    };

    return (
        <>
            <div 
                className="form-file-upload" 
                onDragEnter={(e) => {
                    handleDrag(e as unknown as Event);
                    setIsHovering(true);
                }} 
                onDragLeave={() => setIsHovering(false)}
                onSubmit={(e) => e.preventDefault()}
            >
                <input 
                    ref={inputRef} 
                    type="file" 
                    accept={validFileExtension.join(',')} 
                    id='input-image-upload' 
                    className="input-image-upload" 
                    onChange={handleChange} 
                />
                <label 
                    aria-controls={'input-image-upload'} 
                    htmlFor='input-image-upload' 
                    className={`label-file-upload ${dragActive ? 'drag-active' : ''} ${isHovering ? 'label-hover' : ''}`}
                >
                    <div>
                        <p>{t('dragDrop.dragHere')}</p>
                        <Button type='text' className="upload-button" onClick={onButtonClick} ><span className='upload'>{t('dragDrop.clickUpload')}</span></Button>
                    </div>
                </label>

                { dragActive && 
                    <div
                        className="drag-file-element" 
                        onDragEnter={(e) => handleDrag(e as unknown as Event)} 
                        onDragLeave={(e) => {
                            handleDrag(e as unknown as Event);
                            setIsHovering(false);
                        }} 
                        onDragOver={(e) => handleDrag(e as unknown as Event)} 
                        onDrop={(e) => {
                            handleDrop(e as unknown as MyDragEvent);
                            setIsHovering(false);
                        }} 
                    /> }
            </div>

            {/* Modal do wyboru rozmiaru obrazu */}
            <Modal
                title={t('dragDrop.imageModal.title')}
                open={modalVisible}
                onCancel={closeModal}
                onOk={handleImageProcessing}
                okText={t('dragDrop.imageModal.processButton')}
                cancelText={t('dragDrop.imageModal.cancelButton')}
            >
                <div style={{ padding: '20px 0' }}>
                    <p><strong>{t('dragDrop.imageModal.originalSize')}:</strong> {imageDimensions?.width} × {imageDimensions?.height} pixels</p>
                    
                    <div style={{ 
                        marginTop: '15px', 
                        padding: '12px', 
                        backgroundColor: 'rgba(8, 151, 156, 0.1)',
                        borderRadius: '6px',
                        border: '1px solid rgba(8, 151, 156, 0.2)'
                    }}>
                        <p style={{ margin: '0 0 8px 0', fontSize: '13px' }}>
                            <strong>✨ {t('dragDrop.imageModal.recommendedLabel')}:</strong>
                        </p>
                        <p style={{ margin: 0, fontSize: '13px', color: '#08979c' }}>
                            {selectedDimensions.width} × {selectedDimensions.height} {t('dragDrop.imageModal.recommendedBoxes')}
                        </p>
                    </div>
                    
                    <p style={{ marginTop: '20px', marginBottom: '10px' }}>
                        <strong>{t('dragDrop.imageModal.selectGridSize')}:</strong>
                    </p>
                    
                    <Row gutter={16} align="middle">
                        <Col span={12}>
                            <label>{t('dragDrop.imageModal.widthLabel')}:</label>
                            <InputNumber
                                min={1}
                                max={MAX_BOXES}
                                value={selectedDimensions.width}
                                onChange={(val) => setSelectedDimensions({ ...selectedDimensions, width: Math.min(val || selectedDimensions.width, MAX_BOXES) })}
                                style={{ width: '100%' }}
                            />
                        </Col>
                        <Col span={12}>
                            <label>{t('dragDrop.imageModal.heightLabel')}:</label>
                            <InputNumber
                                min={1}
                                max={MAX_BOXES}
                                value={selectedDimensions.height}
                                onChange={(val) => setSelectedDimensions({ ...selectedDimensions, height: Math.min(val || selectedDimensions.height, MAX_BOXES) })}
                                style={{ width: '100%' }}
                            />
                        </Col>
                    </Row>
                    
                    <p style={{ marginTop: '20px', fontSize: '12px', color: 'gray' }}>
                        💡 {t('dragDrop.imageModal.tip')}
                    </p>
                </div>
            </Modal>
        </>
        
    );
};

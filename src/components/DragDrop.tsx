import React, { useState, useRef } from 'react';
import { Button } from 'antd';
import showNotification, {NotificationTypes} from '../func/showNotification.js';
import '../styling/DragDrop.scss';
import { MyDragEvent, PixelType } from '../func/types.js';
import DrawImage from '../canvas-func/DrawImage.js';
import { Box, canvasFrontID, X } from '../Exports.js';

const validFileExtension = ['jpg', 'png', 'jpeg', 'bmp', 'webp'];

type DragDropArgstype = {
    board : X[]
    setBoard : React.Dispatch<React.SetStateAction<X[]>>
    history : X[] | Box[]
    setHistory : React.Dispatch<React.SetStateAction<X[] | Box[]>>
}

export default function DragDropFile({board, setBoard, history, setHistory} : Readonly<DragDropArgstype>) {

    const inputRef = React.createRef<HTMLInputElement>();
    const [dragActive, setDragActive] = useState(false);
    const fakeCanvasImage = useRef<HTMLCanvasElement>(null);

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
            // at least one file has been dropped so do something
            handleFile(e.dataTransfer.files[0]);
        }
    };
    
    const handleChange = function(e : React.ChangeEvent<HTMLInputElement>) {
        e.preventDefault();
        if (e.target.files?.[0]) {
            // at least one file has been selected so do something
            handleFile(Array.from(e.target.files)[0]);
        }
    };

    const onButtonClick = () => {
        inputRef.current!.click();
    };

    function scaleImage(pixels : PixelType[][], newWidth : number, newHeight : number) {
        // Oblicz współczynniki skalowania
        
        const [ height, width ] = [ pixels.length, pixels[0].length]
        console.log(width, height)

        const scaleX = width / newWidth;
        const scaleY = height / newHeight;
    
        // Inicjalizacja nowej tablicy pikseli
        const scaledPixels = Array.from({ length: newHeight }, () =>
            Array.from({ length: newWidth }, () => ({ r: 0, g: 0, b: 0, a: 0 }))
        );
    
        // Iteracja po nowych pikselach
        for (let y = 0; y < newHeight; y++) {
            for (let x = 0; x < newWidth; x++) {
                // Określenie granic bloku w oryginalnym obrazie
                const startX = Math.floor(x * scaleX);
                const endX = Math.min(Math.ceil((x + 1) * scaleX), width);
                const startY = Math.floor(y * scaleY);
                const endY = Math.min(Math.ceil((y + 1) * scaleY), height);
    
                // Agregacja pikseli w bloku
                let r = 0, g = 0, b = 0, a = 0, count = 0;
                for (let yy = startY; yy < endY; yy++) {
                    for (let xx = startX; xx < endX; xx++) {
                        const pixel = pixels[xx][yy];
                        if (pixel === undefined) {
                            console.log(xx, yy, pixel)
                            console.log(x, scaleX, startX, endX, y, scaleY, startY, endY)
                        }
                        r += pixel.r;
                        g += pixel.g;
                        b += pixel.b;
                        a += pixel.a;
                        count++;
                    }
                }
    
                // Oblicz średnią wartości dla piksela
                scaledPixels[x][y] = {
                    r: Math.round(r / count),
                    g: Math.round(g / count),
                    b: Math.round(b / count),
                    a: Math.round(a / count)
                };
            }
        }
    
        return scaledPixels;
    }

    function drawScaledImageOnCanvas(scaledPixels : PixelType[][], canvas : HTMLCanvasElement, ctx : CanvasRenderingContext2D) {
    
        const newHeight = scaledPixels.length;
        const newWidth = scaledPixels[0].length;
    
        // Ustaw wymiary canvas
        canvas.width = newWidth;
        canvas.height = newHeight;
    
        // Stwórz ImageData
        const imageData = ctx.createImageData(newWidth, newHeight);
        const data = imageData.data; // Jednowymiarowa tablica RGBA
    
        // Przełóż dane pikseli do ImageData
        let index = 0;
        for (let y = 0; y < newHeight; y++) {
            for (let x = 0; x < newWidth; x++) {
                const pixel = scaledPixels[y][x];
                data[index++] = pixel.r; // Red
                data[index++] = pixel.g; // Green
                data[index++] = pixel.b; // Blue
                data[index++] = pixel.a; // Alpha
            }
        }
    
        // Narysuj dane na canvas
        ctx.putImageData(imageData, 0, 0);
    }
    
    
    /**
     * Checks file extension.
     * 
     * Checks if there is correct number of files. Too much? -> drop them.
     * 
     * Creates ID for added file.
     * @param files_ list of files dropped or added onto 'drag & drop' area
     */
    const handleFile = async (file_ : File) => {
        if (!validFileExtension.includes(file_.name.toLowerCase().split('.').at(-1)!)) {
            showNotification({message: 'Incorrect file format. Only image files are accepted.' , type: NotificationTypes.warning});
            return false;
        }
        const img = new Image();
        img.onload = draw;
        img.onerror = failed;
        img.src = URL.createObjectURL(file_);

        function draw() {
            const canvas = fakeCanvasImage.current!;
            const [ width, height ] = [ img.width, img.height]
            const pixels : PixelType[][] = Array.from({ length: height }, () =>
                Array.from({ length: width }, () => ({ } as PixelType))
            );
            canvas.height = height
            canvas.width = width
            const ctx = canvas.getContext('2d', { willReadFrequently : true })!;
            ctx.drawImage(img, 0, 0);
            const imgData = ctx.getImageData(0, 0, width, height).data;
            for (let i = 0, col_counter = 0; i < imgData.length - 3; i += 4, col_counter++) {
                const obj = {
                    r: imgData[i],
                    g: imgData[i+1],
                    b: imgData[i+2],
                    a: imgData[i+3],
                }
                pixels[Math.floor(col_counter / width)][Math.floor(col_counter % width)] = obj
            }
            const new_pixels = scaleImage(pixels, 60, 80)
            // console.log(new_pixels)
            ctx.reset()
            const canvasFront = document.getElementById(canvasFrontID) as HTMLCanvasElement;
            const ctxFront = canvasFront.getContext('2d')!;
            DrawImage({ 
                pixels : new_pixels,
                lineWidth : 2,
                ctx: ctxFront,
                board,
                setBoard,
                history,
                setHistory,
            }) 

            /**
             * TODO
             * Poprawić historię ze zdjęciami
             * Rozmiary wyjściowe wybierane przez użytkownika
             * Lista wgranych zdjęć w trakcie sesji
             * Zmiana wyglądu menu
             * Zmiana działania menu
             *  - zmazywanie na mouse click z przyciskiem lub na right click (pisanie a left click)
             *  - rozmiarówka
             */


            // drawScaledImageOnCanvas(new_pixels, canvas, ctx)
            showNotification({message: `${file_.name} uploaded successfully`, type: NotificationTypes.success});
        }
        function failed() {
            showNotification({message: 'The provided file couldn\'t be loaded as an Image media' , type: NotificationTypes.warning});
            console.error("The provided file couldn't be loaded as an Image media");
        }
        
        return undefined;
    };

    return (
        <>
            <div className="form-file-upload" onDragEnter={(e) => handleDrag(e as unknown as Event)} onSubmit={(e) => e.preventDefault()}>
                <input 
                    ref={inputRef} 
                    type="file" 
                    accept={validFileExtension.join(',')} 
                    id='input-image-upload' 
                    className="input-image-upload" 
                    onChange={handleChange} 
                />
                <label aria-controls={'input-image-upload'} htmlFor='input-image-upload' className={dragActive ? "drag-active label-file-upload" : "label-file-upload" }>
                    <div>
                        <p>Drag and drop your image here or</p>
                        <Button type='text' className="upload-button" onClick={onButtonClick} ><span className='upload'>Click to upload</span></Button>
                    </div>
                </label>

                { dragActive && 
                    <div
                        className="drag-file-element" 
                        onDragEnter={(e) => handleDrag(e as unknown as Event)} 
                        onDragLeave={(e) => handleDrag(e as unknown as Event)} 
                        onDragOver={(e) => handleDrag(e as unknown as Event)} 
                        onDrop={(e) => handleDrop(e as unknown as MyDragEvent)} 
                    /> }
            </div>
            <canvas id='image-canvas' ref={fakeCanvasImage} />
        </>
        
    );
};

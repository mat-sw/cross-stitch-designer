export type RGB = `rgb(${number}, ${number}, ${number})`;
export type RGBA = `rgba(${number}, ${number}, ${number}, ${number})`;
export type HEX = `#${string}`;

export type Color = RGB | RGBA | HEX;

export type UnitsValues = 'mm' | 'inch'

export type OrientationValues = 'landscape' | 'portrait'

export type SizeValues = 'a4' | 'a5' | 'a6'

export type CanvasActionType = 'draw' | 'erase'

export interface MyDragEvent extends MouseEvent {
    dataTransfer: DataTransfer;
}

export type PixelType = {
    r : number,
    g : number,
    b : number,
    a : number
}

export type XArgType = {
    x: number,
    y: number,
    color: Color,
    lineWidth: number,
    type: CanvasActionType,
}
export type BoxArgType = {
    x : number,
    y: number,
    type: CanvasActionType,
}
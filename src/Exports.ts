import { BoxArgType, CanvasActionType, Color, XArgType } from "./func/types";

export const mmToPx = 3.7795275591;

export const canvasBackID = 'canvas-background';
export const canvasFrontID = 'canvas-drawable';

export const unit =  5 * mmToPx;

export class X {
    state: { x: number; y: number; color: Color; lineWidth: number; type: CanvasActionType; };
    constructor ({x, y, color, lineWidth, type} : XArgType) {
        this.state = {x: x, y: y, color: color, lineWidth: lineWidth, type: type}
    }
}
export class Box {
    state: { x: number; y: number; type: CanvasActionType; };
    constructor ({x, y, type} : BoxArgType) {
        this.state = {x: x, y: y, type: type}
    }
}

export const pageSizes = {
    a4 : {
        portrait : {
            inch : {
                width : 8.27,
                height : 11.69,
            },
            mm : {
                width : 210,
                height : 297,
            }
       },
        landscape : {
            inch : {
                height : 8.27,
                width : 11.69,
            },
            mm : {
                width : 297,
                height : 210,
            }
        },
    },
    a5 : {
        portrait : {
            inch : {
                width : 5.83,
                height : 8.27,
            },
            mm : {
                width : 148,
                height : 210,
            }
        },
        landscape : {
            inch : {
                height : 5.83,
                width : 8.27,
            },
            mm : {
                width : 210,
                height : 148,
            }
        },
    }, a6 : {
        portrait : {
            inch : {
                width : 4.13,
                height : 5.83,
            },
            mm : {
                width : 105,
                height : 148,
            }
        },
        landscape : {
            inch : {
                height : 4.13,
                width : 5.83,
            },
            mm : {
                width : 148,
                height : 105,
            }
        },
    }
};

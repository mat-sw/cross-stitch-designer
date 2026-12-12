import { CanvasActionType, Color, Fabric, XArgType } from "./func/types";

export const mmToPx = 3.7795275591;

export const canvasBackID = 'canvas-background';
export const canvasFrontID = 'canvas-drawable';

export const unit =  5 * mmToPx;

/** Fabric (aida) colours. The grid and the exported PNG use the same background. */
export const fabrics: Record<Fabric, { bg: string; dark: boolean }> = {
    white: { bg: '#ffffff', dark: false },
    ecru: { bg: '#fbf9f3', dark: false },
    black: { bg: '#23211f', dark: true },
};

/** Aida grid ink and opacities (hairlines, every 5th line, holes). Shared by the canvas and the vector export. */
export const aida = (dark: boolean) => ({
    ink: dark ? [255, 255, 255] : [96, 78, 52],
    minor: dark ? .07 : .10,
    major: dark ? .20 : .30,
    dot: dark ? .16 : .28,
});

/** Space the rulers take: numbers every 10 crosses along the left and the top, like a printed chart. */
export const RULER_LEFT = 24;
export const RULER_TOP = 20;

export class X {
    state: { x: number; y: number; color: Color; lineWidth: number; type: CanvasActionType; };
    constructor ({x, y, color, lineWidth, type} : XArgType) {
        this.state = {x: x, y: y, color: color, lineWidth: lineWidth, type: type}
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

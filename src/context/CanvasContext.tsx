// src/context/CanvasContext.tsx
import React, { createContext, useState, ReactNode } from 'react';
import { Color, Fabric, OrientationValues, SizeValues } from '../func/types';
import { X } from '../Exports';
import { toHex } from '../func/colors';

type Sizing = {
    preSizes: boolean;
    size: SizeValues;
    orientation: OrientationValues;
    boxesWidth: number;
    boxesHeight: number;
};

/** One undo step: the whole board plus the grid it was drawn on. */
export type Snapshot = Sizing & { board: X[] };

export interface CanvasState extends Sizing {
    color: Color;
    lineWidth: number;
    draw: boolean;
    /** Pipette tool: a click on a cross takes its colour. Any draw/erase choice switches it off. */
    picking: boolean;
    mobileAction: boolean;
    /** Aida colour: a view setting, not part of undo history. */
    fabric: Fabric;
    /** Ruler numbers on the canvas and in the PDF/SVG export: a view setting, not part of undo history. */
    numbers: boolean;
    board: X[];
    history: Snapshot[];
    /** Bumped whenever the board is replaced wholesale, so MyCanvas repaints everything. */
    redrawKey: number;
}

export interface CanvasActions {
    setColor: (color: Color) => void;
    setLineWidth: (width: number) => void;
    setDraw: (draw: boolean) => void;
    setPicking: (picking: boolean) => void;
    setMobileAction: (mobileAction: boolean) => void;
    setFabric: (fabric: Fabric) => void;
    setNumbers: (numbers: boolean) => void;
    /** Changes the grid and clears the board (undoable). */
    setSizing: (patch: Partial<Sizing>) => void;
    /** Single-cell edit; the caller paints the canvas itself (undoable). */
    applyBoard: (update: (board: X[]) => X[]) => void;
    /** Replaces the board with an imported image on a boxes grid (undoable). */
    loadImage: (board: X[], boxesWidth: number, boxesHeight: number) => void;
    /** Recolours every cross whose colour is a key of `map` (hex → hex) in one undo step. */
    recolor: (map: Map<string, string>) => void;
    clearBoard: () => void;
    undo: () => void;
}

interface CanvasContextType {
    state: CanvasState;
    actions: CanvasActions;
}

export const CanvasContext = createContext<CanvasContextType | null>(null);

const initialState: CanvasState = {
    size: 'a4',
    orientation: 'portrait',
    boxesHeight: 8,
    boxesWidth: 8,
    color: '#000000',
    lineWidth: 2,
    draw: true,
    picking: false,
    preSizes: true,
    mobileAction: true,
    fabric: 'ecru',
    numbers: true,
    board: [],
    history: [],
    redrawKey: 0,
};

const MAX_HISTORY_SIZE = 50;

// Snapshots share X objects with the live board, so a step costs one array of references.
function pushHistory(s: CanvasState): Snapshot[] {
    const { board, preSizes, size, orientation, boxesWidth, boxesHeight } = s;
    return [...s.history, { board, preSizes, size, orientation, boxesWidth, boxesHeight }].slice(-MAX_HISTORY_SIZE);
}

export function CanvasProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<CanvasState>(initialState);

    const actions: CanvasActions = {
        setColor: (color) => setState(prev => ({ ...prev, color })),
        setLineWidth: (lineWidth) => setState(prev => ({ ...prev, lineWidth })),
        setDraw: (draw) => setState(prev => ({ ...prev, draw, picking: false })),
        setPicking: (picking) => setState(prev => ({ ...prev, picking })),
        setMobileAction: (mobileAction) => setState(prev => ({ ...prev, mobileAction })),
        setFabric: (fabric) => setState(prev => ({ ...prev, fabric })),
        setNumbers: (numbers) => setState(prev => ({ ...prev, numbers })),
        setSizing: (patch) => setState(prev => {
            // picking what is already selected changes nothing, so it must not wipe the board or add an undo step
            if ((Object.keys(patch) as (keyof Sizing)[]).every(k => prev[k] === patch[k])) return prev;
            return {
                ...prev,
                ...patch,
                board: [],
                // always a step, even for an empty board: the grid size itself is what undo restores
                history: pushHistory(prev),
                redrawKey: prev.redrawKey + 1,
            };
        }),
        applyBoard: (update) => setState(prev => ({
            ...prev,
            board: update(prev.board),
            history: pushHistory(prev),
        })),
        loadImage: (board, boxesWidth, boxesHeight) => setState(prev => ({
            ...prev,
            board,
            preSizes: false,
            boxesWidth,
            boxesHeight,
            history: pushHistory(prev),
            redrawKey: prev.redrawKey + 1,
        })),
        recolor: (map) => setState(prev => {
            let changed = false;
            const board = prev.board.map(c => {
                const from = toHex(c.state.color);
                const to = map.get(from);
                if (!to || to === from) return c; // untouched crosses stay shared with the history snapshots
                changed = true;
                return new X({ ...c.state, color: to as Color });
            });
            return changed ? { ...prev, board, history: pushHistory(prev), redrawKey: prev.redrawKey + 1 } : prev;
        }),
        clearBoard: () => setState(prev => prev.board.length === 0 ? prev : ({
            ...prev,
            board: [],
            history: pushHistory(prev),
            redrawKey: prev.redrawKey + 1,
        })),
        undo: () => setState(prev => {
            const last = prev.history.at(-1);
            if (!last) return prev;
            return { ...prev, ...last, history: prev.history.slice(0, -1), redrawKey: prev.redrawKey + 1 };
        }),
    };

    return (
        <CanvasContext.Provider value={{ state, actions }}>
            {children}
        </CanvasContext.Provider>
    );
}

export function useCanvas(): CanvasContextType {
    const context = React.useContext(CanvasContext);
    if (!context) {
        throw new Error('useCanvas must be used within CanvasProvider');
    }
    return context;
}

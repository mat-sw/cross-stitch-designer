// src/context/CanvasContext.tsx
import React, { createContext, useState, ReactNode } from 'react';
import { Color, OrientationValues, SizeValues } from '../func/types';
import { X } from '../Exports';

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
    mobileAction: boolean;
    board: X[];
    history: Snapshot[];
    /** Bumped whenever the board is replaced wholesale, so MyCanvas repaints everything. */
    redrawKey: number;
}

export interface CanvasActions {
    setColor: (color: Color) => void;
    setLineWidth: (width: number) => void;
    setDraw: (draw: boolean) => void;
    setMobileAction: (mobileAction: boolean) => void;
    /** Changes the grid and clears the board (undoable). */
    setSizing: (patch: Partial<Sizing>) => void;
    /** Single-cell edit; the caller paints the canvas itself (undoable). */
    applyBoard: (update: (board: X[]) => X[]) => void;
    /** Replaces the board with an imported image on a boxes grid (undoable). */
    loadImage: (board: X[], boxesWidth: number, boxesHeight: number) => void;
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
    preSizes: true,
    mobileAction: true,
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
        setDraw: (draw) => setState(prev => ({ ...prev, draw })),
        setMobileAction: (mobileAction) => setState(prev => ({ ...prev, mobileAction })),
        setSizing: (patch) => setState(prev => ({
            ...prev,
            ...patch,
            board: [],
            // an empty board has nothing worth restoring
            history: prev.board.length ? pushHistory(prev) : prev.history,
            redrawKey: prev.redrawKey + 1,
        })),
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

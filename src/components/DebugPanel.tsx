import React from 'react';
import { useCanvas } from '../context/CanvasContext';
import { canvasBackID } from '../Exports';

export const DebugPanel: React.FC = () => {
    const { state } = useCanvas();
    const [memoryInfo, setMemoryInfo] = React.useState<any>(null);
    const [updateCount, setUpdateCount] = React.useState(0);

    React.useEffect(() => {
        const interval = setInterval(() => {
            if ((performance as any).memory) {
                const memory = (performance as any).memory;
                setMemoryInfo({
                    usedJSHeapSize: (memory.usedJSHeapSize / 1048576).toFixed(2),
                    totalJSHeapSize: (memory.totalJSHeapSize / 1048576).toFixed(2),
                    jsHeapSizeLimit: (memory.jsHeapSizeLimit / 1048576).toFixed(2),
                });
            }
            setUpdateCount(c => c + 1);
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div style={{
            position: 'fixed',
            bottom: 20,
            right: 20,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            color: '#00ff00',
            padding: '15px',
            borderRadius: '8px',
            fontSize: '11px',
            fontFamily: 'monospace',
            zIndex: 9999,
            maxWidth: '300px',
            boxShadow: '0 0 20px rgba(0, 255, 0, 0.3)',
            border: '1px solid #00ff00'
        }}>
            <div style={{ marginBottom: '10px', fontWeight: 'bold', fontSize: '12px' }}>
                🔍 DEBUG PANEL
            </div>
            
            <div style={{ marginBottom: '5px' }}>
                <strong>Board:</strong> {state.board.length} items
            </div>
            <div style={{ marginBottom: '5px' }}>
                <strong>Undo steps:</strong> {state.history.length}
            </div>
            <div style={{ marginBottom: '5px' }}>
                {/* front + back canvas, 4 bytes per pixel */}
                <strong>Canvases:</strong> {(() => {
                    const c = document.getElementById(canvasBackID) as HTMLCanvasElement | null;
                    return c ? `${c.width}×${c.height} px ≈ ${(2 * c.width * c.height * 4 / 1048576).toFixed(0)} MB` : '-';
                })()}
            </div>
            
            {memoryInfo && (
                <>
                    <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #00ff00' }}>
                        <div><strong>Memory Usage:</strong></div>
                        <div>Used: {memoryInfo.usedJSHeapSize} MB</div>
                        <div>Total: {memoryInfo.totalJSHeapSize} MB</div>
                        <div>Limit: {memoryInfo.jsHeapSizeLimit} MB</div>
                    </div>
                </>
            )}
            
            <div style={{ marginTop: '10px', fontSize: '10px', opacity: 0.7 }}>
                Updates: {updateCount}
            </div>

            <button 
                onClick={() => {
                    console.clear();
                    console.log('Board items:', state.board.length);
                    console.log('History items:', state.history.length);
                    console.log('Board:', state.board);
                    console.log('History:', state.history);
                }}
                style={{
                    marginTop: '10px',
                    backgroundColor: '#00ff00',
                    color: '#000',
                    border: 'none',
                    padding: '5px 10px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '10px',
                    fontWeight: 'bold'
                }}
            >
                Log State
            </button>
        </div>
    );
};

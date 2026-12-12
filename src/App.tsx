import { useEffect } from 'react';
import { Slide, ToastContainer } from 'react-toastify';

import '@fontsource/instrument-sans/latin-400.css';
import '@fontsource/instrument-sans/latin-ext-400.css';
import '@fontsource/instrument-sans/latin-500.css';
import '@fontsource/instrument-sans/latin-ext-500.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-ext-400.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import '@fontsource/jetbrains-mono/latin-ext-500.css';
import 'react-toastify/dist/ReactToastify.css';
import './styling/themes.scss';
import './styling/app.scss';
import './styling/controls.scss';
import './styling/import.scss';
import './styling/toast.scss';
import AppShell from './components/layout/AppShell';
import AntdTheme from './components/AntdTheme';
import { PhotoImportProvider } from './components/import/PhotoImport';
import { DebugPanel } from './components/DebugPanel';
import { CanvasProvider } from './context/CanvasContext';
import { ThemeProvider } from './context/ThemeContext';
import { useLayout } from './hooks/useMedia';
import { loadCatalogue } from './colors/catalogue';

function Toasts() {
    const { layout } = useLayout();
    return (
        <ToastContainer
            position="bottom-right"
            autoClose={5000}
            hideProgressBar
            newestOnTop
            closeOnClick
            pauseOnFocusLoss={false}
            pauseOnHover
            transition={Slide}
            className={`toasts toasts--${layout}`}
        />
    );
}

function App() {
    // thread names for the legend and the colour picker: a separate chunk, fetched after the first paint
    useEffect(() => { loadCatalogue(); }, []);
    return (
        <ThemeProvider>
            <AntdTheme>
                <CanvasProvider>
                    <PhotoImportProvider>
                        <AppShell />
                        <Toasts />
                        {import.meta.env.DEV && import.meta.env.VITE_DEBUG_PANEL && <DebugPanel />}
                    </PhotoImportProvider>
                </CanvasProvider>
            </AntdTheme>
        </ThemeProvider>
    )
}

export default App

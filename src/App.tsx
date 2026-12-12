import { Slide, ToastContainer } from 'react-toastify';

import './styling/App.scss';
import 'react-toastify/dist/ReactToastify.css';
import './styling/themes.scss';
import Header from './components/Header';
import MyCanvas from './components/MyCanvas';
import Footer from './components/Footer';
import DragDropFile from './components/DragDrop';
import { DebugPanel } from './components/DebugPanel';
import { CanvasProvider } from './context/CanvasContext';
import { ThemeProvider } from './context/ThemeContext';

function App() {
    return (
        <ThemeProvider>
            <CanvasProvider>
                <div className="App">
                    <ToastContainer 
                        position="top-right"
                        autoClose={5000}
                        hideProgressBar={false}
                        newestOnTop={false}
                        closeOnClick
                        rtl={false}
                        pauseOnFocusLoss={false}
                        draggable
                        pauseOnHover
                        theme="colored"
                        transition={Slide}
                    />
                    <section className='header-wrapper'>
                        <Header />
                        <DragDropFile />

                    </section>
                    <div className='main-content'>
                        <MyCanvas />
                    </div>
                    <Footer />
                    {import.meta.env.DEV && <DebugPanel />}
                </div>
            </CanvasProvider>
        </ThemeProvider>
    )
}

export default App

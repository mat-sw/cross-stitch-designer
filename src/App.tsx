import { useState } from 'react';
import Header from './components/Header';
import MyCanvas from './components/MyCanvas';
import Footer from './components/Footer';
import DragDropFile from './components/DragDrop';
import { Slide, ToastContainer } from 'react-toastify';

import './styling/App.scss';
import 'react-toastify/dist/ReactToastify.css';
import { Color, OrientationValues, SizeValues } from './func/types';
import { Box, X } from './Exports';

function App() {
    const [size, setSize] = useState<SizeValues>('a4');
    const [orientation, setOrientation] = useState<OrientationValues>('portrait');
    const [boxesHeight, setBoxesHeight] = useState<number>(8);
    const [boxesWidth, setBoxesWidth] = useState<number>(8);
    const [color, setColor] = useState<Color>('#000000');
    const [lineWidth, setLineWidth] = useState<number>(2);
    const [draw, setDraw] = useState<boolean>(true);
    const [preSizes, setPreSizes] = useState<boolean>(true);
    const [mobileAction, setMobileAction] = useState<boolean>(true);
    const [history, setHistory] = useState<X[] | Box[]>([]);
    const [board, setBoard] = useState<X[]>([]);

    return (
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
                <Header
                    setOrientation={setOrientation}
                    setSize={setSize}
                    color={color}
                    setColor={setColor}
                    setLineWidth={setLineWidth}
                    setBoxesHeight={setBoxesHeight}
                    setBoxesWidth={setBoxesWidth}
                    setDraw={setDraw}
                    setSizing={setPreSizes}
                    setMobileAction={setMobileAction}
                    orientation={orientation}
                    size={size}
                    lineWidth={lineWidth}
                    boxesHeight={boxesHeight}
                    boxesWidth={boxesWidth}
                    preSizes={preSizes}
                />
                <DragDropFile 
                    board={board} 
                    setBoard={setBoard} 
                    history={history} 
                    setHistory={setHistory}
                />

            </section>
            <div className='main-content'>
                <MyCanvas
                    orientation={orientation}
                    size={size}
                    color={color}
                    lineWidth={lineWidth}
                    draw={draw}
                    sizingType={preSizes}
                    height={boxesHeight}
                    width={boxesWidth}
                    mobileAction={mobileAction}
                    board={board} 
                    setBoard={setBoard} 
                    history={history} 
                    setHistory={setHistory}
                />
            </div>
            <Footer />
        </div>
    )
}

export default App

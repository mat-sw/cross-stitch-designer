import { useState } from 'react';
import Header from './components/Header';
import MyCanvas from './components/MyCanvas';
import Footer from './components/Footer';
import './styling/App.scss';

function App() {
    const [size, setSize] = useState('a4');
    const [orientation, setOrientation] = useState('portrait');
    const [boxesHeight, setBoxesHeight] = useState(8);
    const [boxesWidth, setBoxesWidth] = useState(8);
    const [color, setColor] = useState('#000000');
    const [lineWidth, setLineWidth] = useState(2);
    const [draw, setDraw] = useState(true);
    const [preSizes, setSizing] = useState(true);
    const [mobileAction, setMobileAction] = useState(true);

    return (
        <div className="App">
            <Header
            setOrientation={setOrientation}
            setSize={setSize}
            setColor={setColor}
            setLineWidth={setLineWidth}
            setBoxesHeight={setBoxesHeight}
            setBoxesWidth={setBoxesWidth}
            setDraw={setDraw}
            setSizing={setSizing}
            setMobileAction={setMobileAction}
            orientation={orientation}
            size={size}
            lineWidth={lineWidth}
            boxesHeight={boxesHeight}
            boxesWidth={boxesWidth}
            preSizes={preSizes}
            />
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
                />
            </div>
            <Footer />
        </div>
    )
}

export default App

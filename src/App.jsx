import { useState } from 'react';
import Header from './components/Header';
// import ControlPanel from './components/ControlPanel';
import MyCanvas from './components/MyCanvas';
import Footer from './components/Footer';
import './styling/App.css';

function App() {
    const [size, setSize] = useState('a4');
    const [orientation, setOrientation] = useState('portrait');
    const [color, setColor] = useState('#000000');
    const [lineWidth, setLineWidth] = useState(2);
    const [draw, setDraw] = useState(true);

    return (
        <div className="App">
            <Header
            setOrientation={setOrientation}
            setSize={setSize}
            setColor={setColor}
            setLineWidth={setLineWidth}
            setDraw={setDraw}
            orientation={orientation}
            size={size}
            lineWidth={lineWidth}
            />
            <div className='main-content'>
                <MyCanvas
                orientation={orientation}
                size={size}
                color={color}
                lineWidth={lineWidth}
                draw={draw}
                />
                {/* <ControlPanel setColor={setColor} setLineWidth={setLineWidth} setDraw={setDraw} lineWidth={lineWidth}/> */}
            </div>
            <Footer />
        </div>
    )
}

export default App

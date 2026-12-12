import { Space } from 'antd';
import { ShieldCheck } from 'lucide-react';


export default function Footer() {

    return (
        <div className="footer">
            <Space >
                Mateusz Świercz
                <ShieldCheck size={18} style={{margin: 'auto 0'}}/>
            </Space>            
        </div>
    )
}
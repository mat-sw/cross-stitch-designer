import { SafetyCertificateOutlined } from '@ant-design/icons';
import { Space } from 'antd';


export default function Footer() {

    return (
        <div className="footer">
            <Space>
                Mateusz Świercz
                <SafetyCertificateOutlined />
            </Space>            
        </div>
    )
}
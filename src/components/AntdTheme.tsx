import { ReactNode, useMemo } from 'react';
import { ConfigProvider } from 'antd';
import { useTheme } from '../context/ThemeContext';
import { buildAntdTheme } from '../styling/antdTheme';

/** Feeds the light/dark tokens to antd; the same values are CSS variables in themes.scss. */
export default function AntdTheme({ children }: { children: ReactNode }) {
    const { theme } = useTheme();
    const config = useMemo(() => buildAntdTheme(theme), [theme]);
    return <ConfigProvider theme={config}>{children}</ConfigProvider>;
}

import { Button, Popconfirm } from 'antd';
import { Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCanvas } from '../../context/CanvasContext';
import { useLayout, isMac } from '../../hooks/useMedia';
import showNotification, { NotificationTypes } from '../../func/showNotification';

/** "Wyczyść kanwę" in danger red, behind a confirmation. Clearing is one undo step. */
export default function ClearCanvas({ variant = 'inline' }: { variant?: 'inline' | 'rail' }) {
    const { t } = useTranslation();
    const { touch } = useLayout();
    const { state, actions } = useCanvas();
    const rail = variant === 'rail';

    return (
        <Popconfirm
            title={t('clear.title')}
            description={t(touch ? 'clear.confirmTouch' : 'clear.confirm', { shortcut: isMac ? '⌘Z' : 'Ctrl+Z' })}
            okText={t('clear.yes')}
            cancelText={t('clear.no')}
            okButtonProps={{ danger: true }}
            icon={<Trash2 size={16} strokeWidth={1.5} color="var(--danger)" style={{ marginTop: 2 }} />}
            placement={rail ? 'rightBottom' : 'topLeft'}
            disabled={state.board.length === 0}
            onConfirm={() => {
                actions.clearBoard();
                showNotification({ message: t('clear.done'), type: NotificationTypes.success });
            }}
        >
            <Button
                type="text"
                disabled={state.board.length === 0}
                className={rail ? 'rail rail--danger' : 'clearbtn'}
                icon={<Trash2 size={rail ? 18 : 16} strokeWidth={1.5} aria-hidden="true" />}
            >
                {rail ? t('clear.short') : t('clear.label')}
            </Button>
        </Popconfirm>
    );
}

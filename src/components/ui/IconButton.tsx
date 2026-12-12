import { forwardRef, ReactNode } from 'react';
import { Button, ButtonProps, Tooltip } from 'antd';

type Props = Omit<ButtonProps, 'icon' | 'type' | 'children'> & {
    /** Accessible name; also the tooltip. */
    label: string;
    icon: ReactNode;
    look?: 'ghost' | 'outline' | 'linen';
    /** Pass `false` when the button is itself a Popover trigger (it must receive the ref). */
    tooltip?: ReactNode | false;
};

/** Square icon-only button: 32 px on desktop, 44 px on touch layouts (see --hit in app.scss). */
const IconButton = forwardRef<HTMLButtonElement, Props>(function IconButton(
    { label, icon, look = 'ghost', tooltip, className, ...rest }, ref,
) {
    const button = (
        <Button
            {...rest}
            ref={ref}
            type={look === 'linen' ? 'primary' : look === 'outline' ? 'default' : 'text'}
            className={`iconbtn ${className ?? ''}`}
            icon={icon}
            aria-label={label}
        />
    );
    return tooltip === false ? button : <Tooltip title={tooltip ?? label} mouseEnterDelay={0.4}>{button}</Tooltip>;
});

export default IconButton;

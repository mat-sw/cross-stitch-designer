import { toast } from 'react-toastify';

type ArgsType = {
    message : string,
    type : string,
}

export default function showNotification({message, type} : ArgsType) {
    switch (type) {
        case 'info':
            toast.info(message);
            break;
        case 'error':
            toast.error(message);
            break;
        case 'default':
            toast(message);
            break;
        case 'success':
            toast.success(message);
            break;
        case 'warning':
            toast.warning(message);
            break;
        default:
            toast(message);
            break;
    }
}

export const NotificationTypes = {
    success: 'success',
    warning: 'warning',
    error: 'error',
    info: 'info',
    default: 'default'
};
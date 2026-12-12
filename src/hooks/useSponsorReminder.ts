import { createElement } from 'react';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import { decide, loadState, optOut, saveState } from '../sponsor/reminder';
import SponsorToast from '../sponsor/SponsorToast';

/**
 * `afterDownload()` counts a download and sometimes shows the sponsor toast (rules in sponsor/reminder.ts).
 * State is one localStorage key; if storage is unavailable the reminder just never shows. Nothing is sent anywhere.
 */
export function useSponsorReminder() {
    const { t } = useTranslation();

    const afterDownload = () => {
        const prev = loadState();
        if (!prev) return;
        const texts = t('sponsor.texts', { returnObjects: true }) as string[];
        const { next, textIndex } = decide(prev, Date.now(), texts.length);
        if (!saveState(next) || textIndex === null) return;

        toast(
            ({ closeToast }) => createElement(SponsorToast, {
                text: texts[textIndex],
                labels: { sponsor: t('sponsor.button'), optOut: t('sponsor.optOut'), close: t('sponsor.close') },
                closeToast,
                onOptOut: optOut,
            }),
            {
                toastId: 'sponsor',
                autoClose: false, // SponsorToast runs its own timer so it can pause on focus too
                closeButton: false,
                closeOnClick: false,
                draggable: false,
                hideProgressBar: true,
                icon: false,
                role: 'status',
                className: 'sponsor-toast',
            },
        );
    };

    return { afterDownload };
}

import Toast from 'react-native-toast-message';

type ToastPosition = 'top' | 'bottom';

const DEFAULT_TIME = 2000;

export const showSuccess = (
    title: string,
    message?: string,
    position: ToastPosition = 'bottom'
) => {
    Toast.show({
        type: 'success',
        text1: title,
        text2: message,
        position,
        visibilityTime: DEFAULT_TIME,
    });
};

export const showError = (
    title: string,
    message?: string,
    position: ToastPosition = 'bottom'
) => {
    Toast.show({
        type: 'error',
        text1: title,
        text2: message,
        position,
        visibilityTime: DEFAULT_TIME + 1000,
    });
};

export const showInfo = (
    title: string,
    message?: string,
    position: ToastPosition = 'bottom'
) => {
    Toast.show({
        type: 'info',
        text1: title,
        text2: message,
        position,
        visibilityTime: DEFAULT_TIME,
    });
};

export const hideToast = () => {
    Toast.hide();
};

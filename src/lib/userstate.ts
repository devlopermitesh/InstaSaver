import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import { mmkvStorage } from "./storage"

export type User = {
    UserId: string,
    email: string;
    password: string;
    cookies: {
        [key: string]: string
    }[],

};

interface useAccountProps {
    user: User | null;
    firstVisit: boolean;
    visited: () => void;
}

const useAccount = create<useAccountProps>()(
    persist(
        (set, get) => ({
            user: null,
            theme: 'Light',
            NotificationOn: true,
            firstVisit: true,

            updateProfile: (data: User) => {
                set(state => ({
                    user: { ...state.user, ...data },
                }));
            },


            visited: () => {
                set(() => ({
                    firstVisit: false,
                }));
            },


        }),
        {
            name: 'account-store', // Key in MMKV
            storage: createJSONStorage(() => mmkvStorage),
        },
    ),
);

// Export both the hook and the store API
export const accountStore = useAccount;
export default useAccount;
import { create } from "zustand";

interface UIData {
    // Gameplay settings
    firstLoad: boolean;

    // Temporary gameplay atributes
    currentMusic: [string, boolean]; // [URL, loop(?)]

    // Modals & Panels
    showLevelUpModal: boolean;
    showLog: boolean;
    showBestiary: boolean;
}

export type UIStore = {
    data: UIData;
    setData: (data: Partial<UIData>) => void;
}

export const useUIStore = create<UIStore>((set, get) => ({
    data: {
        firstLoad: false,
        currentMusic: ["/assets/sounds/musics/the_music.ogg", true],
        showLevelUpModal: false,
        showLog: false,
        showBestiary: false,
    },
    setData: (data) => set((state) => ({
        data: { ...state.data, ...data }
    }))
}))

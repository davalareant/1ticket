import React, { createContext, useContext, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const SceneContext = createContext({
    scene: 'ground',
    setScene: () => {},
});

export function SceneProvider({ children }) {
    const location = useLocation();
    const [scene, setScene] = useState('ground');

    useEffect(() => {
        const path = location.pathname;
        let currentScene = 'ground';

        if (path === '/' || path === '/cari' || path === '/masuk' || path === '/daftar') {
            currentScene = 'climb';
        } else if (path.startsWith('/tiket/')) {
            currentScene = 'cruise';
        } else if (path.startsWith('/admin')) {
            currentScene = 'admin';
        } else {
            currentScene = 'ground';
        }

        setScene(currentScene);
        document.body.setAttribute('data-scene', currentScene);
    }, [location.pathname]);

    return (
        <SceneContext.Provider value={{ scene, setScene }}>
            {children}
        </SceneContext.Provider>
    );
}

export const useScene = () => useContext(SceneContext);


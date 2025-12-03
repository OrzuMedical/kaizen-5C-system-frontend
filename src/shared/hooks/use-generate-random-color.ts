// shared/hooks/use-generate-random-color.ts (Примерная реализация)

import { useMantineTheme } from '@mantine/core';
import { useState } from 'react';

type MantineColor = string; 

export const useGenerateRandomColor = () => {
    const theme = useMantineTheme();
    const colorKeys = Object.keys(theme.colors).filter(key => key !== 'dark' && key !== 'white' && key !== 'black' && key !== 'primary');

    const [groupColors, setGroupColors] = useState<Record<string, MantineColor>>({});

    const getRandomColorKey = (): MantineColor => {
        const randomIndex = Math.floor(Math.random() * colorKeys.length);
        return colorKeys[randomIndex];
    };

    // Возвращает объект с цветом Mantine (например, 'blue')
    const getGroupColor = (groupName: string): MantineColor => {
        if (groupColors[groupName]) {
            return groupColors[groupName];
        }
        
        const newColor = getRandomColorKey();
        setGroupColors(prev => ({ ...prev, [groupName]: newColor }));
        return newColor;
    };

    return getGroupColor;
};
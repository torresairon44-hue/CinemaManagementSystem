import { createContext } from 'react';

export const SidebarContext = createContext<{ isSidebarOpen: boolean }>({ isSidebarOpen: true }); 
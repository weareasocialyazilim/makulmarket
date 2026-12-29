import type { ReactNode } from 'react';

const icon = (paths: ReactNode, weight = 1.9) =>
  function Icon({ size = 24 }: { size?: number }) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths}</svg>
    );
  };

export const HomeIcon = icon(<path d="M4 11.2 12 4.5l8 6.700V19a1.500 1.500 0 0 1-1.500 1.500H15v-6H9v6H5.500A1.500 1.500 0 0 1 4 19z" />);
export const BowlIcon = icon(<path d="M3.500 11.500h17a8.500 8.500 0 0 1-5 7.750V20.500h-7v-1.250a8.500 8.500 0 0 1-5-7.750zM9 8.500c-1-1.500 1-2.500 0-4M14 8.500c-1-1.500 1-2.500 0-4" />);
export const CalendarIcon = icon(<><rect x="4" y="5.500" width="16" height="15" rx="3.500" /><path d="M4 10.500h16M8.500 3.500v4M15.500 3.500v4" /></>);
export const SearchIcon = icon(<><circle cx="10.500" cy="10.500" r="6.500" /><path d="m15.500 15.500 5 5" /></>);
export const BasketIcon = icon(<path d="M3.500 9.500h17l-1.500 9a2 2 0 0 1-2 1.700H7a2 2 0 0 1-2-1.700zM8 9.500l3-5.500M16 9.500 13 4" />);
export const PersonIcon = icon(<><circle cx="12" cy="8" r="4" /><path d="M4.500 20.500c.8-4 3.700-5.800 7.500-5.800s6.700 1.800 7.500 5.800" /></>);
export const MicIcon = icon(<><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3" /></>);
export const UpIcon = icon(<path d="M12 19V5M6 11l6-6 6 6" />, 2.3);
export const BackIcon = icon(<path d="m15 5-7 7 7 7" />, 2.2);
export const CheckIcon = icon(<path d="m5 12.500 4.500 4.500L19 7.500" />, 2.8);
export const SwapIcon = icon(<path d="M4 8.500h14l-3.500-3.500M20 15.500H6l3.500 3.500" />, 2);
export const PlusIcon = icon(<path d="M12 5v14M5 12h14" />, 2.2);

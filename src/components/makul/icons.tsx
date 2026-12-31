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
export const PinIcon = icon(<><path d="M12 21c4.500-4.800 6.800-8.300 6.800-11.200a6.800 6.800 0 1 0-13.600 0C5.200 12.700 7.500 16.200 12 21z" /><circle cx="12" cy="9.800" r="2.400" /></>);
export const MicIcon = icon(<><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3" /></>);
export const CameraIcon = icon(<><path d="M4 8.500h3.500L9 6h6l1.500 2.500H20a1.500 1.500 0 0 1 1.500 1.500v8.500A1.500 1.500 0 0 1 20 20H4a1.500 1.500 0 0 1-1.500-1.500V10A1.500 1.500 0 0 1 4 8.500z" /><circle cx="12" cy="13.800" r="3.300" /></>);
export const UpIcon = icon(<path d="M12 19V5M6 11l6-6 6 6" />, 2.3);
export const BackIcon = icon(<path d="m15 5-7 7 7 7" />, 2.2);
export const CheckIcon = icon(<path d="m5 12.500 4.500 4.500L19 7.500" />, 2.8);
export const SwapIcon = icon(<path d="M4 8.500h14l-3.500-3.500M20 15.500H6l3.500 3.500" />, 2);
export const TrashIcon = icon(<path d="M4.5 7h15M9.500 7V4.500h5V7M6.500 7l.8 11.700a1.800 1.800 0 0 0 1.800 1.700h5.800a1.800 1.800 0 0 0 1.800-1.700L17.500 7M10 11v5.500M14 11v5.500" />);
export const PlusIcon = icon(<path d="M12 5v14M5 12h14" />, 2.2);

export const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.080 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.650-.389-3.917z" />
    <path fill="#FF3D00" d="m6.306 14.691 6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
    <path fill="#4CAF50" d="M24 44c5.166 0 9.860-1.977 13.409-5.192l-6.190-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
    <path fill="#1976D2" d="M43.611 20.083H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.190 5.238C44.592 35.631 48 29.692 48 24c0-1.341-.138-2.650-.389-3.917z" />
  </svg>
);

/** Fotoğrafı olmayan ürünün yerinde reyonunun simgesi durur */
export const CategoryIcons = {
  sebze: icon(<path d="M12 8c-1.500-1.500-3.500-2-5-1.300C4.500 8 4 11 5 14.500S8 20.500 10 20.500c.8 0 1.200-.4 2-.4s1.200.4 2 .4c2 0 4-2.500 5-6s.5-6.500-2-7.800C15.500 6 13.500 6.500 12 8zM12 8c0-2 .8-3.800 2.500-4.500" />, 1.5),
  et: icon(<><path d="M5 9c1-4 6-5.500 10-4s6 5.500 4.500 9-6 3-8 4.500-5 1.500-6-1S4.200 12 5 9z" /><circle cx="14.500" cy="9.500" r="2" /></>, 1.5),
  sut: icon(<path d="M9 3.500h6M9.500 3.500v3L7 10.500v9a1.500 1.500 0 0 0 1.500 1.500h7a1.500 1.500 0 0 0 1.500-1.500v-9l-2.500-4v-3M7 13.500h10" />, 1.5),
  bakliyat: icon(<path d="M8 4h8l-1 3c2.500 2 4 5 4 8.500 0 3-2 5-5 5h-4c-3 0-5-2-5-5C5 12 6.500 9 9 7zM9 7h6" />, 1.5),
  temel: icon(<path d="M7 7.500h10V19a1.500 1.500 0 0 1-1.500 1.500h-7A1.500 1.500 0 0 1 7 19zM6.500 4h11v3.500h-11zM7 11.500h10M7 16.500h10" />, 1.5),
  atistirmalik: icon(<><circle cx="12" cy="12" r="8.500" /><path d="M9 9.500v.1M14.500 9v.1M11.500 13v.1M15.500 14v.1M9 15.500v.1" /></>, 1.5),
  icecek: icon(<path d="M6 8h12l-1.300 12.500H7.300zM12 8l1.500-5H17M6.500 12.500h11" />, 1.5),
  donuk: icon(<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500" />, 1.5),
  ev: icon(<path d="M9 9.500h6l2 3.500v6a1.500 1.500 0 0 1-1.500 1.500h-7A1.500 1.500 0 0 1 7 19v-6zM10 9.500V6h4v3.500M10 6V3.500h6.500L18 6" />, 1.5),
  kisisel: icon(<path d="M7 11h10v8a1.500 1.500 0 0 1-1.500 1.500h-7A1.500 1.500 0 0 1 7 19zM10 11V8h4v3M12 8V4.500M12 4.500H7.500V6" />, 1.5),
  bebek: icon(<path d="M8 10h8v9a1.500 1.500 0 0 1-1.500 1.500h-5A1.500 1.500 0 0 1 8 19zM9 10c0-2 1-2.500 2-3.500 0-3 2-3 2 0 1 1 2 1.500 2 3.500M8 14h3M8 17h3" />, 1.5),
  evcil: icon(<><path d="M8 17c0-2.500 2-4.500 4-4.500s4 2 4 4.500-2 3-4 3-4-.5-4-3z" /><path d="M6 11.500v.1M9.500 7v.1M14.500 7v.1M18 11.500v.1" strokeWidth="3.500" /></>, 1.5),
};

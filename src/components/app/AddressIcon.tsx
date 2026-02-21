import { Home, Briefcase, MapPin } from 'lucide-react';
import type { UserAddress } from '@/lib/types';

export const AddressIcon = ({ icon, className }: { icon: UserAddress['icon'], className?: string }) => {
  switch (icon) {
    case 'Home': return <Home className={className} />;
    case 'Briefcase': return <Briefcase className={className} />;
    default: return <MapPin className={className} />;
  }
};

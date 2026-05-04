// Custom hook for public delivery services info

import { useQuery } from '@tanstack/react-query';
import { deliveryApi } from '../api/delivery.api';

export function useServices() {
  return useQuery({
    queryKey: ['services'],
    queryFn: () => deliveryApi.getServices(),
  });
}

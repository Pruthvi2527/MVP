import { useQuery } from '@tanstack/react-query'
import { doctorService } from '@/services'

export function useDoctors() {
  return useQuery({
    queryKey: ['doctors-list'],
    queryFn: () => doctorService.getAll(),
  })
}

export function useDoctor(id: string | undefined) {
  return useQuery({
    queryKey: ['doctor', id],
    queryFn: () => doctorService.getById(id!),
    enabled: !!id,
  })
}

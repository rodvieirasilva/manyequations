import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createEquation,
  deleteEquation,
  getEquationById,
  listEquations,
  updateEquation,
} from '@/lib/equations';
import type { EquationInput } from '@/types/equation';

const equationKeys = {
  all: ['equations'] as const,
  detail: (id: string) => ['equations', id] as const,
};

export function useEquationsList() {
  return useQuery({
    queryKey: equationKeys.all,
    queryFn: listEquations,
    staleTime: 5 * 60 * 1000,
  });
}

export function useEquation(id: string) {
  return useQuery({
    queryKey: equationKeys.detail(id),
    queryFn: () => getEquationById(id),
    enabled: Boolean(id),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateEquation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ input, customId }: { input: EquationInput; customId?: string }) =>
      createEquation(input, customId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: equationKeys.all });
    },
  });
}

export function useUpdateEquation(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: EquationInput) => updateEquation(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: equationKeys.all });
      void queryClient.invalidateQueries({ queryKey: equationKeys.detail(id) });
    },
  });
}

export function useDeleteEquation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteEquation(id),
    onSuccess: (_data, id) => {
      void queryClient.invalidateQueries({ queryKey: equationKeys.all });
      void queryClient.removeQueries({ queryKey: equationKeys.detail(id) });
    },
  });
}

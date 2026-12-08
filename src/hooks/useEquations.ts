import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createEquation,
  deleteEquation,
  getEquationById,
  listEquations,
  toggleEquationLike,
  updateEquation,
} from '@/lib/equations';
import type { Equation, EquationInput } from '@/types/equation';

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

function applyLikeToggle(eq: Equation, uid: string, currentlyLiked: boolean): Equation {
  const current = eq.likedBy ?? [];
  const next = currentlyLiked
    ? current.filter((u) => u !== uid)
    : Array.from(new Set([...current, uid]));
  return { ...eq, likedBy: next.length > 0 ? next : undefined };
}

export function useToggleEquationLike() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      uid,
      currentlyLiked,
    }: {
      id: string;
      uid: string;
      currentlyLiked: boolean;
    }) => toggleEquationLike(id, uid, currentlyLiked),
    onMutate: async ({ id, uid, currentlyLiked }) => {
      await queryClient.cancelQueries({ queryKey: equationKeys.all });
      await queryClient.cancelQueries({ queryKey: equationKeys.detail(id) });
      const prevList = queryClient.getQueryData<Equation[]>(equationKeys.all);
      const prevDetail = queryClient.getQueryData<Equation | null>(equationKeys.detail(id));

      if (prevList) {
        queryClient.setQueryData<Equation[]>(
          equationKeys.all,
          prevList.map((eq) => (eq.id === id ? applyLikeToggle(eq, uid, currentlyLiked) : eq)),
        );
      }
      if (prevDetail) {
        queryClient.setQueryData<Equation>(
          equationKeys.detail(id),
          applyLikeToggle(prevDetail, uid, currentlyLiked),
        );
      }
      return { prevList, prevDetail };
    },
    onError: (_err, { id }, context) => {
      if (context?.prevList) {
        queryClient.setQueryData(equationKeys.all, context.prevList);
      }
      if (context?.prevDetail !== undefined) {
        queryClient.setQueryData(equationKeys.detail(id), context.prevDetail);
      }
    },
    onSettled: (_data, _err, { id }) => {
      void queryClient.invalidateQueries({ queryKey: equationKeys.all });
      void queryClient.invalidateQueries({ queryKey: equationKeys.detail(id) });
    },
  });
}

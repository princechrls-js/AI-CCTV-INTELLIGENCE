import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/src/lib/api-client';
import { Camera, CameraFormData } from '@/src/types/camera';
import { toast } from 'sonner';

export function useCameras() {
  return useQuery<Camera[]>({
    queryKey: ['cameras'],
    queryFn: async () => {
      const { data } = await apiClient.get('/cameras');
      return data;
    },
  });
}

export function useCameraMutations() {
  const queryClient = useQueryClient();

  const addCamera = useMutation({
    mutationFn: (newCamera: CameraFormData) => apiClient.post('/cameras', newCamera),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cameras'] });
      toast.success('Camera added successfully');
    },
  });

  const updateCamera = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<CameraFormData> }) => 
      apiClient.put(`/cameras/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cameras'] });
      toast.success('Camera updated');
    },
  });

  const deleteCamera = useMutation({
    mutationFn: (id: number) => apiClient.delete(`/cameras/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cameras'] });
      toast.success('Camera purged');
    },
  });

  const startCamera = useMutation({
    mutationFn: (id: number) => apiClient.post(`/cameras/${id}/start`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cameras'] });
      toast.info('Camera worker started');
    },
  });

  const stopCamera = useMutation({
    mutationFn: (id: number) => apiClient.post(`/cameras/${id}/stop`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cameras'] });
      toast.warning('Camera worker stopped');
    },
  });

  return { addCamera, updateCamera, deleteCamera, startCamera, stopCamera };
}

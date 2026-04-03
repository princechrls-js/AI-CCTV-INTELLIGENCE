export interface Camera {
  id: number;
  name: string;
  location: string;
  rtsp_url: string;
  status: 'running' | 'stopped' | 'failed';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CameraFormData {
  name: string;
  location: string;
  rtsp_url: string;
}

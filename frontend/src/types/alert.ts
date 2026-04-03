export type AlertSeverity = 'critical' | 'high' | 'medium' | 'low';
export type AlertType = 'fire' | 'smoke' | 'intrusion' | 'line_crossing' | 'crowd';

export interface Alert {
  id: number;
  camera_id: number;
  event_type: AlertType;
  message: string;
  severity: AlertSeverity;
  confidence: number;
  snapshot_path: string;
  whatsapp_status: 'sent' | 'failed' | 'skipped' | 'partially_failed';
  whatsapp_message_id?: string;
  created_at: string;
}

import React from 'react';
import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonBadge,
  IonButton,
  IonIcon,
  IonText
} from '@ionic/react';
import {
  checkmarkCircleOutline,
  closeCircleOutline,
  cubeOutline,
  navigateOutline,
  speedometerOutline,
  timeOutline
} from 'ionicons/icons';
import { WarehousePackage, PackageStatus } from '../models/package.model';

interface PackageCardProps {
  pkg: WarehousePackage;
  onStatusChange: (payload: { id: string; newStatus: PackageStatus }) => void;
  onDelete?: (id: string) => void;
}

export const PackageCard: React.FC<PackageCardProps> = ({
  pkg,
  onStatusChange,
  onDelete
}) => {
  // Clases y colores accesibles según prioridad (WCAG 2.1 AA)
  const getPriorityBadgeColor = (priority: WarehousePackage['priority']) => {
    switch (priority) {
      case 'CRITICAL':
        return 'danger';
      case 'STANDARD':
        return 'primary';
      case 'LOW':
        return 'medium';
      default:
        return 'medium';
    }
  };

  // Clases y colores accesibles según estado operativo
  const getStatusBadgeColor = (status: PackageStatus) => {
    switch (status) {
      case 'INSPECTED':
        return 'success';
      case 'REJECTED':
        return 'danger';
      case 'IN_TRANSIT':
      default:
        return 'warning';
    }
  };

  const getStatusLabel = (status: PackageStatus) => {
    switch (status) {
      case 'INSPECTED':
        return 'Inspeccionado';
      case 'REJECTED':
        return 'Rechazado';
      case 'IN_TRANSIT':
      default:
        return 'En Tránsito';
    }
  };

  const getPriorityLabel = (priority: WarehousePackage['priority']) => {
    switch (priority) {
      case 'CRITICAL':
        return 'Crítica';
      case 'STANDARD':
        return 'Estándar';
      case 'LOW':
        return 'Baja';
      default:
        return priority;
    }
  };

  // Formateo de fecha de recepción
  const formattedTime = new Date(pkg.timestamp).toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <IonCard
      className={`package-card status-${pkg.status.toLowerCase()} priority-${pkg.priority.toLowerCase()}`}
      role="article"
      aria-labelledby={`pkg-title-${pkg.id}`}
    >
      <IonCardHeader>
        <div className="package-card-header-row">
          <div className="package-code-container">
            <IonIcon icon={cubeOutline} aria-hidden="true" className="package-icon" />
            <IonCardTitle id={`pkg-title-${pkg.id}`} className="tracking-code font-monospace">
              {pkg.trackingCode}
            </IonCardTitle>
          </div>
          <div className="package-badges-row">
            <IonBadge
              color={getPriorityBadgeColor(pkg.priority)}
              className="priority-badge"
              aria-label={`Prioridad: ${getPriorityLabel(pkg.priority)}`}
            >
              {pkg.priority}
            </IonBadge>
            <IonBadge
              color={getStatusBadgeColor(pkg.status)}
              className="status-badge"
              aria-label={`Estado actual: ${getStatusLabel(pkg.status)}`}
            >
              {getStatusLabel(pkg.status)}
            </IonBadge>
          </div>
        </div>
        <IonCardSubtitle className="destination-hub">
          <IonIcon icon={navigateOutline} aria-hidden="true" />
          <span>{pkg.destinationHub}</span>
        </IonCardSubtitle>
      </IonCardHeader>

      <IonCardContent>
        <div className="package-meta-grid">
          <div className="meta-item">
            <IonIcon icon={speedometerOutline} aria-hidden="true" />
            <span className="meta-label">Peso:</span>
            <IonText color="light">
              <strong>{pkg.weightKg.toFixed(2)} kg</strong>
            </IonText>
          </div>
          <div className="meta-item">
            <IonIcon icon={timeOutline} aria-hidden="true" />
            <span className="meta-label">Hora:</span>
            <IonText color="medium">
              <span>{formattedTime}</span>
            </IonText>
          </div>
        </div>

        {/* Botones de acción rápida con componentes nativos de Ionic e iconos requeridos */}
        <div className="package-actions-row" role="group" aria-label="Acciones de clasificación de almacén">
          <IonButton
            fill={pkg.status === 'INSPECTED' ? 'solid' : 'outline'}
            color="success"
            size="small"
            className="action-btn action-inspect"
            disabled={pkg.status === 'INSPECTED'}
            onClick={() => onStatusChange({ id: pkg.id, newStatus: 'INSPECTED' })}
            aria-label={`Marcar paquete ${pkg.trackingCode} como inspeccionado`}
          >
            <IonIcon slot="start" icon={checkmarkCircleOutline} aria-hidden="true" />
            <span>Inspeccionar</span>
          </IonButton>

          <IonButton
            fill={pkg.status === 'REJECTED' ? 'solid' : 'outline'}
            color="danger"
            size="small"
            className="action-btn action-reject"
            disabled={pkg.status === 'REJECTED'}
            onClick={() => onStatusChange({ id: pkg.id, newStatus: 'REJECTED' })}
            aria-label={`Marcar paquete ${pkg.trackingCode} como rechazado`}
          >
            <IonIcon slot="start" icon={closeCircleOutline} aria-hidden="true" />
            <span>Rechazar</span>
          </IonButton>

          {onDelete && (
            <IonButton
              fill="clear"
              color="medium"
              size="small"
              className="action-btn action-delete"
              onClick={() => onDelete(pkg.id)}
              aria-label={`Eliminar paquete ${pkg.trackingCode} del registro`}
            >
              <span>Retirar</span>
            </IonButton>
          )}
        </div>
      </IonCardContent>
    </IonCard>
  );
};

import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonList,
  IonItemSliding,
  IonItem,
  IonItemOptions,
  IonItemOption,
  IonIcon,
  IonBadge,
  IonButton,
  IonButtons,
  IonModal,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonToast,
  IonSpinner,
} from '@ionic/react';
import {
  addCircleOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  refreshOutline,
  gridOutline,
  listOutline,
  cubeOutline,
  alertCircleOutline,
  cloudDoneOutline,
  moonOutline,
  sunnyOutline,
  arrowBackOutline,
  trashOutline,
} from 'ionicons/icons';
import React, { useState, useEffect, useCallback } from 'react';

import { PackageCard } from '../components/PackageCard';
import { useDebounceSearch } from '../hooks/useDebounceSearch';
import type { WarehousePackage, PackageStatus, PackagePriority, PackageFilterOptions } from '../models/package.model';
import { packageService } from '../services/package.service';
import './WarehouseDashboard.css';

export const WarehouseDashboard: React.FC = () => {
  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    window.localStorage.getItem('logitrack-theme') === 'light' ? 'light' : 'dark',
  );
  const [packages, setPackages] = useState<WarehousePackage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('grid');
  const [filters, setFilters] = useState<PackageFilterOptions>({
    searchQuery: '',
    priorityFilter: 'ALL',
  });

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isCloudModalOpen, setIsCloudModalOpen] = useState<boolean>(false);
  const [newTrackingCode, setNewTrackingCode] = useState<string>('');
  const [newDestinationHub, setNewDestinationHub] = useState<string>('Hub Central Madrid (MAD-01)');
  const [newWeightKg, setNewWeightKg] = useState<number>(3.5);
  const [newPriority, setNewPriority] = useState<PackagePriority>('STANDARD');

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem('logitrack-theme', theme);
  }, [theme]);

  const loadPackages = useCallback(() => packageService.getPackages(), []);

  const applyLoadedPackages = useCallback((data: WarehousePackage[]) => {
    setPackages(data);
    setLoadError(false);
  }, []);

  const handleLoadError = useCallback((err: unknown) => {
    console.error('Error cargando paquetes:', err);
    setLoadError(true);
    setToastMessage('No se pudieron cargar los paquetes. Comprueba la conexión con la base de datos.');
  }, []);

  const reloadPackages = useCallback(async () => {
    setIsLoading(true);
    try {
      applyLoadedPackages(await loadPackages());
    } catch (err) {
      handleLoadError(err);
    } finally {
      setIsLoading(false);
    }
  }, [applyLoadedPackages, handleLoadError, loadPackages]);

  useEffect(() => {
    let active = true;
    void loadPackages()
      .then((data) => {
        if (active) {
          applyLoadedPackages(data);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          handleLoadError(err);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [applyLoadedPackages, handleLoadError, loadPackages]);

  const { filteredPackages } = useDebounceSearch(packages, filters, 300);

  const metrics = packageService.calculateMetrics(packages);

  const handleStatusChange = async ({ id, newStatus }: { id: string; newStatus: PackageStatus }) => {
    try {
      const updated = await packageService.updateStatus(id, newStatus);
      setPackages((prev) => prev.map((p) => (p.id === id ? updated : p)));
      setToastMessage(
        `Paquete ${updated.trackingCode} marcado como ${newStatus === 'INSPECTED' ? 'INSPECCIONADO' : 'RECHAZADO'}.`,
      );
    } catch (err) {
      console.error('Error actualizando estado:', err);
      setToastMessage('No se pudo actualizar el estado del paquete.');
    }
  };

  const generateTrackingCode = () => {
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    return `LTK-${randomDigits}-ES`;
  };

  const handleOpenModal = () => {
    setNewTrackingCode(generateTrackingCode());
    setIsModalOpen(true);
  };

  const handleCreatePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTrackingCode || !newDestinationHub || newWeightKg <= 0) {
      setToastMessage('Por favor completa todos los campos obligatorios.');
      return;
    }

    try {
      const created = await packageService.createPackage({
        trackingCode: newTrackingCode.trim().toUpperCase(),
        destinationHub: newDestinationHub.trim(),
        weightKg: Number(newWeightKg),
        priority: newPriority,
        status: 'IN_TRANSIT',
      });

      setPackages((prev) => [created, ...prev]);
      setIsModalOpen(false);
      setToastMessage(`Paquete ${created.trackingCode} registrado con éxito.`);
    } catch (err) {
      console.error('Error creando paquete:', err);
      setToastMessage('Error al registrar el paquete.');
    }
  };

  const handleDeletePackage = async (id: string) => {
    try {
      await packageService.deletePackage(id);
      setPackages((prev) => prev.filter((p) => p.id !== id));
      setToastMessage('Paquete retirado de la cinta de almacén.');
    } catch (err) {
      console.error('Error retirando paquete:', err);
      setToastMessage('No se pudo retirar el paquete.');
    }
  };

  return (
    <IonPage className={`logitrack-page theme-${theme}`}>
      <IonHeader className="ion-no-border">
        <IonToolbar className="main-toolbar">
          <div className="brand-header-slot" slot="start">
            <IonIcon icon={cubeOutline} className="brand-icon" aria-hidden="true" />
            <div className="brand-text">
              <span className="brand-name">LogiTrack Express</span>
              <span className="brand-tag">Terminal Almacén · Cinta Transportadora</span>
            </div>
          </div>

          <IonButtons slot="end">
            <IonButton
              fill="clear"
              color="light"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label={theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'}
            >
              <IonIcon slot="icon-only" icon={theme === 'dark' ? sunnyOutline : moonOutline} />
            </IonButton>
            <IonButton
              fill="clear"
              color="light"
              onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              aria-label={viewMode === 'grid' ? 'Cambiar a vista de lista deslizante' : 'Cambiar a vista de tarjetas'}
            >
              <IonIcon slot="icon-only" icon={viewMode === 'grid' ? listOutline : gridOutline} />
            </IonButton>
            <IonButton
              fill="clear"
              color="light"
              onClick={reloadPackages}
              aria-label="Recargar lista de paquetes desde el servidor"
            >
              <IonIcon slot="icon-only" icon={refreshOutline} />
            </IonButton>
            <IonButton
              fill="clear"
              color="light"
              onClick={() => setIsCloudModalOpen(true)}
              aria-label="Ver estado de infraestructura cloud y emulador AWS"
            >
              <IonIcon slot="icon-only" icon={cloudDoneOutline} />
            </IonButton>
            <IonButton
              color="danger"
              fill="solid"
              className="btn-new-package"
              onClick={handleOpenModal}
              aria-label="Registrar nuevo paquete en la cinta"
            >
              <IonIcon slot="start" icon={addCircleOutline} aria-hidden="true" />
              <span>Nuevo Paquete</span>
            </IonButton>
          </IonButtons>
        </IonToolbar>

        <IonToolbar className="search-toolbar">
          <IonSearchbar
            value={filters.searchQuery}
            onIonInput={(e) =>
              setFilters((prev) => ({
                ...prev,
                searchQuery: e.detail.value || '',
              }))
            }
            placeholder="Buscar por tracking (LTK-XXXX-ES) o Hub..."
            debounce={0}
            showClearButton="focus"
            className="custom-searchbar"
            aria-label="Buscar paquetes por código de seguimiento o hub"
          />
        </IonToolbar>

        <IonToolbar className="filter-toolbar">
          <IonSegment
            value={filters.priorityFilter}
            onIonChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                priorityFilter: (e.detail.value as PackagePriority | 'ALL') || 'ALL',
              }))
            }
            aria-label="Filtrar por nivel de prioridad"
          >
            <IonSegmentButton value="ALL">
              <IonLabel>TODOS ({metrics.total})</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="CRITICAL">
              <IonLabel className="text-danger">
                CRÍTICOS ({packages.filter((p) => p.priority === 'CRITICAL').length})
              </IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="STANDARD">
              <IonLabel>ESTÁNDAR</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="LOW">
              <IonLabel>BAJA</IonLabel>
            </IonSegmentButton>
          </IonSegment>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding warehouse-content" fullscreen>
        <div className="sr-only" role="status" aria-live="polite">
          {toastMessage}
        </div>

        <section className="dashboard-intro" aria-labelledby="dashboard-title">
          <div>
            <p className="dashboard-eyebrow">OPERACIONES · CENTRO DE CLASIFICACIÓN</p>
            <h1 id="dashboard-title">Control de paquetes</h1>
            <p className="dashboard-description">Supervisa, inspecciona y clasifica los envíos de tu almacén.</p>
          </div>
          <div className="dashboard-view-label">
            <span className="dashboard-view-dot" aria-hidden="true" />
            Panel operativo
          </div>
        </section>

        <div className="kpi-banner">
          <div className="kpi-card kpi-total">
            <span className="kpi-num">{metrics.total}</span>
            <span className="kpi-title">Total Paquetes</span>
          </div>
          <div className="kpi-card kpi-transit">
            <span className="kpi-num">{metrics.inTransit}</span>
            <span className="kpi-title">En Tránsito</span>
          </div>
          <div className="kpi-card kpi-inspected">
            <span className="kpi-num text-success">{metrics.inspected}</span>
            <span className="kpi-title">Inspeccionados</span>
          </div>
          <div className="kpi-card kpi-rejected">
            <span className="kpi-num text-danger">{metrics.rejected}</span>
            <span className="kpi-title">Rechazados</span>
          </div>
        </div>

        {isLoading && (
          <div className="loading-container">
            <IonSpinner name="crescent" color="danger" />
            <p>Sincronizando cinta transportadora...</p>
          </div>
        )}

        {!isLoading && loadError && (
          <div className="empty-state-container" role="alert">
            <IonIcon icon={alertCircleOutline} className="empty-icon text-medium" />
            <h3>No se pudieron cargar los paquetes</h3>
            <p>Comprueba la conexión y los permisos de lectura en Supabase.</p>
            <IonButton fill="outline" color="danger" size="small" onClick={reloadPackages}>
              Reintentar
            </IonButton>
          </div>
        )}

        {!isLoading && !loadError && filteredPackages.length === 0 && (
          <div className="empty-state-container" role="alert">
            <IonIcon icon={alertCircleOutline} className="empty-icon text-medium" />
            <h3>{packages.length === 0 ? 'No hay paquetes registrados' : 'No se encontraron paquetes'}</h3>
            <p>
              {packages.length === 0
                ? 'No hay paquetes guardados en la base de datos.'
                : `Ningún envío coincide con los filtros aplicados (
                  ${filters.priorityFilter !== 'ALL' ? `Prioridad: ${filters.priorityFilter}` : ''}
                  ${filters.searchQuery ? ` / Búsqueda: "${filters.searchQuery}"` : ''}).`}
            </p>
            {packages.length > 0 && (
              <IonButton
                fill="outline"
                color="danger"
                size="small"
                onClick={() => setFilters({ searchQuery: '', priorityFilter: 'ALL' })}
              >
                Restablecer Filtros
              </IonButton>
            )}
          </div>
        )}

        {!isLoading && viewMode === 'grid' && filteredPackages.length > 0 && (
          <div className="packages-grid">
            {filteredPackages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} onStatusChange={handleStatusChange} onDelete={handleDeletePackage} />
            ))}
          </div>
        )}

        {!isLoading && viewMode === 'list' && filteredPackages.length > 0 && (
          <>
            <div className="list-swipe-hint" role="note">
              <IonIcon icon={arrowBackOutline} aria-hidden="true" />
              <span>
                Desliza cada paquete hacia la izquierda para mostrar las acciones: inspeccionar, rechazar o retirar.
              </span>
            </div>
            <IonList className="sliding-packages-list" role="list" aria-label="Lista de paquetes en cinta">
              {filteredPackages.map((pkg) => (
                <IonItemSliding key={pkg.id} className={`sliding-item status-${pkg.status.toLowerCase()}`}>
                  <IonItem className="package-list-item" lines="full">
                    <IonIcon slot="start" icon={cubeOutline} color="danger" aria-hidden="true" />
                    <div className="list-item-content">
                      <div className="list-item-header">
                        <strong className="tracking-code font-monospace">{pkg.trackingCode}</strong>
                        <IonBadge
                          color={
                            pkg.priority === 'CRITICAL' ? 'danger' : pkg.priority === 'STANDARD' ? 'primary' : 'medium'
                          }
                        >
                          {pkg.priority}
                        </IonBadge>
                        <IonBadge
                          color={
                            pkg.status === 'INSPECTED' ? 'success' : pkg.status === 'REJECTED' ? 'danger' : 'warning'
                          }
                        >
                          {pkg.status}
                        </IonBadge>
                      </div>
                      <div className="list-item-sub">
                        <span>{pkg.destinationHub}</span>
                        <span className="sep">·</span>
                        <span>{pkg.weightKg.toFixed(2)} kg</span>
                      </div>
                    </div>
                  </IonItem>

                  <IonItemOptions side="end">
                    <IonItemOption
                      color="success"
                      onClick={() => handleStatusChange({ id: pkg.id, newStatus: 'INSPECTED' })}
                      aria-label={`Deslizar para inspeccionar ${pkg.trackingCode}`}
                    >
                      <IonIcon slot="top" icon={checkmarkCircleOutline} aria-hidden="true" />
                      Inspeccionar
                    </IonItemOption>
                    <IonItemOption
                      color="danger"
                      onClick={() => handleStatusChange({ id: pkg.id, newStatus: 'REJECTED' })}
                      aria-label={`Deslizar para rechazar ${pkg.trackingCode}`}
                    >
                      <IonIcon slot="top" icon={closeCircleOutline} aria-hidden="true" />
                      Rechazar
                    </IonItemOption>
                    <IonItemOption
                      color="medium"
                      onClick={() => handleDeletePackage(pkg.id)}
                      aria-label={`Retirar paquete ${pkg.trackingCode} de la cinta`}
                    >
                      <IonIcon slot="top" icon={trashOutline} aria-hidden="true" />
                      Retirar
                    </IonItemOption>
                  </IonItemOptions>
                </IonItemSliding>
              ))}
            </IonList>
          </>
        )}
      </IonContent>

      <IonModal isOpen={isCloudModalOpen} onDidDismiss={() => setIsCloudModalOpen(false)}>
        <IonHeader>
          <IonToolbar className="modal-toolbar">
            <IonTitle>Infraestructura Cloud & Emulador AWS</IonTitle>
            <IonButtons slot="end">
              <IonButton onClick={() => setIsCloudModalOpen(false)} aria-label="Cerrar telemetría">
                Cerrar
              </IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>
        <IonContent className="ion-padding modal-content">
          <div className="telemetry-box">
            <h4 className="telemetry-subtitle">☁️ Servicios Configurados para LogiTrack Express</h4>
            <p className="telemetry-desc">
              Esta pantalla resume los componentes de backend cloud y emulación local requeridos en la Actividad 2:
            </p>

            <div className="telemetry-card">
              <div className="telemetry-header">
                <strong>1. Emulador Local de AWS (LocalStack)</strong>
                <IonBadge color="medium">Endpoint · Puerto 4566</IonBadge>
              </div>
              <p>
                La raíz del endpoint es una API, no una página web; puede mostrarse vacía al abrirla en el navegador.
                Usa la comprobación de salud para ver el estado de los servicios:
              </p>
              <ul>
                <li>
                  <strong>Endpoint API:</strong> <code>http://localhost:4566</code>
                </li>
                <li>
                  <strong>Comprobación de Salud:</strong>{' '}
                  <a href="http://localhost:4566/_localstack/health" target="_blank" rel="noopener noreferrer">
                    <code>http://localhost:4566/_localstack/health</code>
                  </a>
                </li>
                <li>
                  <strong>Servicios Emulados:</strong> AWS S3 y DynamoDB, sin recursos precargados ni sincronización con
                  Supabase.
                </li>
                <li>
                  <strong>Probar S3:</strong>{' '}
                  <code>docker exec logitrack_aws_emulator awslocal s3api list-buckets</code>
                </li>
                <li>
                  <strong>Probar DynamoDB:</strong>{' '}
                  <code>docker exec logitrack_aws_emulator awslocal dynamodb list-tables</code>
                </li>
              </ul>
            </div>

            <div className="telemetry-card">
              <div className="telemetry-header">
                <strong>2. Base de Datos Supabase (PostgreSQL 16)</strong>
                <IonBadge color="primary">Conectado</IonBadge>
              </div>
              <p>Persistencia relacional en la nube para el catálogo de paquetes:</p>
              <ul>
                <li>
                  <strong>Tabla:</strong> <code>warehouse_packages</code>
                </li>
                <li>
                  <strong>Seguridad:</strong> Políticas RLS (Row Level Security) activadas.
                </li>
                <li>
                  <strong>Modo local:</strong> Datos semilla disponibles en desarrollo si Supabase no está configurado.
                </li>
              </ul>
            </div>

            <div className="telemetry-card">
              <div className="telemetry-header">
                <strong>3. Despliegue en Contenedor Docker</strong>
                <IonBadge color="tertiary">Nginx Alpine</IonBadge>
              </div>
              <p>Empaquetado industrial multi-etapa con Docker Compose:</p>
              <ul>
                <li>
                  <strong>App en Contenedor:</strong> <code>http://localhost:8080</code>
                </li>
                <li>
                  <strong>Servidor Web:</strong> Nginx Alpine con compresión Gzip y reglas SPA.
                </li>
              </ul>
            </div>

            <div className="telemetry-card">
              <div className="telemetry-header">
                <strong>4. Despliegue en la Nube Vercel</strong>
                <IonBadge color="success">Producción Edge</IonBadge>
              </div>
              <p>Despliegue serverless continuo conectado con GitHub con certificado SSL y CDN global.</p>
            </div>
          </div>
        </IonContent>
      </IonModal>
      <IonModal isOpen={isModalOpen} onDidDismiss={() => setIsModalOpen(false)}>
        <IonHeader>
          <IonToolbar className="modal-toolbar">
            <IonTitle>Registrar Nuevo Paquete</IonTitle>
            <IonButtons slot="end">
              <IonButton onClick={() => setIsModalOpen(false)} aria-label="Cerrar modal">
                Cerrar
              </IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>
        <IonContent className="ion-padding modal-content">
          <form onSubmit={handleCreatePackage} className="package-form">
            <div className="form-group">
              <label htmlFor="input-tracking">Código de Seguimiento (LTK-XXXX-ES) *</label>
              <IonInput
                id="input-tracking"
                value={newTrackingCode}
                onIonInput={(e) => setNewTrackingCode(e.detail.value || '')}
                required
                className="custom-input font-monospace"
              />
            </div>

            <div className="form-group">
              <label htmlFor="select-hub">Hub de Destino *</label>
              <IonSelect
                id="select-hub"
                value={newDestinationHub}
                onIonChange={(e) => setNewDestinationHub(e.detail.value)}
                interface="popover"
                className="custom-select"
              >
                <IonSelectOption value="Hub Central Madrid (MAD-01)">Hub Central Madrid (MAD-01)</IonSelectOption>
                <IonSelectOption value="Hub Logístico Barcelona (BCN-02)">
                  Hub Logístico Barcelona (BCN-02)
                </IonSelectOption>
                <IonSelectOption value="Terminal Carga Valencia (VLC-01)">
                  Terminal Carga Valencia (VLC-01)
                </IonSelectOption>
                <IonSelectOption value="Centro Distribución Sevilla (SVQ-03)">
                  Centro Distribución Sevilla (SVQ-03)
                </IonSelectOption>
                <IonSelectOption value="Hub Norte Bilbao (BIO-01)">Hub Norte Bilbao (BIO-01)</IonSelectOption>
                <IonSelectOption value="Plataforma Zaragoza (ZAZ-02)">Plataforma Zaragoza (ZAZ-02)</IonSelectOption>
              </IonSelect>
            </div>

            <div className="form-group">
              <label htmlFor="input-weight">Peso del Envío (kg) *</label>
              <IonInput
                id="input-weight"
                type="number"
                step="0.01"
                min="0.1"
                value={newWeightKg}
                onIonInput={(e) => setNewWeightKg(parseFloat(e.detail.value || '0'))}
                required
                className="custom-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="select-priority">Prioridad de Envío *</label>
              <IonSelect
                id="select-priority"
                value={newPriority}
                onIonChange={(e) => setNewPriority(e.detail.value)}
                interface="popover"
                className="custom-select"
              >
                <IonSelectOption value="CRITICAL">CRITICAL (Urgente / Perecedero)</IonSelectOption>
                <IonSelectOption value="STANDARD">STANDARD (Ordinario)</IonSelectOption>
                <IonSelectOption value="LOW">LOW (Económico / Carga Baja)</IonSelectOption>
              </IonSelect>
            </div>

            <div className="modal-actions">
              <IonButton expand="block" color="danger" type="submit">
                Confirmar e Ingresar en Cinta
              </IonButton>
            </div>
          </form>
        </IonContent>
      </IonModal>

      <IonToast
        isOpen={Boolean(toastMessage)}
        message={toastMessage || ''}
        duration={2500}
        onDidDismiss={() => setToastMessage(null)}
        position="bottom"
        color="dark"
      />
    </IonPage>
  );
};

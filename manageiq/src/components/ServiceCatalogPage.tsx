import React, { useEffect, useMemo, useState } from 'react';
import { Content, Header, Page, Table, TableColumn, Progress, ResponseErrorPanel, Button } from '@backstage/core-components';
import { useApi, fetchApiRef, discoveryApiRef, identityApiRef } from '@backstage/core-plugin-api';
import { manageIqApiRef, ManageIqClient, ServiceTemplate } from '../api';

export const ServiceCatalogPage = () => {
  const discoveryApi = useApi(discoveryApiRef);
  const fetchApi = useApi(fetchApiRef);
  const identityApi = useApi(identityApiRef);

  const api = useMemo(() => new ManageIqClient({ discoveryApi, fetchApi, identityApi }), [discoveryApi, fetchApi, identityApi]);

  const [rows, setRows] = useState<ServiceTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    (async () => {
      try {
        const data = await api.listServiceTemplates();
        setRows(data);
      } catch (e: any) {
        setError(e?.message ?? 'Error');
      } finally {
        setLoading(false);
      }
    })();
  }, [api]);

  const columns: TableColumn<ServiceTemplate>[] = [
    { title: 'ID', field: 'id', width: '80px' },
    { title: 'Nombre', field: 'name' },
    { title: 'Tipo', field: 'service_type' },
    { title: 'Proveedor', field: 'prov_type' },
    { title: 'Visible', field: 'display', type: 'boolean' },
    {
      title: 'Acciones',
      render: r => (
        <Button variant="contained" color="primary" onClick={() => handleOrder(r)}>Ordenar</Button>
      ),
    },
  ];

  const handleOrder = async (row: ServiceTemplate) => {
    try {
      setLoading(true);
      // MVP: sin diálogo; para producción lee los dialogs del template y pinta un form
      await api.order(row.id, {});
      alert(`Orden enviada para plantilla ${row.name} (#${row.id})`);
    } catch (e: any) {
      alert(`Fallo al ordenar: ${e?.message ?? e}`);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Progress />;
  if (error) return <ResponseErrorPanel error={new Error(error)} />;

  return (
    <Page themeId="tool">
      <Header title="ManageIQ – Catálogo de servicios" subtitle="Plantillas disponibles para ordenar" />
        <Content>
          <Table options={{ paging: true, pageSize: 10 }} data={rows} columns={columns} />
        </Content>
    </Page>
  );
};

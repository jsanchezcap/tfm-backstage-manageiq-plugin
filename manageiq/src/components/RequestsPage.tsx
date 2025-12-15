import React, { useEffect, useMemo, useState } from 'react';
import { Content, Header, Page, Table, TableColumn, Progress, ResponseErrorPanel } from '@backstage/core-components';
import { useApi, fetchApiRef, discoveryApiRef, identityApiRef } from '@backstage/core-plugin-api';
import { ManageIqClient } from '../api';

export const RequestsPage = () => {
  const discoveryApi = useApi(discoveryApiRef);
  const fetchApi = useApi(fetchApiRef);
  const identityApi = useApi(identityApiRef);
  const api = useMemo(() => new ManageIqClient({ discoveryApi, fetchApi, identityApi }), [discoveryApi, fetchApi, identityApi]);

  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    (async () => {
      try {
        const { profile } = await identityApi.getProfileInfo();
        const requester = profile?.email; // En el caso de usar otro identificador esta parte debera ser moddificada
        const data = await api.listRequests(requester ?? undefined);
        setRows(data);
      } catch (e: any) {
        setError(e?.message ?? 'Error');
      } finally {
        setLoading(false);
      }
    })();
  }, [api, identityApi]);

  const columns: TableColumn<any>[] = [
    { title: 'ID', field: 'id' },
    { title: 'Tipo', field: 'request_type' },
    { title: 'Estado', field: 'request_state' },
    { title: 'Mensaje', field: 'message' },
    { title: 'Creado', field: 'created_on' },
    { title: 'Actualizado', field: 'updated_on' },
  ];

  if (loading) return <Progress />;
  if (error) return <ResponseErrorPanel error={new Error(error)} />;

  return (
    <Page themeId="tool">
      <Header title="ManageIQ – Requests" subtitle="Histórico de solicitudes" />
      <Content>
        <Table options={{ paging: true, pageSize: 10 }} data={rows} columns={columns} />
      </Content>
    </Page>
  );
};

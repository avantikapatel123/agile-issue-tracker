import { createBrowserRouter } from 'react-router-dom';
import Layout from '../components/layout/Layout.jsx';
import Dashboard from '../pages/Dashboard.jsx';
import CreateTicket, { action as createTicketAction } from '../pages/CreateTicket.jsx';
import NotFound from '../pages/NotFound.jsx';
import { queryClient } from '../main.jsx';
import { ticketsQueryOptions } from '../services/api.js';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    errorElement: <NotFound />,
    children: [
      {
        index: true,
        element: <Dashboard />,
        loader: async () => {
          try {
            await queryClient.ensureQueryData(ticketsQueryOptions);
          } catch (error) {
            console.error("Failed to load tickets in loader", error);
          }
          return null;
        }
      },
      {
        path: 'create-ticket',
        element: <CreateTicket />,
        action: createTicketAction
      }
    ]
  },
  {
    path: '*',
    element: <NotFound />
  }
]);

export default router;
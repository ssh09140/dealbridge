import { apiClient } from '../../../app/apiClient';
import { DEMO_MODE } from '../../../app/config';
import { demoStore } from '../../../mocks/demoStore';

export const listingApi = {
  me: () =>
      DEMO_MODE
          ? demoStore.ownListings()
          : apiClient('/api/listings/me'),

  save: (body, id) =>
      DEMO_MODE
          ? demoStore.saveListing(body, id)
          : apiClient(`/api/listings${id ? `/${id}` : ''}`, {
            method: id ? 'PUT' : 'POST',
            body
          }),

  visibility: (id, active) =>
      DEMO_MODE
          ? demoStore.visibility(id, active)
          : apiClient(`/api/listings/${id}/visibility`, {
            method: 'PATCH',
            body: { active }
          }),

  remove: id =>
      DEMO_MODE
          ? demoStore.deleteListing(id)
          : apiClient(`/api/listings/${id}`, {
            method: 'DELETE'
          }),
};

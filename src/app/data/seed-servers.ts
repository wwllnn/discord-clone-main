import { Server } from '../models/server.model';
import { serverTemplates, starterServerTemplateIds } from './server-templates';

// Initial servers shown in the left rail.
export const seedServers: Server[] = starterServerTemplateIds.map((templateId, index) => {
  const template = serverTemplates[templateId];

  return {
    id: template.id,
    name: template.label,
    voiceChannels: template.voiceChannels,
    sortOrder: index + 1,
  };
});

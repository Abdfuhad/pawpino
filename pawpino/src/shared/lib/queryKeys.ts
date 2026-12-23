export const queryKeys = {
  pets: {
    all: () => ['pets'] as const,
    detail: (id: string) => ['pets', id] as const,
  },
  tasks: {
    today: (petId: string, date: string) => ['tasks', petId, date] as const,
    logs: (petId: string) => ['task-logs', petId] as const,
  },
  walks: { byPet: (petId: string) => ['walks', petId] as const },
  mood: { byPet: (petId: string) => ['mood', petId] as const },
  health: {
    vaccines: (petId: string) => ['vaccines', petId] as const,
    visits: (petId: string) => ['visits', petId] as const,
    documents: (petId: string) => ['documents', petId] as const,
    weights: (petId: string) => ['weights', petId] as const,
    emergency: (petId: string) => ['emergency', petId] as const,
  },
  family: {
    invite: (petId: string) => ['family-invite', petId] as const,
    members: (petId: string) => ['family-members', petId] as const,
    preview: (token: string) => ['family-preview', token] as const,
  },
  tips: { saved: () => ['saved-tips'] as const },
  notifications: { all: () => ['notifications'] as const },
}

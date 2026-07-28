const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

interface RequestOptions extends RequestInit {
  token?: string;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { token, headers, ...rest } = options;
  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `خطأ في الاتصال بالخادم (${res.status})`);
  }
  if (res.status === 204) return undefined as unknown as T;
  return res.json();
}

function qs(params: Record<string, any> = {}) {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '');
  if (entries.length === 0) return '';
  const search = new URLSearchParams(entries.map(([k, v]) => [k, String(v)]));
  return `?${search.toString()}`;
}

export const api = {
  // ---- generic helpers ----
  get: <T>(path: string, token?: string) => request<T>(path, { token }),
  post: <T>(path: string, body: any, token?: string) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body), token }),
  put: <T>(path: string, body: any, token?: string) =>
    request<T>(path, { method: 'PUT', body: JSON.stringify(body), token }),
  delete: <T>(path: string, token?: string) => request<T>(path, { method: 'DELETE', token }),

  // ---- auth ----
  login: (email: string, password: string) =>
    request<{ accessToken: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: (token: string) => request('/auth/me', { token }),

  // ---- public (no auth) ----
  public: {
    competitions: () => request<any[]>('/public/competitions'),
    competition: (id: number | string) => request<any>(`/public/competitions/${id}`),
    groupStandings: (groupId: number | string) => request<any[]>(`/public/groups/${groupId}/standings`),
    groupMatches: (groupId: number | string) => request<any[]>(`/public/groups/${groupId}/matches`),
    calendar: () => request<any[]>('/public/calendar'),
  },

  // ---- regions ----
  regions: {
    list: () => request<any[]>('/regions'),
    get: (id: number | string) => request<any>(`/regions/${id}`),
    create: (name: string, token?: string) =>
      request<any>('/regions', { method: 'POST', body: JSON.stringify({ name }), token }),
    update: (id: number | string, name: string, token?: string) =>
      request<any>(`/regions/${id}`, { method: 'PUT', body: JSON.stringify({ name }), token }),
    remove: (id: number | string, token?: string) =>
      request<any>(`/regions/${id}`, { method: 'DELETE', token }),
  },

  // ---- clubs ----
  clubs: {
    list: (regionId?: number | string) => request<any[]>(`/clubs${qs({ regionId })}`),
    get: (id: number | string) => request<any>(`/clubs/${id}`),
    create: (body: { name: string; regionId: number; logoUrl?: string; contact?: string }, token?: string) =>
      request<any>('/clubs', { method: 'POST', body: JSON.stringify(body), token }),
    update: (id: number | string, body: any, token?: string) =>
      request<any>(`/clubs/${id}`, { method: 'PUT', body: JSON.stringify(body), token }),
    remove: (id: number | string, token?: string) =>
      request<any>(`/clubs/${id}`, { method: 'DELETE', token }),
  },

  // ---- users ----
  users: {
    list: (token?: string) => request<any[]>('/users', { token }),
    get: (id: number | string, token?: string) => request<any>(`/users/${id}`, { token }),
    create: (body: any, token?: string) =>
      request<any>('/users', { method: 'POST', body: JSON.stringify(body), token }),
    update: (id: number | string, body: any, token?: string) =>
      request<any>(`/users/${id}`, { method: 'PUT', body: JSON.stringify(body), token }),
    remove: (id: number | string, token?: string) =>
      request<any>(`/users/${id}`, { method: 'DELETE', token }),
  },

  // ---- competitions / groups / teams / matches / results / standings ----
  competitions: {
    list: (token?: string) => request<any[]>('/competitions', { token }),
    get: (id: number | string, token?: string) => request<any>(`/competitions/${id}`, { token }),
    create: (body: { seasonId: number; name: string; type: string; category: string }, token?: string) =>
      request<any>('/competitions', { method: 'POST', body: JSON.stringify(body), token }),
    update: (id: number | string, body: any, token?: string) =>
      request<any>(`/competitions/${id}`, { method: 'PUT', body: JSON.stringify(body), token }),
    remove: (id: number | string, token?: string) =>
      request<any>(`/competitions/${id}`, { method: 'DELETE', token }),
    addGroup: (id: number | string, name: string, token?: string) =>
      request<any>(`/competitions/${id}/groups`, { method: 'POST', body: JSON.stringify({ name }), token }),
  },
  groups: {
    get: (groupId: number | string, token?: string) => request<any>(`/groups/${groupId}`, { token }),
    update: (groupId: number | string, name: string, token?: string) =>
      request<any>(`/groups/${groupId}`, { method: 'PUT', body: JSON.stringify({ name }), token }),
    remove: (groupId: number | string, token?: string) =>
      request<any>(`/groups/${groupId}`, { method: 'DELETE', token }),
    addTeam: (groupId: number | string, clubId: number, token?: string) =>
      request<any>(`/groups/${groupId}/teams`, { method: 'POST', body: JSON.stringify({ clubId }), token }),
    matches: (groupId: number | string, token?: string) =>
      request<any[]>(`/groups/${groupId}/matches`, { token }),
    standings: (groupId: number | string, token?: string) =>
      request<any[]>(`/groups/${groupId}/standings`, { token }),
  },
  teams: {
    remove: (teamId: number | string, token?: string) =>
      request<any>(`/teams/${teamId}`, { method: 'DELETE', token }),
  },
  matches: {
    get: (id: number | string, token?: string) => request<any>(`/matches/${id}`, { token }),
    create: (body: any, token?: string) =>
      request<any>('/matches', { method: 'POST', body: JSON.stringify(body), token }),
    update: (id: number | string, body: any, token?: string) =>
      request<any>(`/matches/${id}`, { method: 'PUT', body: JSON.stringify(body), token }),
    remove: (id: number | string, token?: string) =>
      request<any>(`/matches/${id}`, { method: 'DELETE', token }),
    setResult: (id: number | string, body: { homeScore: number; awayScore: number; referee?: string; notes?: string }, token?: string) =>
      request<any>(`/matches/${id}/result`, { method: 'POST', body: JSON.stringify(body), token }),
    removeResult: (id: number | string, token?: string) =>
      request<any>(`/matches/${id}/result`, { method: 'DELETE', token }),
  },

  // ---- activities ----
  activities: {
    list: (params: { regionId?: number | string; type?: string } = {}, token?: string) =>
      request<any[]>(`/activities${qs(params)}`, { token }),
    get: (id: number | string, token?: string) => request<any>(`/activities/${id}`, { token }),
    create: (body: any, token?: string) =>
      request<any>('/activities', { method: 'POST', body: JSON.stringify(body), token }),
    update: (id: number | string, body: any, token?: string) =>
      request<any>(`/activities/${id}`, { method: 'PUT', body: JSON.stringify(body), token }),
    remove: (id: number | string, token?: string) =>
      request<any>(`/activities/${id}`, { method: 'DELETE', token }),
    addParticipant: (id: number | string, body: { participantType: string; participantId: number }, token?: string) =>
      request<any>(`/activities/${id}/participants`, { method: 'POST', body: JSON.stringify(body), token }),
    removeParticipant: (id: number | string, participantId: number | string, token?: string) =>
      request<any>(`/activities/${id}/participants/${participantId}`, { method: 'DELETE', token }),
  },

  // ---- players ----
  players: {
    list: (
      params: { regionId?: number | string; clubId?: number | string; status?: string; gender?: string; ageCategory?: string } = {},
      token?: string
    ) => request<any[]>(`/players${qs(params)}`, { token }),
    get: (id: number | string, token?: string) => request<any>(`/players/${id}`, { token }),
    create: (body: any, token?: string) =>
      request<any>('/players', { method: 'POST', body: JSON.stringify(body), token }),
    update: (id: number | string, body: any, token?: string) =>
      request<any>(`/players/${id}`, { method: 'PUT', body: JSON.stringify(body), token }),
    remove: (id: number | string, token?: string) =>
      request<any>(`/players/${id}`, { method: 'DELETE', token }),
    addEvaluation: (id: number | string, body: any, token?: string) =>
      request<any>(`/players/${id}/evaluations`, { method: 'POST', body: JSON.stringify(body), token }),
    removeEvaluation: (id: number | string, evaluationId: number | string, token?: string) =>
      request<any>(`/players/${id}/evaluations/${evaluationId}`, { method: 'DELETE', token }),
    addMedia: (id: number | string, body: any, token?: string) =>
      request<any>(`/players/${id}/media`, { method: 'POST', body: JSON.stringify(body), token }),
  },

  // ---- national teams ----
  nationalTeams: {
    list: (params: { gender?: string; ageCategory?: string } = {}, token?: string) =>
      request<any[]>(`/national-teams${qs(params)}`, { token }),
    get: (id: number | string, token?: string) => request<any>(`/national-teams/${id}`, { token }),
    create: (body: { gender: string; ageCategory: string; name: string }, token?: string) =>
      request<any>('/national-teams', { method: 'POST', body: JSON.stringify(body), token }),
    update: (id: number | string, body: any, token?: string) =>
      request<any>(`/national-teams/${id}`, { method: 'PUT', body: JSON.stringify(body), token }),
    remove: (id: number | string, token?: string) =>
      request<any>(`/national-teams/${id}`, { method: 'DELETE', token }),
    addPlayer: (id: number | string, playerId: number, token?: string) =>
      request<any>(`/national-teams/${id}/players`, { method: 'POST', body: JSON.stringify({ playerId }), token }),
    updatePlayerStatus: (id: number | string, playerId: number | string, status: string, token?: string) =>
      request<any>(`/national-teams/${id}/players/${playerId}`, { method: 'PUT', body: JSON.stringify({ status }), token }),
    removePlayer: (id: number | string, playerId: number | string, token?: string) =>
      request<any>(`/national-teams/${id}/players/${playerId}`, { method: 'DELETE', token }),
    addStaff: (id: number | string, body: { userId: number; roleInTeam: string }, token?: string) =>
      request<any>(`/national-teams/${id}/staff`, { method: 'POST', body: JSON.stringify(body), token }),
    removeStaff: (id: number | string, staffId: number | string, token?: string) =>
      request<any>(`/national-teams/${id}/staff/${staffId}`, { method: 'DELETE', token }),
    events: (id: number | string, token?: string) => request<any[]>(`/national-teams/${id}/events`, { token }),
    addEvent: (id: number | string, body: any, token?: string) =>
      request<any>(`/national-teams/${id}/events`, { method: 'POST', body: JSON.stringify(body), token }),
    updateEvent: (eventId: number | string, body: any, token?: string) =>
      request<any>(`/national-teams/events/${eventId}`, { method: 'PUT', body: JSON.stringify(body), token }),
    removeEvent: (eventId: number | string, token?: string) =>
      request<any>(`/national-teams/events/${eventId}`, { method: 'DELETE', token }),
    addAttendance: (eventId: number | string, body: { personType: string; personId: number; present: boolean }, token?: string) =>
      request<any>(`/national-teams/events/${eventId}/attendance`, { method: 'POST', body: JSON.stringify(body), token }),
    getAttendance: (eventId: number | string, token?: string) =>
      request<any[]>(`/national-teams/events/${eventId}/attendance`, { token }),
    programs: (id: number | string, token?: string) =>
      request<any[]>(`/national-teams/${id}/development-programs`, { token }),
    addProgram: (id: number | string, body: any, token?: string) =>
      request<any>(`/national-teams/${id}/development-programs`, { method: 'POST', body: JSON.stringify(body), token }),
    updateProgram: (programId: number | string, body: any, token?: string) =>
      request<any>(`/national-teams/development-programs/${programId}`, { method: 'PUT', body: JSON.stringify(body), token }),
    removeProgram: (programId: number | string, token?: string) =>
      request<any>(`/national-teams/development-programs/${programId}`, { method: 'DELETE', token }),
  },

  // ---- documents ----
  documents: {
    list: (params: { docType?: string; confidentiality?: string; relatedEntityType?: string; relatedEntityId?: string } = {}, token?: string) =>
      request<any[]>(`/documents${qs(params)}`, { token }),
    get: (id: number | string, token?: string) => request<any>(`/documents/${id}`, { token }),
    create: (body: any, token?: string) =>
      request<any>('/documents', { method: 'POST', body: JSON.stringify(body), token }),
    update: (id: number | string, body: any, token?: string) =>
      request<any>(`/documents/${id}`, { method: 'PUT', body: JSON.stringify(body), token }),
    remove: (id: number | string, token?: string) =>
      request<any>(`/documents/${id}`, { method: 'DELETE', token }),
    addMedia: (id: number | string, body: any, token?: string) =>
      request<any>(`/documents/${id}/media`, { method: 'POST', body: JSON.stringify(body), token }),
  },

  // ---- media ----
  media: {
    uploadKey: (filename: string, token?: string) =>
      request<{ key: string; uploadUrl: string }>('/media/upload-key', {
        method: 'POST',
        body: JSON.stringify({ filename }),
        token,
      }),
    upload: (body: { ownerType: string; ownerId: number; fileType: string; fileUrl: string; thumbnailUrl?: string; uploadedById: number }, token?: string) =>
      request<any>('/media/upload', { method: 'POST', body: JSON.stringify(body), token }),
    list: (ownerType: string, ownerId: number | string, token?: string) =>
      request<any[]>(`/media${qs({ ownerType, ownerId })}`, { token }),
    get: (id: number | string, token?: string) => request<any>(`/media/${id}`, { token }),
    remove: (id: number | string, token?: string) => request<any>(`/media/${id}`, { method: 'DELETE', token }),
  },

  // ---- seasons ----
  seasons: {
    list: (token?: string) => request<any[]>('/seasons', { token }),
    get: (id: number | string, token?: string) => request<any>(`/seasons/${id}`, { token }),
    create: (body: { label: string; startDate: string; endDate: string }, token?: string) =>
      request<any>('/seasons', { method: 'POST', body: JSON.stringify(body), token }),
    update: (id: number | string, body: any, token?: string) =>
      request<any>(`/seasons/${id}`, { method: 'PUT', body: JSON.stringify(body), token }),
    remove: (id: number | string, token?: string) =>
      request<any>(`/seasons/${id}`, { method: 'DELETE', token }),
  },

  // ---- calendar ----
  calendar: (params: { from?: string; to?: string; region?: number | string } = {}, token?: string) =>
    request<any[]>('/api/calendar${qs(params)}', { token }),
};

/**
 * رفع ملف عبر تدفق presigned URL الموجود فعليًا في الـ backend:
 * الخطوة 1: /media/upload-key تُرجع key + uploadUrl (مسار مؤقت، غير مُفعَّل بعد لتخزين حقيقي في الـ backend).
 * الخطوة 2: بما أن نقطة تخزين البايتات (`uploadUrl`) غير مُنفَّذة بعد على الخادم (placeholder فقط
 *           بحسب تعليق media.service.ts)، نستعمل الـ key الناتج مباشرة كـ fileUrl عند التسجيل،
 *           تمامًا كما توثّق الخدمة: "fileUrl: the final URL/key of the uploaded file".
 * الخطوة 3: /media/upload تسجّل الميتاداتا فعليًا في قاعدة البيانات (سجل حقيقي وليس وهميًا).
 */
export async function uploadFile(
  file: File,
  meta: { ownerType: string; ownerId: number; uploadedById: number },
  token?: string
) {
  const { key } = await api.media.uploadKey(file.name, token);
  const fileType = file.type.startsWith('image/')
    ? 'image'
    : file.type.startsWith('video/')
      ? 'video'
      : file.name.endsWith('.pdf')
        ? 'pdf'
        : file.name.endsWith('.xlsx')
          ? 'xlsx'
          : 'docx';
  return api.media.upload(
    { ownerType: meta.ownerType, ownerId: meta.ownerId, fileType, fileUrl: key, uploadedById: meta.uploadedById },
    token
  );
}

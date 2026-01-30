/**
 * Heroku Platform API Client
 *
 * This file handles all HTTP communication with the Heroku Platform API.
 *
 * MULTI-TENANT: This client receives credentials per-request via TenantCredentials,
 * allowing a single server to serve multiple tenants with different API keys.
 */

import type {
  Account,
  Addon,
  AddonAttachment,
  AddonAttachmentCreateInput,
  AddonCreateInput,
  AddonService,
  AddonUpdateInput,
  App,
  AppCreateInput,
  AppFeature,
  AppFeatureUpdateInput,
  AppUpdateInput,
  Build,
  BuildCreateInput,
  BuildpackInstallation,
  BuildpackInstallationUpdateInput,
  Collaborator,
  CollaboratorCreateInput,
  ConfigVars,
  Domain,
  DomainCreateInput,
  Dyno,
  DynoCreateInput,
  DynoSize,
  Formation,
  FormationBatchUpdateInput,
  FormationUpdateInput,
  LogDrain,
  LogDrainCreateInput,
  LogSession,
  LogSessionCreateInput,
  PaginatedResponse,
  PaginationParams,
  Pipeline,
  PipelineCoupling,
  PipelineCouplingCreateInput,
  PipelineCreateInput,
  PipelinePromotion,
  PipelinePromotionCreateInput,
  PipelineUpdateInput,
  Region,
  Release,
  SniEndpoint,
  SniEndpointCreateInput,
  SniEndpointUpdateInput,
  Space,
  SpaceCreateInput,
  SpaceUpdateInput,
  Stack,
  Team,
  TeamCreateInput,
  TeamInvitation,
  TeamMember,
  TeamMemberCreateInput,
  TeamMemberUpdateInput,
  TeamUpdateInput,
  Webhook,
  WebhookCreateInput,
  WebhookUpdateInput,
} from './types/entities.js';
import type { TenantCredentials } from './types/env.js';
import {
  AuthenticationError,
  ForbiddenError,
  HerokuApiError,
  NotFoundError,
  RateLimitError,
} from './utils/errors.js';
import { createPaginatedResponse, hasMoreResults, parseNextRange } from './utils/pagination.js';

// =============================================================================
// Configuration
// =============================================================================

const API_BASE_URL = 'https://api.heroku.com';

// =============================================================================
// Heroku Client Interface
// =============================================================================

export interface HerokuClient {
  // Connection
  testConnection(): Promise<{ connected: boolean; message: string }>;

  // Account
  getAccount(): Promise<Account>;

  // Apps
  listApps(params?: PaginationParams): Promise<PaginatedResponse<App>>;
  getApp(appIdOrName: string): Promise<App>;
  createApp(input?: AppCreateInput): Promise<App>;
  updateApp(appIdOrName: string, input: AppUpdateInput): Promise<App>;
  deleteApp(appIdOrName: string): Promise<void>;
  listTeamApps(teamNameOrId: string, params?: PaginationParams): Promise<PaginatedResponse<App>>;

  // App Features
  listAppFeatures(appIdOrName: string): Promise<AppFeature[]>;
  getAppFeature(appIdOrName: string, featureIdOrName: string): Promise<AppFeature>;
  updateAppFeature(
    appIdOrName: string,
    featureIdOrName: string,
    input: AppFeatureUpdateInput
  ): Promise<AppFeature>;

  // Dynos
  listDynos(appIdOrName: string, params?: PaginationParams): Promise<PaginatedResponse<Dyno>>;
  getDyno(appIdOrName: string, dynoIdOrName: string): Promise<Dyno>;
  createDyno(appIdOrName: string, input: DynoCreateInput): Promise<Dyno>;
  restartDyno(appIdOrName: string, dynoIdOrName: string): Promise<void>;
  restartAllDynos(appIdOrName: string): Promise<void>;
  stopDyno(appIdOrName: string, dynoIdOrName: string): Promise<void>;

  // Formation
  listFormation(appIdOrName: string): Promise<Formation[]>;
  getFormation(appIdOrName: string, formationType: string): Promise<Formation>;
  updateFormation(
    appIdOrName: string,
    formationType: string,
    input: FormationUpdateInput
  ): Promise<Formation>;
  batchUpdateFormation(appIdOrName: string, input: FormationBatchUpdateInput): Promise<Formation[]>;

  // Config Vars
  getConfigVars(appIdOrName: string): Promise<ConfigVars>;
  updateConfigVars(appIdOrName: string, vars: ConfigVars): Promise<ConfigVars>;

  // Domains
  listDomains(appIdOrName: string, params?: PaginationParams): Promise<PaginatedResponse<Domain>>;
  getDomain(appIdOrName: string, domainIdOrHostname: string): Promise<Domain>;
  createDomain(appIdOrName: string, input: DomainCreateInput): Promise<Domain>;
  deleteDomain(appIdOrName: string, domainIdOrHostname: string): Promise<void>;

  // Releases
  listReleases(
    appIdOrName: string,
    params?: PaginationParams
  ): Promise<PaginatedResponse<Release>>;
  getRelease(appIdOrName: string, releaseIdOrVersion: string): Promise<Release>;
  rollback(appIdOrName: string, releaseId: string): Promise<Release>;

  // Builds
  listBuilds(appIdOrName: string, params?: PaginationParams): Promise<PaginatedResponse<Build>>;
  getBuild(appIdOrName: string, buildId: string): Promise<Build>;
  createBuild(appIdOrName: string, input: BuildCreateInput): Promise<Build>;

  // Add-ons
  listAddons(params?: PaginationParams): Promise<PaginatedResponse<Addon>>;
  listAppAddons(appIdOrName: string, params?: PaginationParams): Promise<PaginatedResponse<Addon>>;
  getAddon(addonIdOrName: string): Promise<Addon>;
  getAppAddon(appIdOrName: string, addonIdOrName: string): Promise<Addon>;
  createAddon(appIdOrName: string, input: AddonCreateInput): Promise<Addon>;
  updateAddon(appIdOrName: string, addonIdOrName: string, input: AddonUpdateInput): Promise<Addon>;
  deleteAddon(appIdOrName: string, addonIdOrName: string): Promise<Addon>;

  // Add-on Attachments
  listAddonAttachments(params?: PaginationParams): Promise<PaginatedResponse<AddonAttachment>>;
  listAppAddonAttachments(
    appIdOrName: string,
    params?: PaginationParams
  ): Promise<PaginatedResponse<AddonAttachment>>;
  getAddonAttachment(attachmentId: string): Promise<AddonAttachment>;
  createAddonAttachment(input: AddonAttachmentCreateInput): Promise<AddonAttachment>;
  deleteAddonAttachment(attachmentId: string): Promise<void>;

  // Add-on Services
  listAddonServices(params?: PaginationParams): Promise<PaginatedResponse<AddonService>>;
  getAddonService(serviceIdOrName: string): Promise<AddonService>;

  // Collaborators
  listCollaborators(
    appIdOrName: string,
    params?: PaginationParams
  ): Promise<PaginatedResponse<Collaborator>>;
  getCollaborator(appIdOrName: string, collaboratorEmailOrId: string): Promise<Collaborator>;
  createCollaborator(appIdOrName: string, input: CollaboratorCreateInput): Promise<Collaborator>;
  deleteCollaborator(appIdOrName: string, collaboratorEmailOrId: string): Promise<void>;

  // Log Drains
  listLogDrains(
    appIdOrName: string,
    params?: PaginationParams
  ): Promise<PaginatedResponse<LogDrain>>;
  getLogDrain(appIdOrName: string, logDrainIdOrUrl: string): Promise<LogDrain>;
  createLogDrain(appIdOrName: string, input: LogDrainCreateInput): Promise<LogDrain>;
  deleteLogDrain(appIdOrName: string, logDrainIdOrUrl: string): Promise<void>;

  // Log Sessions
  createLogSession(appIdOrName: string, input?: LogSessionCreateInput): Promise<LogSession>;

  // Pipelines
  listPipelines(params?: PaginationParams): Promise<PaginatedResponse<Pipeline>>;
  getPipeline(pipelineIdOrName: string): Promise<Pipeline>;
  createPipeline(input: PipelineCreateInput): Promise<Pipeline>;
  updatePipeline(pipelineIdOrName: string, input: PipelineUpdateInput): Promise<Pipeline>;
  deletePipeline(pipelineIdOrName: string): Promise<void>;

  // Pipeline Couplings
  listPipelineCouplings(
    pipelineId: string,
    params?: PaginationParams
  ): Promise<PaginatedResponse<PipelineCoupling>>;
  getPipelineCoupling(couplingId: string): Promise<PipelineCoupling>;
  createPipelineCoupling(
    pipelineId: string,
    input: PipelineCouplingCreateInput
  ): Promise<PipelineCoupling>;
  deletePipelineCoupling(couplingId: string): Promise<void>;

  // Pipeline Promotions
  createPipelinePromotion(input: PipelinePromotionCreateInput): Promise<PipelinePromotion>;

  // Teams
  listTeams(params?: PaginationParams): Promise<PaginatedResponse<Team>>;
  getTeam(teamNameOrId: string): Promise<Team>;
  createTeam(input: TeamCreateInput): Promise<Team>;
  updateTeam(teamNameOrId: string, input: TeamUpdateInput): Promise<Team>;
  deleteTeam(teamNameOrId: string): Promise<void>;

  // Team Members
  listTeamMembers(
    teamNameOrId: string,
    params?: PaginationParams
  ): Promise<PaginatedResponse<TeamMember>>;
  createTeamMember(teamNameOrId: string, input: TeamMemberCreateInput): Promise<TeamMember>;
  updateTeamMember(
    teamNameOrId: string,
    memberEmailOrId: string,
    input: TeamMemberUpdateInput
  ): Promise<TeamMember>;
  deleteTeamMember(teamNameOrId: string, memberEmailOrId: string): Promise<void>;

  // Team Invitations
  listTeamInvitations(
    teamNameOrId: string,
    params?: PaginationParams
  ): Promise<PaginatedResponse<TeamInvitation>>;

  // Buildpack Installations
  listBuildpackInstallations(appIdOrName: string): Promise<BuildpackInstallation[]>;
  updateBuildpackInstallations(
    appIdOrName: string,
    input: BuildpackInstallationUpdateInput
  ): Promise<BuildpackInstallation[]>;

  // SNI Endpoints
  listSniEndpoints(
    appIdOrName: string,
    params?: PaginationParams
  ): Promise<PaginatedResponse<SniEndpoint>>;
  getSniEndpoint(appIdOrName: string, sniEndpointIdOrName: string): Promise<SniEndpoint>;
  createSniEndpoint(appIdOrName: string, input: SniEndpointCreateInput): Promise<SniEndpoint>;
  updateSniEndpoint(
    appIdOrName: string,
    sniEndpointIdOrName: string,
    input: SniEndpointUpdateInput
  ): Promise<SniEndpoint>;
  deleteSniEndpoint(appIdOrName: string, sniEndpointIdOrName: string): Promise<void>;

  // Webhooks
  listWebhooks(appIdOrName: string, params?: PaginationParams): Promise<PaginatedResponse<Webhook>>;
  getWebhook(appIdOrName: string, webhookId: string): Promise<Webhook>;
  createWebhook(appIdOrName: string, input: WebhookCreateInput): Promise<Webhook>;
  updateWebhook(appIdOrName: string, webhookId: string, input: WebhookUpdateInput): Promise<Webhook>;
  deleteWebhook(appIdOrName: string, webhookId: string): Promise<void>;

  // Spaces
  listSpaces(params?: PaginationParams): Promise<PaginatedResponse<Space>>;
  getSpace(spaceIdOrName: string): Promise<Space>;
  createSpace(input: SpaceCreateInput): Promise<Space>;
  updateSpace(spaceIdOrName: string, input: SpaceUpdateInput): Promise<Space>;
  deleteSpace(spaceIdOrName: string): Promise<void>;

  // Regions
  listRegions(params?: PaginationParams): Promise<PaginatedResponse<Region>>;
  getRegion(regionIdOrName: string): Promise<Region>;

  // Stacks
  listStacks(params?: PaginationParams): Promise<PaginatedResponse<Stack>>;
  getStack(stackIdOrName: string): Promise<Stack>;

  // Dyno Sizes
  listDynoSizes(params?: PaginationParams): Promise<PaginatedResponse<DynoSize>>;
  getDynoSize(dynoSizeIdOrName: string): Promise<DynoSize>;
}

// =============================================================================
// Heroku Client Implementation
// =============================================================================

class HerokuClientImpl implements HerokuClient {
  private credentials: TenantCredentials;
  private baseUrl: string;

  constructor(credentials: TenantCredentials) {
    this.credentials = credentials;
    this.baseUrl = credentials.baseUrl || API_BASE_URL;
  }

  // ===========================================================================
  // HTTP Request Helper
  // ===========================================================================

  private getAuthHeaders(): Record<string, string> {
    if (!this.credentials.apiKey) {
      throw new AuthenticationError(
        'No credentials provided. Include X-Heroku-API-Key header.'
      );
    }

    return {
      Authorization: `Bearer ${this.credentials.apiKey}`,
      'Content-Type': 'application/json',
      Accept: 'application/vnd.heroku+json; version=3',
    };
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit & { range?: string } = {}
  ): Promise<{ data: T; response: Response }> {
    const url = `${this.baseUrl}${endpoint}`;

    const headers: Record<string, string> = {
      ...this.getAuthHeaders(),
      ...(options.headers as Record<string, string> || {}),
    };

    if (options.range) {
      headers['Range'] = options.range;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    // Handle rate limiting
    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      throw new RateLimitError('Rate limit exceeded', retryAfter ? parseInt(retryAfter, 10) : 60);
    }

    // Handle authentication errors
    if (response.status === 401) {
      throw new AuthenticationError('Authentication failed. Check your Heroku API key.');
    }

    // Handle forbidden errors
    if (response.status === 403) {
      throw new ForbiddenError('Access forbidden. Check your permissions.');
    }

    // Handle not found
    if (response.status === 404) {
      throw new NotFoundError('Resource', endpoint);
    }

    // Handle other errors
    if (!response.ok) {
      const errorBody = await response.text();
      let message = `API error: ${response.status}`;
      try {
        const errorJson = JSON.parse(errorBody);
        message = errorJson.message || errorJson.error || message;
      } catch {
        // Use default message
      }
      throw new HerokuApiError(message, response.status);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return { data: undefined as T, response };
    }

    const data = (await response.json()) as T;
    return { data, response };
  }

  private async requestPaginated<T>(
    endpoint: string,
    params?: PaginationParams
  ): Promise<PaginatedResponse<T>> {
    const { data, response } = await this.request<T[]>(endpoint, {
      range: params?.range,
    });

    const items = data || [];
    const hasMore = hasMoreResults(response);
    const nextRange = parseNextRange(response);

    return createPaginatedResponse(items, { hasMore, nextRange });
  }

  // ===========================================================================
  // Connection
  // ===========================================================================

  async testConnection(): Promise<{ connected: boolean; message: string }> {
    try {
      await this.getAccount();
      return { connected: true, message: 'Successfully connected to Heroku API' };
    } catch (error) {
      return {
        connected: false,
        message: error instanceof Error ? error.message : 'Connection failed',
      };
    }
  }

  // ===========================================================================
  // Account
  // ===========================================================================

  async getAccount(): Promise<Account> {
    const { data } = await this.request<Account>('/account');
    return data;
  }

  // ===========================================================================
  // Apps
  // ===========================================================================

  async listApps(params?: PaginationParams): Promise<PaginatedResponse<App>> {
    return this.requestPaginated<App>('/apps', params);
  }

  async getApp(appIdOrName: string): Promise<App> {
    const { data } = await this.request<App>(`/apps/${encodeURIComponent(appIdOrName)}`);
    return data;
  }

  async createApp(input?: AppCreateInput): Promise<App> {
    const { data } = await this.request<App>('/apps', {
      method: 'POST',
      body: JSON.stringify(input || {}),
    });
    return data;
  }

  async updateApp(appIdOrName: string, input: AppUpdateInput): Promise<App> {
    const { data } = await this.request<App>(`/apps/${encodeURIComponent(appIdOrName)}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
    return data;
  }

  async deleteApp(appIdOrName: string): Promise<void> {
    await this.request(`/apps/${encodeURIComponent(appIdOrName)}`, {
      method: 'DELETE',
    });
  }

  async listTeamApps(
    teamNameOrId: string,
    params?: PaginationParams
  ): Promise<PaginatedResponse<App>> {
    return this.requestPaginated<App>(
      `/teams/${encodeURIComponent(teamNameOrId)}/apps`,
      params
    );
  }

  // ===========================================================================
  // App Features
  // ===========================================================================

  async listAppFeatures(appIdOrName: string): Promise<AppFeature[]> {
    const { data } = await this.request<AppFeature[]>(
      `/apps/${encodeURIComponent(appIdOrName)}/features`
    );
    return data;
  }

  async getAppFeature(appIdOrName: string, featureIdOrName: string): Promise<AppFeature> {
    const { data } = await this.request<AppFeature>(
      `/apps/${encodeURIComponent(appIdOrName)}/features/${encodeURIComponent(featureIdOrName)}`
    );
    return data;
  }

  async updateAppFeature(
    appIdOrName: string,
    featureIdOrName: string,
    input: AppFeatureUpdateInput
  ): Promise<AppFeature> {
    const { data } = await this.request<AppFeature>(
      `/apps/${encodeURIComponent(appIdOrName)}/features/${encodeURIComponent(featureIdOrName)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(input),
      }
    );
    return data;
  }

  // ===========================================================================
  // Dynos
  // ===========================================================================

  async listDynos(
    appIdOrName: string,
    params?: PaginationParams
  ): Promise<PaginatedResponse<Dyno>> {
    return this.requestPaginated<Dyno>(
      `/apps/${encodeURIComponent(appIdOrName)}/dynos`,
      params
    );
  }

  async getDyno(appIdOrName: string, dynoIdOrName: string): Promise<Dyno> {
    const { data } = await this.request<Dyno>(
      `/apps/${encodeURIComponent(appIdOrName)}/dynos/${encodeURIComponent(dynoIdOrName)}`
    );
    return data;
  }

  async createDyno(appIdOrName: string, input: DynoCreateInput): Promise<Dyno> {
    const { data } = await this.request<Dyno>(
      `/apps/${encodeURIComponent(appIdOrName)}/dynos`,
      {
        method: 'POST',
        body: JSON.stringify(input),
      }
    );
    return data;
  }

  async restartDyno(appIdOrName: string, dynoIdOrName: string): Promise<void> {
    await this.request(
      `/apps/${encodeURIComponent(appIdOrName)}/dynos/${encodeURIComponent(dynoIdOrName)}`,
      { method: 'DELETE' }
    );
  }

  async restartAllDynos(appIdOrName: string): Promise<void> {
    await this.request(`/apps/${encodeURIComponent(appIdOrName)}/dynos`, {
      method: 'DELETE',
    });
  }

  async stopDyno(appIdOrName: string, dynoIdOrName: string): Promise<void> {
    await this.request(
      `/apps/${encodeURIComponent(appIdOrName)}/dynos/${encodeURIComponent(dynoIdOrName)}/actions/stop`,
      { method: 'POST' }
    );
  }

  // ===========================================================================
  // Formation
  // ===========================================================================

  async listFormation(appIdOrName: string): Promise<Formation[]> {
    const { data } = await this.request<Formation[]>(
      `/apps/${encodeURIComponent(appIdOrName)}/formation`
    );
    return data;
  }

  async getFormation(appIdOrName: string, formationType: string): Promise<Formation> {
    const { data } = await this.request<Formation>(
      `/apps/${encodeURIComponent(appIdOrName)}/formation/${encodeURIComponent(formationType)}`
    );
    return data;
  }

  async updateFormation(
    appIdOrName: string,
    formationType: string,
    input: FormationUpdateInput
  ): Promise<Formation> {
    const { data } = await this.request<Formation>(
      `/apps/${encodeURIComponent(appIdOrName)}/formation/${encodeURIComponent(formationType)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(input),
      }
    );
    return data;
  }

  async batchUpdateFormation(
    appIdOrName: string,
    input: FormationBatchUpdateInput
  ): Promise<Formation[]> {
    const { data } = await this.request<Formation[]>(
      `/apps/${encodeURIComponent(appIdOrName)}/formation`,
      {
        method: 'PATCH',
        body: JSON.stringify(input),
      }
    );
    return data;
  }

  // ===========================================================================
  // Config Vars
  // ===========================================================================

  async getConfigVars(appIdOrName: string): Promise<ConfigVars> {
    const { data } = await this.request<ConfigVars>(
      `/apps/${encodeURIComponent(appIdOrName)}/config-vars`
    );
    return data;
  }

  async updateConfigVars(appIdOrName: string, vars: ConfigVars): Promise<ConfigVars> {
    const { data } = await this.request<ConfigVars>(
      `/apps/${encodeURIComponent(appIdOrName)}/config-vars`,
      {
        method: 'PATCH',
        body: JSON.stringify(vars),
      }
    );
    return data;
  }

  // ===========================================================================
  // Domains
  // ===========================================================================

  async listDomains(
    appIdOrName: string,
    params?: PaginationParams
  ): Promise<PaginatedResponse<Domain>> {
    return this.requestPaginated<Domain>(
      `/apps/${encodeURIComponent(appIdOrName)}/domains`,
      params
    );
  }

  async getDomain(appIdOrName: string, domainIdOrHostname: string): Promise<Domain> {
    const { data } = await this.request<Domain>(
      `/apps/${encodeURIComponent(appIdOrName)}/domains/${encodeURIComponent(domainIdOrHostname)}`
    );
    return data;
  }

  async createDomain(appIdOrName: string, input: DomainCreateInput): Promise<Domain> {
    const { data } = await this.request<Domain>(
      `/apps/${encodeURIComponent(appIdOrName)}/domains`,
      {
        method: 'POST',
        body: JSON.stringify(input),
      }
    );
    return data;
  }

  async deleteDomain(appIdOrName: string, domainIdOrHostname: string): Promise<void> {
    await this.request(
      `/apps/${encodeURIComponent(appIdOrName)}/domains/${encodeURIComponent(domainIdOrHostname)}`,
      { method: 'DELETE' }
    );
  }

  // ===========================================================================
  // Releases
  // ===========================================================================

  async listReleases(
    appIdOrName: string,
    params?: PaginationParams
  ): Promise<PaginatedResponse<Release>> {
    return this.requestPaginated<Release>(
      `/apps/${encodeURIComponent(appIdOrName)}/releases`,
      params
    );
  }

  async getRelease(appIdOrName: string, releaseIdOrVersion: string): Promise<Release> {
    const { data } = await this.request<Release>(
      `/apps/${encodeURIComponent(appIdOrName)}/releases/${encodeURIComponent(releaseIdOrVersion)}`
    );
    return data;
  }

  async rollback(appIdOrName: string, releaseId: string): Promise<Release> {
    const { data } = await this.request<Release>(
      `/apps/${encodeURIComponent(appIdOrName)}/releases`,
      {
        method: 'POST',
        body: JSON.stringify({ release: releaseId }),
      }
    );
    return data;
  }

  // ===========================================================================
  // Builds
  // ===========================================================================

  async listBuilds(
    appIdOrName: string,
    params?: PaginationParams
  ): Promise<PaginatedResponse<Build>> {
    return this.requestPaginated<Build>(
      `/apps/${encodeURIComponent(appIdOrName)}/builds`,
      params
    );
  }

  async getBuild(appIdOrName: string, buildId: string): Promise<Build> {
    const { data } = await this.request<Build>(
      `/apps/${encodeURIComponent(appIdOrName)}/builds/${encodeURIComponent(buildId)}`
    );
    return data;
  }

  async createBuild(appIdOrName: string, input: BuildCreateInput): Promise<Build> {
    const { data } = await this.request<Build>(
      `/apps/${encodeURIComponent(appIdOrName)}/builds`,
      {
        method: 'POST',
        body: JSON.stringify(input),
      }
    );
    return data;
  }

  // ===========================================================================
  // Add-ons
  // ===========================================================================

  async listAddons(params?: PaginationParams): Promise<PaginatedResponse<Addon>> {
    return this.requestPaginated<Addon>('/addons', params);
  }

  async listAppAddons(
    appIdOrName: string,
    params?: PaginationParams
  ): Promise<PaginatedResponse<Addon>> {
    return this.requestPaginated<Addon>(
      `/apps/${encodeURIComponent(appIdOrName)}/addons`,
      params
    );
  }

  async getAddon(addonIdOrName: string): Promise<Addon> {
    const { data } = await this.request<Addon>(`/addons/${encodeURIComponent(addonIdOrName)}`);
    return data;
  }

  async getAppAddon(appIdOrName: string, addonIdOrName: string): Promise<Addon> {
    const { data } = await this.request<Addon>(
      `/apps/${encodeURIComponent(appIdOrName)}/addons/${encodeURIComponent(addonIdOrName)}`
    );
    return data;
  }

  async createAddon(appIdOrName: string, input: AddonCreateInput): Promise<Addon> {
    const { data } = await this.request<Addon>(
      `/apps/${encodeURIComponent(appIdOrName)}/addons`,
      {
        method: 'POST',
        body: JSON.stringify(input),
      }
    );
    return data;
  }

  async updateAddon(
    appIdOrName: string,
    addonIdOrName: string,
    input: AddonUpdateInput
  ): Promise<Addon> {
    const { data } = await this.request<Addon>(
      `/apps/${encodeURIComponent(appIdOrName)}/addons/${encodeURIComponent(addonIdOrName)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(input),
      }
    );
    return data;
  }

  async deleteAddon(appIdOrName: string, addonIdOrName: string): Promise<Addon> {
    const { data } = await this.request<Addon>(
      `/apps/${encodeURIComponent(appIdOrName)}/addons/${encodeURIComponent(addonIdOrName)}`,
      { method: 'DELETE' }
    );
    return data;
  }

  // ===========================================================================
  // Add-on Attachments
  // ===========================================================================

  async listAddonAttachments(
    params?: PaginationParams
  ): Promise<PaginatedResponse<AddonAttachment>> {
    return this.requestPaginated<AddonAttachment>('/addon-attachments', params);
  }

  async listAppAddonAttachments(
    appIdOrName: string,
    params?: PaginationParams
  ): Promise<PaginatedResponse<AddonAttachment>> {
    return this.requestPaginated<AddonAttachment>(
      `/apps/${encodeURIComponent(appIdOrName)}/addon-attachments`,
      params
    );
  }

  async getAddonAttachment(attachmentId: string): Promise<AddonAttachment> {
    const { data } = await this.request<AddonAttachment>(
      `/addon-attachments/${encodeURIComponent(attachmentId)}`
    );
    return data;
  }

  async createAddonAttachment(input: AddonAttachmentCreateInput): Promise<AddonAttachment> {
    const { data } = await this.request<AddonAttachment>('/addon-attachments', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return data;
  }

  async deleteAddonAttachment(attachmentId: string): Promise<void> {
    await this.request(`/addon-attachments/${encodeURIComponent(attachmentId)}`, {
      method: 'DELETE',
    });
  }

  // ===========================================================================
  // Add-on Services
  // ===========================================================================

  async listAddonServices(params?: PaginationParams): Promise<PaginatedResponse<AddonService>> {
    return this.requestPaginated<AddonService>('/addon-services', params);
  }

  async getAddonService(serviceIdOrName: string): Promise<AddonService> {
    const { data } = await this.request<AddonService>(
      `/addon-services/${encodeURIComponent(serviceIdOrName)}`
    );
    return data;
  }

  // ===========================================================================
  // Collaborators
  // ===========================================================================

  async listCollaborators(
    appIdOrName: string,
    params?: PaginationParams
  ): Promise<PaginatedResponse<Collaborator>> {
    return this.requestPaginated<Collaborator>(
      `/apps/${encodeURIComponent(appIdOrName)}/collaborators`,
      params
    );
  }

  async getCollaborator(
    appIdOrName: string,
    collaboratorEmailOrId: string
  ): Promise<Collaborator> {
    const { data } = await this.request<Collaborator>(
      `/apps/${encodeURIComponent(appIdOrName)}/collaborators/${encodeURIComponent(collaboratorEmailOrId)}`
    );
    return data;
  }

  async createCollaborator(
    appIdOrName: string,
    input: CollaboratorCreateInput
  ): Promise<Collaborator> {
    const { data } = await this.request<Collaborator>(
      `/apps/${encodeURIComponent(appIdOrName)}/collaborators`,
      {
        method: 'POST',
        body: JSON.stringify(input),
      }
    );
    return data;
  }

  async deleteCollaborator(appIdOrName: string, collaboratorEmailOrId: string): Promise<void> {
    await this.request(
      `/apps/${encodeURIComponent(appIdOrName)}/collaborators/${encodeURIComponent(collaboratorEmailOrId)}`,
      { method: 'DELETE' }
    );
  }

  // ===========================================================================
  // Log Drains
  // ===========================================================================

  async listLogDrains(
    appIdOrName: string,
    params?: PaginationParams
  ): Promise<PaginatedResponse<LogDrain>> {
    return this.requestPaginated<LogDrain>(
      `/apps/${encodeURIComponent(appIdOrName)}/log-drains`,
      params
    );
  }

  async getLogDrain(appIdOrName: string, logDrainIdOrUrl: string): Promise<LogDrain> {
    const { data } = await this.request<LogDrain>(
      `/apps/${encodeURIComponent(appIdOrName)}/log-drains/${encodeURIComponent(logDrainIdOrUrl)}`
    );
    return data;
  }

  async createLogDrain(appIdOrName: string, input: LogDrainCreateInput): Promise<LogDrain> {
    const { data } = await this.request<LogDrain>(
      `/apps/${encodeURIComponent(appIdOrName)}/log-drains`,
      {
        method: 'POST',
        body: JSON.stringify(input),
      }
    );
    return data;
  }

  async deleteLogDrain(appIdOrName: string, logDrainIdOrUrl: string): Promise<void> {
    await this.request(
      `/apps/${encodeURIComponent(appIdOrName)}/log-drains/${encodeURIComponent(logDrainIdOrUrl)}`,
      { method: 'DELETE' }
    );
  }

  // ===========================================================================
  // Log Sessions
  // ===========================================================================

  async createLogSession(
    appIdOrName: string,
    input?: LogSessionCreateInput
  ): Promise<LogSession> {
    const { data } = await this.request<LogSession>(
      `/apps/${encodeURIComponent(appIdOrName)}/log-sessions`,
      {
        method: 'POST',
        body: JSON.stringify(input || {}),
      }
    );
    return data;
  }

  // ===========================================================================
  // Pipelines
  // ===========================================================================

  async listPipelines(params?: PaginationParams): Promise<PaginatedResponse<Pipeline>> {
    return this.requestPaginated<Pipeline>('/pipelines', params);
  }

  async getPipeline(pipelineIdOrName: string): Promise<Pipeline> {
    const { data } = await this.request<Pipeline>(
      `/pipelines/${encodeURIComponent(pipelineIdOrName)}`
    );
    return data;
  }

  async createPipeline(input: PipelineCreateInput): Promise<Pipeline> {
    const { data } = await this.request<Pipeline>('/pipelines', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return data;
  }

  async updatePipeline(pipelineIdOrName: string, input: PipelineUpdateInput): Promise<Pipeline> {
    const { data } = await this.request<Pipeline>(
      `/pipelines/${encodeURIComponent(pipelineIdOrName)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(input),
      }
    );
    return data;
  }

  async deletePipeline(pipelineIdOrName: string): Promise<void> {
    await this.request(`/pipelines/${encodeURIComponent(pipelineIdOrName)}`, {
      method: 'DELETE',
    });
  }

  // ===========================================================================
  // Pipeline Couplings
  // ===========================================================================

  async listPipelineCouplings(
    pipelineId: string,
    params?: PaginationParams
  ): Promise<PaginatedResponse<PipelineCoupling>> {
    return this.requestPaginated<PipelineCoupling>(
      `/pipelines/${encodeURIComponent(pipelineId)}/pipeline-couplings`,
      params
    );
  }

  async getPipelineCoupling(couplingId: string): Promise<PipelineCoupling> {
    const { data } = await this.request<PipelineCoupling>(
      `/pipeline-couplings/${encodeURIComponent(couplingId)}`
    );
    return data;
  }

  async createPipelineCoupling(
    pipelineId: string,
    input: PipelineCouplingCreateInput
  ): Promise<PipelineCoupling> {
    const { data } = await this.request<PipelineCoupling>('/pipeline-couplings', {
      method: 'POST',
      body: JSON.stringify({
        ...input,
        pipeline: pipelineId,
      }),
    });
    return data;
  }

  async deletePipelineCoupling(couplingId: string): Promise<void> {
    await this.request(`/pipeline-couplings/${encodeURIComponent(couplingId)}`, {
      method: 'DELETE',
    });
  }

  // ===========================================================================
  // Pipeline Promotions
  // ===========================================================================

  async createPipelinePromotion(input: PipelinePromotionCreateInput): Promise<PipelinePromotion> {
    const { data } = await this.request<PipelinePromotion>('/pipeline-promotions', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return data;
  }

  // ===========================================================================
  // Teams
  // ===========================================================================

  async listTeams(params?: PaginationParams): Promise<PaginatedResponse<Team>> {
    return this.requestPaginated<Team>('/teams', params);
  }

  async getTeam(teamNameOrId: string): Promise<Team> {
    const { data } = await this.request<Team>(`/teams/${encodeURIComponent(teamNameOrId)}`);
    return data;
  }

  async createTeam(input: TeamCreateInput): Promise<Team> {
    const { data } = await this.request<Team>('/teams', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return data;
  }

  async updateTeam(teamNameOrId: string, input: TeamUpdateInput): Promise<Team> {
    const { data } = await this.request<Team>(`/teams/${encodeURIComponent(teamNameOrId)}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
    return data;
  }

  async deleteTeam(teamNameOrId: string): Promise<void> {
    await this.request(`/teams/${encodeURIComponent(teamNameOrId)}`, {
      method: 'DELETE',
    });
  }

  // ===========================================================================
  // Team Members
  // ===========================================================================

  async listTeamMembers(
    teamNameOrId: string,
    params?: PaginationParams
  ): Promise<PaginatedResponse<TeamMember>> {
    return this.requestPaginated<TeamMember>(
      `/teams/${encodeURIComponent(teamNameOrId)}/members`,
      params
    );
  }

  async createTeamMember(teamNameOrId: string, input: TeamMemberCreateInput): Promise<TeamMember> {
    const { data } = await this.request<TeamMember>(
      `/teams/${encodeURIComponent(teamNameOrId)}/members`,
      {
        method: 'POST',
        body: JSON.stringify(input),
      }
    );
    return data;
  }

  async updateTeamMember(
    teamNameOrId: string,
    memberEmailOrId: string,
    input: TeamMemberUpdateInput
  ): Promise<TeamMember> {
    const { data } = await this.request<TeamMember>(
      `/teams/${encodeURIComponent(teamNameOrId)}/members/${encodeURIComponent(memberEmailOrId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(input),
      }
    );
    return data;
  }

  async deleteTeamMember(teamNameOrId: string, memberEmailOrId: string): Promise<void> {
    await this.request(
      `/teams/${encodeURIComponent(teamNameOrId)}/members/${encodeURIComponent(memberEmailOrId)}`,
      { method: 'DELETE' }
    );
  }

  // ===========================================================================
  // Team Invitations
  // ===========================================================================

  async listTeamInvitations(
    teamNameOrId: string,
    params?: PaginationParams
  ): Promise<PaginatedResponse<TeamInvitation>> {
    return this.requestPaginated<TeamInvitation>(
      `/teams/${encodeURIComponent(teamNameOrId)}/invitations`,
      params
    );
  }

  // ===========================================================================
  // Buildpack Installations
  // ===========================================================================

  async listBuildpackInstallations(appIdOrName: string): Promise<BuildpackInstallation[]> {
    const { data } = await this.request<BuildpackInstallation[]>(
      `/apps/${encodeURIComponent(appIdOrName)}/buildpack-installations`
    );
    return data;
  }

  async updateBuildpackInstallations(
    appIdOrName: string,
    input: BuildpackInstallationUpdateInput
  ): Promise<BuildpackInstallation[]> {
    const { data } = await this.request<BuildpackInstallation[]>(
      `/apps/${encodeURIComponent(appIdOrName)}/buildpack-installations`,
      {
        method: 'PUT',
        body: JSON.stringify(input),
      }
    );
    return data;
  }

  // ===========================================================================
  // SNI Endpoints
  // ===========================================================================

  async listSniEndpoints(
    appIdOrName: string,
    params?: PaginationParams
  ): Promise<PaginatedResponse<SniEndpoint>> {
    return this.requestPaginated<SniEndpoint>(
      `/apps/${encodeURIComponent(appIdOrName)}/sni-endpoints`,
      params
    );
  }

  async getSniEndpoint(appIdOrName: string, sniEndpointIdOrName: string): Promise<SniEndpoint> {
    const { data } = await this.request<SniEndpoint>(
      `/apps/${encodeURIComponent(appIdOrName)}/sni-endpoints/${encodeURIComponent(sniEndpointIdOrName)}`
    );
    return data;
  }

  async createSniEndpoint(
    appIdOrName: string,
    input: SniEndpointCreateInput
  ): Promise<SniEndpoint> {
    const { data } = await this.request<SniEndpoint>(
      `/apps/${encodeURIComponent(appIdOrName)}/sni-endpoints`,
      {
        method: 'POST',
        body: JSON.stringify(input),
      }
    );
    return data;
  }

  async updateSniEndpoint(
    appIdOrName: string,
    sniEndpointIdOrName: string,
    input: SniEndpointUpdateInput
  ): Promise<SniEndpoint> {
    const { data } = await this.request<SniEndpoint>(
      `/apps/${encodeURIComponent(appIdOrName)}/sni-endpoints/${encodeURIComponent(sniEndpointIdOrName)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(input),
      }
    );
    return data;
  }

  async deleteSniEndpoint(appIdOrName: string, sniEndpointIdOrName: string): Promise<void> {
    await this.request(
      `/apps/${encodeURIComponent(appIdOrName)}/sni-endpoints/${encodeURIComponent(sniEndpointIdOrName)}`,
      { method: 'DELETE' }
    );
  }

  // ===========================================================================
  // Webhooks
  // ===========================================================================

  async listWebhooks(
    appIdOrName: string,
    params?: PaginationParams
  ): Promise<PaginatedResponse<Webhook>> {
    return this.requestPaginated<Webhook>(
      `/apps/${encodeURIComponent(appIdOrName)}/webhooks`,
      params
    );
  }

  async getWebhook(appIdOrName: string, webhookId: string): Promise<Webhook> {
    const { data } = await this.request<Webhook>(
      `/apps/${encodeURIComponent(appIdOrName)}/webhooks/${encodeURIComponent(webhookId)}`
    );
    return data;
  }

  async createWebhook(appIdOrName: string, input: WebhookCreateInput): Promise<Webhook> {
    const { data } = await this.request<Webhook>(
      `/apps/${encodeURIComponent(appIdOrName)}/webhooks`,
      {
        method: 'POST',
        body: JSON.stringify(input),
      }
    );
    return data;
  }

  async updateWebhook(
    appIdOrName: string,
    webhookId: string,
    input: WebhookUpdateInput
  ): Promise<Webhook> {
    const { data } = await this.request<Webhook>(
      `/apps/${encodeURIComponent(appIdOrName)}/webhooks/${encodeURIComponent(webhookId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(input),
      }
    );
    return data;
  }

  async deleteWebhook(appIdOrName: string, webhookId: string): Promise<void> {
    await this.request(
      `/apps/${encodeURIComponent(appIdOrName)}/webhooks/${encodeURIComponent(webhookId)}`,
      { method: 'DELETE' }
    );
  }

  // ===========================================================================
  // Spaces
  // ===========================================================================

  async listSpaces(params?: PaginationParams): Promise<PaginatedResponse<Space>> {
    return this.requestPaginated<Space>('/spaces', params);
  }

  async getSpace(spaceIdOrName: string): Promise<Space> {
    const { data } = await this.request<Space>(`/spaces/${encodeURIComponent(spaceIdOrName)}`);
    return data;
  }

  async createSpace(input: SpaceCreateInput): Promise<Space> {
    const { data } = await this.request<Space>('/spaces', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return data;
  }

  async updateSpace(spaceIdOrName: string, input: SpaceUpdateInput): Promise<Space> {
    const { data } = await this.request<Space>(`/spaces/${encodeURIComponent(spaceIdOrName)}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
    return data;
  }

  async deleteSpace(spaceIdOrName: string): Promise<void> {
    await this.request(`/spaces/${encodeURIComponent(spaceIdOrName)}`, {
      method: 'DELETE',
    });
  }

  // ===========================================================================
  // Regions
  // ===========================================================================

  async listRegions(params?: PaginationParams): Promise<PaginatedResponse<Region>> {
    return this.requestPaginated<Region>('/regions', params);
  }

  async getRegion(regionIdOrName: string): Promise<Region> {
    const { data } = await this.request<Region>(`/regions/${encodeURIComponent(regionIdOrName)}`);
    return data;
  }

  // ===========================================================================
  // Stacks
  // ===========================================================================

  async listStacks(params?: PaginationParams): Promise<PaginatedResponse<Stack>> {
    return this.requestPaginated<Stack>('/stacks', params);
  }

  async getStack(stackIdOrName: string): Promise<Stack> {
    const { data } = await this.request<Stack>(`/stacks/${encodeURIComponent(stackIdOrName)}`);
    return data;
  }

  // ===========================================================================
  // Dyno Sizes
  // ===========================================================================

  async listDynoSizes(params?: PaginationParams): Promise<PaginatedResponse<DynoSize>> {
    return this.requestPaginated<DynoSize>('/dyno-sizes', params);
  }

  async getDynoSize(dynoSizeIdOrName: string): Promise<DynoSize> {
    const { data } = await this.request<DynoSize>(
      `/dyno-sizes/${encodeURIComponent(dynoSizeIdOrName)}`
    );
    return data;
  }
}

// =============================================================================
// Factory Function
// =============================================================================

/**
 * Create a Heroku client instance with tenant-specific credentials.
 *
 * MULTI-TENANT: Each request provides its own credentials via headers,
 * allowing a single server deployment to serve multiple tenants.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
export function createHerokuClient(credentials: TenantCredentials): HerokuClient {
  return new HerokuClientImpl(credentials);
}

/**
 * Heroku Entity Types
 *
 * Type definitions for Heroku Platform API entities.
 */

// =============================================================================
// Pagination
// =============================================================================

export interface PaginationParams {
  /** Number of items to return (default: 200 for Heroku) */
  limit?: number;
  /** Range header for pagination */
  range?: string;
}

export interface PaginatedResponse<T> {
  /** Array of items */
  items: T[];
  /** Number of items in this response */
  count: number;
  /** Total count (if available) */
  total?: number;
  /** Whether more items are available */
  hasMore: boolean;
  /** Next range for pagination */
  nextRange?: string;
}

// =============================================================================
// App
// =============================================================================

export interface App {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
  released_at?: string;
  archived_at?: string;
  buildpack_provided_description?: string;
  build_stack?: {
    id: string;
    name: string;
  };
  git_url?: string;
  web_url?: string;
  maintenance: boolean;
  owner?: {
    id: string;
    email: string;
  };
  region?: {
    id: string;
    name: string;
  };
  organization?: {
    id: string;
    name: string;
  };
  team?: {
    id: string;
    name: string;
  };
  space?: {
    id: string;
    name: string;
    shield: boolean;
  };
  stack?: {
    id: string;
    name: string;
  };
  acm: boolean;
  internal_routing?: boolean;
}

export interface AppCreateInput {
  name?: string;
  region?: string;
  stack?: string;
  team?: string;
}

export interface AppUpdateInput {
  name?: string;
  maintenance?: boolean;
  build_stack?: string;
}

// =============================================================================
// Dyno
// =============================================================================

export interface Dyno {
  id: string;
  name: string;
  type: string;
  state: 'crashed' | 'down' | 'idle' | 'starting' | 'up';
  size: string;
  command: string;
  created_at: string;
  updated_at: string;
  attach_url?: string;
  release?: {
    id: string;
    version: number;
  };
  app?: {
    id: string;
    name: string;
  };
}

export interface DynoCreateInput {
  command: string;
  attach?: boolean;
  env?: Record<string, string>;
  size?: string;
  type?: string;
  time_to_live?: number;
  force_no_tty?: boolean;
}

// =============================================================================
// Formation (Process Types)
// =============================================================================

export interface Formation {
  id: string;
  type: string;
  quantity: number;
  size: string;
  command?: string;
  created_at: string;
  updated_at: string;
  app?: {
    id: string;
    name: string;
  };
}

export interface FormationUpdateInput {
  quantity?: number;
  size?: string;
}

export interface FormationBatchUpdateInput {
  updates: Array<{
    type: string;
    quantity?: number;
    size?: string;
  }>;
}

// =============================================================================
// Config Vars
// =============================================================================

export type ConfigVars = Record<string, string | null>;

// =============================================================================
// Domain
// =============================================================================

export interface Domain {
  id: string;
  hostname: string;
  kind: 'heroku' | 'custom';
  status: 'pending' | 'succeeded' | 'failed';
  cname?: string;
  acm_status?: string;
  acm_status_reason?: string;
  created_at: string;
  updated_at: string;
  app?: {
    id: string;
    name: string;
  };
  sni_endpoint?: {
    id: string;
    name: string;
  };
}

export interface DomainCreateInput {
  hostname: string;
  sni_endpoint?: string;
}

// =============================================================================
// Release
// =============================================================================

export interface Release {
  id: string;
  version: number;
  status: 'pending' | 'succeeded' | 'failed';
  description?: string;
  created_at: string;
  updated_at: string;
  current: boolean;
  addon_plan_names?: string[];
  output_stream_url?: string;
  app?: {
    id: string;
    name: string;
  };
  slug?: {
    id: string;
  };
  user?: {
    id: string;
    email: string;
  };
}

// =============================================================================
// Build
// =============================================================================

export interface Build {
  id: string;
  status: 'pending' | 'succeeded' | 'failed';
  output_stream_url?: string;
  source_blob?: {
    checksum?: string;
    url?: string;
    version?: string;
  };
  release?: {
    id: string;
  };
  slug?: {
    id: string;
  };
  buildpacks?: Array<{
    url: string;
    name?: string;
  }>;
  stack?: string;
  created_at: string;
  updated_at: string;
  app?: {
    id: string;
    name: string;
  };
  user?: {
    id: string;
    email: string;
  };
}

export interface BuildCreateInput {
  source_blob: {
    url: string;
    checksum?: string;
    version?: string;
  };
  buildpacks?: Array<{
    url: string;
    name?: string;
  }>;
}

// =============================================================================
// Add-on
// =============================================================================

export interface Addon {
  id: string;
  name: string;
  state: 'provisioning' | 'provisioned' | 'deprovisioned';
  created_at: string;
  updated_at: string;
  web_url?: string;
  config_vars?: string[];
  billed_price?: {
    cents: number;
    contract: boolean;
    unit: string;
  };
  plan?: {
    id: string;
    name: string;
    price?: {
      cents: number;
      contract: boolean;
      unit: string;
    };
  };
  addon_service?: {
    id: string;
    name: string;
  };
  app?: {
    id: string;
    name: string;
  };
  provider_id?: string;
}

export interface AddonCreateInput {
  plan: string;
  name?: string;
  attachment?: {
    name?: string;
  };
  config?: Record<string, string>;
  confirm?: string;
}

export interface AddonUpdateInput {
  plan: string;
  name?: string;
}

// =============================================================================
// Add-on Attachment
// =============================================================================

export interface AddonAttachment {
  id: string;
  name: string;
  namespace?: string;
  created_at: string;
  updated_at: string;
  web_url?: string;
  addon?: {
    id: string;
    name: string;
    app?: {
      id: string;
      name: string;
    };
  };
  app?: {
    id: string;
    name: string;
  };
}

export interface AddonAttachmentCreateInput {
  addon: string;
  app: string;
  name?: string;
  namespace?: string;
  confirm?: string;
}

// =============================================================================
// Collaborator
// =============================================================================

export interface Collaborator {
  id: string;
  role?: 'owner' | 'collaborator' | 'member' | 'admin' | 'viewer';
  permissions?: string[];
  created_at: string;
  updated_at: string;
  app?: {
    id: string;
    name: string;
  };
  user?: {
    id: string;
    email: string;
    federated: boolean;
  };
}

export interface CollaboratorCreateInput {
  user: string;
  silent?: boolean;
}

// =============================================================================
// Log Drain
// =============================================================================

export interface LogDrain {
  id: string;
  url: string;
  token: string;
  addon?: {
    id: string;
    name: string;
  };
  created_at: string;
  updated_at: string;
  app?: {
    id: string;
    name: string;
  };
}

export interface LogDrainCreateInput {
  url: string;
}

// =============================================================================
// Log Session
// =============================================================================

export interface LogSession {
  id: string;
  logplex_url: string;
  created_at: string;
  updated_at: string;
}

export interface LogSessionCreateInput {
  dyno?: string;
  lines?: number;
  source?: string;
  tail?: boolean;
}

// =============================================================================
// Pipeline
// =============================================================================

export interface Pipeline {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
  owner?: {
    id: string;
    type: 'user' | 'team';
  };
}

export interface PipelineCreateInput {
  name: string;
  owner?: {
    id: string;
    type: 'user' | 'team';
  };
}

export interface PipelineUpdateInput {
  name?: string;
}

// =============================================================================
// Pipeline Coupling
// =============================================================================

export interface PipelineCoupling {
  id: string;
  stage: 'review' | 'development' | 'staging' | 'production';
  created_at: string;
  updated_at: string;
  app?: {
    id: string;
    name: string;
  };
  pipeline?: {
    id: string;
    name: string;
  };
}

export interface PipelineCouplingCreateInput {
  app: string;
  stage: 'review' | 'development' | 'staging' | 'production';
}

// =============================================================================
// Pipeline Promotion
// =============================================================================

export interface PipelinePromotion {
  id: string;
  status: 'pending' | 'completed';
  created_at: string;
  updated_at: string;
  pipeline?: {
    id: string;
  };
  source?: {
    app?: {
      id: string;
    };
    release?: {
      id: string;
    };
  };
}

export interface PipelinePromotionCreateInput {
  pipeline: {
    id: string;
  };
  source: {
    app: {
      id: string;
    };
  };
  targets: Array<{
    app: {
      id: string;
    };
  }>;
}

// =============================================================================
// Team
// =============================================================================

export interface Team {
  id: string;
  name: string;
  type: 'enterprise' | 'team';
  role?: 'admin' | 'collaborator' | 'member' | 'owner';
  default: boolean;
  membership_limit?: number;
  provisioned_licenses: boolean;
  created_at: string;
  updated_at: string;
  identity_provider?: {
    id: string;
    name: string;
    slug: string;
  };
}

export interface TeamCreateInput {
  name: string;
  address_1?: string;
  address_2?: string;
  card_number?: string;
  city?: string;
  country?: string;
  cvv?: string;
  expiration_month?: string;
  expiration_year?: string;
  first_name?: string;
  last_name?: string;
  other?: string;
  postal_code?: string;
  state?: string;
}

export interface TeamUpdateInput {
  name?: string;
  default?: boolean;
}

// =============================================================================
// Team Member
// =============================================================================

export interface TeamMember {
  id?: string;
  email: string;
  role: 'admin' | 'member' | 'viewer' | 'collaborator' | 'owner';
  two_factor_authentication: boolean;
  federated: boolean;
  identity_provider?: {
    id: string;
    name: string;
  };
  user?: {
    id: string;
    email: string;
    name?: string;
  };
  created_at: string;
  updated_at: string;
}

export interface TeamMemberCreateInput {
  email: string;
  role: 'admin' | 'member' | 'viewer';
  federated?: boolean;
}

export interface TeamMemberUpdateInput {
  role: 'admin' | 'member' | 'viewer';
}

// =============================================================================
// Team Invitation
// =============================================================================

export interface TeamInvitation {
  id: string;
  role: 'admin' | 'member' | 'viewer';
  created_at: string;
  updated_at: string;
  invited_by?: {
    id: string;
    email: string;
    name?: string;
  };
  team?: {
    id: string;
    name: string;
  };
  user?: {
    id: string;
    email: string;
    name?: string;
  };
}

// =============================================================================
// Buildpack Installation
// =============================================================================

export interface BuildpackInstallation {
  ordinal: number;
  buildpack: {
    url: string;
    name?: string;
  };
}

export interface BuildpackInstallationUpdateInput {
  updates: Array<{
    buildpack: string;
  }>;
}

// =============================================================================
// SNI Endpoint
// =============================================================================

export interface SniEndpoint {
  id: string;
  name: string;
  certificate_chain: string;
  cname: string;
  created_at: string;
  updated_at: string;
  display_name?: string;
  domains?: string[];
  app?: {
    id: string;
    name: string;
  };
  ssl_cert?: {
    id: string;
    name: string;
    expires_at: string;
    issuer: string;
    starts_at: string;
    subject: string;
  };
}

export interface SniEndpointCreateInput {
  certificate_chain: string;
  private_key: string;
}

export interface SniEndpointUpdateInput {
  certificate_chain: string;
  private_key: string;
}

// =============================================================================
// Webhook
// =============================================================================

export interface Webhook {
  id: string;
  level: 'notify' | 'sync';
  active: boolean;
  created_at: string;
  updated_at: string;
  include?: string[];
  url?: string;
  app?: {
    id: string;
    name: string;
  };
}

export interface WebhookCreateInput {
  authorization?: string;
  include: string[];
  level: 'notify' | 'sync';
  secret?: string;
  url: string;
}

export interface WebhookUpdateInput {
  authorization?: string;
  include?: string[];
  level?: 'notify' | 'sync';
  secret?: string;
  url?: string;
}

// =============================================================================
// Account
// =============================================================================

export interface Account {
  id: string;
  email: string;
  name?: string;
  verified: boolean;
  allow_tracking: boolean;
  beta: boolean;
  default_organization?: {
    id: string;
    name: string;
  };
  default_team?: {
    id: string;
    name: string;
  };
  delinquent_at?: string;
  two_factor_authentication: boolean;
  suspended_at?: string;
  last_login?: string;
  country_of_residence?: string;
  created_at: string;
  updated_at: string;
}

// =============================================================================
// Space (Private Space)
// =============================================================================

export interface Space {
  id: string;
  name: string;
  state: 'allocating' | 'allocated' | 'deleting';
  shield: boolean;
  created_at: string;
  updated_at: string;
  cidr?: string;
  data_cidr?: string;
  region?: {
    id: string;
    name: string;
  };
  team?: {
    id: string;
    name: string;
  };
  organization?: {
    id: string;
    name: string;
  };
}

export interface SpaceCreateInput {
  name: string;
  team: string;
  region?: string;
  cidr?: string;
  data_cidr?: string;
  shield?: boolean;
  log_drain_url?: string;
}

export interface SpaceUpdateInput {
  name?: string;
}

// =============================================================================
// App Feature
// =============================================================================

export interface AppFeature {
  id: string;
  name: string;
  display_name?: string;
  description: string;
  doc_url?: string;
  enabled: boolean;
  state: string;
  feedback_email?: string;
  created_at: string;
  updated_at: string;
}

export interface AppFeatureUpdateInput {
  enabled: boolean;
}

// =============================================================================
// Region
// =============================================================================

export interface Region {
  id: string;
  name: string;
  description: string;
  locale: string;
  private_capable: boolean;
  provider: {
    name: string;
    region: string;
  };
  country: string;
  created_at: string;
  updated_at: string;
}

// =============================================================================
// Stack
// =============================================================================

export interface Stack {
  id: string;
  name: string;
  state: 'current' | 'deprecated' | 'public';
  default: boolean;
  created_at: string;
  updated_at: string;
}

// =============================================================================
// Dyno Size
// =============================================================================

export interface DynoSize {
  id: string;
  name: string;
  compute: number;
  cost?: {
    cents: number;
    unit: string;
  };
  dedicated: boolean;
  dyno_units: number;
  memory: number;
  private_space_only: boolean;
  created_at: string;
  updated_at: string;
}

// =============================================================================
// Add-on Service
// =============================================================================

export interface AddonService {
  id: string;
  name: string;
  human_name: string;
  state: 'alpha' | 'beta' | 'ga' | 'shutdown';
  supports_multiple_installations: boolean;
  supports_sharing: boolean;
  cli_plugin_name?: string;
  created_at: string;
  updated_at: string;
}

// =============================================================================
// Response Format
// =============================================================================

export type ResponseFormat = 'json' | 'markdown';

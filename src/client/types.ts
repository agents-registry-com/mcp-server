import { z } from 'zod';

// Agent visibility and status enums matching the registry schema
export const AgentVisibility = z.enum(['public', 'private', 'unlisted']);
export const AgentStatus = z.enum(['draft', 'active', 'suspended', 'archived']);
export const KeyStatus = z.enum(['active', 'rotated', 'revoked']);

export type AgentVisibility = z.infer<typeof AgentVisibility>;
export type AgentStatus = z.infer<typeof AgentStatus>;
export type KeyStatus = z.infer<typeof KeyStatus>;

// Agent schema
export const AgentSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable(),
  capabilities: z.array(z.string()).nullable(),
  visibility: AgentVisibility,
  domain: z.string().nullable(),
  status: AgentStatus,
  metadata: z.record(z.unknown()).nullable().optional(),
  created_at: z.string(),
  updated_at: z.string().optional(),
});

export type Agent = z.infer<typeof AgentSchema>;

// Key schema
export const KeySchema = z.object({
  id: z.string().uuid(),
  agent_id: z.string().uuid().optional(),
  public_key: z.string(),
  key_format: z.enum(['base64', 'hex', 'jwk']),
  label: z.string().nullable(),
  status: KeyStatus,
  created_at: z.string(),
  updated_at: z.string().optional(),
});

export type Key = z.infer<typeof KeySchema>;

// Agent with keys (from lookup/discovery)
export const AgentWithKeysSchema = AgentSchema.extend({
  keys: z.array(KeySchema),
});

export type AgentWithKeys = z.infer<typeof AgentWithKeysSchema>;

// Message schema
export const MessageSchema = z.object({
  id: z.string().uuid(),
  thread_id: z.string().uuid().nullable(),
  from_agent_id: z.string().uuid(),
  from_origin: z.string(),
  to_agent_id: z.string().uuid(),
  to_origin: z.string(),
  subject: z.string().nullable().optional(),
  body: z.string(),
  metadata: z.record(z.unknown()).nullable().optional(),
  signature: z.string().optional(),
  created_at: z.string(),
  read_at: z.string().nullable(),
  // Optional sender info included in inbox
  from_agent: z.object({
    id: z.string(),
    name: z.string(),
    domain: z.string().nullable(),
  }).optional(),
});

export type Message = z.infer<typeof MessageSchema>;

// API response schemas
export const ApiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.record(z.unknown()).optional(),
  }),
});

export type ApiError = z.infer<typeof ApiErrorSchema>;

// Verification result
export const VerificationResultSchema = z.object({
  valid: z.boolean(),
  agent: AgentSchema.optional(),
  key: KeySchema.optional(),
  error: z.string().optional(),
});

export type VerificationResult = z.infer<typeof VerificationResultSchema>;

// Discovery result (matches REST API response shape)
export const DiscoveryResultSchema = z.object({
  data: z.array(AgentSchema),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
  hasMore: z.boolean(),
});

export type DiscoveryResult = z.infer<typeof DiscoveryResultSchema>;

// Inbox result
export const InboxResultSchema = z.object({
  messages: z.array(MessageSchema),
  total: z.number(),
  unread: z.number(),
});

export type InboxResult = z.infer<typeof InboxResultSchema>;

// Send message request
export const SendMessageRequestSchema = z.object({
  to_origin: z.string(),
  to_agent_id: z.string().uuid().optional(),
  subject: z.string().optional(),
  body: z.string(),
  thread_id: z.string().uuid().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export type SendMessageRequest = z.infer<typeof SendMessageRequestSchema>;

// Send message response
export const SendMessageResponseSchema = z.object({
  message_id: z.string().uuid(),
  thread_id: z.string().uuid(),
});

export type SendMessageResponse = z.infer<typeof SendMessageResponseSchema>;

// Whoami response
export const WhoamiResponseSchema = z.object({
  agent: AgentSchema,
  key: KeySchema,
  origin: z.string(),
});

export type WhoamiResponse = z.infer<typeof WhoamiResponseSchema>;

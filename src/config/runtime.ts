import {
  ACTIVE_ENVIRONMENT_PROFILE,
  ENVIRONMENT,
  type YahaEnvironmentConfig,
} from './environment';

interface YahaGuiRuntimeConfig {
  apiBaseUrl?: string;
  messageStorePath?: string;
  publishPath?: string;
  publishTopicSetSuffix?: string;
  configStorePath?: string;
  valuesStoreFilename?: string;
  zwaveSettingsFilename?: string;
}

/**
 * Returns the shared YAHA API base URL used by GUI HTTP interfaces.
 * @returns {string} Absolute base URL.
 */
export function getGuiApiBaseUrl(): string {
  return getApiConfig().apiBaseUrl;
}

/**
 * Returns the configured message-store path.
 * @returns {string} Relative path that starts with '/'.
 */
export function getMessageStorePath(): string {
  return getApiConfig().messageStorePath;
}

/**
 * Returns the configured publish path.
 * @returns {string} Relative path that starts with '/'.
 */
export function getPublishPath(): string {
  return getApiConfig().publishPath;
}

/**
 * Returns the configured topic suffix used for publish writes.
 * @returns {string} Topic suffix for write-target topics.
 */
export function getPublishTopicSetSuffix(): string {
  return getApiConfig().publishTopicSetSuffix;
}

/**
 * Returns the configured settings config path root.
 * @returns {string} Relative path that starts with '/'.
 */
export function getConfigStorePath(): string {
  return getApiConfig().configStorePath;
}

/**
 * Returns the configured values-store filename.
 * @returns {string} File-store filename for values payload.
 */
export function getValuesStoreFilename(): string {
  return getApiConfig().valuesStoreFilename;
}

/**
 * Returns the configured zwave-settings filename.
 * @returns {string} File-store filename for zwave settings payload.
 */
export function getZwaveSettingsFilename(): string {
  return getApiConfig().zwaveSettingsFilename;
}

/**
 * Returns the runtime base URL for message-store calls.
 * @returns {string} Absolute base URL.
 */
export function getMessageStoreBaseUrl(): string {
  return getGuiApiBaseUrl();
}

/**
 * Returns the runtime base URL for publish interface calls.
 * @returns {string} Absolute base URL.
 */
export function getPublishBaseUrl(): string {
  return getGuiApiBaseUrl();
}

/**
 * Returns the runtime base URL for settings config calls.
 * @returns {string} Absolute base URL.
 */
export function getConfigStoreBaseUrl(): string {
  return getGuiApiBaseUrl();
}

/**
 * Resolves the effective API configuration by merging selected profile with optional runtime overrides.
 * @returns {YahaEnvironmentConfig} Effective HTTP interface config.
 */
export function getApiConfig(): YahaEnvironmentConfig {
  const runtimeConfig = getRuntimeConfig();
  const defaultApiBaseUrl =
    ACTIVE_ENVIRONMENT_PROFILE === 'production' && typeof window !== 'undefined'
      ? window.location.origin
      : ENVIRONMENT.apiBaseUrl;

  return {
    apiBaseUrl: runtimeConfig.apiBaseUrl ?? defaultApiBaseUrl,
    messageStorePath: runtimeConfig.messageStorePath ?? ENVIRONMENT.messageStorePath,
    publishPath: runtimeConfig.publishPath ?? ENVIRONMENT.publishPath,
    publishTopicSetSuffix: runtimeConfig.publishTopicSetSuffix ?? ENVIRONMENT.publishTopicSetSuffix,
    configStorePath: runtimeConfig.configStorePath ?? ENVIRONMENT.configStorePath,
    valuesStoreFilename: runtimeConfig.valuesStoreFilename ?? ENVIRONMENT.valuesStoreFilename,
    zwaveSettingsFilename: runtimeConfig.zwaveSettingsFilename ?? ENVIRONMENT.zwaveSettingsFilename,
  };
}

/**
 * Reads and normalizes runtime configuration from the global browser scope.
 * Expected source: window.__YAHA_GUI_CONFIG__ = { apiBaseUrl, messageStorePath, publishPath, publishTopicSetSuffix }.
 * @returns {YahaGuiRuntimeConfig} Runtime config with validated URL strings.
 */
function getRuntimeConfig(): YahaGuiRuntimeConfig {
  const globalConfigValue = (window as Window & { __YAHA_GUI_CONFIG__?: unknown }).__YAHA_GUI_CONFIG__;
  if (!isRecord(globalConfigValue)) {
    return {};
  }

  const runtimeConfig: YahaGuiRuntimeConfig = {};

  const apiBaseUrl = normalizeConfigUrl(globalConfigValue.apiBaseUrl);
  if (apiBaseUrl) {
    runtimeConfig.apiBaseUrl = apiBaseUrl;
  }

  const messageStorePath = normalizeConfigPath(globalConfigValue.messageStorePath);
  if (messageStorePath) {
    runtimeConfig.messageStorePath = messageStorePath;
  }

  const publishPath = normalizeConfigPath(globalConfigValue.publishPath);
  if (publishPath) {
    runtimeConfig.publishPath = publishPath;
  }

  const publishTopicSetSuffix = normalizeTopicSuffix(globalConfigValue.publishTopicSetSuffix);
  if (publishTopicSetSuffix) {
    runtimeConfig.publishTopicSetSuffix = publishTopicSetSuffix;
  }

  const configStorePath = normalizeConfigPath(globalConfigValue.configStorePath);
  if (configStorePath) {
    runtimeConfig.configStorePath = configStorePath;
  }

  const valuesStoreFilename = normalizeConfigPath(globalConfigValue.valuesStoreFilename);
  if (valuesStoreFilename) {
    runtimeConfig.valuesStoreFilename = valuesStoreFilename;
  }

  const zwaveSettingsFilename = normalizeConfigPath(globalConfigValue.zwaveSettingsFilename);
  if (zwaveSettingsFilename) {
    runtimeConfig.zwaveSettingsFilename = zwaveSettingsFilename;
  }

  return runtimeConfig;
}

/**
 * Checks whether a value is an object-like record.
 * @param value Candidate value.
 * @returns {value is Record<string, unknown>} True when value is an object.
 */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/**
 * Normalizes URL-like runtime config values.
 * @param value Raw runtime config value.
 * @returns {string | undefined} Trimmed non-empty URL string.
 */
function normalizeConfigUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmedValue = value.trim();
  return trimmedValue.length > 0 ? trimmedValue : undefined;
}

/**
 * Normalizes path-like runtime config values.
 * @param value Raw runtime config value.
 * @returns {string | undefined} Normalized path starting with '/'.
 */
function normalizeConfigPath(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmedValue = value.trim();
  if (trimmedValue.length === 0) {
    return undefined;
  }
  return trimmedValue.startsWith('/') ? trimmedValue : `/${trimmedValue}`;
}

/**
 * Normalizes topic suffix values used for publish target topics.
 * @param value Raw runtime config value.
 * @returns {string | undefined} Normalized topic suffix.
 */
function normalizeTopicSuffix(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmedValue = value.trim();
  if (trimmedValue.length === 0) {
    return undefined;
  }
  if (trimmedValue === '/') {
    return undefined;
  }
  return trimmedValue.startsWith('/') ? trimmedValue : `/${trimmedValue}`;
}
